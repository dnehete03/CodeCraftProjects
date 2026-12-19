import { api } from '../services/api';

export interface QuestionSnapshot {
  questionId: string;
  question: string;
  type: string;
  technology: string;
  difficulty: string;
  options?: string[];
  correctAnswer?: string;
  codingDetails?: any;
}

export interface AnswerEntry {
  questionId: string;
  answerText: string;
  voiceUrl?: string;
  timeTakenSeconds: number;
  feedback?: {
    score: number;
    accuracy: number;
    communication: number;
    confidence: number;
    reasoning: string;
    strengths?: string[];
    improvements?: string[];
  };
}

export interface InterviewScores {
  overallScore: number;
  technicalScore: number;
  communicationScore: number;
  confidenceScore: number;
  codingScore: number;
  projectKnowledgeScore: number;
}

export interface InterviewFeedback {
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  summary: string;
  weakTopics: string[];
  recommendedResources?: string[];
}

export interface InterviewSession {
  _id: string;
  student: string;
  project?: {
    _id: string;
    title: string;
    slug: string;
    thumbnail?: string;
    category?: { name: string };
  };
  interviewType: 'Technical' | 'Project Viva' | 'HR' | 'Coding' | 'System Design' | 'Behavioral' | 'Communication';
  mode: 'Quick' | 'Standard' | 'Advanced' | 'Custom';
  durationMinutes: number;
  status: 'started' | 'completed' | 'abandoned';
  questions: QuestionSnapshot[];
  answers: AnswerEntry[];
  scores?: InterviewScores;
  feedback?: InterviewFeedback;
  startedAt: string;
  completedAt?: string;
}

export const InterviewAPI = {
  startSession: async (payload: {
    projectId?: string;
    interviewType?: string;
    mode?: string;
    durationMinutes?: number;
  }) => {
    const res = await api.post<{ success: boolean; data: InterviewSession }>('/interview/start', payload);
    return res.data.data;
  },

  submitAnswer: async (payload: {
    sessionId: string;
    questionId: string;
    answerText: string;
    voiceUrl?: string;
    timeTakenSeconds?: number;
  }) => {
    const res = await api.post<{
      success: boolean;
      data: { answer: AnswerEntry; evaluation: any };
    }>('/interview/answer', payload);
    return res.data.data;
  },

  finishSession: async (sessionId: string) => {
    const res = await api.post<{ success: boolean; data: InterviewSession }>('/interview/finish', { sessionId });
    return res.data.data;
  },

  getHistory: async (limit?: number) => {
    const res = await api.get<{ success: boolean; data: InterviewSession[] }>('/interview/history', {
      params: { limit },
    });
    return res.data.data;
  },

  getSessionById: async (id: string) => {
    const res = await api.get<{ success: boolean; data: InterviewSession }>(`/interview/${id}`);
    return res.data.data;
  },
};
