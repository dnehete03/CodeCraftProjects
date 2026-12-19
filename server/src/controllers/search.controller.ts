import { Request, Response } from 'express';
import { SearchService } from '../services/search.service';
import { RecommendationService } from '../services/recommendation.service';

export class SearchController {
  /**
   * AI Intelligent Search Endpoint
   * GET /api/v1/search
   */
  static async search(req: Request, res: Response) {
    try {
      const { keyword, category, technology, difficulty, price, minPrice, maxPrice, minRating, sort, page, limit } = req.query;

      const result = await SearchService.search({
        keyword: keyword as string,
        category: category as string,
        technology: technology as string,
        difficulty: difficulty as string,
        price: price as string,
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        minRating: minRating ? Number(minRating) : undefined,
        sort: sort as string,
        page: page ? Number(page) : 1,
        limit: limit ? Number(limit) : 12,
      });

      // Automatically log search history if student is logged in and keyword provided
      if (req.user?._id && keyword && (keyword as string).trim().length > 0) {
        SearchService.saveRecentSearch(req.user._id.toString(), keyword as string).catch(() => {});
      }

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to execute search',
      });
    }
  }

  /**
   * Auto Suggestions while typing
   * GET /api/v1/search/suggestions
   */
  static async getSuggestions(req: Request, res: Response) {
    try {
      const keyword = (req.query.keyword || req.query.q || '') as string;
      const suggestions = await SearchService.getSuggestions(keyword);

      res.status(200).json({
        success: true,
        data: suggestions,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch suggestions',
      });
    }
  }

  /**
   * Trending search keywords
   * GET /api/v1/search/trending
   */
  static async getTrendingSearches(req: Request, res: Response) {
    try {
      const trending = await SearchService.getTrendingSearches();

      res.status(200).json({
        success: true,
        data: trending,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch trending searches',
      });
    }
  }

  /**
   * Get Student Recent Search History
   * GET /api/v1/search/recent
   */
  static async getRecentSearches(req: Request, res: Response) {
    try {
      const studentId = req.user?._id?.toString();
      if (!studentId) {
        return res.status(200).json({ success: true, data: [] });
      }

      const recent = await SearchService.getRecentSearches(studentId);
      res.status(200).json({
        success: true,
        data: recent,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch recent searches',
      });
    }
  }

  /**
   * Save a recent search query explicitly
   * POST /api/v1/search/recent
   */
  static async saveRecentSearch(req: Request, res: Response) {
    try {
      const studentId = req.user?._id?.toString();
      const { keyword } = req.body;

      if (studentId && keyword) {
        await SearchService.saveRecentSearch(studentId, keyword);
      }

      res.status(200).json({
        success: true,
        message: 'Search history recorded',
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to record search history',
      });
    }
  }

  /**
   * Clear search history
   * DELETE /api/v1/search/recent
   */
  static async clearRecentSearches(req: Request, res: Response) {
    try {
      const studentId = req.user?._id?.toString();
      const { keyword } = req.query;

      if (studentId) {
        await SearchService.clearRecentSearches(studentId, keyword as string);
      }

      res.status(200).json({
        success: true,
        message: 'Search history cleared',
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to clear search history',
      });
    }
  }

  /**
   * Record project view (Stores in RecentlyViewedCollection)
   * POST /api/v1/projects/view/:id
   */
  static async recordViewedProject(req: Request, res: Response) {
    try {
      const id = req.params.id as string;
      const studentId = req.user?._id?.toString();

      await RecommendationService.recordProjectView(id, studentId);

      res.status(200).json({
        success: true,
        message: 'Project view recorded',
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to record project view',
      });
    }
  }

  /**
   * Get personalized recommendations for student
   * GET /api/v1/projects/recommended
   */
  static async getRecommended(req: Request, res: Response) {
    try {
      const studentId = req.user?._id?.toString();
      const limit = req.query.limit ? Number(req.query.limit) : 10;

      const recommendations = await RecommendationService.getRecommendedForStudent(studentId, limit);

      res.status(200).json({
        success: true,
        data: recommendations,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch recommendations',
      });
    }
  }

  /**
   * Get similar projects by ID
   * GET /api/v1/projects/similar/:id
   */
  static async getSimilarProjects(req: Request, res: Response) {
    try {
      const id = req.params.id as string;
      const limit = req.query.limit ? Number(req.query.limit) : 6;

      const projects = await RecommendationService.getSimilarProjects(id, limit);

      res.status(200).json({
        success: true,
        data: projects,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch similar projects',
      });
    }
  }

  /**
   * Get 6 related projects by ID
   * GET /api/v1/projects/related/:id
   */
  static async getRelatedProjects(req: Request, res: Response) {
    try {
      const id = req.params.id as string;
      const limit = req.query.limit ? Number(req.query.limit) : 6;

      const projects = await RecommendationService.getRelatedProjects(id, limit);

      res.status(200).json({
        success: true,
        data: projects,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch related projects',
      });
    }
  }

  /**
   * Get Students Also Bought by ID
   * GET /api/v1/projects/also-bought/:id
   */
  static async getStudentsAlsoBought(req: Request, res: Response) {
    try {
      const id = req.params.id as string;
      const limit = req.query.limit ? Number(req.query.limit) : 6;

      const projects = await RecommendationService.getStudentsAlsoBought(id, limit);


      res.status(200).json({
        success: true,
        data: projects,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch students also bought projects',
      });
    }
  }

  /**
   * Get Because You Purchased recommendations
   * GET /api/v1/projects/because-purchased
   */
  static async getBecauseYouPurchased(req: Request, res: Response) {
    try {
      const studentId = req.user?._id?.toString();
      if (!studentId) {
        return res.status(200).json({ success: true, data: null });
      }

      const data = await RecommendationService.getBecauseYouPurchased(studentId);

      res.status(200).json({
        success: true,
        data,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch because you purchased recommendations',
      });
    }
  }

  /**
   * Get trending projects
   * GET /api/v1/projects/trending
   */
  static async getTrendingProjects(req: Request, res: Response) {
    try {
      const limit = req.query.limit ? Number(req.query.limit) : 8;

      const projects = await RecommendationService.getTrendingProjects(limit);

      res.status(200).json({
        success: true,
        data: projects,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch trending projects',
      });
    }
  }

  /**
   * Get popular projects
   * GET /api/v1/projects/popular
   */
  static async getPopularProjects(req: Request, res: Response) {
    try {
      const limit = req.query.limit ? Number(req.query.limit) : 8;

      const projects = await RecommendationService.getPopularProjects(limit);

      res.status(200).json({
        success: true,
        data: projects,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch popular projects',
      });
    }
  }

  /**
   * Get recently viewed projects for student
   * GET /api/v1/projects/recently-viewed
   */
  static async getRecentlyViewed(req: Request, res: Response) {
    try {
      const studentId = req.user?._id?.toString();
      if (!studentId) {
        return res.status(200).json({ success: true, data: [] });
      }

      const limit = req.query.limit ? Number(req.query.limit) : 30;
      const projects = await RecommendationService.getRecentlyViewed(studentId, limit);

      res.status(200).json({
        success: true,
        data: projects,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch recently viewed projects',
      });
    }
  }
}
