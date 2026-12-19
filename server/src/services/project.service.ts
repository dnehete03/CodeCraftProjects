import { Project, Difficulty } from '../models/project.model';
import { Category } from '../models/category.model';
import { ProjectQueryInput } from '../validators/project.validator';
import mongoose from 'mongoose';

export class ProjectService {
  /**
   * Fetch, filter, search, sort, and paginate projects
   */
  static async getProjects(query: ProjectQueryInput) {
    const { q, category, difficulty, course, tech, minPrice, maxPrice, priceStatus, isFeatured, isTrending, sort, limit = 20, page = 1 } = query;
    const filter: any = { status: 'Published' };

    // 1. Full-text search or partial regex search
    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { technologies: { $regex: q, $options: 'i' } },
      ];
    }

    // 2. Filter by Category (slug, name, or ObjectId) - matches Category reference OR Technologies OR domain aliases
    if (category) {
      const isObjectId = /^[0-9a-fA-F]{24}$/.test(category);

      const DOMAIN_ALIASES: Record<string, { slugs: string[]; techs: string[] }> = {
        'mobile-apps': {
          slugs: ['flutter', 'android', 'react-native', 'ios', 'mobile'],
          techs: ['Flutter', 'Android', 'Dart', 'React Native', 'Mobile', 'iOS', 'Firebase']
        },
        'mobile': {
          slugs: ['flutter', 'android', 'react-native', 'ios', 'mobile'],
          techs: ['Flutter', 'Android', 'Dart', 'React Native', 'Mobile', 'iOS', 'Firebase']
        },
        'machine-learning': {
          slugs: ['ml', 'ai', 'data-science', 'python'],
          techs: ['Machine Learning', 'Python', 'AI', 'TensorFlow', 'PyTorch', 'Data Science', 'Scikit-Learn', 'Deep Learning', 'Computer Vision']
        },
        'ml': {
          slugs: ['ml', 'ai', 'data-science', 'python'],
          techs: ['Machine Learning', 'Python', 'AI', 'TensorFlow', 'PyTorch', 'Data Science', 'Scikit-Learn', 'Deep Learning', 'Computer Vision']
        },
        'blockchain-web3': {
          slugs: ['blockchain', 'web3'],
          techs: ['Blockchain', 'Solidity', 'Ethereum', 'Web3', 'Smart Contracts', 'Truffle', 'Hardhat', 'Polygon']
        },
        'blockchain': {
          slugs: ['blockchain', 'web3'],
          techs: ['Blockchain', 'Solidity', 'Ethereum', 'Web3', 'Smart Contracts', 'Truffle', 'Hardhat', 'Polygon']
        },
        'iot-hardware': {
          slugs: ['iot', 'internet-of-things', 'hardware'],
          techs: ['IoT', 'Internet of Things', 'MQTT', 'Raspberry Pi', 'Arduino', 'ESP32', 'Sensors', 'Embedded']
        },
        'iot': {
          slugs: ['iot', 'internet-of-things', 'hardware'],
          techs: ['IoT', 'Internet of Things', 'MQTT', 'Raspberry Pi', 'Arduino', 'ESP32', 'Sensors', 'Embedded']
        },
        'web-development': {
          slugs: ['react', 'nodejs', 'mern-stack', 'php'],
          techs: ['React', 'Node.js', 'MERN Stack', 'PHP', 'JavaScript', 'TypeScript', 'Express', 'HTML', 'CSS', 'Tailwind']
        },
        'web': {
          slugs: ['react', 'nodejs', 'mern-stack', 'php'],
          techs: ['React', 'Node.js', 'MERN Stack', 'PHP', 'JavaScript', 'TypeScript', 'Express', 'HTML', 'CSS', 'Tailwind']
        }
      };

      const normalizedKey = category.toLowerCase().trim();
      const aliasMatch = DOMAIN_ALIASES[normalizedKey];

      let matchingCategoryIds: any[] = [];
      if (isObjectId) {
        matchingCategoryIds = [category];
      } else if (aliasMatch) {
        const foundCats = await Category.find({
          $or: [
            { slug: { $in: aliasMatch.slugs } },
            { name: { $in: aliasMatch.slugs.map(s => new RegExp(`^${s}$`, 'i')) } }
          ]
        }).select('_id');
        matchingCategoryIds = foundCats.map(c => c._id);
      } else {
        const foundCategory = await Category.findOne({
          $or: [
            { slug: { $regex: `^${category}$`, $options: 'i' } },
            { name: { $regex: `^${category}$`, $options: 'i' } },
          ],
        });
        if (foundCategory) matchingCategoryIds = [foundCategory._id];
      }

      const orConditions: any[] = [];
      if (matchingCategoryIds.length > 0) {
        orConditions.push({ category: { $in: matchingCategoryIds } });
      }

      if (aliasMatch) {
        aliasMatch.techs.forEach(t => {
          const escaped = t.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
          orConditions.push({ technologies: { $regex: escaped, $options: 'i' } });
        });
      } else {
        const catEscaped = category.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
        orConditions.push({ technologies: { $regex: `^${catEscaped}$`, $options: 'i' } });
      }

      if (orConditions.length > 0) {
        filter.$and = filter.$and || [];
        filter.$and.push({ $or: orConditions });
      }
    }

    // 3. Filter by Difficulty
    if (difficulty) {
      filter.difficulty = difficulty;
    }

    // 4. Filter by Course
    if (course) {
      filter.course = { $regex: `^${course}$`, $options: 'i' };
    }

    // 5. Filter by Technology
    if (tech) {
      filter.technologies = { $regex: `^${tech}$`, $options: 'i' };
    }

    // 6. Filter by Price Range (evaluating price or discountPrice if present)
    if (minPrice !== undefined || maxPrice !== undefined || priceStatus) {
      if (priceStatus === 'free') {
        filter.$or = [{ price: 0 }, { discountPrice: 0 }];
      } else if (priceStatus === 'paid') {
        filter.$or = [{ price: { $gt: 0 }, discountPrice: null }, { discountPrice: { $gt: 0 } }];
      } else {
        const priceFilter: any = {};
        if (minPrice !== undefined) priceFilter.$gte = minPrice;
        if (maxPrice !== undefined) priceFilter.$lte = maxPrice;
        
        filter.$or = [
          { discountPrice: null, price: priceFilter },
          { discountPrice: priceFilter }
        ];
      }
    }

    if (isFeatured !== undefined) {
      filter.featured = isFeatured;
    }
    
    if (isTrending !== undefined) {
      filter.isTrending = isTrending;
    }

    // Determine Sort order
    let sortCriteria: any = { createdAt: -1 }; // default: newest
    if (sort === 'oldest') {
      sortCriteria = { createdAt: 1 };
    } else if (sort === 'price-low') {
      sortCriteria = { price: 1 };
    } else if (sort === 'price-high') {
      sortCriteria = { price: -1 };
    } else if (sort === 'rating' || sort === 'highest-rated') {
      sortCriteria = { rating: -1 };
    } else if (sort === 'popular' || sort === 'best-selling') {
      sortCriteria = { purchaseCount: -1 };
    } else if (sort === 'most-downloaded') {
      sortCriteria = { downloads: -1 };
    } else if (sort === 'recently-updated') {
      sortCriteria = { updatedAt: -1 };
    }

    // Pagination calculations
    const skip = (page - 1) * limit;

    const [projects, total] = await Promise.all([
      Project.find(filter)
        .populate('category', 'name slug')
        .populate('createdBy', 'name avatar')
        .sort(sortCriteria)
        .skip(skip)
        .limit(limit),
      Project.countDocuments(filter),
    ]);

    return {
      projects,
      total,
      pages: Math.ceil(total / limit),
      currentPage: page,
    };
  }

  /**
   * Get featured projects
   */
  static async getFeaturedProjects(limit = 4) {
    return await Project.find({ featured: true, status: 'Published' })
      .populate('category', 'name slug')
      .populate('createdBy', 'name avatar')
      .limit(limit)
      .sort({ rating: -1 });
  }

  /**
   * Get trending projects
   */
  static async getTrendingProjects(limit = 4) {
    return await Project.find({ isTrending: true, status: 'Published' })
      .populate('category', 'name slug')
      .populate('createdBy', 'name avatar')
      .limit(limit)
      .sort({ purchaseCount: -1 });
  }

  /**
   * Get latest projects
   */
  static async getLatestProjects(limit = 4) {
    return await Project.find({ status: 'Published' })
      .populate('category', 'name slug')
      .populate('createdBy', 'name avatar')
      .limit(limit)
      .sort({ createdAt: -1 });
  }

  /**
   * Find project by slug
   */
  static async getProjectBySlug(slug: string) {
    const project = await Project.findOne({ slug })
      .populate('category', 'name slug')
      .populate('createdBy', 'name avatar');
    if (!project) {
      throw new Error('Project not found');
    }
    return project;
  }

  /**
   * Get related projects based on category or technology
   */
  static async getRelatedProjects(slug: string, limit = 4) {
    const project = await Project.findOne({ slug });
    if (!project) return [];

    return await Project.find({
      _id: { $ne: project._id },
      status: 'Published',
      $or: [
        { category: project.category },
        { technologies: { $in: project.technologies } }
      ]
    })
      .populate('category', 'name slug')
      .populate('createdBy', 'name avatar')
      .limit(limit);
  }

  /**
   * Aggregate real-time project counts directly from published MongoDB project documents
   */
  static async getCategoryCounts() {
    const categories = await Category.find({}).lean();
    const publishedProjects = await Project.find({ status: 'Published' }).lean();

    const results = categories.map((cat: any) => {
      const catIdStr = cat._id.toString();
      const catNameLower = (cat.name || '').toLowerCase();
      const catSlugLower = (cat.slug || '').toLowerCase();

      const matchedCount = publishedProjects.filter((p: any) => {
        const projCatIdStr = (p.category && p.category._id ? p.category._id : p.category)?.toString();
        if (projCatIdStr === catIdStr) return true;

        const techList = (p.technologies || []).map((t: string) => t.toLowerCase());
        if (techList.includes(catNameLower) || techList.includes(catSlugLower)) return true;

        return false;
      }).length;

      return {
        _id: cat._id,
        name: cat.name,
        slug: cat.slug,
        iconName: cat.iconName,
        description: cat.description,
        gradient: cat.gradient,
        count: matchedCount,
      };
    });

    results.sort((a: any, b: any) => b.count - a.count || a.name.localeCompare(b.name));
    return results;
  }

  /**
   * Calculate real database metrics for public homepage stats
   */
  static async getHomepageStats() {
    const [publishedCount, studentCount, purchaseCount, ratingAgg] = await Promise.all([
      Project.countDocuments({ status: 'Published' }),
      mongoose.model('User').countDocuments({ role: 'Student' }),
      mongoose.model('Purchase').countDocuments({ status: { $ne: 'blocked' } }),
      Project.aggregate([
        { $match: { status: 'Published', rating: { $gt: 0 } } },
        { $group: { _id: null, avgRating: { $avg: '$rating' } } }
      ])
    ]);

    const avgRating = ratingAgg.length > 0 && ratingAgg[0].avgRating
      ? Number(ratingAgg[0].avgRating.toFixed(1))
      : 0;

    return {
      publishedProjects: publishedCount,
      registeredStudents: studentCount,
      completedPurchases: purchaseCount,
      averageRating: avgRating,
    };
  }

  /**
   * Get single real featured project from MongoDB for Hero showcase
   */
  static async getHeroFeaturedProject() {
    let project = await Project.findOne({ featured: true, status: 'Published' })
      .populate('category', 'name slug')
      .sort({ featuredOrder: 1, createdAt: -1 });

    if (!project) {
      project = await Project.findOne({ status: 'Published' })
        .populate('category', 'name slug')
        .sort({ rating: -1, createdAt: -1 });
    }

    return project;
  }
}
