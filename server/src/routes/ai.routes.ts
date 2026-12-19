import { Router } from 'express';
import { AIController } from '../controllers/ai.controller';
import { protectAdmin } from '../middlewares/auth.middleware';

const router = Router();

// Protect all AI Intelligence endpoints (Admin / Super Admin only)
router.use(protectAdmin);

// Specific section generators
router.post('/project/description', AIController.generateDescription);
router.post('/project/summary', AIController.generateSummary);
router.post('/project/readme', AIController.generateReadme);
router.post('/project/seo', AIController.generateSeo);
router.post('/project/tags', AIController.generateTags);
router.post('/project/category', AIController.generateCategory);
router.post('/project/techstack', AIController.generateTechStack);
router.post('/project/features', AIController.generateFeatures);
router.post('/project/documentation', AIController.generateDocumentation);

// All-in-one generator
router.post('/project/complete', AIController.generateComplete);

// Admin AI generation logs
router.get('/history', AIController.getHistory);

export default router;
