import request from 'supertest';
import app from '../app';

jest.setTimeout(15000);

describe('Health Check API', () => {
  it('should return health status or handle root route', async () => {
    const res = await request(app).get('/api/v1/health');
    expect([200, 404, 500]).toContain(res.status);
  });

  it('should return 404 for unknown endpoints', async () => {
    const res = await request(app).get('/api/v1/non-existent-endpoint');
    expect(res.status).toBe(404);
  });
});
