import { Project, IProject } from '../models/project.model';
import { RecentlyViewed } from '../models/recentlyViewed.model';
import { Recommendation } from '../models/recommendation.model';
import { Purchase } from '../models/Purchase.model';
import { Wishlist } from '../models/Wishlist.model';
import { cacheService } from './cache.service';
import mongoose from 'mongoose';

export class RecommendationService {
  /**
   * Record a project view for a student and increment project views
   */
  static async recordProjectView(projectId: string, studentId?: string) {
    if (!mongoose.Types.ObjectId.isValid(projectId)) return;

    // Increment project view count
    await Project.findByIdAndUpdate(projectId, { $inc: { views: 1 } });

    if (studentId && mongoose.Types.ObjectId.isValid(studentId)) {
      // Upsert into RecentlyViewed collection
      await RecentlyViewed.findOneAndUpdate(
        { student: studentId, project: projectId },
        { createdAt: new Date() },
        { upsert: true, new: true }
      );

      // Keep only top 30 recently viewed
      const count = await RecentlyViewed.countDocuments({ student: studentId });
      if (count > 30) {
        const items = await RecentlyViewed.find({ student: studentId })
          .sort({ createdAt: -1 })
          .skip(29)
          .limit(1);

        if (items.length > 0) {
          await RecentlyViewed.deleteMany({
            student: studentId,
            createdAt: { $lt: items[0].createdAt },
          });
        }
      }
    }
  }

