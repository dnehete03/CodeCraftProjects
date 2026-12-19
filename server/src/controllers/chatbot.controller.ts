import { Request, Response } from 'express';
import { ChatbotService } from '../services/chatbot.service';
import { KnowledgeService } from '../services/knowledge.service';
import { PythonService } from '../services/python.service';
import { KnowledgeBase } from '../models/knowledgeBase.model';
import { ChatHistory } from '../models/chatHistory.model';
import crypto from 'crypto';

export class ChatbotController {
  /**
   * POST /api/v1/chatbot/chat
   * Submit message, process RAG / DB analytics, return AI response
   */
  public static async chat(req: Request, res: Response): Promise<void> {
    try {
      const { question, category } = req.body;
      let sessionId = req.body.sessionId || req.cookies?.chatbot_session_id;

      if (!sessionId) {
        sessionId = `sess_${crypto.randomBytes(8).toString('hex')}`;
        res.cookie('chatbot_session_id', sessionId, { httpOnly: true, maxAge: 30 * 24 * 60 * 60 * 1000 });
      }

      if (!question || typeof question !== 'string' || !question.trim()) {
        res.status(400).json({ success: false, message: 'Question string is required' });
        return;
      }

      const user = (req as any).user;
      let rawRole = (user?.role || 'guest').toString().toLowerCase();
      let role: 'student' | 'admin' | 'super_admin' | 'guest' = 'student';
      if (rawRole.includes('super')) role = 'super_admin';
      else if (rawRole.includes('admin') || rawRole.includes('manager') || rawRole.includes('editor')) role = 'admin';
      else if (rawRole === 'guest') role = 'guest';

      const userId = user?.id || user?._id;

      const result = await ChatbotService.processChatMessage(question, sessionId, userId, role, category);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      console.error('[ChatbotController.chat] Error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error processing chatbot request',
      });
    }
  }

  /**
   * GET /api/v1/chatbot/history
   * Get chat history for current session / user
   */
  public static async getHistory(req: Request, res: Response): Promise<void> {
    try {
      const sessionId = (req.query.sessionId as string) || req.cookies?.chatbot_session_id;
      const user = (req as any).user;
      const userId = user?.id || user?._id;

      if (!sessionId && !userId) {
        res.status(200).json({ success: true, data: [] });
        return;
      }

      const history = await ChatbotService.getHistory(sessionId || '', userId);

      res.status(200).json({
        success: true,
        data: history,
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * DELETE /api/v1/chatbot/history
   * Clear chat history for current session / user
   */
  public static async clearHistory(req: Request, res: Response): Promise<void> {
    try {
      const sessionId = (req.query.sessionId as string) || req.cookies?.chatbot_session_id;
      const user = (req as any).user;
      const userId = user?.id || user?._id;

      if (sessionId || userId) {
        await ChatbotService.clearHistory(sessionId || '', userId);
      }

      res.status(200).json({
        success: true,
        message: 'Chat history cleared successfully',
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * POST /api/v1/chatbot/feedback
   * Submit like/dislike rating & feedback text for an assistant message
   */
  public static async recordFeedback(req: Request, res: Response): Promise<void> {
    try {
      const { historyId, rating, feedbackText } = req.body;

      if (!historyId || !['like', 'dislike'].includes(rating)) {
        res.status(400).json({ success: false, message: 'Invalid rating parameters' });
        return;
      }

      const updated = await ChatbotService.recordFeedback(historyId, rating, feedbackText);

      res.status(200).json({
        success: true,
        message: 'Feedback recorded successfully',
        data: updated,
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * POST /api/v1/chatbot/reindex (Admin Only)
   * Trigger full reindex of database documents into KnowledgeBase & Python ChromaDB
   */
  public static async reindex(req: Request, res: Response): Promise<void> {
    try {
      const summary = await KnowledgeService.reindexAll();
      res.status(200).json({
        success: true,
        message: 'Knowledge base successfully reindexed',
        data: summary,
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * POST /api/v1/chatbot/upload-document (Admin Only)
   * Upload custom markdown/text document into knowledge base
   */
  public static async uploadDocument(req: Request, res: Response): Promise<void> {
    try {
      const { title, content, category } = req.body;

      if (!title || !content) {
        res.status(400).json({ success: false, message: 'Title and content are required' });
        return;
      }

      const doc = await KnowledgeService.uploadDocument(title, content, category || 'Documentation');

      res.status(201).json({
        success: true,
        message: 'Document uploaded and indexed successfully',
        data: doc,
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * GET /api/v1/chatbot/status
   * Status check for Chatbot, RAG Service, Python microservice, and ChromaDB
   */
  public static async getStatus(req: Request, res: Response): Promise<void> {
    try {
      const pythonHealthy = await PythonService.isHealthy();
      const kbCount = await KnowledgeBase.countDocuments();
      const totalMessages = await ChatHistory.countDocuments();

      res.status(200).json({
        success: true,
        data: {
          status: 'operational',
          aiProvider: process.env.AI_PROVIDER || 'gemini',
          pythonMicroservice: pythonHealthy ? 'connected' : 'standalone-fallback',
          knowledgeBaseDocuments: kbCount,
          totalChatInteractions: totalMessages,
          vectorDatabase: pythonHealthy ? 'ChromaDB' : 'MongoDB-Hybrid',
        },
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}
