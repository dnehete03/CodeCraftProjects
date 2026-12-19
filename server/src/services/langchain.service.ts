import { VectorSearchResult } from './vector.service';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export class LangChainService {
  /**
   * Builds prompt templates with context injection and system instructions
   */
  public static buildPrompt(
    question: string,
    contexts: VectorSearchResult[],
    history: ChatMessage[] = [],
    role: 'student' | 'admin' | 'super_admin' = 'student'
  ): { systemPrompt: string; fullPrompt: string } {
    let contextText = '';
    contexts.forEach((c, idx) => {
      contextText += `\n[Doc ${idx + 1}] (${c.source}): ${c.title}\n${c.content}\n`;
    });

    let historyText = '';
    if (history.length > 0) {
      const recent = history.slice(-6); // last 3 turns
      recent.forEach((m) => {
        historyText += `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}\n`;
      });
    }

    const systemPrompt = 
      role === 'admin' || role === 'super_admin'
        ? `You are CodeCraft Admin AI Assistant. You have access to business analytics, orders, revenue, user counts, and knowledge base details. Provide clear, professional, structured summaries with markdown formatting, metrics, bullet points, and code snippets when helpful.\n\nIMPORTANT: When database context (source: Database) is present, use it as the absolute source of truth for business metrics and live data. Never guess or hallucinate any numbers.`
        : `You are CodeCraft Student AI Assistant. You provide helpful guidance on projects, technologies, installation steps, download/purchase help, refund policy, and technical coding concepts. Format your answers clearly using markdown, code blocks, bold headings, and lists.\n\nIMPORTANT RULES FOR MARKETPLACE PROJECTS:\n1. Use the retrieved Database records (source: Database / source: Project) as the absolute single source of truth for marketplace projects, prices, availability, purchases, downloads, orders, and refund policy.\n2. NEVER hallucinate, invent, or assume projects that are not present in the database context. If the database context indicates 0 projects were found for a technology or category, you must state: "I couldn't find any [topic] projects currently available in the marketplace."\n3. If 1 project is found, describe ONLY that 1 project.\n4. If user asks about their purchases, downloads, orders, payment status, or wishlist, only refer to their retrieved database records.`;

    const fullPrompt = 
      `${systemPrompt}\n\n` +
      `=== RETRIEVED KNOWLEDGE CONTEXT ===\n` +
      `${contextText || 'No specific document context found.'}\n\n` +
      `=== RECENT CONVERSATION MEMORY ===\n` +
      `${historyText || 'New Session'}\n\n` +
      `=== CURRENT QUESTION ===\n` +
      `${question}\n\n` +
      `=== ANSWER ===`;

    return { systemPrompt, fullPrompt };
  }
}
