import { RAGService } from './rag.service';
import { ChatHistory } from '../models/chatHistory.model';
import { cacheService } from './cache.service';
import { Order } from '../models/Order.model';
import { User } from '../models/user.model';
import { Project } from '../models/project.model';
import { Coupon } from '../models/Coupon.model';
import { Refund } from '../models/Refund.model';
import { Wishlist } from '../models/Wishlist.model';
import { BusinessSettings } from '../models/businessSettings.model';
import { KnowledgeBase } from '../models/knowledgeBase.model';
import { Purchase } from '../models/Purchase.model';
import { Category } from '../models/category.model';
import mongoose from 'mongoose';

export class ChatbotService {
  /**
   * Normalize application role (Student/Admin/Super Admin) to a routing key.
   * This is used ONLY for internal routing (admin analytics vs RAG queries),
   * NOT stored in ChatHistory.role.
   */
  private static normalizeUserType(appRole: string): 'student' | 'admin' | 'super_admin' | 'guest' {
    const raw = (appRole || 'guest').toString().toLowerCase().trim();
    if (raw.includes('super')) return 'super_admin';
    if (raw.includes('admin') || raw.includes('manager') || raw.includes('editor')) return 'admin';
    if (raw.includes('student')) return 'student';
    if (raw === 'guest') return 'guest';
    return 'student';
  }

  /**
   * Main Chat Dispatcher
   */
  /**
   * Main Chat Dispatcher
   */
  public static async processChatMessage(
    question: string,
    sessionId: string,
    userId?: string,
    appRole: string = 'guest',
    category?: string
  ): Promise<{ answer: string; contexts: any[]; sessionId: string; provider: string; tokensUsed: number; historyId?: string }> {
    const cleanQuestion = question.trim();
    const userType = this.normalizeUserType(appRole);

    // 1. Check Redis cache for frequent questions (secured by userId or sessionId to prevent data leaks)
    const cacheKey = `chatbot:q:${cleanQuestion.toLowerCase().replace(/[^a-z0-9]/g, '_')}:${userType}:${userId || sessionId}`;
    const cached = await cacheService.get<any>(cacheKey);
    if (cached) {
      return { ...cached, sessionId };
    }

    // 2. Check if query is an Admin Real-Time Database Analytics Query
    if (userType === 'admin' || userType === 'super_admin') {
      const adminAnalyticsResponse = await this.handleAdminAnalyticsQuery(cleanQuestion);
      if (adminAnalyticsResponse) {
        const historyRecord = await ChatHistory.create({
          userId: userId ? new mongoose.Types.ObjectId(userId) : undefined,
          sessionId,
          role: 'user',
          userType,
          question: cleanQuestion,
          answer: adminAnalyticsResponse,
          contexts: [{ id: 'mongodb_realtime', title: 'MongoDB Live Aggregation', source: 'Database', content: 'Real-time database analytics run on live collections' }],
          provider: 'MongoDB-Realtime',
          tokensUsed: 40,
        });

        const result = {
          answer: adminAnalyticsResponse,
          contexts: [{ id: 'mongodb_realtime', title: 'MongoDB Live Aggregation', source: 'Database', content: 'Live aggregate database metric' }],
          sessionId,
          provider: 'MongoDB-Realtime',
          tokensUsed: 40,
          historyId: historyRecord._id.toString(),
        };
        await cacheService.set(cacheKey, result, 60);
        return result;
      }
    }

    // 3. Fetch past session chat memory (most recent 6 logs in chronological order)
    const pastLogs = await ChatHistory.find({ sessionId }).sort({ createdAt: -1 }).limit(6).lean();
    pastLogs.reverse();
    const historyMemory = pastLogs.map((log) => [
      { role: 'user' as const, content: log.question },
      { role: 'assistant' as const, content: log.answer },
    ]).flat();

    // 4. Intent detection & Real Database Queries for Student/Guest intents
    let dbContext = '';
    let fallbackAnswer = '';
    let dbContexts: any[] = [];
    const intent = this.detectIntent(cleanQuestion);

    try {
      const dbResult = await this.executeIntentQuery(intent, cleanQuestion, userId, pastLogs);
      dbContext = dbResult.dbContext;
      fallbackAnswer = dbResult.fallbackAnswer;
      dbContexts = dbResult.contexts;
    } catch (error: any) {
      console.error('[ChatbotService.processChatMessage] Database query failed:', error);
      return {
        answer: "I’m unable to access marketplace information right now. Please try again shortly.",
        contexts: [],
        sessionId,
        provider: 'error-handler',
        tokensUsed: 0,
      };
    }

    // 5. RAG Execution (userType determines context: admin gets admin-scoped, student gets student-scoped)
    const ragRole = userType === 'guest' ? 'student' : userType;
    const ragResult = await RAGService.executeQuery(
      cleanQuestion,
      historyMemory,
      ragRole,
      category,
      dbContext,
      fallbackAnswer,
      dbContexts
    );

    // 6. Store Chat History in MongoDB
    const savedRecord = await ChatHistory.create({
      userId: userId ? new mongoose.Types.ObjectId(userId) : undefined,
      sessionId,
      role: 'user',
      userType,
      question: cleanQuestion,
      answer: ragResult.answer,
      contexts: ragResult.contexts,
      provider: ragResult.provider,
      tokensUsed: ragResult.tokensUsed,
    });

    const responseObj = {
      answer: ragResult.answer,
      contexts: ragResult.contexts,
      sessionId,
      provider: ragResult.provider,
      tokensUsed: ragResult.tokensUsed,
      historyId: savedRecord._id.toString(),
    };

    // Cache frequent answers for 10 mins
    await cacheService.set(cacheKey, responseObj, 600);

    return responseObj;
  }

