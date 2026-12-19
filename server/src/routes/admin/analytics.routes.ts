import { Router } from 'express';
import { AdminAnalyticsController } from '../../controllers/admin.analytics.controller';
import { protectAdmin } from '../../middlewares/auth.middleware';

const router = Router();

// Require Admin / Super Admin Authentication
router.use(protectAdmin);

// Standard Analytics & Business Intelligence Endpoints
router.get('/analytics/dashboard', AdminAnalyticsController.getDashboard);
router.get('/analytics/revenue', AdminAnalyticsController.getRevenue);
router.get('/analytics/orders', AdminAnalyticsController.getOrders);
router.get('/analytics/students', AdminAnalyticsController.getStudents);
router.get('/analytics/projects', AdminAnalyticsController.getProjectAnalytics);
router.get('/analytics/categories', AdminAnalyticsController.getCategorySales);
router.get('/analytics/forecast', AdminAnalyticsController.getForecast);
router.get('/analytics/insights', AdminAnalyticsController.getInsights);
router.get('/analytics/report', AdminAnalyticsController.getReport);
router.post('/analytics/export', AdminAnalyticsController.exportData);
router.post('/analytics/email-report', AdminAnalyticsController.emailReport);

// Backward Compatibility Routes for Legacy Frontend Dashboard Widgets
router.get('/analytics/overview', AdminAnalyticsController.getOverview);
router.get('/analytics/monthly-sales', AdminAnalyticsController.getMonthlySales);
router.get('/analytics/best-projects', AdminAnalyticsController.getBestProjects);
router.get('/analytics/category-sales', AdminAnalyticsController.getCategorySales);
router.get('/reports/sales', AdminAnalyticsController.getSalesReport);
router.get('/reports/orders', AdminAnalyticsController.getOrdersReport);
router.get('/reports/students', AdminAnalyticsController.getStudentsReport);

export default router;
