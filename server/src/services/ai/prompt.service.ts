export class PromptService {
  /**
   * Build prompt for generating project description & short description
   */
  static buildDescriptionPrompt(title: string, technologies: string[] = [], rawDetails: string = '') {
    return `Generate a comprehensive, professional project listing description for a marketplace project titled "${title}".
Tech Stack: ${technologies.join(', ') || 'Modern Stack'}
Additional context: ${rawDetails}

Return JSON strictly in this format:
{
  "shortDescription": "2-3 concise punchy sentences summarizing value proposition",
  "description": "Detailed markdown description covering Overview, Architecture, Target Audience, and Key Value Points"
}`;
  }

  /**
   * Build prompt for project summary
   */
  static buildSummaryPrompt(title: string, description: string = '') {
    return `Create an executive summary and highlights for the project "${title}".
Description context: ${description}

Return JSON strictly in this format:
{
  "summary": "1-2 paragraph executive summary",
  "highlights": ["Highlight 1", "Highlight 2", "Highlight 3", "Highlight 4"],
  "learningOutcomes": ["Outcome 1", "Outcome 2", "Outcome 3"],
  "skillsCovered": ["Skill 1", "Skill 2", "Skill 3"]
}`;
  }

  /**
   * Build prompt for README.md generator
   */
  static buildReadmePrompt(title: string, technologies: string[] = [], description: string = '') {
    return `Generate a full production-ready GitHub README.md for project titled "${title}".
Technologies: ${technologies.join(', ')}
Context: ${description}

Include:
- Project Title & Badges
- Overview
- Features List
- Tech Stack Breakdown
- Project Folder Structure Tree
- Prerequisites & Installation Steps
- Usage Instructions
- API Endpoints Table
- License & Author Notice

Return ONLY the raw README.md markdown text without json wrappers.`;
  }

  /**
   * Build prompt for SEO metadata
   */
  static buildSeoPrompt(title: string, shortDescription: string = '', category: string = '') {
    return `Generate high-ranking SEO metadata for a software marketplace project titled "${title}".
Category: ${category}
Context: ${shortDescription}

Return JSON strictly in this format:
{
  "seoTitle": "Optimized Title (max 60 chars)",
  "seoDescription": "Compelling Meta Description (140-160 chars)",
  "seoKeywords": ["keyword1", "keyword2", "keyword3", "keyword4", "keyword5"],
  "ogTitle": "Social Open Graph Title",
  "ogDescription": "Open Graph Description",
  "twitterCard": "summary_large_image"
}`;
  }

  /**
   * Build prompt for Smart Tags Generator (10-30 tags)
   */
  static buildTagsPrompt(title: string, technologies: string[] = [], category: string = '') {
    return `Generate between 10 to 30 relevant search tags for project "${title}".
Category: ${category}
Technologies: ${technologies.join(', ')}

Return JSON strictly in this format:
{
  "tags": ["Tag1", "Tag2", "Tag3", "Tag4", "Tag5", "Tag6", "Tag7", "Tag8", "Tag9", "Tag10", "Tag11", "Tag12", "Tag13", "Tag14", "Tag15"]
}`;
  }

  /**
   * Build prompt for Category & Difficulty Detection
   */
  static buildCategoryPrompt(title: string, technologies: string[] = [], description: string = '') {
    return `Analyze the project "${title}" with tech stack [${technologies.join(', ')}] and classify its category and difficulty level.
Context: ${description}

Classify Difficulty as one of: ["Beginner", "Intermediate", "Advanced", "Enterprise"]

Return JSON strictly in this format:
{
  "category": "Web Development / AI & Machine Learning / Mobile App / Cloud & DevOps / Fullstack MERN / Data Science",
  "subCategory": "Admin Dashboards / E-Commerce / SaaS Platform / REST API / Neural Networks",
  "difficulty": "Beginner / Intermediate / Advanced / Enterprise",
  "reasoning": "Brief explanation of classification"
}`;
  }

  /**
   * Build prompt for Tech Stack Breakdown
   */
  static buildTechStackPrompt(title: string, rawInput: string = '') {
    return `Analyze and detect the complete technology stack components for project "${title}".
Input: ${rawInput}

Detect specific items across:
Frontend Frameworks (React, Vue, Angular, Next.js, Svelte)
Backend Frameworks (Node.js, Express, NestJS, Python, FastAPI, Django, Java, Spring Boot, PHP, Laravel)
Databases (MongoDB, PostgreSQL, MySQL, Redis, Firebase)
Tools & Cloud (Docker, Kubernetes, AWS, Azure, Tailwind CSS, TypeScript)

Return JSON strictly in this format:
{
  "technologies": ["React", "TypeScript", "Node.js", "Express", "MongoDB", "Tailwind CSS"],
  "programmingLanguage": ["TypeScript", "JavaScript"],
  "frameworks": ["React", "Express"],
  "database": ["MongoDB"],
  "cloudPlatform": ["AWS"],
  "tools": ["Docker", "Tailwind CSS"]
}`;
  }

  /**
   * Build prompt for Features & Requirements
   */
  static buildFeaturesPrompt(title: string, technologies: string[] = [], rawDetails: string = '') {
    return `Generate detailed features, requirements, and future scope for project "${title}".
Tech: ${technologies.join(', ')}
Details: ${rawDetails}

Return JSON strictly in this format:
{
  "features": ["Authentication & JWT Authorization", "Interactive Dashboard Analytics", "Role-Based Access Control", "Responsive Glassmorphism UI", "RESTful API Integration"],
  "requirements": ["Node.js v18+", "MongoDB v6+", "npm / yarn package manager"],
  "futureScope": ["Mobile App Integration via Flutter", "AI Predictive Analytics Module", "Multi-Tenant Support"],
  "faqs": [
    { "question": "Is full source code included?", "answer": "Yes, complete clean source code with zip archive and database seed files is included." },
    { "question": "How do I set up this project locally?", "answer": "Follow the step-by-step setup guide provided in the README.md file." }
  ]
}`;
  }

  /**
   * Build prompt for Documentation Summary
   */
  static buildDocumentationPrompt(title: string, technologies: string[] = []) {
    return `Generate complete architecture and documentation summary for project "${title}".
Tech Stack: ${technologies.join(', ')}

Return JSON strictly in this format:
{
  "apiDocumentationSummary": "Clean RESTful API endpoints structure using Express and TypeScript with standard HTTP status codes and JSON payloads.",
  "databaseSummary": "Normalized MongoDB document schema with indexed collections for fast query execution.",
  "architectureSummary": "Decoupled MVC client-server architecture with Redis caching tier and JWT security layer.",
  "deploymentNotes": "Dockerized containerization ready for AWS EC2, Vercel, Render, or Railway deployment.",
  "changelogTemplate": "## [1.0.0] - Initial Production Release\\n- Added Core Authentication\\n- Integrated AI Search & Recommendation Engine\\n- Added Admin Management Portal"
}`;
  }

  /**
   * Build prompt for Complete All-in-One Generation
   */
  static buildCompletePrompt(title: string, technologies: string[] = [], category: string = '', details: string = '') {
    return `Generate a COMPLETE high-quality project listing package for a marketplace project titled "${title}".
Category: ${category}
Technologies: ${technologies.join(', ')}
Additional details: ${details}

Return JSON strictly in this format:
{
  "title": "${title}",
  "shortDescription": "High-performance production ready application built with modern architecture.",
  "description": "Comprehensive project overview covering features, user workflows, and tech stack details.",
  "category": "${category || 'Web Development'}",
  "subCategory": "Fullstack SaaS Application",
  "difficulty": "Intermediate",
  "technologies": ["${technologies.join('", "') || 'React", "Node.js", "TypeScript", "MongoDB'}"],
  "features": ["User Authentication & Security", "Dynamic Dashboard", "MongoDB Database Schema", "Responsive UI"],
  "requirements": ["Node.js v18+", "MongoDB", "npm"],
  "seoTitle": "${title} - Production Ready Project Source Code",
  "seoDescription": "Download complete source code for ${title}. Production ready code with documentation.",
  "seoKeywords": ["${title.toLowerCase()}", "source code", "mern stack", "react project"],
  "tags": ["React", "TypeScript", "Node.js", "MongoDB", "Dashboard", "Fullstack", "Admin", "API"],
  "readme": "# ${title}\\n\\nProduction Ready CodeCraft Marketplace Project.",
  "learningOutcomes": ["Fullstack State Management", "REST API Design", "Database Indexing"],
  "skillsCovered": ["React", "TypeScript", "Node.js", "MongoDB Security"],
  "faqs": [{ "question": "What is included?", "answer": "Full source code, setup documentation, and database seeds." }]
}`;
  }
}