  /**
   * Helper to classify student query intents
   */
  private static detectIntent(question: string): string {
    const q = question.toLowerCase().trim();

    // 1. Greeting Behavior
    if (/^(hi|hello|hey|yo|greetings)\b/i.test(q)) {
      return 'GREETING';
    }
    if (q.includes('good morning')) {
      return 'GREETING_MORNING';
    }
    if (q.includes('good afternoon')) {
      return 'GREETING_AFTERNOON';
    }
    if (q.includes('good evening')) {
      return 'GREETING_EVENING';
    }

    // 2. Casual Conversational queries
    if (/^(how\s+are\s+you|how's\s+it\s+going|hows\s+it\s+going)\b/i.test(q) || q.includes('how are you')) {
      return 'CASUAL_HOW_ARE_YOU';
    }
    if (/^(thank\s+you|thanks|thankyou)\b/i.test(q) || q.includes('thank you') || q.includes('thanks')) {
      return 'CASUAL_THANKS';
    }
    if (/^(can\s+you\s+help\s+me|help\s+me)\b/i.test(q) || q.includes('can you help me') || q.includes('help me')) {
      return 'CASUAL_HELP';
    }

    // 3. Platform Information queries
    if (q.includes('codecraft') || q.includes('what is codecraft') || q.includes('how to buy') || q.includes('how do i buy') || q.includes('how can i buy') || q.includes('how to download') || q.includes('how do i download') || q.includes('contact support') || q.includes('support team') || q.includes('help center')) {
      return 'PLATFORM_INFO';
    }

    // 4. Refund Policy
    if (q.includes('refund') || q.includes('money back') || q.includes('return policy')) {
      return 'REFUND_POLICY';
    }

    // 5. Purchases
    if (q.includes('purchase') || q.includes('what did i buy') || q.includes('my projects') || q.includes('purchased') || q.includes('bought')) {
      return 'PURCHASES';
    }

    // 6. Downloads
    if (q.includes('download') || q.includes('can i download') || q.includes('show my downloads') || q.includes('what can i download')) {
      return 'DOWNLOADS';
    }

    // 7. Orders
    if (q.includes('order') || q.includes('my orders') || q.includes('order history')) {
      return 'ORDERS';
    }

    // 8. Payment Status
    if (q.includes('payment') || q.includes('transaction') || q.includes('paid') || q.includes('successful')) {
      return 'PAYMENT_STATUS';
    }

    // 9. Wishlist
    if (q.includes('wishlist') || q.includes('my wishlist')) {
      return 'WISHLIST';
    }

    // 10. Project Installation
    if (q.includes('install') || q.includes('setup') || q.includes('run') || q.includes('how do i run') || q.includes('installation')) {
      return 'PROJECT_INSTALLATION';
    }

    // 11. Project Price
    if (q.includes('price') || q.includes('cost') || q.includes('how much') || q.includes('price of') || q.includes('cost of')) {
      return 'PROJECT_PRICE';
    }

    // 12. Technology Stack of a specific project (e.g. "What technology does Food Delivery App use?")
    const projectKeywords = ['food', 'delivery', 'hospital', 'e-commerce', 'ecommerce', 'learning', 'lms', 'voting', 'blockchain', 'inventory', 'barcode', 'iot', 'smart home'];
    if ((q.includes('technology') || q.includes('technologies') || q.includes('tech stack') || q.includes('use') || q.includes('uses') || q.includes('languages') || q.includes('framework')) &&
        projectKeywords.some(kw => q.includes(kw))) {
      return 'TECHNOLOGY_SEARCH';
    }

    // 13. Project Details (contextual selection / tell me more about the first one)
    if (q.includes('first') || q.includes('second') || q.includes('third') || q.includes('last') || q.includes('more details') || q.includes('tell me more') || q.includes('about the first') || q.includes('about the second')) {
      return 'PROJECT_DETAILS';
    }

    // 14. Technical Guidance queries for general technical questions
    const techConcepts = [
      'react', 'mongodb', 'node.js', 'node', 'python', 'docker', 
      'rest api', 'rest', 'git', 'jwt', 'sql', 'java', 'kubernetes', 
      'html', 'css', 'javascript', 'mern', 'api', 'php'
    ];
    const isTechQuestion = techConcepts.some(concept => 
      q.includes(`what is ${concept}`) || 
      q.includes(`tell me about ${concept}`) || 
      q === concept ||
      q === `${concept}?`
    );
    if (isTechQuestion) {
      return 'TECHNICAL_GUIDANCE';
    }

    // 15. Project Details (general)
    if (q.includes('what is') || q.includes('tell me about') || q.includes('details of') || q.includes('describe') || q.includes('details for')) {
      return 'PROJECT_DETAILS';
    }

    // 16. Project / Technology Search
    const techKeywords = ['react', 'python', 'java', 'php', 'node', 'flutter', 'mern', 'blockchain', 'iot', 'django', 'laravel', 'spring boot', 'mysql', 'mongodb', 'tensorflow'];
    if (techKeywords.some(tech => q.includes(tech)) || q.includes('project') || q.includes('projects') || q.includes('show me') || q.includes('available') || q.includes('find') || q.includes('search') || q.includes('cheapest') || q.includes('lowest price') || q.includes('least expensive') || q.includes('cheaper')) {
      return 'PROJECT_SEARCH';
    }

    return 'GENERAL_PLATFORM_HELP';
  }

  /**
   * Helper to perform case-insensitive project direct word matches
   */
  private static async findTargetProjectDirectly(question: string): Promise<any | null> {
    const q = question.toLowerCase();
    const allProjects = await Project.find({ status: 'Published' }).lean();

    // 1. Check for exact title match in question
    for (const proj of allProjects) {
      const cleanTitle = proj.title.toLowerCase().replace(/[^a-z0-9\s]/g, '');
      if (q.includes(cleanTitle)) {
        return proj;
      }
    }

    // 2. Check for substring/words match
    let bestProject = null;
    let maxScore = 0;
    for (const proj of allProjects) {
      const cleanTitle = proj.title.toLowerCase().split('—')[0].replace(/[^a-z0-9\s]/g, '').trim();
      const titleWords = cleanTitle.split(/\s+/).filter(w => w.length > 2 && w !== 'app' && w !== 'system' && w !== 'platform');
      
      let score = 0;
      for (const word of titleWords) {
        if (q.includes(word)) {
          score++;
        }
      }
      if (score > 0 && score > maxScore) {
        maxScore = score;
        bestProject = proj;
      }
    }

    if (bestProject && maxScore >= 1) {
      return bestProject;
    }

    return null;
  }

  /**
   * Helper to resolve project in context from previous turns
   */
  private static async resolveProjectFromContext(
    question: string,
    pastLogs: any[]
  ): Promise<any | null> {
    const q = question.toLowerCase();

    // 1. Try direct title match first
    const directProject = await this.findTargetProjectDirectly(question);
    if (directProject) {
      return directProject;
    }

    // 2. Resolve relative queries via session history (contexts of past logs)
    if (pastLogs && pastLogs.length > 0) {
      const lastLog = pastLogs[pastLogs.length - 1];
      if (lastLog && lastLog.contexts && lastLog.contexts.length > 0) {
        const projectContexts = lastLog.contexts.filter((c: any) => c.source === 'Project');
        if (projectContexts.length > 0) {
          // Identify first, second, third, cheapest
          if (q.includes('first') || q.includes('1st') || q.includes('first project') || q.includes('first one')) {
            const firstProj = await Project.findById(projectContexts[0].id).lean();
            if (firstProj) return firstProj;
          }
          if (q.includes('second') || q.includes('2nd') || q.includes('second project') || q.includes('second one')) {
            const secProj = await Project.findById(projectContexts[1]?.id || projectContexts[0].id).lean();
            if (secProj) return secProj;
          }
          if (q.includes('third') || q.includes('3rd') || q.includes('third project') || q.includes('third one')) {
            const thirdProj = await Project.findById(projectContexts[2]?.id || projectContexts[0].id).lean();
            if (thirdProj) return thirdProj;
          }

          if (q.includes('cheapest') || q.includes('lowest price') || q.includes('least expensive') || q.includes('cheaper')) {
            const projectIds = projectContexts.map((c: any) => c.id);
            const projects = await Project.find({ _id: { $in: projectIds } }).lean();
            if (projects.length > 0) {
              projects.sort((a, b) => (a.discountPrice ?? a.price) - (b.discountPrice ?? b.price));
              return projects[0];
            }
          }

          // Default fallback to the first project in previous context if they say "tell me more" or "it"
          const defaultProj = await Project.findById(projectContexts[0].id).lean();
          if (defaultProj) return defaultProj;
        }
      }
    }

    // 3. Fallback for "cheapest" generally (without context list)
    if (q.includes('cheapest') || q.includes('lowest price') || q.includes('least expensive') || q.includes('cheaper')) {
      const projects = await Project.find({}).lean();
      if (projects.length > 0) {
        projects.sort((a, b) => (a.discountPrice ?? a.price) - (b.discountPrice ?? b.price));
        return projects[0];
      }
    }

    return null;
  }

  /**
   * Helper to execute MongoDB database query based on the detected intent
   */
  private static async executeIntentQuery(
    intent: string,
    question: string,
    userId: string | undefined,
    pastLogs: any[]
  ): Promise<{ dbContext: string; fallbackAnswer: string; contexts: any[] }> {
    let dbContext = '';
    let fallbackAnswer = '';
    let contexts: any[] = [];

    switch (intent) {
      case 'GREETING':
        fallbackAnswer = "Hello! How can I help you today?";
        dbContext = "User greeted. AI should respond with a friendly welcome greeting.";
        break;

      case 'GREETING_MORNING':
        fallbackAnswer = "Good morning! How can I help you today?";
        dbContext = "User greeted with good morning.";
        break;

      case 'GREETING_AFTERNOON':
        fallbackAnswer = "Good afternoon! How can I help you today?";
        dbContext = "User greeted with good afternoon.";
        break;

      case 'GREETING_EVENING':
        fallbackAnswer = "Good evening! How can I help you today?";
        dbContext = "User greeted with good evening.";
        break;

      case 'CASUAL_HOW_ARE_YOU':
        fallbackAnswer = "I'm doing well! I'm here to help with CodeCraft Projects, technical questions, or general development topics.";
        dbContext = "User asked how the AI is doing.";
        break;

      case 'CASUAL_THANKS':
        fallbackAnswer = "You're welcome! Let me know if you need anything else.";
        dbContext = "User thanked the AI.";
        break;

      case 'CASUAL_HELP':
        fallbackAnswer = "Absolutely. What would you like help with?";
        dbContext = "User asked if the AI can help.";
        break;

      case 'PLATFORM_INFO': {
        const q = question.toLowerCase();
        if (q.includes('buy')) {
          fallbackAnswer = "To buy a project on CodeCraft:\n1. Browse the marketplace and select a project.\n2. Click 'Add to Cart' or 'Buy Now'.\n3. Complete the checkout process using our secure payment gateway.\n4. Once purchased, the project will be instantly available in your Student Portal under Purchases.";
        } else if (q.includes('download')) {
          fallbackAnswer = "To download your purchased projects, log in to your Student Portal, navigate to the 'My Downloads' section, and click the download button next to the project to get the source files (.zip).";
        } else if (q.includes('support') || q.includes('contact') || q.includes('help center')) {
          fallbackAnswer = "You can contact our support team by navigating to the Support section in the Student Dashboard and opening a ticket, or by starting a WhatsApp chat with our support engineers.";
        } else {
          fallbackAnswer = "CodeCraft Projects is a marketplace for students to buy, download, and learn from real-world project templates. We provide high-quality source code, documentation, and step-by-step setup guides for modern technology stacks.";
        }
        dbContext = `User requested platform information. Response: ${fallbackAnswer}`;
        break;
      }

      case 'TECHNOLOGY_SEARCH': {
        const project = await this.resolveProjectFromContext(question, pastLogs);
        if (project) {
          const techList = project.technologies.join(', ');
          dbContext = `Project found: ${project.title}. Technologies: ${techList}`;
          fallbackAnswer = `The **${project.title}** uses the following technologies: **${techList}**.`;
          
          contexts.push({
            id: project._id.toString(),
            title: project.title,
            source: 'Project',
            content: `Title: ${project.title}\nTechnologies: ${techList}\nPrice: ₹${project.price}`,
            score: 1.0
          });
        } else {
          dbContext = `Project technology query. No matching project found for query "${question}".`;
          fallbackAnswer = "I couldn't find that project in the marketplace.";
        }
        break;
      }

      case 'TECHNICAL_GUIDANCE': {
        const q = question.toLowerCase();
        let concept = '';
        let definition = '';

        if (q.includes('react')) {
          concept = 'React';
          definition = 'React is a JavaScript library for building user interfaces, especially interactive web applications. It uses reusable components to build the UI efficiently.';
        } else if (q.includes('mongodb')) {
          concept = 'MongoDB';
          definition = 'MongoDB is a NoSQL database that stores data in flexible JSON-like documents.';
        } else if (q.includes('node.js') || q.includes('node')) {
          concept = 'Node.js';
          definition = 'Node.js is a JavaScript runtime that allows JavaScript to run outside the browser.';
        } else if (q.includes('python')) {
          concept = 'Python';
          definition = 'Python is a high-level, general-purpose programming language known for its clear syntax and versatility across machine learning, web development, and scripting.';
        } else if (q.includes('docker')) {
          concept = 'Docker';
          definition = 'Docker is a containerization platform used to package applications and their dependencies into lightweight, portable containers.';
        } else if (q.includes('rest api') || q.includes('rest') || q.includes('api')) {
          concept = 'REST API';
          definition = 'A REST API is an architectural style for communication between applications over HTTP.';
        } else if (q.includes('git')) {
          concept = 'Git';
          definition = 'Git is a distributed version control system for tracking changes in source code during software development.';
        } else if (q.includes('jwt')) {
          concept = 'JWT';
          definition = 'JWT (JSON Web Token) is an open standard that defines a compact and self-contained way for securely transmitting information between parties as a JSON object, commonly used for authentication.';
        } else if (q.includes('kubernetes')) {
          concept = 'Kubernetes';
          definition = 'Kubernetes is an open-source container orchestration system for automating software deployment, scaling, and management of containerized applications.';
        } else if (q.includes('sql')) {
          concept = 'SQL';
          definition = 'SQL (Structured Query Language) is a standard programming language for managing and querying data held in relational databases.';
        } else if (q.includes('java')) {
          concept = 'Java';
          definition = 'Java is a class-based, object-oriented, high-level programming language designed to run anywhere compiled Java code can run without recompilation.';
        } else if (q.includes('mern')) {
          concept = 'MERN Stack';
          definition = 'MERN stack is a popular JavaScript web development stack consisting of MongoDB, Express.js, React, and Node.js for building full-stack web applications.';
        } else if (q.includes('html')) {
          concept = 'HTML';
          definition = 'HTML (HyperText Markup Language) is the standard markup language for structuring web page content.';
        } else if (q.includes('css')) {
          concept = 'CSS';
          definition = 'CSS (Cascading Style Sheets) is a stylesheet language used to style HTML content.';
        } else if (q.includes('javascript')) {
          concept = 'JavaScript';
          definition = 'JavaScript is a programming language that allows you to implement complex features on web pages, best known as the scripting language for web browsers.';
        } else if (q.includes('php')) {
          concept = 'PHP';
          definition = 'PHP is a popular general-purpose scripting language that is especially suited to web development and can be embedded into HTML.';
        }

        if (concept && definition) {
          fallbackAnswer = definition;
          dbContext = `User requested technical definition for ${concept}. Definition: ${definition}`;
        } else {
          dbContext = "General technical guidance query.";
          fallbackAnswer = "CodeCraft supports modern technology stacks including MERN, Java, Python, and others. Let me know if you need help with a specific concept!";
        }
        break;
      }

      case 'REFUND_POLICY': {
        const settings = await BusinessSettings.findOne().lean();
        const refundDays = settings?.refunds?.refundWindowDays ?? 14;
        const refundPercent = settings?.refunds?.refundPercentage ?? 100;
        
        dbContext = `Refund Policy Settings:\n- Refund Window: ${refundDays} days\n- Refund Percentage: ${refundPercent}%\n- Auto-refund: ${settings?.refunds?.autoRefund ?? false}\n- Manual Approval Required: ${settings?.refunds?.manualApprovalRequired ?? true}\nRefund policy allows 100% refund window for ${refundDays} days. Refund requests must be raised under Student Portal/Dashboard -> Refunds.`;
        fallbackAnswer = `CodeCraft offers a **${refundDays}-day ${refundPercent}% money-back guarantee** on all purchased projects if there are technical defects or if the source code does not compile.\n\n**To request a refund:**\n1. Navigate to **Student Dashboard -> Refunds**.\n2. Select the order and submit your refund reason.\n3. Our support team will process it within 24-48 hours. Approved refunds are credited to the original payment method in 3-5 business days.`;
        break;
      }

      case 'PURCHASES': {
        if (!userId) {
          fallbackAnswer = "You need to be logged in to view your purchases. Please log in to your account.";
          dbContext = "User is not logged in. Cannot access purchases.";
          break;
        }
        const purchases = await Purchase.find({ student: new mongoose.Types.ObjectId(userId) }).populate('project').lean();
        if (purchases.length > 0) {
          const list = purchases.map((p: any) => `- ${p.project?.title || 'Unknown Project'}`).join('\n');
          dbContext = `User's purchased projects:\n${purchases.map((p: any) => `- ${p.project?.title} (ID: ${p.project?._id}, status: ${p.status})`).join('\n')}`;
          fallbackAnswer = `Your purchases:\n\n${list}`;
        } else {
          dbContext = "User has no purchased projects.";
          fallbackAnswer = "You haven't purchased any projects yet.";
        }
        break;
      }

      case 'DOWNLOADS': {
        if (!userId) {
          fallbackAnswer = "You need to be logged in to view your downloads. Please log in to your account.";
          dbContext = "User is not logged in. Cannot access downloads.";
          break;
        }
        // Query active purchases which represent the entitlement to download a project
        const purchases = await Purchase.find({ student: new mongoose.Types.ObjectId(userId), status: 'active' }).populate('project').lean();
        if (purchases.length > 0) {
          const list = purchases.map((p: any) => `- ${p.project?.title || 'Unknown Project'}`).join('\n');
          dbContext = `User has download entitlement for these projects:\n${purchases.map((p: any) => `- ${p.project?.title} (ID: ${p.project?._id})`).join('\n')}`;
          fallbackAnswer = `Here are the projects you can download:\n\n${list}\n\nYou can download the ZIP packages directly from the **Student Dashboard -> Downloads** section.`;
        } else {
          dbContext = "User has no projects available for download.";
          fallbackAnswer = "You do not have any projects available for download. Please purchase a project to download its source files.";
        }
        break;
      }

      case 'ORDERS': {
        if (!userId) {
          fallbackAnswer = "You need to be logged in to view your orders.";
          dbContext = "User is not logged in. Cannot access orders.";
          break;
        }
        const orders = await Order.find({ studentId: new mongoose.Types.ObjectId(userId) }).sort({ createdAt: -1 }).lean();
        if (orders.length > 0) {
          const list = orders.map((o: any) => {
            const projectTitles = o.projects.map((p: any) => p.title).join(', ');
            return `- **Order ID:** ${o._id} | **Projects:** ${projectTitles} | **Total:** ₹${o.totalAmount} | **Payment:** ${o.paymentStatus} | **Date:** ${new Date(o.createdAt).toLocaleDateString()}`;
          }).join('\n');
          dbContext = `User orders list:\n${orders.map((o: any) => `- Order ID: ${o._id}, total: ₹${o.totalAmount}, paymentStatus: ${o.paymentStatus}, projects: ${o.projects.map((p: any) => p.title).join(', ')}`).join('\n')}`;
          fallbackAnswer = `Here is your order history:\n\n${list}`;
        } else {
          dbContext = "User has no orders.";
          fallbackAnswer = "You haven't placed any orders yet.";
        }
        break;
      }

      case 'PAYMENT_STATUS': {
        if (!userId) {
          fallbackAnswer = "You need to be logged in to check your payment status.";
          dbContext = "User is not logged in. Cannot access payment status.";
          break;
        }
        const order = await Order.findOne({ studentId: new mongoose.Types.ObjectId(userId) }).sort({ createdAt: -1 }).lean();
        if (order) {
          dbContext = `Last order payment status: ${order.paymentStatus}, Order ID: ${order._id}, total: ₹${order.totalAmount}`;
          fallbackAnswer = `Your most recent order (Total: ₹${order.totalAmount}) payment status is: **${order.paymentStatus}**.`;
        } else {
          dbContext = "No orders found for this user.";
          fallbackAnswer = "I couldn't find any orders in your account.";
        }
        break;
      }

      case 'WISHLIST': {
        if (!userId) {
          fallbackAnswer = "You need to be logged in to view your wishlist.";
          dbContext = "User is not logged in. Cannot access wishlist.";
          break;
        }
        const wishlist = await Wishlist.findOne({ student: new mongoose.Types.ObjectId(userId) }).populate('projects').lean();
        if (wishlist && wishlist.projects && wishlist.projects.length > 0) {
          const list = wishlist.projects.map((p: any) => `- **${p.title}**`).join('\n');
          dbContext = `User wishlist projects:\n${wishlist.projects.map((p: any) => `- ${p.title} (ID: ${p._id}, price: ₹${p.price})`).join('\n')}`;
          fallbackAnswer = `Here are the projects in your wishlist:\n\n${list}`;
        } else {
          dbContext = "User wishlist is empty.";
          fallbackAnswer = "Your wishlist is currently empty.";
        }
        break;
      }

      case 'PROJECT_PRICE': {
        const project = await this.resolveProjectFromContext(question, pastLogs);
        if (project) {
          const priceText = project.discountPrice 
            ? `₹${project.discountPrice} (Original: ₹${project.price})` 
            : `₹${project.price}`;
          dbContext = `Project found: ${project.title}. Regular price: ₹${project.price}, Discount price: ${project.discountPrice ?? 'None'}. Confirmed Price Text: ${priceText}`;
          fallbackAnswer = `The **${project.title}** is currently listed at ${priceText}.`;
          
          contexts.push({
            id: project._id.toString(),
            title: project.title,
            source: 'Project',
            content: `Title: ${project.title}\nPrice: ${priceText}\nTechnologies: ${project.technologies.join(', ')}\nDifficulty: ${project.difficulty || 'Intermediate'}`,
            score: 1.0
          });
        } else {
          dbContext = `Project price query. No matching project found for query "${question}".`;
          fallbackAnswer = "I couldn't find a project matching your request in the current marketplace.";
        }
        break;
      }

      case 'PROJECT_DETAILS': {
        const project = await this.resolveProjectFromContext(question, pastLogs);
        if (project) {
          const doc = await KnowledgeBase.findOne({
            $or: [
              { sourceId: project._id.toString() },
              { title: new RegExp(project.title, 'i') }
            ]
          }).lean();
          const hasDoc = !!doc;
          const priceText = project.discountPrice 
            ? `₹${project.discountPrice} (Original: ₹${project.price})` 
            : `₹${project.price}`;

          dbContext = `Project found: ${project.title}\nDescription: ${project.description}\nTechnologies: ${project.technologies.join(', ')}\nDifficulty: ${project.difficulty || 'Intermediate'}\nPrice: ${priceText}\nRating: ${project.rating || 'N/A'}\nAvailability: Published\nDocumentation: ${hasDoc ? 'Available' : 'Not Available yet'}`;
          
          fallbackAnswer = `### **${project.title}**\n\n- **Description:** ${project.description}\n- **Technologies:** ${project.technologies.join(', ')}\n- **Difficulty:** ${project.difficulty || 'Intermediate'}\n- **Price:** ${priceText}\n- **Rating:** ${project.rating || 'N/A'} ⭐\n- **Availability:** Published\n- **Documentation:** ${hasDoc ? 'Available' : 'Not Available yet'}`;

          contexts.push({
            id: project._id.toString(),
            title: project.title,
            source: 'Project',
            content: `Title: ${project.title}\nDescription: ${project.description}\nPrice: ${priceText}\nTechnologies: ${project.technologies.join(', ')}\nDifficulty: ${project.difficulty || 'Intermediate'}\nRating: ${project.rating || 'N/A'}\nDocumentation: ${hasDoc ? 'Available' : 'Not Available'}`,
            score: 1.0
          });
        } else {
          dbContext = `Project details query. No matching project found for query "${question}".`;
          fallbackAnswer = "I couldn't find that project in the marketplace.";
        }
        break;
      }

      case 'PROJECT_INSTALLATION': {
        const project = await this.resolveProjectFromContext(question, pastLogs);
        if (project) {
          // Query the KnowledgeBase for documentation
          const doc = await KnowledgeBase.findOne({
            $or: [
              { sourceId: project._id.toString() },
              { title: new RegExp(project.title, 'i') }
            ],
            content: /install|setup|run/i
          }).lean();

          if (doc) {
            dbContext = `Project found: ${project.title}. Installation documentation exists:\n${doc.content}`;
            fallbackAnswer = `Here are the installation steps for **${project.title}**:\n\n${doc.content}`;
            contexts.push({
              id: doc._id.toString(),
              title: doc.title,
              source: 'Documentation',
              content: doc.content,
              score: 1.0
            });
          } else {
            dbContext = `Project found: ${project.title}. No installation steps found in KnowledgeBase.`;
            fallbackAnswer = "I couldn't find installation documentation for this project yet.";
          }
        } else {
          dbContext = `Project installation query. No matching project found for query "${question}".`;
          fallbackAnswer = "I couldn't find installation documentation for this project yet.";
        }
        break;
      }

      case 'PROJECT_SEARCH': {
        // Extract technology / category keywords from the question
        const q = question.toLowerCase();
        const techKeywords = [
          'react', 'python', 'java', 'php', 'node', 'nodejs', 'flutter', 'mern',
          'blockchain', 'iot', 'django', 'laravel', 'spring', 'mysql', 'mongodb',
          'tensorflow', 'android', 'ai', 'ml', 'cloud', 'devops', 'cyber security',
          'data science', 'ui/ux', 'ui', 'ux', 'vue', 'angular', 'next'
        ];
        let matchedTech = '';
        for (const tk of techKeywords) {
          if (q.includes(tk)) {
            matchedTech = tk;
            break;
          }
        }

        if (!matchedTech) {
          const cleanTerms = q
            .replace(/\b(show|find|get|list|display|search|tell|me|about|what|are|the|available|give|projects|project|apps|app|systems|system|in|for|on|with|using|under|all|some|any)\b/gi, '')
            .trim();
          if (cleanTerms.length > 2) {
            matchedTech = cleanTerms;
          }
        }

        const allProjects = await Project.find({ status: 'Published' }).populate('category', 'name slug').lean();
        let matchingProjects = allProjects;

        if (matchedTech) {
          matchingProjects = allProjects.filter((p: any) => 
            p.technologies?.some((t: string) => t.toLowerCase().includes(matchedTech)) ||
            p.title?.toLowerCase().includes(matchedTech) ||
            p.description?.toLowerCase().includes(matchedTech) ||
            p.category?.name?.toLowerCase().includes(matchedTech) ||
            p.category?.slug?.toLowerCase().includes(matchedTech)
          );
        }

        // Check if the user is asking for the cheapest
        if (q.includes('cheapest') || q.includes('lowest price') || q.includes('least expensive') || q.includes('cheaper')) {
          if (matchingProjects.length > 0) {
            matchingProjects.sort((a, b) => (a.discountPrice ?? a.price) - (b.discountPrice ?? b.price));
            const cheapestProj = matchingProjects[0];
            const priceText = cheapestProj.discountPrice 
              ? `₹${cheapestProj.discountPrice} (Original: ₹${cheapestProj.price})` 
              : `₹${cheapestProj.price}`;
            
            dbContext = `Cheapest published project is: ${cheapestProj.title} costing ${priceText}`;
            fallbackAnswer = `The cheapest project in the marketplace is **${cheapestProj.title}**, which is currently listed at ${priceText}.`;
            
            contexts.push({
              id: cheapestProj._id.toString(),
              title: cheapestProj.title,
              source: 'Project',
              content: `Title: ${cheapestProj.title}\nPrice: ${priceText}\nTechnologies: ${cheapestProj.technologies.join(', ')}\nDifficulty: ${cheapestProj.difficulty}`,
              score: 1.0
            });
            break;
          }
        }

        if (matchingProjects.length > 0) {
          const techLabel = matchedTech ? matchedTech.toUpperCase() : 'marketplace';
          dbContext = `Found ${matchingProjects.length} matching published projects in database for "${techLabel}":\n` +
            matchingProjects.map((p: any) => `- ${p.title} (Price: ₹${p.price}, Tech: ${p.technologies.join(', ')})`).join('\n');
          
          fallbackAnswer = `I found ${matchingProjects.length} ${matchedTech ? matchedTech.toUpperCase() : ''} project${matchingProjects.length > 1 ? 's' : ''} currently available in the marketplace:\n\n` +
            matchingProjects.map((p: any, idx: number) => {
              const priceText = p.discountPrice ? `₹${p.discountPrice} (Discounted)` : `₹${p.price}`;
              return `${idx + 1}. **${p.title}**\n   - **Technologies:** ${p.technologies.join(', ')}\n   - **Difficulty:** ${p.difficulty || 'Intermediate'}\n   - **Price:** ${priceText}`;
            }).join('\n\n');

          matchingProjects.forEach((p: any) => {
            contexts.push({
              id: p._id.toString(),
              title: p.title,
              source: 'Project',
              content: `Title: ${p.title}\nPrice: ${p.discountPrice ? `₹${p.discountPrice}` : `₹${p.price}`}\nTechnologies: ${p.technologies.join(', ')}\nDifficulty: ${p.difficulty}`,
              score: 1.0
            });
          });
        } else {
          dbContext = `No matching published projects found in MongoDB database for "${matchedTech || 'requested'}".`;
          fallbackAnswer = `I couldn't find any ${matchedTech ? matchedTech.toUpperCase() : 'matching'} projects currently available in the marketplace.`;
        }
        break;
      }

      default:
        break;
    }

    return { dbContext, fallbackAnswer, contexts };
  }

  /**
   * Handle real-time database queries for Admin Chatbot
   */
  private static async handleAdminAnalyticsQuery(question: string): Promise<string | null> {
    const q = question.toLowerCase();

    // Today's & Monthly Revenue / Total Orders
    if (q.includes('revenue') || q.includes('sales') || q.includes('earned') || q.includes('order')) {
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);

      const monthStart = new Date();
      monthStart.setDate(1);
      monthStart.setHours(0, 0, 0, 0);

      const [todayOrders, monthOrders, totalOrdersCount, pendingOrders] = await Promise.all([
        Order.aggregate([
          {
            $match: {
              createdAt: { $gte: todayStart },
              paymentStatus: { $in: ['Completed', 'completed', 'Paid', 'paid'] },
            },
          },
          { $group: { _id: null, total: { $sum: '$totalAmount' }, count: { $sum: 1 } } },
        ]),
        Order.aggregate([
          {
            $match: {
              createdAt: { $gte: monthStart },
              paymentStatus: { $in: ['Completed', 'completed', 'Paid', 'paid'] },
            },
          },
          { $group: { _id: null, total: { $sum: '$totalAmount' }, count: { $sum: 1 } } },
        ]),
        Order.countDocuments({ paymentStatus: { $in: ['Completed', 'completed', 'Paid', 'paid'] } } as any),
        Order.countDocuments({ paymentStatus: { $in: ['Pending', 'pending', 'Processing', 'processing'] } } as any),
      ]);

      const todayRev = todayOrders[0]?.total || 0;
      const todayCount = todayOrders[0]?.count || 0;
      const monthRev = monthOrders[0]?.total || 0;
      const monthCount = monthOrders[0]?.count || 0;

      return (
        `### 📊 Real-Time Revenue & Orders Analytics\n\n` +
        `- **Today's Revenue:** \`₹${todayRev.toLocaleString('en-IN')}\` (${todayCount} orders today)\n` +
        `- **This Month's Revenue:** \`₹${monthRev.toLocaleString('en-IN')}\` (${monthCount} orders this month)\n` +
        `- **Total Completed Orders:** \`${totalOrdersCount}\` orders\n` +
        `- **Pending Orders:** \`${pendingOrders}\` orders awaiting fulfillment\n`
      );
    }

    // Total Students / User Growth
    if (q.includes('student') || q.includes('user') || q.includes('growth')) {
      const [totalStudents, totalUsers, newToday] = await Promise.all([
        User.countDocuments({ role: 'Student' }),
        User.countDocuments(),
        User.countDocuments({ createdAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) } }),
      ]);

