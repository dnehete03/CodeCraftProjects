import { PythonService } from './python.service';
import crypto from 'crypto';

export class EmbeddingService {
  /**
   * Generates embedding vector for a given text string.
   * Leverages Python FastAPI service if available, else falls back to hash/trigram vector.
   */
  public static async generateEmbedding(text: string): Promise<{ vector: number[]; hash: string; dimension: number }> {
    const hash = crypto.createHash('sha256').update(text.trim()).digest('hex');
    
    let vector: number[] = [];
    try {
      vector = await PythonService.generateEmbedding(text);
    } catch (e) {
      vector = this.generateFallbackVector(text);
    }

    return {
      vector,
      hash,
      dimension: vector.length || 384,
    };
  }

  private static generateFallbackVector(text: string): number[] {
    const dim = 384;
    const vec = new Array(dim).fill(0);
    const cleaned = text.toLowerCase();
    for (let i = 0; i < cleaned.length; i++) {
      const code = cleaned.charCodeAt(i);
      const idx = (i * 7 + code) % dim;
      vec[idx] += Math.sin(code * (i + 1));
    }
    const norm = Math.sqrt(vec.reduce((acc, val) => acc + val * val, 0)) || 1;
    return vec.map((v) => v / norm);
  }
}
