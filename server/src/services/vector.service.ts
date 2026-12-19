import { PythonService } from './python.service';
import { KnowledgeBase } from '../models/knowledgeBase.model';
import { EmbeddingService } from './embedding.service';

export interface VectorSearchResult {
  id: string;
  title: string;
  source: string;
  content: string;
  score: number;
}

export class VectorService {
  /**
   * Search vector index for context matching the query
   */
  public static async search(queryText: string, topK: number = 5, category?: string): Promise<VectorSearchResult[]> {
    // 1. Try Python microservice search (ChromaDB)
    const pythonResults = await PythonService.searchVector(queryText, topK, category);
    if (pythonResults && pythonResults.length > 0) {
      return pythonResults.map((r: any) => ({
        id: r.id,
        title: r.metadata?.title || 'Knowledge Base Item',
        source: r.metadata?.source || 'KnowledgeBase',
        content: r.content,
        score: r.score || 0.85,
      }));
    }

    // 2. MongoDB Fallback Search (Text / Regex matching on KnowledgeBase collection)
    const queryRegex = new RegExp(queryText.split(' ').filter(w => w.length > 2).join('|'), 'i');
    const mongoDocs = await KnowledgeBase.find({
      $or: [
        { title: queryRegex },
        { content: queryRegex },
        { tags: { $in: [queryRegex] } }
      ]
    }).limit(topK).lean();

    return mongoDocs.map((doc: any) => ({
      id: doc._id.toString(),
      title: doc.title,
      source: doc.source,
      content: doc.content,
      score: 0.75,
    }));
  }

  /**
   * Index document into vector database
   */
  public static async indexDocument(id: string, content: string, metadata: Record<string, any>): Promise<boolean> {
    const { hash } = await EmbeddingService.generateEmbedding(content);
    const docItem = {
      id,
      content,
      metadata: {
        ...metadata,
        hash,
        updatedAt: new Date().toISOString(),
      },
    };

    return await PythonService.storeDocuments([docItem]);
  }
}
