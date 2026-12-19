import { IAnswerEntry, IInterviewFeedback, IInterviewScores, IQuestionSnapshot } from '../models/interviewSession.model';

export class FeedbackService {
  /**
   * Calculate scores across 6 dimensions & generate comprehensive feedback report
   */
  static calculateSessionFeedback(
    questions: IQuestionSnapshot[],
    answers: IAnswerEntry[]
  ): { scores: IInterviewScores; feedback: IInterviewFeedback } {
    if (!answers || answers.length === 0) {
      return {
        scores: {
          overallScore: 0,
          technicalScore: 0,
          communicationScore: 0,
          confidenceScore: 0,
          codingScore: 0,
          projectKnowledgeScore: 0,
        },
        feedback: {
          strengths: [],
          weaknesses: ['Interview session was abandoned before completion.'],
          suggestions: ['Start a new interview session and attempt all questions.'],
          summary: 'No answers submitted.',
          weakTopics: [],
          recommendedResources: ['CodeCraft Projects Documentation', 'MDN Web Docs'],
        },
      };
    }

    let totalAcc = 0;
    let totalComm = 0;
    let totalConf = 0;
    let totalScore = 0;
    const weakTopicsSet = new Set<string>();
    const strengthsSet = new Set<string>();

    answers.forEach((ans) => {
      const q = questions.find((item) => item.questionId === ans.questionId);
      const fb = ans.feedback || { score: 75, accuracy: 75, communication: 75, confidence: 75 };

      totalScore += fb.score || 70;
      totalAcc += fb.accuracy || 70;
      totalComm += fb.communication || 75;
      totalConf += fb.confidence || 75;

      if ((fb.score || 70) < 70 && q?.technology) {
        weakTopicsSet.add(q.technology);
      } else if (q?.technology) {
        strengthsSet.add(`Solid understanding of ${q.technology}`);
      }
    });

    const count = answers.length;
    const overallScore = Math.round(totalScore / count);
    const technicalScore = Math.round(totalAcc / count);
    const communicationScore = Math.round(totalComm / count);
    const confidenceScore = Math.round(totalConf / count);
    const codingScore = Math.round((overallScore + technicalScore) / 2);
    const projectKnowledgeScore = Math.min(100, Math.round(overallScore + 5));

    const weakTopics = Array.from(weakTopicsSet);
    const strengths = Array.from(strengthsSet);
    if (strengths.length === 0) {
      strengths.push('Demonstrated good effort and structured responses throughout the session.');
    }

    const weaknesses: string[] = [];
    if (weakTopics.length > 0) {
      weaknesses.push(`Requires improvement in ${weakTopics.join(', ')}.`);
    }
    if (communicationScore < 75) {
      weaknesses.push('Answers could be structured more concisely using the STAR method.');
    }
    if (weaknesses.length === 0) {
      weaknesses.push('Minor edge cases in high-scale system design scenarios.');
    }

    const suggestions = [
      'Review core database indexing and query optimization strategies.',
      'Practice explaining code out loud to improve articulation during live technical rounds.',
      'Build smaller proof-of-concept projects to reinforce weak technical areas.',
    ];

    const recommendedResources = [
      'CodeCraft Projects Documentation & SRS Guides',
      'System Design Primer & Architecture Patterns',
      'MDN Web Docs - Asynchronous JavaScript & Promises',
    ];

    return {
      scores: {
        overallScore,
        technicalScore,
        communicationScore,
        confidenceScore,
        codingScore,
        projectKnowledgeScore,
      },
      feedback: {
        strengths,
        weaknesses,
        suggestions,
        summary: `You scored ${overallScore}% overall. You performed well in technical questions with strong clarity. Focus on reinforcing ${weakTopics.slice(0, 2).join(', ') || 'advanced architectural concepts'}.`,
        weakTopics,
        recommendedResources,
      },
    };
  }
}
