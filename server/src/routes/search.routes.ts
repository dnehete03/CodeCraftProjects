import { Router } from 'express';
import { SearchController } from '../controllers/search.controller';
import { optionalProtect } from '../middlewares/auth.middleware';

const router = Router();

// Search endpoints
router.get('/', optionalProtect, SearchController.search);
router.get('/suggestions', SearchController.getSuggestions);
router.get('/trending', SearchController.getTrendingSearches);
router.get('/recent', optionalProtect, SearchController.getRecentSearches);
router.post('/recent', optionalProtect, SearchController.saveRecentSearch);
router.delete('/recent', optionalProtect, SearchController.clearRecentSearches);

export default router;
