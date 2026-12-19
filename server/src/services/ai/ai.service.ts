import { OpenAIService } from './openai.service';
import { GeminiService } from './gemini.service';
import { PromptService } from './prompt.service';
import { AIPromptHistory } from '../../models/aiPromptHistory.model';
import { cacheService } from '../cache.service';
import crypto from 'crypto';

export class AIService {
  /**
   * Determine active AI Provider based on .env config & available API keys
   */
  private static getActiveProvider(): 'gemini' | 'openai' | 'fallback' {
    const configuredProvider = (process.env.AI_PROVIDER || '').toLowerCase();

    if (configuredProvider === 'openai' && process.env.OPENAI_API_KEY) {
      return 'openai';
    }
    if (configuredProvider === 'gemini' && process.env.GEMINI_API_KEY) {
      return 'gemini';
    }

    // Auto-detect based on available keys
    if (process.env.GEMINI_API_KEY) return 'gemini';
    if (process.env.OPENAI_API_KEY) return 'openai';

    return 'fallback';
  }

  /**
   * Core dispatcher: executes prompt via provider with Redis cache & DB logging
   */
  private static async executeAIGeneration(
    adminId: string,
    actionType: string,
    prompt: string,
    fallbackGenerator: () => any,
    projectId?: string
  ): Promise<{ data: any; provider: string; cached: boolean }> {
    // 1. Check Redis Cache
    const cacheHash = crypto.createHash('md5').update(`${actionType}:${prompt}`).digest('hex');
    const cacheKey = `ai:${actionType}:${cacheHash}`;
    
    const cachedData = await cacheService.get<any>(cacheKey);
    if (cachedData) {
      return { data: cachedData, provider: 'cache', cached: true };
    }

    const provider = this.getActiveProvider();
    let resultText = '';
    let tokensUsed = 0;
    let usedProvider = provider;

    // 2. Execute via configured provider with automatic graceful fallback
    try {
      if (provider === 'gemini') {
        const res = await GeminiService.generateCompletion(prompt);
        resultText = res.text;
        tokensUsed = res.tokensUsed;
      } else if (provider === 'openai') {
        const res = await OpenAIService.generateCompletion(prompt);
        resultText = res.text;
        tokensUsed = res.tokensUsed;
      } else {
        // Rule-based fallback generator
        const fallbackRes = fallbackGenerator();
        resultText = typeof fallbackRes === 'string' ? fallbackRes : JSON.stringify(fallbackRes, null, 2);
        usedProvider = 'fallback';
      }
    } catch (err: any) {
      console.warn(`[AIService] ${provider} API error: ${err.message}. Falling back to Rule Generator.`);
      const fallbackRes = fallbackGenerator();
      resultText = typeof fallbackRes === 'string' ? fallbackRes : JSON.stringify(fallbackRes, null, 2);
      usedProvider = 'fallback';
    }

    // 3. Parse JSON or text output
    let parsedOutput: any = resultText;
    try {
      if (resultText.trim().startsWith('{') || resultText.trim().startsWith('[')) {
        parsedOutput = JSON.parse(resultText);
      } else if (resultText.includes('```json')) {
        const jsonMatch = resultText.match(/```json\s*([\s\S]*?)\s*```/);
        if (jsonMatch && jsonMatch[1]) {
          parsedOutput = JSON.parse(jsonMatch[1]);
        }
      }
    } catch (e) {
      // Keep as raw text if not JSON
      parsedOutput = resultText;
    }

    // 4. Store in Redis Cache (1 hour TTL)
    await cacheService.set(cacheKey, parsedOutput, 3600);

    // 5. Persist log in AIPromptHistory collection
    if (adminId) {
      AIPromptHistory.create({
        admin: adminId,
        project: projectId || undefined,
        prompt: prompt.slice(0, 1000),

        response: typeof parsedOutput === 'string' ? parsedOutput.slice(0, 2000) : JSON.stringify(parsedOutput).slice(0, 2000),
        provider: usedProvider,
        actionType,
        tokensUsed,
        createdAt: new Date(),
      }).catch((e) => console.error('[AIService] Failed to log prompt history:', e));
    }

    return { data: parsedOutput, provider: usedProvider, cached: false };
  }

