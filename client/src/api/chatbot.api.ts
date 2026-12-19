import { api } from '../services/api';
import type { IChatMessage, IChatbotStatus } from '../types/chatbot.types';

export const chatbotApi = {
  sendMessage: async (question: string, sessionId?: string, category?: string) => {
    const response = await api.post<{ success: boolean; data: { answer: string; contexts: any[]; sessionId: string; provider: string; tokensUsed: number; historyId?: string } }>(
      '/chatbot/chat',
      { question, sessionId, category }
    );
    return response.data;
  },

  getHistory: async (sessionId?: string) => {
    const response = await api.get<{ success: boolean; data: any[] }>('/chatbot/history', {
      params: { sessionId },
    });
    return response.data;
  },

  clearHistory: async (sessionId?: string) => {
    const response = await api.delete<{ success: boolean; message: string }>('/chatbot/history', {
      params: { sessionId },
    });
    return response.data;
  },

  submitFeedback: async (historyId: string, rating: 'like' | 'dislike', feedbackText?: string) => {
    const response = await api.post<{ success: boolean; message: string }>('/chatbot/feedback', {
      historyId,
      rating,
      feedbackText,
    });
    return response.data;
  },

  getStatus: async () => {
    const response = await api.get<{ success: boolean; data: IChatbotStatus }>('/chatbot/status');
    return response.data;
  },

  reindex: async () => {
    const response = await api.post<{ success: boolean; message: string; data: any }>('/chatbot/reindex');
    return response.data;
  },

  uploadDocument: async (title: string, content: string, category?: string) => {
    const response = await api.post<{ success: boolean; message: string; data: any }>('/chatbot/upload-document', {
      title,
      content,
      category,
    });
    return response.data;
  },
};
