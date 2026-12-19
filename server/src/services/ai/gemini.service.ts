export class GeminiService {
  private static getApiKey(): string {
    return process.env.GEMINI_API_KEY || '';
  }

  /**
   * Generate content using Google Gemini API
   */
  static async generateCompletion(
    prompt: string,
    systemInstruction: string = 'You are an AI assistant for CodeCraft Projects Marketplace.'
  ): Promise<{ text: string; tokensUsed: number }> {
    const apiKey = this.getApiKey();
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is missing or not configured');
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

    const fullPrompt = `${systemInstruction}\n\nUser Request:\n${prompt}`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: fullPrompt }],
          },
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2500,
        },
      }),
    });

    if (!response.ok) {
      const errorData: any = await response.json().catch(() => ({}));
      const msg = errorData?.error?.message || `Gemini API Error: ${response.statusText}`;
      throw new Error(msg);
    }

    const data: any = await response.json();
    const candidates = data.candidates || [];
    const text = candidates[0]?.content?.parts?.[0]?.text || '';
    const tokensUsed = data.usageMetadata?.totalTokenCount || 0;

    return { text: text.trim(), tokensUsed };
  }
}