  /**
   * Generate Project Description & Short Description
   */
  static async generateDescription(
    adminId: string,
    params: { title: string; technologies?: string[]; rawDetails?: string; projectId?: string }
  ) {
    const { title, technologies = [], rawDetails = '', projectId } = params;
    const prompt = PromptService.buildDescriptionPrompt(title, technologies, rawDetails);

    const fallback = () => ({
      shortDescription: `Production-ready ${title} built with ${technologies.join(', ') || 'modern fullstack architecture'}. Features clean codebase, modular structure, and comprehensive setup documentation.`,
      description: `### Overview\n${title} is a state-of-the-art web application designed for high performance and scalability.\n\n### Key Features\n- Modern responsive UI designed with Tailwind CSS.\n- Secure RESTful APIs with JWT authentication.\n- Modular MongoDB database schema with performance indexing.\n\n### Target Audience\nDevelopers, students, and startups seeking a production-ready codebase.`,
    });

    return this.executeAIGeneration(adminId, 'description', prompt, fallback, projectId);
  }

  /**
   * Generate Project Summary, Highlights & Learning Outcomes
   */
  static async generateSummary(
    adminId: string,
    params: { title: string; description?: string; projectId?: string }
  ) {
    const { title, description = '', projectId } = params;
    const prompt = PromptService.buildSummaryPrompt(title, description);

    const fallback = () => ({
      summary: `${title} offers an end-to-end fullstack solution emphasizing performance, security, and developer ergonomics.`,
      highlights: [
        'Production ready fullstack architecture',
        'Built-in authentication and role-based access control',
        'Responsive mobile-first glassmorphism design',
        'Includes database setup scripts and API documentation',
      ],
      learningOutcomes: [
        'Mastering enterprise fullstack state management',
        'Building scalable REST APIs with Express & TypeScript',
        'Optimizing MongoDB collections and indexing strategies',
      ],
      skillsCovered: ['React', 'TypeScript', 'Node.js', 'MongoDB', 'REST APIs', 'Tailwind CSS'],
    });

    return this.executeAIGeneration(adminId, 'summary', prompt, fallback, projectId);
  }

  /**
   * Generate README.md Markdown
   */
  static async generateReadme(
    adminId: string,
    params: { title: string; technologies?: string[]; description?: string; projectId?: string }
  ) {
    const { title, technologies = [], description = '', projectId } = params;
    const prompt = PromptService.buildReadmePrompt(title, technologies, description);

    const fallback = () => `# ${title}

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![CodeCraft Marketplace](https://img.shields.io/badge/CodeCraft-Verified%20Project-blue)](https://codecraftprojects.com)

## Overview
${title} is a complete, production-ready software project built with ${technologies.join(', ') || 'modern fullstack tools'}.

## Features
- **Authentication**: JWT auth with cookie storage & role protection.
- **Dashboard**: Real-time interactive UI with dark mode support.
- **Database Integration**: Indexed MongoDB collection models.
- **API Architecture**: Structured Express routes & TypeScript controllers.

## Tech Stack
${technologies.map((t) => `- **${t}**`).join('\n') || '- React\n- TypeScript\n- Node.js\n- MongoDB'}

## Folder Structure
\`\`\`
${title.toLowerCase().replace(/\s+/g, '-')}/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── api/
├── server/
│   ├── src/
│   │   ├── controllers/
│   │   ├── models/
│   │   └── routes/
└── README.md
\`\`\`

## Installation & Setup
1. **Clone repository**:
   \`\`\`bash
   git clone https://github.com/codecraft/${title.toLowerCase().replace(/\s+/g, '-')}.git
   cd ${title.toLowerCase().replace(/\s+/g, '-')}
   \`\`\`
2. **Install Server Dependencies**:
   \`\`\`bash
   cd server
   npm install
   npm run dev
   \`\`\`
3. **Install Client Dependencies**:
   \`\`\`bash
   cd ../client
   npm install
   npm run dev
   \`\`\`

## License
Distributed under the MIT License. See \`LICENSE\` for more information.
`;

    return this.executeAIGeneration(adminId, 'readme', prompt, fallback, projectId);
  }

