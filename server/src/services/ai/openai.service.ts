export class OpenAIService {
  private static getApiKey(): string {
    return process.env.OPENAI_API_KEY || '';
  }

  /**
   * Generate completion using OpenAI API
   */
  static async generateCompletion(
    prompt: string,
    systemMessage: string = 'You are an AI assistant for CodeCraft Projects Marketplace.'
  ): Promise<{ text: string; tokensUsed: number }> {
    const apiKey = this.getApiKey();
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY is missing or not configured');
    }

    const endpoint = 'https://api.openai.com/v1/chat/completions';

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemMessage },
          { role: 'user', content: prompt },
        ],
        temperature: 0.7,
        max_tokens: 2500,
      }),
    });

    if (!response.ok) {
      const errorData: any = await response.json().catch(() => ({}));
      const msg = errorData?.error?.message || `OpenAI API Error: ${response.statusText}`;
      throw new Error(msg);
    }

    const data: any = await response.json();
    const text = data.choices?.[0]?.message?.content || '';
    const tokensUsed = data.usage?.total_tokens || 0;

    return { text: text.trim(), tokensUsed };
  }
}
