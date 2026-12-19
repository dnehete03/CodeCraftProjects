import { Router } from 'express';
import multer from 'multer';
import { AdminWebsiteController } from '../../controllers/admin/website.controller';
import { protectAdmin } from '../../middlewares/auth.middleware';

const router = Router();

// Protect all admin website routes
router.use(protectAdmin);

// Self-contained memory storage multer setup to handle diverse file uploads (image, logo, favicon, avatar)
const storage = multer.memoryStorage();
const imageFilter = (req: any, file: any, cb: any) => {
  const imageMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/x-icon', 'image/vnd.microsoft.icon'];
  if (imageMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid image file type. Supported types: JPG, PNG, WEBP, ICO'));
  }
};
const upload = multer({
  storage,
  fileFilter: imageFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

// Banners
router.post('/banners', upload.single('image'), AdminWebsiteController.createBanner);
router.get('/banners', AdminWebsiteController.getBanners);
router.get('/banners/:id', AdminWebsiteController.getBanner);
router.put('/banners/:id', upload.single('image'), AdminWebsiteController.updateBanner);
router.delete('/banners/:id', AdminWebsiteController.deleteBanner);
router.patch('/banners/:id/status', AdminWebsiteController.toggleBannerStatus);

// Featured Projects
router.get('/featured-projects', AdminWebsiteController.getFeaturedProjects);
router.post('/featured-projects/:projectId', AdminWebsiteController.addFeaturedProject);
router.delete('/featured-projects/:projectId', AdminWebsiteController.removeFeaturedProject);
router.patch('/featured-projects/order', AdminWebsiteController.updateFeaturedOrder);

// Testimonials
router.post('/testimonials', upload.single('avatar'), AdminWebsiteController.createTestimonial);
router.get('/testimonials', AdminWebsiteController.getTestimonials);
router.put('/testimonials/:id', upload.single('avatar'), AdminWebsiteController.updateTestimonial);
router.delete('/testimonials/:id', AdminWebsiteController.deleteTestimonial);
router.patch('/testimonials/:id/status', AdminWebsiteController.toggleTestimonialStatus);

// FAQs
router.post('/faqs', AdminWebsiteController.createFaq);
router.get('/faqs', AdminWebsiteController.getFaqs);
router.put('/faqs/:id', AdminWebsiteController.updateFaq);
router.delete('/faqs/:id', AdminWebsiteController.deleteFaq);
router.patch('/faqs/:id/status', AdminWebsiteController.toggleFaqStatus);

// Contact Information
router.get('/contact', AdminWebsiteController.getContact);
router.put('/contact', AdminWebsiteController.updateContact);

// Social Media Links
router.get('/social-links', AdminWebsiteController.getSocialLinks);
router.post('/social-links', AdminWebsiteController.createSocialLink);
router.put('/social-links/:id', AdminWebsiteController.updateSocialLink);
router.delete('/social-links/:id', AdminWebsiteController.deleteSocialLink);

// Website Settings
router.get('/settings', AdminWebsiteController.getSettings);
router.put(
  '/settings',
  upload.fields([
    { name: 'logo', maxCount: 1 },
    { name: 'favicon', maxCount: 1 },
  ]),
  AdminWebsiteController.updateSettings
);

export default router;
