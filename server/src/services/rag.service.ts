import { VectorService, VectorSearchResult } from './vector.service';
import { LangChainService, ChatMessage } from './langchain.service';
import { AIService } from './ai/ai.service';
import { OpenAIService } from './ai/openai.service';
import { GeminiService } from './ai/gemini.service';

export interface RAGResponse {
  answer: string;
  contexts: Array<{ id: string; title: string; source: string; content: string; score: number }>;
  provider: string;
  tokensUsed: number;
}

export class RAGService {
  /**
   * Main RAG Query Processor
   */
  public static async executeQuery(
    question: string,
    history: ChatMessage[] = [],
    role: 'student' | 'admin' | 'super_admin' = 'student',
    category?: string,
    dbContext?: string,
    fallbackAnswer?: string,
    dbContexts: VectorSearchResult[] = []
  ): Promise<RAGResponse> {
    // 1. Context Retrieval
    let contexts: VectorSearchResult[] = [];

    // If specific database contexts are provided (e.g. from MongoDB live project query), use them exclusively
    if (dbContexts && dbContexts.length > 0) {
      contexts = [...dbContexts];
    } else if (dbContext) {
      contexts = [{
        id: 'database_query',
        title: 'Real-time Database Context',
        source: 'Database',
        content: dbContext,
        score: 1.0,
      }];
    } else {
      // General platform knowledge retrieval via Vector Search
      contexts = await VectorService.search(question, 5, category);
      // Filter out Welcome/Greeting documents for non-greetings to prevent polluting context
      if (!/greeting/i.test(question) && !/hi|hello|hey|yo|greetings/i.test(question) && !/good\s+(morning|afternoon|evening)/i.test(question)) {
        contexts = contexts.filter(c => !c.title.toLowerCase().includes('welcome') && c.source !== 'Welcome');
      }
    }

    // 2. LangChain Prompt Formatting
    const { systemPrompt, fullPrompt } = LangChainService.buildPrompt(question, contexts, history, role);

    // 3. AI Execution with configured Provider
    let answerText = '';
    let provider = process.env.AI_PROVIDER || 'gemini';
    let tokensUsed = 120;

    try {
      if (provider.toLowerCase() === 'openai' && process.env.OPENAI_API_KEY) {
        const res = await OpenAIService.generateCompletion(fullPrompt);
        answerText = res.text;
        tokensUsed = res.tokensUsed || 150;
      } else if (process.env.GEMINI_API_KEY) {
        const res = await GeminiService.generateCompletion(fullPrompt);
        answerText = res.text;
        tokensUsed = res.tokensUsed || 120;
        provider = 'gemini';
      } else {
        // Fallback intelligent RAG synthesis without external API key
        answerText = fallbackAnswer || this.generateSmartFallback(question, contexts, role);
        provider = 'local-rag-synthesizer';
      }
    } catch (err) {
      console.error('[Chatbot] LLM request failed:', err);
      // Return a proper error message when API call fails
      answerText = "I'm having trouble generating a response right now. Please try again shortly.";
      provider = 'fallback-synthesizer';
    }

    return {
      answer: answerText,
      contexts,
      provider,
      tokensUsed,
    };
  }

  private static generateSmartFallback(
    question: string,
    contexts: Array<{ id: string; title: string; source: string; content: string; score: number }>,
    role: string
  ): string {
    const qLower = question.toLowerCase();

    if (contexts.length > 0) {
      const primary = contexts[0];
      return (
        `### ${primary.title}\n\n` +
        `${primary.content}\n\n` +
        `> *Source: ${primary.source} (Relevance Score: ${Math.round(primary.score * 100)}%)*\n\n` +
        `If you need step-by-step assistance, feel free to ask about specific installation commands, refund requests, or payment troubleshooting!`
      );
    }

    if (qLower.includes('refund')) {
      return (
        `### Refund Policy Information\n\n` +
        `CodeCraft offers a **14-day 100% money-back guarantee** on all purchased projects if there are technical defects or missing source files.\n\n` +
        `**To request a refund:**\n` +
        `1. Navigate to **Student Dashboard -> Refunds**.\n` +
        `2. Select the order and submit your refund reason.\n` +
        `3. Our support team will process it within 24-48 hours.`
      );
    }

    if (qLower.includes('download') || qLower.includes('install')) {
      return (
        `### Project Download & Setup Help\n\n` +
        `After completing your purchase, your project source files (ZIP) and documentation are immediately available in **Student Portal -> My Downloads**.\n\n` +
        `\`\`\`bash\n# Standard Setup Commands\ncd project-folder\nnpm install\nnpm run dev\n\`\`\`\n\n` +
        `Let me know if you run into any dependency or version conflicts!`
      );
    }

    return (
      `I couldn't find that information in the CodeCraft knowledge base or marketplace data. Would you like me to help you find a project instead?`
    );
  }
}
