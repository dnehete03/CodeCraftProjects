import request from 'supertest';
import app from '../app';

describe('Admin Analytics API Integration Tests', () => {
  it('should block non-admin access to analytics dashboard', async () => {
    const res = await request(app).get('/api/v1/admin/analytics/dashboard');
    expect([401, 403]).toContain(res.status);
  });
});
