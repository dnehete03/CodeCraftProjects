import mongoose, { Document, Schema } from 'mongoose';

export interface IInterviewQuestion extends Document {
  question: string;
  type: 'MCQ' | 'Short Answer' | 'Long Answer' | 'Coding' | 'Scenario Based' | 'Debugging' | 'Output Prediction' | 'Project Discussion';
  category: string;
  technology: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Enterprise';
  options?: string[];
  correctAnswer?: string;
  codingDetails?: {
    problemStatement: string;
    inputFormat?: string;
    outputFormat?: string;
    sampleInput?: string;
    sampleOutput?: string;
    constraints?: string;
    hiddenTestCases?: Array<{ input: string; output: string }>;
  };
  createdAt: Date;
}

const interviewQuestionSchema = new Schema<IInterviewQuestion>(
  {
    question: { type: String, required: true },
    type: {
      type: String,
      enum: ['MCQ', 'Short Answer', 'Long Answer', 'Coding', 'Scenario Based', 'Debugging', 'Output Prediction', 'Project Discussion'],
      required: true,
    },
    category: { type: String, required: true },
    technology: { type: String, required: true },
    difficulty: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced', 'Enterprise'], default: 'Intermediate' },
    options: [{ type: String }],
    correctAnswer: { type: String },
    codingDetails: {
      problemStatement: { type: String },
      inputFormat: { type: String },
      outputFormat: { type: String },
      sampleInput: { type: String },
      sampleOutput: { type: String },
      constraints: { type: String },
      hiddenTestCases: [{ input: String, output: String }],
    },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

export const InterviewQuestion = mongoose.model<IInterviewQuestion>(
  'InterviewQuestion',
  interviewQuestionSchema,
  'interviewQuestions'
);
