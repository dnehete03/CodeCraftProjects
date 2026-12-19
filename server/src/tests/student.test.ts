import request from 'supertest';
import app from '../app';

describe('Student API Integration Tests', () => {
  it('should return 401 unauthorized when fetching student profile without token', async () => {
    const res = await request(app).get('/api/v1/student/profile');
    expect([401, 403]).toContain(res.status);
  });

  it('should return 401 unauthorized when accessing student downloads without token', async () => {
    const res = await request(app).get('/api/v1/student/downloads');
    expect([401, 403]).toContain(res.status);
  });

  it('should return 401 unauthorized when accessing student orders without token', async () => {
    const res = await request(app).get('/api/v1/student/orders');
    expect([401, 403]).toContain(res.status);
  });
});