  /**
   * Generate SEO Metadata
   */
  static async generateSeo(
    adminId: string,
    params: { title: string; shortDescription?: string; category?: string; projectId?: string }
  ) {
    const { title, shortDescription = '', category = '', projectId } = params;
    const prompt = PromptService.buildSeoPrompt(title, shortDescription, category);

    const fallback = () => ({
      seoTitle: `${title} - Full Source Code & Project Listing | CodeCraft`,
      seoDescription: `Download production-ready source code for ${title}. Complete project with React, TypeScript, Express, and MongoDB.`,
      seoKeywords: [
        title.toLowerCase(),
        'react project',
        'typescript source code',
        'fullstack project',
        'mern stack project',
        'codecraft marketplace',
      ],
      ogTitle: `${title} | CodeCraft Marketplace`,
      ogDescription: `Get instant access to ${title} source code, database scripts, and complete setup guide.`,
      twitterCard: 'summary_large_image',
    });

    return this.executeAIGeneration(adminId, 'seo', prompt, fallback, projectId);
  }

  /**
   * Generate Smart Tags (10-30 tags)
   */
  static async generateTags(
    adminId: string,
    params: { title: string; technologies?: string[]; category?: string; projectId?: string }
  ) {
    const { title, technologies = [], category = '', projectId } = params;
    const prompt = PromptService.buildTagsPrompt(title, technologies, category);

    const fallback = () => {
      const baseTags = [
        'React',
        'TypeScript',
        'Node.js',
        'MongoDB',
        'Express',
        'Fullstack',
        'MERN',
        'Dashboard',
        'Admin',
        'Tailwind',
        'REST API',
        'JWT',
        'Web App',
        'Source Code',
        'CodeCraft',
      ];
      technologies.forEach((t) => {
        if (!baseTags.includes(t)) baseTags.push(t);
      });
      if (category && !baseTags.includes(category)) baseTags.push(category);
      return { tags: Array.from(new Set(baseTags)).slice(0, 25) };
    };

    return this.executeAIGeneration(adminId, 'tags', prompt, fallback, projectId);
  }

  /**
   * Detect Category, Sub-Category & Difficulty
   */
  static async generateCategory(
    adminId: string,
    params: { title: string; technologies?: string[]; description?: string; projectId?: string }
  ) {
    const { title, technologies = [], description = '', projectId } = params;
    const prompt = PromptService.buildCategoryPrompt(title, technologies, description);

    const fallback = () => ({
      category: 'Web Development',
      subCategory: 'Fullstack Applications',
      difficulty: 'Intermediate',
      reasoning: 'Classified based on multi-tier architecture with state management and database integration.',
    });

    return this.executeAIGeneration(adminId, 'category', prompt, fallback, projectId);
  }

  /**
   * Detect Tech Stack Components
   */
  static async generateTechStack(
    adminId: string,
    params: { title: string; rawInput?: string; projectId?: string }
  ) {
    const { title, rawInput = '', projectId } = params;
    const prompt = PromptService.buildTechStackPrompt(title, rawInput);

    const fallback = () => ({
      technologies: ['React', 'TypeScript', 'Node.js', 'Express', 'MongoDB', 'Tailwind CSS', 'Redis'],
      programmingLanguage: ['TypeScript', 'JavaScript'],
      frameworks: ['React', 'Express'],
      database: ['MongoDB', 'Redis'],
      cloudPlatform: ['AWS'],
      tools: ['Docker', 'Vite'],
    });

    return this.executeAIGeneration(adminId, 'techstack', prompt, fallback, projectId);
  }

  /**
   * Generate Features & Requirements List
   */
  static async generateFeatures(
    adminId: string,
    params: { title: string; technologies?: string[]; rawDetails?: string; projectId?: string }
  ) {
    const { title, technologies = [], rawDetails = '', projectId } = params;
    const prompt = PromptService.buildFeaturesPrompt(title, technologies, rawDetails);

    const fallback = () => ({
      features: [
        'JWT-based secure authentication & session management',
        'Responsive dark/light glassmorphic UI layout',
        'MongoDB document schema with indexed queries',
        'Redis caching tier for lightning-fast performance',
        'Role-Based Access Control (Student / Admin / Super Admin)',
        'Full REST API specification with TypeScript type safety',
      ],
      requirements: [
        'Node.js v18.0.0 or higher',
        'MongoDB v6.0+',
        'Redis Server (Optional, supported with in-memory fallback)',
        'npm v9+ or yarn v1.22+',
      ],
      futureScope: [
        'Mobile app support with React Native / Flutter',
        'AI automated analytics dashboard',
        'Multi-language i18n support',
      ],
      faqs: [
        {
          question: 'What is included in the project package?',
          answer: 'You get full source code for client and server, database seed scripts, setup guides, and documentation.',
        },
        {
          question: 'Can I customize this project for commercial use?',
          answer: 'Yes, CodeCraft projects come with complete source code access allowing customization for academic or commercial use.',
        },
      ],
    });

    return this.executeAIGeneration(adminId, 'features', prompt, fallback, projectId);
  }