      return (
        `### 👥 Student & User Growth Statistics\n\n` +
        `- **Total Registered Students:** \`${totalStudents}\` students\n` +
        `- **Total Platform Users:** \`${totalUsers}\` users\n` +
        `- **New Users Today:** \`${newToday}\` signups\n`
      );
    }

    // Top Selling Projects / Project Statistics
    if (q.includes('project') || q.includes('top selling') || q.includes('popular')) {
      const topProjects = await Project.find({ status: 'Published' })
        .sort({ purchaseCount: -1, views: -1 })
        .limit(5)
        .lean();
      let projectList = topProjects
        .map((p: any, i: number) => {
          const techs = Array.isArray(p.technologies) ? p.technologies.join(', ') : p.technologies || 'React/Node';
          return `${i + 1}. **${p.title}** - Price: \`₹${(p.discountPrice ?? p.price).toLocaleString('en-IN')}\` | Tech: \`${techs}\``;
        })
        .join('\n');

      return (
        `### 🏆 Top Performing Projects Analytics\n\n` +
        `${projectList || 'No published projects cataloged yet.'}\n`
      );
    }

    // Refund Requests
    if (q.includes('refund')) {
      const [pendingRefunds, totalRefunds] = await Promise.all([
        Refund.countDocuments({ status: 'pending' }),
        Refund.countDocuments()
      ]);

      return (
        `### 🔄 Refund Requests Statistics\n\n` +
        `- **Pending Refund Requests:** \`${pendingRefunds}\` requiring review\n` +
        `- **Total Lifetime Refunds Filed:** \`${totalRefunds}\` requests\n`
      );
    }

    // Coupons
    if (q.includes('coupon') || q.includes('discount')) {
      const activeCoupons = await Coupon.countDocuments({ isActive: true });
      return (
        `### 🏷️ Coupon Statistics\n\n` +
        `- **Active Discount Coupons:** \`${activeCoupons}\` valid coupons in circulation\n`
      );
    }

    return null;
  }

  /**
   * Fetch chat history for user/session
   */
  public static async getHistory(sessionId: string, userId?: string) {
    const filter: any = {};
    if (userId) {
      filter.userId = new mongoose.Types.ObjectId(userId);
    } else if (sessionId) {
      filter.sessionId = sessionId;
    }
    return await ChatHistory.find(filter).sort({ createdAt: 1 }).limit(50).lean();
  }

  /**
   * Delete chat history for session
   */
  public static async clearHistory(sessionId: string, userId?: string) {
    const filter: any = {};
    if (userId) {
      filter.userId = new mongoose.Types.ObjectId(userId);
    } else if (sessionId) {
      filter.sessionId = sessionId;
    }
    await ChatHistory.deleteMany(filter);
    return true;
  }

  /**
   * Record Feedback (like/dislike)
   */
  public static async recordFeedback(historyId: string, rating: 'like' | 'dislike', feedbackText?: string) {
    return await ChatHistory.findByIdAndUpdate(
      historyId,
      { rating, feedbackText },
      { new: true }
    );
  }
}
