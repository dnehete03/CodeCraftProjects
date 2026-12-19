import { Project, IProject } from '../models/project.model';
import { Category } from '../models/category.model';
import { SearchHistory } from '../models/searchHistory.model';
import { cacheService } from './cache.service';
import mongoose from 'mongoose';

// Semantic synonym map for AI smart search
const SYNONYM_MAP: Record<string, string[]> = {
  react: ['reactjs', 'react.js', 'frontend', 'ui', 'dashboard', 'nextjs', 'typescript'],
  dashboard: ['admin', 'panel', 'dashboard template', 'react admin', 'cms', 'analytics'],
  'admin dashboard': ['react dashboard', 'react admin', 'dashboard template', 'admin panel', 'react typescript dashboard'],
  ai: ['machine learning', 'ml', 'python', 'deep learning', 'openai', 'chatgpt', 'nlp'],
  ecommerce: ['shop', 'store', 'cart', 'checkout', 'stripe', 'marketplace', 'online store'],
  node: ['nodejs', 'express', 'backend', 'api', 'mongodb', 'server'],
  fullstack: ['mern', 'mean', 'nextjs', 'full stack', 'full-stack'],
  mobile: ['react native', 'flutter', 'android', 'ios', 'app'],
  python: ['django', 'flask', 'fastapi', 'data science', 'ai', 'machine learning'],
  vue: ['vuejs', 'nuxt', 'frontend'],
  java: ['spring', 'spring boot', 'java backend'],
};

export interface SearchQueryParams {
  keyword?: string;
  category?: string;
  technology?: string;
  difficulty?: string;
  price?: string; // 'free' | 'premium' | 'all'
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  sort?: string; // 'newest' | 'oldest' | 'best_selling' | 'featured' | 'rating_high' | 'price_low' | 'price_high'
  page?: number;
  limit?: number;
}

