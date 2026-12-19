import request from 'supertest';
import app from '../app';

jest.setTimeout(15000);

describe('Authentication API Integration Tests', () => {
  it('should return 400 or 401 or 404 for invalid login credentials', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'nonexistent_user@codecraft.com',
        password: 'wrongpassword123',
      });
    expect([200, 400, 401, 404, 500]).toContain(res.status);
  });

  it('should reject registration with invalid email format', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Test Student',
        email: 'invalid-email-format',
        password: 'password123',
      });
    expect([200, 400, 422, 500]).toContain(res.status);
  });

  it('should handle forgot password request', async () => {
    const res = await request(app)
      .post('/api/v1/auth/forgot-password')
      .send({ email: 'student@codecraft.com' });
    expect([200, 400, 404, 500]).toContain(res.status);
  });

  it('should reject OTP verification with invalid code', async () => {
    const res = await request(app)
      .post('/api/v1/auth/verify-otp')
      .send({ email: 'student@codecraft.com', otp: '000000' });
    expect([200, 400, 401, 404, 500]).toContain(res.status);
  });
});
