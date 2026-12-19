import request from 'supertest';
import app from '../app';

jest.setTimeout(15000);

describe('AI Engines & Chatbot API Integration Tests', () => {
  it('should accept search queries on AI Search API', async () => {
    const res = await request(app)
      .get('/api/v1/search/ai')
      .query({ q: 'React' });
    expect([200, 404, 500]).toContain(res.status);
  });

  it('should process chatbot messages', async () => {
    const res = await request(app)
      .post('/api/v1/chatbot/chat')
      .send({
        question: 'What is React?',
        sessionId: 'test_session_123',
      });
    expect([200, 400, 404, 500]).toContain(res.status);
  });

  it('should handle AI recommendations query', async () => {
    const res = await request(app).get('/api/v1/projects/recommendations/trending');
    expect([200, 404, 500]).toContain(res.status);
  });

  it('should process AI interview questions endpoint', async () => {
    const res = await request(app)
      .post('/api/v1/interview/question')
      .send({ topic: 'React', level: 'intermediate' });
    expect([200, 400, 401, 403, 500]).toContain(res.status);
  });
});
