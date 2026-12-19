import { InterviewSession, IInterviewSession } from '../models/interviewSession.model';
import { Project } from '../models/project.model';
import { Purchase } from '../models/Purchase.model';
import { AIInterviewService } from './aiInterview.service';
import { FeedbackService } from './feedback.service';
import mongoose from 'mongoose';

export class InterviewService {
  /**
   * Check if a student has purchased a specific project
   */
  static async validateProjectAccess(studentId: string, projectId: string): Promise<boolean> {
    if (!projectId) return true; // General mock interviews don't require specific project
    if (!mongoose.Types.ObjectId.isValid(projectId)) return false;

    const purchase = await Purchase.findOne({
      student: studentId,
      project: projectId,
      status: 'active',
    });
    return !!purchase;
  }

  /**
   * Start a new AI Interview Session
   */
  static async startSession(params: {
    studentId: string;
    projectId?: string;
    interviewType: 'Technical' | 'Project Viva' | 'HR' | 'Coding' | 'System Design' | 'Behavioral' | 'Communication';
    mode: 'Quick' | 'Standard' | 'Advanced' | 'Custom';
    durationMinutes?: number;
  }): Promise<IInterviewSession> {
    const { studentId, projectId, interviewType, mode, durationMinutes = 20 } = params;

    let projectDetails: any = null;
    let technologies: string[] = [];

    if (projectId && mongoose.Types.ObjectId.isValid(projectId)) {
      projectDetails = await Project.findById(projectId).lean();
      if (projectDetails) {
        technologies = projectDetails.technologies || [];
      }
    }

    // Determine strict question count according to mode
    const questionCount = mode === 'Quick' ? 3 : mode === 'Advanced' ? 8 : 5;

    // Collect previously asked question IDs from student's past 5 sessions to ensure non-repetition across sessions
    const recentSessions = await InterviewSession.find({ student: studentId })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('questions')
      .lean();

    const previousQuestionIds: string[] = [];
    recentSessions.forEach((sess) => {
      if (Array.isArray(sess.questions)) {
        sess.questions.forEach((q) => {
          if (q.questionId) {
            const baseId = q.questionId.split('_')[0];
            previousQuestionIds.push(baseId);
          }
        });
      }
    });

    const questions = await AIInterviewService.generateQuestions({
      interviewType,
      mode,
      projectTitle: projectDetails?.title || '',
      technologies,
      difficulty: projectDetails?.difficulty || (mode === 'Advanced' ? 'Advanced' : 'Intermediate'),
      count: questionCount,
      excludeQuestionIds: previousQuestionIds,
    });

    const session = await InterviewSession.create({
      student: studentId,
      project: projectId && mongoose.Types.ObjectId.isValid(projectId) ? projectId : undefined,
      interviewType,
      mode,
      durationMinutes,
      status: 'started',
      questions,
      answers: [],
      startedAt: new Date(),
    });

    return session;
  }

  /**
   * Submit an answer to a question in an ongoing session
   */
  static async submitAnswer(params: {
    sessionId: string;
    studentId: string;
    questionId: string;
    answerText: string;
    voiceUrl?: string;
    timeTakenSeconds?: number;
  }) {
    const { sessionId, studentId, questionId, answerText, voiceUrl, timeTakenSeconds = 0 } = params;

    const session = await InterviewSession.findOne({ _id: sessionId, student: studentId });
    if (!session) {
      throw new Error('Interview session not found or unauthorized');
    }

    const questionEntry = session.questions.find((q) => q.questionId === questionId);
    if (!questionEntry) {
      throw new Error('Question ID not found in this session');
    }

    // Evaluate answer with live AI feedback
    const evaluation = await AIInterviewService.evaluateAnswer({
      question: questionEntry.question,
      type: questionEntry.type,
      studentAnswer: answerText,
      correctAnswer: questionEntry.correctAnswer,
      technology: questionEntry.technology,
      interviewType: session.interviewType,
    });

    // Replace or push answer
    const existingIndex = session.answers.findIndex((a) => a.questionId === questionId);
    const newAnswerObj = {
      questionId,
      answerText,
      voiceUrl,
      timeTakenSeconds,
      feedback: evaluation,
    };

    if (existingIndex >= 0) {
      session.answers[existingIndex] = newAnswerObj;
    } else {
      session.answers.push(newAnswerObj);
    }

    await session.save();
    return { answer: newAnswerObj, evaluation };
  }

  /**
   * Finish an interview session & compute final performance scorecard
   */
  static async finishSession(sessionId: string, studentId: string): Promise<IInterviewSession> {
    const session = await InterviewSession.findOne({ _id: sessionId, student: studentId });
    if (!session) {
      throw new Error('Interview session not found or unauthorized');
    }

    const { scores, feedback } = FeedbackService.calculateSessionFeedback(session.questions, session.answers);

    session.status = 'completed';
    session.scores = scores;
    session.feedback = feedback;
    session.completedAt = new Date();

    await session.save();
    return session;
  }

  /**
   * Get student interview history logs
   */
  static async getStudentHistory(studentId: string, limit = 20) {
    return InterviewSession.find({ student: studentId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('project', 'title slug thumbnail category')
      .lean();
  }

  /**
   * Get session details by ID
   */
  static async getSessionById(sessionId: string, studentId: string) {
    return InterviewSession.findOne({ _id: sessionId, student: studentId })
      .populate('project', 'title slug thumbnail category technologies')
      .lean();
  }
}
