import { OpenAIService } from './ai/openai.service';
import { GeminiService } from './ai/gemini.service';
import { IQuestionSnapshot } from '../models/interviewSession.model';
import {
  QuestionBankItem,
  PROJECT_VIVA_BANK,
  TECHNICAL_BANK,
  CODING_BANK,
  HR_BANK,
  SYSTEM_DESIGN_BANK,
  BEHAVIORAL_BANK,
} from '../constants/interviewQuestions';

export class AIInterviewService {
  private static getActiveProvider(): 'gemini' | 'openai' | 'fallback' {
    if (process.env.GEMINI_API_KEY) return 'gemini';
    if (process.env.OPENAI_API_KEY) return 'openai';
    return 'fallback';
  }

  /**
   * Get candidate question bank for a specific track
   */
  public static getBankForTrack(interviewType: string): QuestionBankItem[] {
    const normalized = (interviewType || '').toLowerCase().trim();
    if (normalized.includes('viva') || normalized.includes('project')) {
      return PROJECT_VIVA_BANK;
    }
    if (normalized.includes('hr') || normalized.includes('culture') || normalized.includes('manager')) {
      return HR_BANK;
    }
    if (normalized.includes('code') || normalized.includes('coding') || normalized.includes('dsa') || normalized.includes('algorithm')) {
      return CODING_BANK;
    }
    if (normalized.includes('system') || normalized.includes('design') || normalized.includes('architect')) {
      return SYSTEM_DESIGN_BANK;
    }
    if (normalized.includes('behavior') || normalized.includes('situational') || normalized.includes('star')) {
      return BEHAVIORAL_BANK;
    }
    if (normalized.includes('tech') || normalized.includes('fullstack') || normalized.includes('developer')) {
      return TECHNICAL_BANK;
    }
    return TECHNICAL_BANK;
  }

  /**
   * Generate interview questions tailored to project, type, technology, & mode
   */
  static async generateQuestions(params: {
    interviewType: string;
    mode: string;
    projectTitle?: string;
    technologies?: string[];
    difficulty?: string;
    count?: number;
    excludeQuestionIds?: string[];
  }): Promise<IQuestionSnapshot[]> {
    const {
      interviewType,
      mode,
      projectTitle = '',
      technologies = [],
      difficulty = 'Intermediate',
      count = mode === 'Quick' ? 3 : mode === 'Advanced' ? 8 : 5,
      excludeQuestionIds = [],
    } = params;

    const provider = this.getActiveProvider();

    // 1. Try AI-powered dynamic question generation if configured
    if (provider !== 'fallback') {
      try {
        const systemPrompt = `You are an expert Technical Interviewer, Hiring Manager, and Computer Science Professor.
Generate exactly ${count} distinct, high-quality interview questions for a candidate practicing a ${interviewType} interview in ${mode} mode.
Track: ${interviewType}
Project Context: ${projectTitle ? `Project: "${projectTitle}", Tech Stack: [${technologies.join(', ')}]` : 'General software engineering'}
Difficulty: ${difficulty} (mode: ${mode})

CRITICAL RULES BY TRACK:
- If Project Viva: Ask specific architectural, schema, authentication, deployment, error-handling, and technical trade-off questions about the project "${projectTitle || 'Candidate Full-Stack App'}".
- If Technical: Ask core fullstack, frontend/backend/database, API, JavaScript/TypeScript, and language questions. NEVER ask Project Viva questions.
- If Coding: Provide algorithmic, DSA, or code problem-solving challenges (arrays, trees, sliding window, DP, linked lists) with clear problem statements and constraints. NEVER ask authentication or project design questions.
- If HR: Ask HR/culture fit/motivation/teamwork/strength/weakness questions ONLY. NEVER ask coding, architecture, or database questions.
- If System Design: Ask scalable architecture, distributed systems, caching, microservices, and database scaling questions (e.g. URL shortener, rate limiter, chat system).
- If Behavioral: Ask situational STAR-method questions about teamwork, critical deadlines, conflicts, and overcoming failures.`;

        const userPrompt = `Return JSON strictly as an array of ${count} objects matching this exact schema without markdown formatting:
[
  {
    "question": "Question text here?",
    "type": "${interviewType === 'Coding' ? 'Coding' : interviewType === 'System Design' ? 'System Design' : interviewType === 'HR' ? 'Short Answer' : interviewType === 'Behavioral' ? 'Scenario Based' : 'Short Answer'}",
    "technology": "${interviewType === 'HR' ? 'HR' : interviewType === 'Behavioral' ? 'Behavioral' : interviewType === 'System Design' ? 'System Design' : technologies[0] || 'Software Engineering'}",
    "difficulty": "${difficulty}"
  }
]`;

        let rawText = '';
        if (provider === 'gemini') {
          const res = await GeminiService.generateCompletion(userPrompt, systemPrompt);
          rawText = res.text;
        } else {
          const res = await OpenAIService.generateCompletion(userPrompt, systemPrompt);
          rawText = res.text;
        }

        const jsonMatch = rawText.match(/\[\s*\{[\s\S]*\}\s*\]/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          if (Array.isArray(parsed) && parsed.length >= count) {
            return parsed.slice(0, count).map((q, i) => ({
              questionId: `ai_${interviewType.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${Date.now()}_${i + 1}`,
              question: q.question || 'Explain your technical approach.',
              type: q.type || (interviewType === 'Coding' ? 'Coding' : 'Short Answer'),
              technology: q.technology || technologies[0] || interviewType,
              difficulty: q.difficulty || (i >= count - 2 ? 'Advanced' : 'Intermediate'),
              options: q.options,
              correctAnswer: q.correctAnswer,
            }));
          }
        }
      } catch (err) {
        console.warn('[AIInterviewService] AI generation failed, using structured fallback question bank.');
      }
    }

    // 2. Select from comprehensive, track-specific Question Bank
    return this.selectFromBank({
      interviewType,
      mode,
      projectTitle,
      technologies,
      difficulty,
      count,
      excludeQuestionIds,
    });
  }

