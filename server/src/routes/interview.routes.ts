import { Router } from 'express';
import { InterviewController } from '../controllers/interview.controller';
import { protect } from '../middlewares/auth.middleware';

const router = Router();

// Protect all interview routes for authenticated students
router.use(protect);

router.post('/start', InterviewController.startSession);
router.post('/answer', InterviewController.submitAnswer);
router.post('/finish', InterviewController.finishSession);
router.get('/history', InterviewController.getHistory);

router.post('/project-viva', InterviewController.projectViva);
router.post('/hr', InterviewController.hrInterview);
router.post('/coding', InterviewController.codingInterview);
router.post('/technical', InterviewController.technicalInterview);
router.post('/voice', InterviewController.voiceInterview);

router.get('/:id', InterviewController.getSessionById);

export default router;
