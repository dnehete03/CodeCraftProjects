import { http, HttpResponse } from 'msw';

export const handlers = [
  // Auth Mocks
  http.post('/api/v1/auth/login', () => {
    return HttpResponse.json({
      success: true,
      message: 'Login successful',
      token: 'fake-jwt-token',
      user: {
        _id: 'user-123',
        fullName: 'Test User',
        email: 'test@codecraft.com',
        role: 'student',
      },
    });
  }),

  http.post('/api/v1/auth/register', () => {
    return HttpResponse.json({
      success: true,
      message: 'Registration successful',
      user: {
        _id: 'user-124',
        fullName: 'New Student',
        email: 'newstudent@codecraft.com',
        role: 'student',
      },
    });
  }),

  http.post('/api/v1/auth/verify-otp', () => {
    return HttpResponse.json({
      success: true,
      message: 'OTP verified successfully',
    });
  }),

  http.post('/api/v1/auth/forgot-password', () => {
    return HttpResponse.json({
      success: true,
      message: 'Password reset link sent to email',
    });
  }),

  http.post('/api/v1/auth/reset-password', () => {
    return HttpResponse.json({
      success: true,
      message: 'Password updated successfully',
    });
  }),

  // Projects Mocks
  http.get('/api/v1/projects', () => {
    return HttpResponse.json({
      success: true,
      data: [
        {
          _id: 'proj-1',
          title: 'E-Commerce Marketplace',
          slug: 'ecommerce-marketplace',
          price: 49.99,
          discountPrice: 29.99,
          technologies: ['React', 'Node.js', 'MongoDB'],
          rating: 4.8,
          reviewsCount: 12,
        },
      ],
      total: 1,
    });
  }),

  http.get('/api/v1/projects/:slug', () => {
    return HttpResponse.json({
      success: true,
      data: {
        _id: 'proj-1',
        title: 'E-Commerce Marketplace',
        slug: 'ecommerce-marketplace',
        description: 'Complete e-commerce platform',
        price: 49.99,
        discountPrice: 29.99,
        technologies: ['React', 'Node.js', 'MongoDB'],
        rating: 4.8,
        reviewsCount: 12,
      },
    });
  }),

  // Wishlist & Cart Mocks
  http.get('/api/v1/wishlist', () => {
    return HttpResponse.json({
      success: true,
      data: [],
    });
  }),

  http.get('/api/v1/cart', () => {
    return HttpResponse.json({
      success: true,
      data: { items: [], total: 0 },
    });
  }),

  // AI & Chatbot Mocks
  http.post('/api/v1/chatbot/chat', () => {
    return HttpResponse.json({
      success: true,
      answer: 'This is an AI generated response for testing.',
      sources: [],
    });
  }),

  http.get('/api/v1/admin/analytics/dashboard', () => {
    return HttpResponse.json({
      success: true,
      data: {
        totalRevenue: 15400,
        activeStudents: 320,
        totalProjects: 45,
        conversionRate: 12.4,
      },
    });
  }),
];
