import { Router } from 'express';
import { ProjectController } from '../controllers/project.controller';
import { SearchController } from '../controllers/search.controller';
import { optionalProtect } from '../middlewares/auth.middleware';

const router = Router();

// Recommendation & Search specialized endpoints (Must come before /:slug)
router.get('/homepage-stats', ProjectController.getHomepageStats);
router.get('/hero-featured', ProjectController.getHeroFeatured);
router.get('/featured', ProjectController.getFeatured);
router.get('/trending', SearchController.getTrendingProjects);
router.get('/popular', SearchController.getPopularProjects);
router.get('/latest', ProjectController.getLatest);
router.get('/category-counts', ProjectController.getCategoryCounts);
router.get('/recommended', optionalProtect, SearchController.getRecommended);
router.get('/recently-viewed', optionalProtect, SearchController.getRecentlyViewed);
router.get('/because-purchased', optionalProtect, SearchController.getBecauseYouPurchased);

// Project specific recommendation endpoints
router.post('/view/:id', optionalProtect, SearchController.recordViewedProject);
router.get('/similar/:id', SearchController.getSimilarProjects);
router.get('/related/:id', SearchController.getRelatedProjects);
router.get('/also-bought/:id', SearchController.getStudentsAlsoBought);

// General list & search
router.get('/', ProjectController.getProjects);

// Fetch single project by slug
router.get('/:slug', ProjectController.getBySlug);

// Fetch related projects by slug (legacy fallback)
router.get('/:slug/related', ProjectController.getRelated);

export default router;