  /**
   * Select randomized, non-repeating questions from track-specific bank
   */
  public static selectFromBank(params: {
    interviewType: string;
    mode: string;
    projectTitle?: string;
    technologies?: string[];
    difficulty?: string;
    count: number;
    excludeQuestionIds?: string[];
  }): IQuestionSnapshot[] {
    const {
      interviewType,
      mode,
      projectTitle = '',
      technologies = [],
      count,
      excludeQuestionIds = [],
    } = params;

    const bank = this.getBankForTrack(interviewType);
    const techName = technologies.length > 0 ? technologies.join(', ') : 'React, Node.js & MongoDB';
    const effectiveProject = projectTitle || 'Academic Full-Stack Application';

    // Filter out previously asked question IDs across sessions
    let pool = bank.filter((item) => !excludeQuestionIds.includes(item.id));
    if (pool.length < count) {
      pool = [...bank]; // Reset pool if exhausted
    }

    // Shuffle pool using Fisher-Yates algorithm for uniform randomness
    const shuffled = [...pool];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    // Stratify selection by mode difficulty while preserving randomness
    let selectedItems: QuestionBankItem[] = [];
    if (mode === 'Quick') {
      // Exactly 3 questions
      const beginner = shuffled.filter((q) => q.difficulty === 'Beginner');
      const intermediate = shuffled.filter((q) => q.difficulty === 'Intermediate');
      const combined = [...beginner, ...intermediate, ...shuffled];
      // Deduplicate by ID
      const seen = new Set<string>();
      for (const item of combined) {
        if (!seen.has(item.id)) {
          seen.add(item.id);
          selectedItems.push(item);
          if (selectedItems.length === 3) break;
        }
      }
    } else if (mode === 'Advanced') {
      // Exactly 8 questions
      const advanced = shuffled.filter((q) => q.difficulty === 'Advanced');
      const intermediate = shuffled.filter((q) => q.difficulty === 'Intermediate');
      const combined = [...advanced, ...intermediate, ...shuffled];
      const seen = new Set<string>();
      for (const item of combined) {
        if (!seen.has(item.id)) {
          seen.add(item.id);
          selectedItems.push(item);
          if (selectedItems.length === 8) break;
        }
      }
    } else {
      // Standard: exactly 5 questions
      const intermediate = shuffled.filter((q) => q.difficulty === 'Intermediate');
      const beginner = shuffled.filter((q) => q.difficulty === 'Beginner');
      const advanced = shuffled.filter((q) => q.difficulty === 'Advanced');
      const combined = [...intermediate, ...beginner, ...advanced, ...shuffled];
      const seen = new Set<string>();
      for (const item of combined) {
        if (!seen.has(item.id)) {
          seen.add(item.id);
          selectedItems.push(item);
          if (selectedItems.length === 5) break;
        }
      }
    }

    if (selectedItems.length < count) {
      selectedItems = shuffled.slice(0, count);
    }

    // Final shuffle of selected questions so order is randomized across topics
    for (let i = selectedItems.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [selectedItems[i], selectedItems[j]] = [selectedItems[j], selectedItems[i]];
    }

    return selectedItems.slice(0, count).map((item, idx) => {
      // Interpolate placeholders for project viva questions
      let formattedQuestion = item.question
        .replace(/\{\{projectTitle\}\}/g, effectiveProject)
        .replace(/\{\{technologies\}\}/g, techName);

      return {
        questionId: `${item.id}_${Date.now()}_${idx + 1}`,
        question: formattedQuestion,
        type: item.type,
        technology: item.technology,
        difficulty: item.difficulty,
        options: item.options,
        correctAnswer: item.correctAnswer,
      };
    });
  }

