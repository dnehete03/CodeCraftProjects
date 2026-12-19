import request from 'supertest';
import app from '../app';
import mongoose from 'mongoose';
import config from '../config';

jest.setTimeout(25000);

describe('Live Category Project Counts DB Source of Truth', () => {
  beforeAll(async () => {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(config.mongoUri);
    }
  });

  afterAll(async () => {
    await mongoose.disconnect();
  });

  it('should return live dynamic aggregated category counts matching project listings', async () => {
    const res = await request(app).get('/api/v1/categories');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);

    const categories = res.body.data;
    expect(categories.length).toBe(16);

    const react = categories.find((c: any) => c.slug === 'react');
    expect(react).toBeDefined();
    expect(react.projectCount).toBe(2);

    const nodejs = categories.find((c: any) => c.slug === 'nodejs');
    expect(nodejs).toBeDefined();
    expect(nodejs.projectCount).toBe(2);

    const flutter = categories.find((c: any) => c.slug === 'flutter');
    expect(flutter).toBeDefined();
    expect(flutter.projectCount).toBe(1);

    const python = categories.find((c: any) => c.slug === 'python');
    expect(python).toBeDefined();
    expect(python.projectCount).toBe(1);

    const java = categories.find((c: any) => c.slug === 'java');
    expect(java).toBeDefined();
    expect(java.projectCount).toBe(0);

    const mern = categories.find((c: any) => c.slug === 'mern-stack');
    expect(mern).toBeDefined();
    expect(mern.projectCount).toBe(0);
  });

  it('should return live aggregated counts on /api/v1/projects/category-counts matching /api/v1/categories', async () => {
    const res = await request(app).get('/api/v1/projects/category-counts');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);

    const counts = res.body.data;
    const react = counts.find((c: any) => c.slug === 'react');
    expect(react.count).toBe(2);

    const flutter = counts.find((c: any) => c.slug === 'flutter');
    expect(flutter.count).toBe(1);
  });
});
