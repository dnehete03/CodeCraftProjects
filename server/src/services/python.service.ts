import axios from 'axios';

export class PythonService {
  private static get baseUrl(): string {
    return process.env.PYTHON_SERVICE_URL || 'http://localhost:8000';
  }

  public static async isHealthy(): Promise<boolean> {
    try {
      const response = await axios.get(`${this.baseUrl}/health`, { timeout: 2000 });
      return response.status === 200 && response.data.status === 'healthy';
    } catch (error) {
      return false;
    }
  }

  public static async generateEmbedding(text: string): Promise<number[]> {
    try {
      const response = await axios.post(`${this.baseUrl}/embeddings/generate`, { text }, { timeout: 4000 });
      return response.data.embedding;
    } catch (error) {
      // Fallback pseudo vector
      return new Array(384).fill(0).map((_, i) => Math.sin(i + text.length) * 0.1);
    }
  }

  public static async storeDocuments(documents: Array<{ id: string; content: string; metadata?: any }>): Promise<boolean> {
    try {
      const response = await axios.post(`${this.baseUrl}/embeddings/store`, { documents }, { timeout: 10000 });
      return response.data.status === 'success';
    } catch (error) {
      console.warn('[PythonService] Failed to store documents in Python microservice, relying on Node MongoDB store.');
      return false;
    }
  }

  public static async searchVector(query: string, topK: number = 5, category?: string): Promise<any[]> {
    try {
      const response = await axios.post(`${this.baseUrl}/search`, { query, top_k: topK, category }, { timeout: 5000 });
      return response.data.results || [];
    } catch (error) {
      return [];
    }
  }

  public static async getRAGPipeline(question: string, role: string = 'student', category?: string, topK: number = 5): Promise<any> {
    try {
      const response = await axios.post(`${this.baseUrl}/rag/query`, { question, role, category, top_k: topK }, { timeout: 5000 });
      return response.data;
    } catch (error) {
      return null;
    }
  }
}
