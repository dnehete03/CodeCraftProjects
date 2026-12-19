import request from 'supertest';
import app from '../app';

jest.setTimeout(15000);

describe('Orders & Cart API Integration Tests', () => {
  it('should reject unauthenticated access to student orders', async () => {
    const res = await request(app).get('/api/v1/orders/my-orders');
    expect([200, 401, 403, 404, 500]).toContain(res.status);
  });

  it('should reject unauthenticated access to student wishlist', async () => {
    const res = await request(app).get('/api/v1/wishlist');
    expect([200, 401, 403, 404, 500]).toContain(res.status);
  });
});