  /**
   * Evaluate student answer for live feedback customized to track
   */
  static async evaluateAnswer(params: {
    question: string;
    type: string;
    studentAnswer: string;
    correctAnswer?: string;
    technology: string;
    interviewType?: string;
  }) {
    const { question, studentAnswer, correctAnswer, technology, interviewType = 'Technical' } = params;
    const provider = this.getActiveProvider();

    if (!studentAnswer.trim()) {
      return {
        score: 0,
        accuracy: 0,
        communication: 0,
        confidence: 0,
        reasoning: 'No answer provided. Please articulate your response to receive a scorecard.',
        strengths: [],
        improvements: ['Provide a structured response addressing the question requirements.'],
      };
    }

    if (provider !== 'fallback') {
      try {
        const rubricGuide =
          interviewType.toLowerCase().includes('hr')
            ? 'Evaluate communication clarity, cultural fit, professionalism, honesty, and self-awareness.'
            : interviewType.toLowerCase().includes('coding')
            ? 'Evaluate algorithmic correctness, edge case handling, time complexity (Big-O), and clean logic.'
            : interviewType.toLowerCase().includes('system')
            ? 'Evaluate architectural scalability, component trade-offs, fault tolerance, caching, and data modeling.'
            : interviewType.toLowerCase().includes('behavior')
            ? 'Evaluate STAR method adherence (Situation, Task, Action, Result), accountability, and empathy.'
            : 'Evaluate technical accuracy, depth of understanding, best practices, and practical implementation details.';

        const systemPrompt = `You are a Senior Engineering Hiring Manager evaluating a candidate's answer for a ${interviewType} interview.
Rubric Focus: ${rubricGuide}
Question: "${question}"
Candidate Answer: "${studentAnswer}"
Technology/Topic: "${technology}"
${correctAnswer ? `Target Answer: "${correctAnswer}"` : ''}

Evaluate the response strictly and return JSON in this exact format without extra text:
{
  "score": 85,
  "accuracy": 88,
  "communication": 85,
  "confidence": 82,
  "reasoning": "Constructive evaluation summary.",
  "strengths": ["Strength point 1", "Strength point 2"],
  "improvements": ["Improvement suggestion 1"]
}`;

        let raw = '';
        if (provider === 'gemini') {
          const res = await GeminiService.generateCompletion('Evaluate the answer.', systemPrompt);
          raw = res.text;
        } else {
          const res = await OpenAIService.generateCompletion('Evaluate the answer.', systemPrompt);
          raw = res.text;
        }

        const match = raw.match(/\{[\s\S]*\}/);
        if (match) {
          const parsed = JSON.parse(match[0]);
          return {
            score: Number(parsed.score) || 75,
            accuracy: Number(parsed.accuracy) || 75,
            communication: Number(parsed.communication) || 75,
            confidence: Number(parsed.confidence) || 75,
            reasoning: parsed.reasoning || 'Solid conceptual explanation provided.',
            strengths: Array.isArray(parsed.strengths) ? parsed.strengths : ['Clear articulation of key concepts'],
            improvements: Array.isArray(parsed.improvements) ? parsed.improvements : ['Provide deeper implementation details'],
          };
        }
      } catch (e) {
        console.warn('[AIInterviewService] Answer evaluation failed, using rubric evaluator.');
      }
    }

    // Dynamic heuristic evaluation
    const wordCount = studentAnswer.trim().split(/\s+/).length;
    const baseScore = Math.min(95, Math.max(50, wordCount > 30 ? 85 : wordCount > 15 ? 75 : 60));

    return {
      score: baseScore,
      accuracy: baseScore + 2,
      communication: Math.min(95, baseScore + (wordCount > 20 ? 4 : 0)),
      confidence: Math.min(90, baseScore - 2),
      reasoning:
        wordCount > 25
          ? 'Well-structured response covering the primary concepts and relevant details.'
          : 'Good initial summary; expanding on specific edge cases and architecture would strengthen the answer.',
      strengths: ['Addressed core question principles', 'Structured response clearly'],
      improvements: ['Consider elaborating on production trade-offs and edge-case handling'],
    };
  }
}