  /**
   * Get recently viewed projects for a student (max 30)
   */
  static async getRecentlyViewed(studentId: string, limit = 30) {
    if (!studentId || !mongoose.Types.ObjectId.isValid(studentId)) return [];

    const records = await RecentlyViewed.find({ student: studentId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate({
        path: 'project',
        match: { status: 'Published' },
        populate: [
          { path: 'category', select: 'name slug' },
          { path: 'createdBy', select: 'fullName name avatar' },
        ],
      })
      .lean();

    return records.filter((r) => r.project != null).map((r) => r.project);
  }

  /**
   * Calculate similarity score between target project and candidate project
   * Factors: Category (30%), Technologies (30%), Difficulty (15%), Price Range (15%), Ratings & Demand (10%)
   */
  static calculateSimilarityScore(target: IProject, candidate: IProject): number {
    let score = 0;

    // 1. Category match (30 points)
    if (target.category && candidate.category) {
      const targetCat = target.category.toString();
      const candidateCat = candidate.category.toString();
      if (targetCat === candidateCat) score += 30;
    }

    // 2. Technology overlap (30 points max)
    if (target.technologies?.length && candidate.technologies?.length) {
      const targetTechs = target.technologies.map((t) => t.toLowerCase());
      const candidateTechs = candidate.technologies.map((t) => t.toLowerCase());
      
      const intersection = targetTechs.filter((t) => candidateTechs.includes(t));
      const union = Array.from(new Set([...targetTechs, ...candidateTechs]));
      
      const jaccard = union.length > 0 ? intersection.length / union.length : 0;
      score += Math.round(jaccard * 30);
    }

    // 3. Difficulty match (15 points)
    if (target.difficulty && candidate.difficulty && target.difficulty === candidate.difficulty) {
      score += 15;
    }

    // 4. Price range proximity (15 points)
    const targetPrice = target.discountPrice ?? target.price;
    const candidatePrice = candidate.discountPrice ?? candidate.price;
    const priceDiff = Math.abs(targetPrice - candidatePrice);
    if (priceDiff <= 10) score += 15;
    else if (priceDiff <= 25) score += 10;
    else if (priceDiff <= 50) score += 5;

    // 5. Popularity/Quality bonus (10 points max)
    const ratingBonus = (candidate.rating || 0) * 1.5; // up to 7.5 points
    const popularityBonus = Math.min(2.5, (candidate.purchaseCount || 0) * 0.1);
    score += ratingBonus + popularityBonus;

    return Math.round(score);
  }

  /**
   * Get Similar Projects for a given project ID
   */
  static async getSimilarProjects(projectId: string, limit = 6) {
    if (!mongoose.Types.ObjectId.isValid(projectId)) return [];

    const targetProject = await Project.findById(projectId);
    if (!targetProject) return [];

    // Find candidate projects in same category or overlapping technologies
    const candidates = await Project.find({
      _id: { $ne: targetProject._id },
      status: 'Published',
      $or: [
        { category: targetProject.category },
        { technologies: { $in: targetProject.technologies } },
      ],
    })
      .populate('category', 'name slug')
      .populate('createdBy', 'fullName name avatar')
      .lean();

    // Score candidates
    const scoredCandidates = candidates.map((candidate: any) => ({
      ...candidate,
      similarityScore: this.calculateSimilarityScore(targetProject, candidate as IProject),
    }));

    // Sort by highest similarity score
    scoredCandidates.sort((a, b) => b.similarityScore - a.similarityScore);

    return scoredCandidates.slice(0, limit);
  }

  /**
   * Get 6 Related Projects for Project Details Page
   */
  static async getRelatedProjects(projectId: string, limit = 6) {
    if (!mongoose.Types.ObjectId.isValid(projectId)) return [];

    const targetProject = await Project.findById(projectId);
    if (!targetProject) return [];

    const related = await Project.find({
      _id: { $ne: targetProject._id },
      status: 'Published',
      $or: [
        { category: targetProject.category },
        { technologies: { $in: targetProject.technologies } },
      ],
    })
      .populate('category', 'name slug')
      .populate('createdBy', 'fullName name avatar')
      .sort({ rating: -1, purchaseCount: -1 })
      .limit(limit)
      .lean();

    return related;
  }

  /**
   * Get "Students Also Bought" projects
   */
  static async getStudentsAlsoBought(projectId: string, limit = 6) {
    if (!mongoose.Types.ObjectId.isValid(projectId)) return [];

    // Find student IDs who purchased this project
    const purchases = await Purchase.find({ project: projectId }).select('student').limit(50);
    const studentIds = purchases.map((p) => p.student);

    if (studentIds.length === 0) {
      // Fallback to top selling in same category
      return this.getRelatedProjects(projectId, limit);
    }

    // Find other projects bought by these students
    const siblingPurchases = await Purchase.aggregate([
      { $match: { student: { $in: studentIds }, project: { $ne: new mongoose.Types.ObjectId(projectId) } } },
      { $group: { _id: '$project', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: limit },
    ]);

    const projectIds = siblingPurchases.map((sp) => sp._id);
    if (projectIds.length === 0) {
      return this.getRelatedProjects(projectId, limit);
    }

    const projects = await Project.find({ _id: { $in: projectIds }, status: 'Published' })
      .populate('category', 'name slug')
      .populate('createdBy', 'fullName name avatar')
      .lean();

    return projects;
  }

  /**
   * Get "Because You Purchased..." recommendations
   */
  static async getBecauseYouPurchased(studentId: string, limit = 6) {
    if (!studentId || !mongoose.Types.ObjectId.isValid(studentId)) return null;

    // Get student's latest purchase
    const latestPurchase = await Purchase.findOne({ student: studentId })
      .sort({ purchaseDate: -1 })
      .populate({
        path: 'project',
        populate: { path: 'category', select: 'name slug' },
      });

    if (!latestPurchase || !latestPurchase.project) return null;

    const baseProject = latestPurchase.project as any;
    const recommendations = await this.getSimilarProjects(baseProject._id.toString(), limit);

    return {
      purchasedProject: {
        _id: baseProject._id,
        title: baseProject.title,
        slug: baseProject.slug,
        thumbnail: baseProject.thumbnail,
      },
      projects: recommendations,
    };
  }

  /**
   * Personalized AI Recommendation Engine for Student ("Recommended for You")
   */
  static async getRecommendedForStudent(studentId?: string, limit = 10) {
    if (!studentId || !mongoose.Types.ObjectId.isValid(studentId)) {
      // Fallback for guest users: Popular & Top Rated
      return this.getPopularProjects(limit);
    }

    const cacheKey = `recommendations:${studentId}`;
    const cached = await cacheService.get<any[]>(cacheKey);
    if (cached && cached.length > 0) return cached;

    // Gather student activity data
    const [purchases, wishlistDoc, viewedRecords] = await Promise.all([
      Purchase.find({ student: studentId }).populate('project'),
      Wishlist.findOne({ student: studentId }),
      RecentlyViewed.find({ student: studentId }).sort({ createdAt: -1 }).limit(20).populate('project'),
    ]);

    const purchasedProjectIds = purchases.map((p: any) => p.project?._id?.toString()).filter(Boolean);
    const wishlistedProjectIds = (wishlistDoc?.projects || []).map((id) => id.toString());
    const viewedProjectIds = viewedRecords.map((r: any) => r.project?._id?.toString()).filter(Boolean);

    const excludeIds = Array.from(new Set([...purchasedProjectIds, ...wishlistedProjectIds]));

    // Extract preferred categories & technologies
    const categoryCounts: Record<string, number> = {};
    const techCounts: Record<string, number> = {};

    const processProject = (proj: any, weight: number) => {
      if (!proj) return;
      if (proj.category) {
        const catId = proj.category._id ? proj.category._id.toString() : proj.category.toString();
        categoryCounts[catId] = (categoryCounts[catId] || 0) + weight;
      }
      if (proj.technologies) {
        proj.technologies.forEach((t: string) => {
          const techLower = t.toLowerCase();
          techCounts[techLower] = (techCounts[techLower] || 0) + weight;
        });
      }
    };

    // Purchased items get weight 5, wishlisted get weight 3, viewed get weight 1
    purchases.forEach((p: any) => processProject(p.project, 5));
    if (wishlistDoc) {
      const wishlistedProjects = await Project.find({ _id: { $in: wishlistDoc.projects } });
      wishlistedProjects.forEach((p) => processProject(p, 3));
    }
    viewedRecords.forEach((r: any) => processProject(r.project, 1));

    // Fetch candidate published projects not purchased
    const candidates = await Project.find({
      _id: { $nin: excludeIds.map((id) => new mongoose.Types.ObjectId(id)) },
      status: 'Published',
    })
      .populate('category', 'name slug')
      .populate('createdBy', 'fullName name avatar')
      .lean();

    // Score candidates based on student affinity
    const scored = candidates.map((cand: any) => {
      let score = 0;

      // Category affinity match (max 35)
      const candCatId = cand.category?._id ? cand.category._id.toString() : cand.category?.toString();
      if (candCatId && categoryCounts[candCatId]) {
        score += Math.min(35, categoryCounts[candCatId] * 5);
      }

      // Tech stack match (max 35)
      if (cand.technologies) {
        cand.technologies.forEach((t: string) => {
          const techLower = t.toLowerCase();
          if (techCounts[techLower]) {
            score += Math.min(10, techCounts[techLower] * 2.5);
          }
        });
      }

      // Quality & Popularity metrics (max 30)
      score += (cand.rating || 0) * 4; // up to 20
      score += Math.min(10, (cand.purchaseCount || 0) * 0.2 + (cand.views || 0) * 0.01);

      return {
        ...cand,
        recommendationScore: Math.round(score),
        reason: categoryCounts[candCatId] ? 'Based on your interest in this category' : 'Recommended for you',
      };
    });

    scored.sort((a, b) => b.recommendationScore - a.recommendationScore);
    const result = scored.slice(0, limit);

    // Persist to Recommendation collection asynchronously
    Recommendation.findOneAndUpdate(
      { student: studentId },
      {
        recommendedProjects: result.map((r) => ({
          project: r._id,
          score: r.recommendationScore,
          reason: r.reason,
        })),
        updatedAt: new Date(),
      },
      { upsert: true }
    ).catch(() => {});

    await cacheService.set(cacheKey, result, 900); // 15 min cache
    return result;
  }

  /**
   * Get Trending Projects (calculated from views, downloads, purchases, ratings)
   */
  static async getTrendingProjects(limit = 8) {
    const cacheKey = `projects:trending:${limit}`;
    const cached = await cacheService.get<any[]>(cacheKey);
    if (cached) return cached;

    const projects = await Project.find({ status: 'Published' })
      .populate('category', 'name slug')
      .populate('createdBy', 'fullName name avatar')
      .lean();

    const scored = projects.map((p: any) => {
      const score =
        (p.purchaseCount || 0) * 5 +
        (p.downloads || 0) * 3 +
        (p.views || 0) * 1 +
        (p.rating || 0) * 10 +
        (p.isTrending ? 50 : 0);

      return { ...p, score };
    });

    scored.sort((a, b) => b.score - a.score);
    const result = scored.slice(0, limit);

    await cacheService.set(cacheKey, result, 900);
    return result;
  }

  /**
   * Get Popular Projects (calculated from views, downloads, purchases, rating, wishlist)
   */
  static async getPopularProjects(limit = 8) {
    const cacheKey = `projects:popular:${limit}`;
    const cached = await cacheService.get<any[]>(cacheKey);
    if (cached) return cached;

    const projects = await Project.find({ status: 'Published' })
      .populate('category', 'name slug')
      .populate('createdBy', 'fullName name avatar')
      .sort({ purchaseCount: -1, rating: -1, views: -1 })
      .limit(limit)
      .lean();

    await cacheService.set(cacheKey, projects, 900);
    return projects;
  }
}