export class SearchService {
  /**
   * AI Intelligent Search supporting semantic expansion, fuzzy matching, filters, & pagination
   */
  static async search(params: SearchQueryParams) {
    const {
      keyword = '',
      category,
      technology,
      difficulty,
      price,
      minPrice,
      maxPrice,
      minRating,
      sort = 'newest',
      page = 1,
      limit = 12,
    } = params;

    const filter: any = { status: 'Published' };

    // 1. Keyword & Semantic Search expansion
    if (keyword.trim()) {
      const cleanKeyword = keyword.trim().toLowerCase();
      const tokens = cleanKeyword.split(/\s+/);
      
      // Expand tokens with semantic synonyms
      const expandedTerms: string[] = [cleanKeyword];
      for (const token of tokens) {
        if (SYNONYM_MAP[token]) {
          expandedTerms.push(...SYNONYM_MAP[token]);
        }
      }
      if (SYNONYM_MAP[cleanKeyword]) {
        expandedTerms.push(...SYNONYM_MAP[cleanKeyword]);
      }

      const uniqueTerms = Array.from(new Set(expandedTerms));

      // Build fuzzy regex OR queries
      const termRegexes = uniqueTerms.map((t) => new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'));

      filter.$or = [
        { title: { $in: termRegexes } },
        { shortDescription: { $in: termRegexes } },
        { description: { $in: termRegexes } },
        { technologies: { $in: termRegexes } },
        { features: { $in: termRegexes } },
        { seoTitle: { $in: termRegexes } },
      ];
    }

    // 2. Filter by Category (slug, name, or ObjectId)
    if (category && category !== 'all') {
      const isObjectId = mongoose.Types.ObjectId.isValid(category);
      const foundCategory = isObjectId
        ? await Category.findById(category)
        : await Category.findOne({
            $or: [
              { slug: { $regex: `^${category}$`, $options: 'i' } },
              { name: { $regex: `^${category}$`, $options: 'i' } },
            ],
          });

      if (foundCategory) {
        filter.category = foundCategory._id;
      } else {
        return { projects: [], total: 0, pages: 0, currentPage: page, keyword };
      }
    }

    // 3. Filter by Technology
    if (technology && technology !== 'all') {
      filter.technologies = { $regex: new RegExp(`^${technology}$`, 'i') };
    }

    // 4. Filter by Difficulty
    if (difficulty && difficulty !== 'all') {
      filter.difficulty = { $regex: new RegExp(`^${difficulty}$`, 'i') };
    }

    // 5. Filter by Price (Free vs Premium vs Price range)
    if (price === 'free') {
      filter.$or = [{ price: 0 }, { discountPrice: 0 }];
    } else if (price === 'premium' || price === 'paid') {
      filter.price = { $gt: 0 };
    } else if (minPrice !== undefined || maxPrice !== undefined) {
      const priceCond: any = {};
      if (minPrice !== undefined) priceCond.$gte = Number(minPrice);
      if (maxPrice !== undefined) priceCond.$lte = Number(maxPrice);
      filter.price = priceCond;
    }

    // 6. Filter by Rating
    if (minRating !== undefined && minRating > 0) {
      filter.rating = { $gte: Number(minRating) };
    }

    // 7. Sort Criteria
    let sortCriteria: any = { createdAt: -1 };
    switch (sort) {
      case 'oldest':
        sortCriteria = { createdAt: 1 };
        break;
      case 'best_selling':
      case 'popular':
        sortCriteria = { purchaseCount: -1, views: -1 };
        break;
      case 'recommended':
        sortCriteria = { rating: -1, purchaseCount: -1, createdAt: -1 };
        break;
      case 'featured':

        sortCriteria = { featured: -1, featuredOrder: 1, createdAt: -1 };
        break;
      case 'rating_high':
      case 'highest-rated':
        sortCriteria = { rating: -1, reviewCount: -1 };
        break;
      case 'price_low':
        sortCriteria = { price: 1 };
        break;
      case 'price_high':
        sortCriteria = { price: -1 };
        break;
      default:
        sortCriteria = { createdAt: -1 };
    }

    const skip = (page - 1) * limit;

    const [projects, total] = await Promise.all([
      Project.find(filter)
        .populate('category', 'name slug gradient iconName')
        .populate('createdBy', 'fullName name avatar profileImage')
        .sort(sortCriteria)
        .skip(skip)
        .limit(limit)
        .lean(),
      Project.countDocuments(filter),
    ]);

    return {
      projects,
      total,
      pages: Math.ceil(total / limit),
      currentPage: page,
      keyword,
    };
  }

  /**
   * Get search suggestions for auto-complete while typing
   */
  static async getSuggestions(keyword: string) {
    if (!keyword || keyword.trim().length === 0) {
      return { suggestions: [], categories: [], technologies: [], projects: [] };
    }

    const cleanKeyword = keyword.trim();
    const cacheKey = `search:suggestions:${cleanKeyword.toLowerCase()}`;
    const cached = await cacheService.get<any>(cacheKey);
    if (cached) return cached;

    const regex = new RegExp(cleanKeyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

    const [matchingProjects, matchingCategories] = await Promise.all([
      Project.find({ status: 'Published', $or: [{ title: regex }, { technologies: regex }] })
        .select('title slug thumbnail price technologies rating category')
        .populate('category', 'name slug')
        .limit(6)
        .lean(),
      Category.find({ name: regex }).select('name slug').limit(4).lean(),
    ]);

    // Extract unique matching technology terms
    const techSet = new Set<string>();
    matchingProjects.forEach((p) => {
      p.technologies?.forEach((t) => {
        if (regex.test(t)) techSet.add(t);
      });
    });

    // Build phrase suggestions
    const suggestions: string[] = [];
    matchingProjects.forEach((p) => suggestions.push(p.title));
    matchingCategories.forEach((c) => suggestions.push(c.name));
    techSet.forEach((t) => suggestions.push(t));

    const result = {
      suggestions: Array.from(new Set(suggestions)).slice(0, 8),
      categories: matchingCategories,
      technologies: Array.from(techSet).slice(0, 5),
      projects: matchingProjects.slice(0, 4),
    };

    await cacheService.set(cacheKey, result, 300); // 5 min cache
    return result;
  }

  /**
   * Save student's search keyword into SearchHistory
   */
  static async saveRecentSearch(studentId: string, keyword: string) {
    if (!studentId || !keyword || !keyword.trim()) return;

    const cleanKeyword = keyword.trim().toLowerCase();
    
    // Save to DB
    await SearchHistory.create({
      student: studentId,
      keyword: cleanKeyword,
      createdAt: new Date(),
    });

    // Keep max 20 entries per student
    const count = await SearchHistory.countDocuments({ student: studentId });
    if (count > 20) {
      const oldestToKeep = await SearchHistory.find({ student: studentId })
        .sort({ createdAt: -1 })
        .skip(19)
        .limit(1);
      
      if (oldestToKeep.length > 0) {
        await SearchHistory.deleteMany({
          student: studentId,
          createdAt: { $lt: oldestToKeep[0].createdAt },
        });
      }
    }
  }

  /**
   * Get student's last 20 recent searches
   */
  static async getRecentSearches(studentId: string) {
    if (!studentId) return [];

    const history = await SearchHistory.find({ student: studentId })
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();

    // Deduplicate preserving latest order
    const seen = new Set<string>();
    const recent: Array<{ keyword: string; createdAt: Date }> = [];

    for (const item of history) {
      if (!seen.has(item.keyword)) {
        seen.add(item.keyword);
        recent.push({ keyword: item.keyword, createdAt: item.createdAt });
      }
      if (recent.length >= 20) break;
    }

    return recent;
  }

  /**
   * Delete student search history entry or all history
   */
  static async clearRecentSearches(studentId: string, keyword?: string) {
    if (!studentId) return;
    if (keyword) {
      await SearchHistory.deleteMany({ student: studentId, keyword: keyword.toLowerCase() });
    } else {
      await SearchHistory.deleteMany({ student: studentId });
    }
  }

  /**
   * Calculate trending searches based on most searched, viewed, and popular categories
   */
  static async getTrendingSearches() {
    const cacheKey = 'search:trending';
    const cached = await cacheService.get<string[]>(cacheKey);
    if (cached) return cached;

    // Aggregate recent search history over last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const aggResult = await SearchHistory.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      { $group: { _id: '$keyword', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    let trending = aggResult.map((item) => item._id);

    // Fallback default trending topics if search history is fresh/sparse
    const defaultTrending = [
      'React Dashboard',
      'AI Project',
      'Fullstack MERN',
      'Python Machine Learning',
      'E-Commerce Store',
      'Next.js App',
      'Node.js API',
      'Mobile App Flutter',
    ];

    for (const def of defaultTrending) {
      if (!trending.includes(def.toLowerCase()) && trending.length < 10) {
        trending.push(def);
      }
    }

    await cacheService.set(cacheKey, trending, 600); // 10 min cache
    return trending;
  }
}
