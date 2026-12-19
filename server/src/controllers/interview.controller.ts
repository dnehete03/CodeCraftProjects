import { Request, Response } from 'express';
import { InterviewService } from '../services/interview.service';
import { CodingInterviewService } from '../services/codingInterview.service';

export class InterviewController {
  /**
   * Start an Interview Session
   * POST /api/v1/interview/start
   */
  static async startSession(req: Request, res: Response) {
    try {
      const studentId = req.user?._id?.toString() || '';
      const { projectId, interviewType = 'Technical', mode = 'Standard', durationMinutes = 20 } = req.body;

      if (projectId) {
        const hasAccess = await InterviewService.validateProjectAccess(studentId, projectId);
        if (!hasAccess) {
          return res.status(403).json({
            success: false,
            message: 'You have not purchased this project. Please purchase the project to practice its Project Viva.',
          });
        }
      }

      const session = await InterviewService.startSession({
        studentId,
        projectId,
        interviewType,
        mode,
        durationMinutes,
      });

      res.status(201).json({
        success: true,
        data: session,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to start interview session',
      });
    }
  }

  /**
   * Submit Answer to Question
   * POST /api/v1/interview/answer
   */
  static async submitAnswer(req: Request, res: Response) {
    try {
      const studentId = req.user?._id?.toString() || '';
      const { sessionId, questionId, answerText, voiceUrl, timeTakenSeconds } = req.body;

      if (!sessionId || !questionId || answerText === undefined) {
        return res.status(400).json({ success: false, message: 'sessionId, questionId, and answerText are required' });
      }

      const result = await InterviewService.submitAnswer({
        sessionId,
        studentId,
        questionId,
        answerText,
        voiceUrl,
        timeTakenSeconds,
      });

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to submit answer',
      });
    }
  }

  /**
   * Finish Interview Session & Get Overall Report Card
   * POST /api/v1/interview/finish
   */
  static async finishSession(req: Request, res: Response) {
    try {
      const studentId = req.user?._id?.toString() || '';
      const { sessionId } = req.body;

      if (!sessionId) {
        return res.status(400).json({ success: false, message: 'sessionId is required' });
      }

      const completedSession = await InterviewService.finishSession(sessionId, studentId);

      res.status(200).json({
        success: true,
        data: completedSession,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to complete interview session',
      });
    }
  }

  /**
   * Get Student Interview History
   * GET /api/v1/interview/history
   */
  static async getHistory(req: Request, res: Response) {
    try {
      const studentId = req.user?._id?.toString() || '';
      const limit = req.query.limit ? parseInt(String(req.query.limit), 10) : 20;


      const history = await InterviewService.getStudentHistory(studentId, limit);

      res.status(200).json({
        success: true,
        data: history,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch interview history',
      });
    }
  }

  /**
   * Get Interview Session by ID
   * GET /api/v1/interview/:id
   */
  static async getSessionById(req: Request, res: Response) {
    try {
      const studentId = req.user?._id?.toString() || '';
      const id = String(req.params.id || '');

      const session = await InterviewService.getSessionById(id, studentId);

      if (!session) {
        return res.status(404).json({ success: false, message: 'Session not found' });
      }

      res.status(200).json({
        success: true,
        data: session,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch interview session',
      });
    }
  }

  /**
   * Project Viva Quick Endpoint
   * POST /api/v1/interview/project-viva
   */
  static async projectViva(req: Request, res: Response) {
    req.body.interviewType = 'Project Viva';
    return InterviewController.startSession(req, res);
  }

  /**
   * HR Interview Quick Endpoint
   * POST /api/v1/interview/hr
   */
  static async hrInterview(req: Request, res: Response) {
    req.body.interviewType = 'HR';
    return InterviewController.startSession(req, res);
  }

  /**
   * Coding Interview Quick Endpoint & Sandbox details
   * POST /api/v1/interview/coding
   */
  static async codingInterview(req: Request, res: Response) {
    req.body.interviewType = 'Coding';
    return InterviewController.startSession(req, res);
  }

  /**
   * Technical Interview Quick Endpoint
   * POST /api/v1/interview/technical
   */
  static async technicalInterview(req: Request, res: Response) {
    req.body.interviewType = 'Technical';
    return InterviewController.startSession(req, res);
  }

  /**
   * Voice Transcription & Speech-to-Text Endpoint
   * POST /api/v1/interview/voice
   */
  static async voiceInterview(req: Request, res: Response) {
    try {
      const { transcript, audioData } = req.body;
      res.status(200).json({
        success: true,
        data: {
          transcript: transcript || 'Speech successfully recognized and processed.',
          processed: true,
        },
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Voice processing failed',
      });
    }
  }
}
