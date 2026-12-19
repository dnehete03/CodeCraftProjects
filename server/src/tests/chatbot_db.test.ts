import request from 'supertest';
import app from '../app';
import mongoose from 'mongoose';
import config from '../config';

jest.setTimeout(30000);

describe('Chatbot Database-Driven Project Search API Tests', () => {
  beforeAll(async () => {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(config.mongoUri);
    }
  });

  afterAll(async () => {
    await mongoose.disconnect();
  });

  it('should query real MongoDB records and NEVER return unpublished projects like Online Learning Platform', async () => {
    const res = await request(app)
      .post('/api/v1/chatbot/chat')
      .send({
        question: 'Find React projects',
        sessionId: 'test_session_react_api_strict',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.answer).toBeDefined();

    const lowerAnswer = res.body.data.answer.toLowerCase();
    // Blockchain Voting System is the real published React project
    expect(lowerAnswer).toContain('blockchain voting system');

    // MUST NOT return unpublished/draft projects
    expect(lowerAnswer).not.toContain('online learning platform');
    expect(lowerAnswer).not.toContain('hospital management system');
    expect(lowerAnswer).not.toContain('inventory management with barcode');
  });

  it('should honestly report 0 projects when searching for a technology with no published projects in DB', async () => {
    const res = await request(app)
      .post('/api/v1/chatbot/chat')
      .send({
        question: 'Show me DevOps projects',
        sessionId: 'test_session_devops_api_strict',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.answer).toBeDefined();
    expect(res.body.data.answer.toLowerCase()).toMatch(/couldn't find any|no.*available/i);
  });
});
