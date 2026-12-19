export interface IChatContext {
  id: string;
  title?: string;
  source?: string;
  content: string;
  score?: number;
}

export interface IChatMessage {
  id?: string;
  role: 'user' | 'assistant';
  content: string;
  contexts?: IChatContext[];
  provider?: string;
  tokensUsed?: number;
  rating?: 'like' | 'dislike';
  feedbackText?: string;
  createdAt?: string;
  isStreaming?: boolean;
  historyId?: string;
}

export interface IChatbotStatus {
  status: string;
  aiProvider: string;
  pythonMicroservice: string;
  knowledgeBaseDocuments: number;
  totalChatInteractions: number;
  vectorDatabase: string;
}