  /**
   * Generate Architecture & Documentation Outline
   */
  static async generateDocumentation(
    adminId: string,
    params: { title: string; technologies?: string[]; projectId?: string }
  ) {
    const { title, technologies = [], projectId } = params;
    const prompt = PromptService.buildDocumentationPrompt(title, technologies);

    const fallback = () => ({
      apiDocumentationSummary: 'Clean Express REST API architecture organized into controllers, services, and route middleware.',
      databaseSummary: 'MongoDB Mongoose schema models with indexes on key lookup fields (slug, status, student, category).',
      architectureSummary: 'Decoupled Client-Server MVC architecture with React TypeScript frontend and Node/Express backend.',
      deploymentNotes: 'Includes Docker configuration files and Nginx reverse proxy configuration for seamless cloud deployment.',
      changelogTemplate: `## [1.0.0] - ${new Date().toISOString().split('T')[0]}\n- Initial production release of ${title}\n- Added authentication & database schemas\n- Added documentation & deployment scripts`,
    });

    return this.executeAIGeneration(adminId, 'documentation', prompt, fallback, projectId);
  }

  /**
   * All-in-One Complete Project Intelligence Generator
   */
  static async generateCompletePackage(
    adminId: string,
    params: { title: string; technologies?: string[]; category?: string; details?: string; projectId?: string }
  ) {
    const { title, technologies = [], category = '', details = '', projectId } = params;
    const prompt = PromptService.buildCompletePrompt(title, technologies, category, details);

    const fallback = () => ({
      title,
      shortDescription: `Production-ready ${title} fullstack project built with ${technologies.join(', ') || 'React, TypeScript, Node.js and MongoDB'}. Includes complete source code and setup documentation.`,
      description: `### Overview\n${title} is an enterprise-grade application designed with modern web standards.\n\n### Key Highlights\n- End-to-end fullstack implementation with clean architecture.\n- Fully responsive glassmorphism dark-mode UI.\n- Integrated database schemas, authentication, and API endpoints.`,
      category: category || 'Web Development',
      subCategory: 'Fullstack Web Applications',
      difficulty: 'Intermediate',
      technologies: technologies.length > 0 ? technologies : ['React', 'TypeScript', 'Node.js', 'Express', 'MongoDB', 'Tailwind CSS'],
      features: [
        'Secure JWT Authentication with Cookie Storage',
        'Interactive Student & Admin Dashboard Panels',
        'MongoDB Database Schema with Performance Indexes',
        'Redis Caching Tier with Fallback Handling',
        'Responsive Modern Glassmorphism Aesthetic',
      ],
      requirements: ['Node.js v18+', 'MongoDB v6+', 'npm or yarn'],
      seoTitle: `${title} - Full Source Code & Project Listing | CodeCraft`,
      seoDescription: `Download full source code for ${title}. Complete project with React, TypeScript, Express, and MongoDB.`,
      seoKeywords: [title.toLowerCase(), 'fullstack project', 'react project', 'source code', 'mern stack'],
      tags: ['React', 'TypeScript', 'Node.js', 'Express', 'MongoDB', 'Tailwind', 'Fullstack', 'Dashboard', 'Admin', 'API'],
      learningOutcomes: [
        'Building scalable REST APIs with Express & TypeScript',
        'Designing modular React interfaces with Tailwind CSS',
        'Managing authentication security & session cookies',
      ],
      skillsCovered: ['React', 'TypeScript', 'Node.js', 'MongoDB', 'RESTful API', 'Tailwind CSS'],
      faqs: [
        {
          question: 'Does this include full source code?',
          answer: 'Yes, full source code for client and server along with database seeds and setup instructions is included.',
        },
      ],
    });

    return this.executeAIGeneration(adminId, 'complete', prompt, fallback, projectId);
  }

  /**
   * Get Admin AI Prompt Generation History
   */
  static async getHistory(adminId: string, limit = 20) {
    if (!adminId) return [];

    return AIPromptHistory.find({ admin: adminId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('project', 'title slug')
      .lean();
  }
}
