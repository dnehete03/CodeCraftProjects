import { AIInterviewService } from '../services/aiInterview.service';

describe('AI Mock Interview Question Generation & Track Tests', () => {
  const tracks = ['Project Viva', 'Technical', 'Coding', 'HR', 'System Design', 'Behavioral'];
  const modes = [
    { mode: 'Quick', expected: 3 },
    { mode: 'Standard', expected: 5 },
    { mode: 'Advanced', expected: 8 },
  ];

  // Test all 18 combinations
  tracks.forEach((track) => {
    describe(`Track: ${track}`, () => {
      modes.forEach(({ mode, expected }) => {
        it(`should generate exactly ${expected} questions for ${track} in ${mode} mode`, async () => {
          const questions = await AIInterviewService.generateQuestions({
            interviewType: track,
            mode: mode,
            projectTitle: track === 'Project Viva' ? 'Smart Home IoT Dashboard' : undefined,
            technologies: ['React', 'Python', 'MQTT'],
            count: expected,
          });

          expect(questions).toHaveLength(expected);

          // Assert no duplicate questions in this session
          const uniqueTexts = new Set(questions.map((q) => q.question));
          expect(uniqueTexts.size).toBe(expected);
        });
      });
    });
  });

  it('should generate Project Viva questions specifically contextualized to the project', async () => {
    const projectTitle = 'Smart Home IoT Dashboard';
    const technologies = ['Python', 'MQTT', 'React'];
    const questions = await AIInterviewService.generateQuestions({
      interviewType: 'Project Viva',
      mode: 'Quick',
      projectTitle,
      technologies,
      count: 3,
    });

    expect(questions).toHaveLength(3);
    expect(questions.some((q) => q.question.includes(projectTitle))).toBe(true);
  });

  it('should ensure HR track produces only HR/Culture questions without coding or architecture questions', async () => {
    const hrQuestions = await AIInterviewService.generateQuestions({
      interviewType: 'HR',
      mode: 'Standard',
      count: 5,
    });

    expect(hrQuestions).toHaveLength(5);
    hrQuestions.forEach((q) => {
      expect(q.technology).toBe('HR');
      expect(q.question.toLowerCase()).not.toContain('mongodb indexing');
      expect(q.question.toLowerCase()).not.toContain('hash map');
      expect(q.question.toLowerCase()).not.toContain('docker');
    });
  });

  it('should ensure Coding track produces only DSA/Coding questions', async () => {
    const codingQuestions = await AIInterviewService.generateQuestions({
      interviewType: 'Coding',
      mode: 'Standard',
      count: 5,
    });

    expect(codingQuestions).toHaveLength(5);
    codingQuestions.forEach((q) => {
      expect(q.question.toLowerCase()).not.toContain('tell me about yourself');
      expect(q.question.toLowerCase()).not.toContain('salary expectation');
      expect(q.question.toLowerCase()).not.toContain('why do you want to join');
    });
  });

  it('should ensure System Design track produces distributed architecture questions', async () => {
    const sdQuestions = await AIInterviewService.generateQuestions({
      interviewType: 'System Design',
      mode: 'Advanced',
      count: 8,
    });

    expect(sdQuestions).toHaveLength(8);
    expect(sdQuestions.some((q) => q.question.toLowerCase().includes('design') || q.question.toLowerCase().includes('distributed') || q.question.toLowerCase().includes('scalable'))).toBe(true);
  });

  it('should ensure Behavioral track produces situational / STAR scenario questions', async () => {
    const behQuestions = await AIInterviewService.generateQuestions({
      interviewType: 'Behavioral',
      mode: 'Quick',
      count: 3,
    });

    expect(behQuestions).toHaveLength(3);
    behQuestions.forEach((q) => {
      expect(q.technology).toBe('Behavioral');
    });
  });

  it('should avoid cross-session duplicate questions when excludeQuestionIds is provided', async () => {
    const session1 = await AIInterviewService.generateQuestions({
      interviewType: 'Technical',
      mode: 'Quick',
      count: 3,
    });

    const session1Ids = session1.map((q) => q.questionId.split('_')[0] + '_' + q.questionId.split('_')[1]);

    const session2 = await AIInterviewService.generateQuestions({
      interviewType: 'Technical',
      mode: 'Quick',
      count: 3,
      excludeQuestionIds: session1Ids,
    });

    const session2Ids = session2.map((q) => q.questionId.split('_')[0] + '_' + q.questionId.split('_')[1]);
    const intersection = session1Ids.filter((id) => session2Ids.includes(id));
    expect(intersection.length).toBe(0);
  });

  it('should evaluate student answers with score and constructive feedback', async () => {
    const evaluation = await AIInterviewService.evaluateAnswer({
      question: 'Explain the difference between SQL and NoSQL databases.',
      type: 'Short Answer',
      studentAnswer: 'SQL databases are relational and table-based with fixed schema and ACID compliance, while NoSQL databases like MongoDB are document or key-value based and horizontally scalable.',
      technology: 'Database',
      interviewType: 'Technical',
    });

    expect(evaluation.score).toBeGreaterThanOrEqual(60);
    expect(evaluation.strengths.length).toBeGreaterThan(0);
    expect(evaluation.improvements.length).toBeGreaterThan(0);
  });
});
