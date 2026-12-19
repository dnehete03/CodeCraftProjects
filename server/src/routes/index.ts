import { Router } from 'express';
import authRoutes from './auth.routes';
import categoryRoutes from './category.routes';
import projectRoutes from './project.routes';
import studentRoutes from './student.routes';
import studentPortalRoutes from './student/studentPortal.routes';
import studentDownloadRoutes from './student/download.routes';
import studentProfileRoutes from './student/profile.routes';
import studentDashboardRoutes from './student/dashboard.routes';
import studentNotificationRoutes from './student/notification.routes';
import studentSupportRoutes from './student/support.routes';
import studentCheckoutRoutes from './student/checkout.routes';
import studentPurchaseRoutes from './student/purchase.routes';
import cartRoutes from './cart.routes';
import wishlistRoutes from './wishlist.routes';
import studentReviewRoutes from './student/review.routes';
import adminRoutes from './admin.routes';
import dashboardRoutes from './admin/dashboard.routes';
// New admin sub‑routers
import adminCategoryRoutes from './admin/category.routes';
import adminProjectRoutes from './admin/project.routes';
import adminStudentRoutes from './admin/student.routes';
import adminOrderRoutes from './admin/order.routes';
import adminReviewRoutes from './admin/review.routes';
import adminCouponRoutes from './admin/coupon.routes';
import adminWebsiteRoutes from './admin/website.routes';
import adminAnalyticsRoutes from './admin/analytics.routes';
import adminProfileRoutes from './admin/profile.routes';
import adminSettingsRoutes from './admin/businessSettings.routes';
import adminActivityLogRoutes from './admin/activityLog.routes';
import paymentRoutes from './payment.routes';
import invoiceRoutes from './invoice.routes';
import refundRoutes from './refund.routes';
import adminPaymentRoutes from './admin/payment.routes';
import adminInvoiceRoutes from './admin/invoice.routes';

import searchRoutes from './search.routes';
import aiRoutes from './ai.routes';
import interviewRoutes from './interview.routes';
import chatbotRoutes from './chatbot.routes';
import systemRoutes from './system.routes';
import { SystemController } from '../controllers/system.controller';

const router = Router();

// Public routes
router.use('/', systemRoutes);
router.use('/auth', authRoutes);
router.use('/ai', aiRoutes);
router.use('/interview', interviewRoutes);
router.use('/chatbot', chatbotRoutes);


import testimonialRoutes from './testimonial.routes';
import newsletterRoutes from './newsletter.routes';
import bannerRoutes from './banner.routes';

router.use('/categories', categoryRoutes);
router.use('/projects', projectRoutes);
router.use('/search', searchRoutes);
router.use('/testimonials', testimonialRoutes);
router.use('/newsletter', newsletterRoutes);
router.use('/banners', bannerRoutes);

router.use('/student/dashboard', studentDashboardRoutes);
router.use('/student', studentRoutes);
router.use('/student', studentPortalRoutes);
router.use('/', studentDownloadRoutes);
router.use('/student', studentProfileRoutes);
router.use('/', studentNotificationRoutes);
router.use('/support', studentSupportRoutes);
router.use('/student/checkout', studentCheckoutRoutes);
router.use('/student/purchases', studentPurchaseRoutes);
router.use('/student/cart', cartRoutes);
router.use('/wishlist', wishlistRoutes);
router.use('/student/reviews', studentReviewRoutes);
router.use('/admin', adminRoutes);
router.use('/admin/dashboard', dashboardRoutes);

// Admin management routes (protected via adminRoutes middleware)
router.use('/admin/categories', adminCategoryRoutes);
router.use('/admin/projects', adminProjectRoutes);
router.use('/admin/students', adminStudentRoutes);
router.use('/admin/orders', adminOrderRoutes);
router.use('/admin/reviews', adminReviewRoutes);
router.use('/admin/coupons', adminCouponRoutes);
router.use('/admin/website', adminWebsiteRoutes);
router.use('/admin', adminAnalyticsRoutes);
router.use('/admin/profile', adminProfileRoutes);
router.use('/admin/settings', adminSettingsRoutes);
router.use('/admin/activity-logs', adminActivityLogRoutes);
router.use('/admin/payments', adminPaymentRoutes);
router.use('/admin/invoices', adminInvoiceRoutes);

// Payment routes
router.use('/payment', paymentRoutes);

// Invoice routes
router.use('/invoice', invoiceRoutes);

// Refund routes
router.use('/refund', refundRoutes);


router.get('/health', SystemController.getHealth);

export default router;