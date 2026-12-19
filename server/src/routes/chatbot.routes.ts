import { Router } from 'express';
import { ChatbotController } from '../controllers/chatbot.controller';
import { optionalProtect, protectAdmin } from '../middlewares/auth.middleware';

const router = Router();

// Public / Student / Optional Auth Chatbot endpoints
router.post('/chat', optionalProtect, ChatbotController.chat);
router.get('/history', optionalProtect, ChatbotController.getHistory);
router.delete('/history', optionalProtect, ChatbotController.clearHistory);
router.post('/feedback', optionalProtect, ChatbotController.recordFeedback);
router.get('/status', ChatbotController.getStatus);

// Admin-Only Chatbot Knowledge & Indexing endpoints
router.post('/reindex', protectAdmin, ChatbotController.reindex);
router.post('/upload-document', protectAdmin, ChatbotController.uploadDocument);

export default router;
