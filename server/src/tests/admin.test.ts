import request from 'supertest';
import app from '../app';

describe('Admin API Integration Tests', () => {
  it('should return 401 unauthorized when fetching admin analytics without admin JWT', async () => {
    const res = await request(app).get('/api/v1/admin/analytics/dashboard');
    expect([401, 403]).toContain(res.status);
  });

  it('should return 401 unauthorized when accessing admin projects list without token', async () => {
    const res = await request(app).get('/api/v1/admin/projects');
    expect([401, 403]).toContain(res.status);
  });

  it('should return 401 unauthorized when accessing admin students management without token', async () => {
    const res = await request(app).get('/api/v1/admin/students');
    expect([401, 403]).toContain(res.status);
  });

  it('should return 401 unauthorized when accessing admin orders management without token', async () => {
    const res = await request(app).get('/api/v1/admin/orders');
    expect([401, 403]).toContain(res.status);
  });
});
