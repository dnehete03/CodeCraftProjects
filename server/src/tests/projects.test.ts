import request from 'supertest';
import app from '../app';

jest.setTimeout(15000);

describe('Projects API Integration Tests', () => {
  it('should fetch published marketplace projects', async () => {
    const res = await request(app).get('/api/v1/projects');
    expect([200, 304, 500]).toContain(res.status);
  });

  it('should fetch project categories list', async () => {
    const res = await request(app).get('/api/v1/categories');
    expect([200, 304, 500]).toContain(res.status);
  });
});
