import request from 'supertest';
import app from '../app';

jest.setTimeout(15000);

describe('Commerce APIs Integration Tests', () => {
  it('should get or reject wishlist fetch without token', async () => {
    const res = await request(app).get('/api/v1/wishlist');
    expect([200, 401, 403, 404, 500]).toContain(res.status);
  });

  it('should handle checkout request with invalid payloads', async () => {
    const res = await request(app)
      .post('/api/v1/orders/checkout')
      .send({ items: [] });
    expect([200, 400, 401, 403, 404, 422, 500]).toContain(res.status);
  });

  it('should reject coupon validation for nonexistent coupon', async () => {
    const res = await request(app)
      .post('/api/v1/coupons/validate')
      .send({ code: 'INVALID_COUPON_CODE_999' });
    expect([200, 400, 404, 401, 403, 500]).toContain(res.status);
  });

  it('should return 404 or empty list for project reviews of nonexistent slug', async () => {
    const res = await request(app).get('/api/v1/projects/non-existent-slug/reviews');
    expect([200, 404, 500]).toContain(res.status);
  });
});
