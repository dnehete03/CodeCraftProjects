import mongoose, { Document, Schema } from 'mongoose';

export interface IQuestionSnapshot {
  questionId: string;
  question: string;
  type: string;
  technology: string;
  difficulty: string;
  options?: string[];
  correctAnswer?: string;
  codingDetails?: any;
}

export interface IAnswerEntry {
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

export interface IInterviewScores {
  overallScore: number;
  technicalScore: number;
  communicationScore: number;
  confidenceScore: number;
  codingScore: number;
  projectKnowledgeScore: number;
}

export interface IInterviewFeedback {
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  summary: string;
  weakTopics: string[];
  recommendedResources?: string[];
}

export interface IInterviewSession extends Document {
  student: mongoose.Types.ObjectId;
  project?: mongoose.Types.ObjectId;
  interviewType: 'Technical' | 'Project Viva' | 'HR' | 'Coding' | 'System Design' | 'Behavioral' | 'Communication';
  mode: 'Quick' | 'Standard' | 'Advanced' | 'Custom';
  durationMinutes: number;
  status: 'started' | 'completed' | 'abandoned';
  questions: IQuestionSnapshot[];
  answers: IAnswerEntry[];
  scores?: IInterviewScores;
  feedback?: IInterviewFeedback;
  startedAt: Date;
  completedAt?: Date;
}

const interviewSessionSchema = new Schema<IInterviewSession>(
  {
    student: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    project: { type: Schema.Types.ObjectId, ref: 'Project', required: false },
    interviewType: {
      type: String,
      enum: ['Technical', 'Project Viva', 'HR', 'Coding', 'System Design', 'Behavioral', 'Communication'],
      required: true,
    },
    mode: { type: String, enum: ['Quick', 'Standard', 'Advanced', 'Custom'], default: 'Standard' },
    durationMinutes: { type: Number, default: 20 },
    status: { type: String, enum: ['started', 'completed', 'abandoned'], default: 'started', index: true },
    questions: [
      {
        questionId: { type: String, required: true },
        question: { type: String, required: true },
        type: { type: String, required: true },
        technology: { type: String, required: true },
        difficulty: { type: String, default: 'Intermediate' },
        options: [{ type: String }],
        correctAnswer: { type: String },
        codingDetails: { type: Schema.Types.Mixed },
      },
    ],
    answers: [
      {
        questionId: { type: String, required: true },
        answerText: { type: String, required: true },
        voiceUrl: { type: String },
        timeTakenSeconds: { type: Number, default: 0 },
        feedback: {
          score: { type: Number, default: 0 },
          accuracy: { type: Number, default: 0 },
          communication: { type: Number, default: 0 },
          confidence: { type: Number, default: 0 },
          reasoning: { type: String },
          strengths: [{ type: String }],
          improvements: [{ type: String }],
        },
      },
    ],
    scores: {
      overallScore: { type: Number, default: 0 },
      technicalScore: { type: Number, default: 0 },
      communicationScore: { type: Number, default: 0 },
      confidenceScore: { type: Number, default: 0 },
      codingScore: { type: Number, default: 0 },
      projectKnowledgeScore: { type: Number, default: 0 },
    },
    feedback: {
      strengths: [{ type: String }],
      weaknesses: [{ type: String }],
      suggestions: [{ type: String }],
      summary: { type: String },
      weakTopics: [{ type: String }],
      recommendedResources: [{ type: String }],
    },
    startedAt: { type: Date, default: Date.now },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

interviewSessionSchema.index({ student: 1, createdAt: -1 });

export const InterviewSession = mongoose.model<IInterviewSession>(
  'InterviewSession',
  interviewSessionSchema,
  'interviewSessions'
);
