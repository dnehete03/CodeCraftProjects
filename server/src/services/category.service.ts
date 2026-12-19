import { Category } from '../models/category.model';
import { Project } from '../models/project.model';
import mongoose from 'mongoose';

export class CategoryService {
  /**
   * Get all categories with real-time dynamic projectCount aggregated from MongoDB
   * Uses the single source of truth: Published projects matched by Category reference OR Technologies array
   */
  static async getAllCategories() {
    const categories = await Category.find({}).lean();
    const publishedProjects = await Project.find({ status: 'Published' }).lean();

    const categoriesWithCount = categories.map((cat: any) => {
      const catIdStr = cat._id.toString();
      const catNameLower = (cat.name || '').toLowerCase();
      const catSlugLower = (cat.slug || '').toLowerCase();

      const matchedCount = publishedProjects.filter((p: any) => {
        // 1. Match direct category ObjectId reference
        const projCatIdStr = (p.category && p.category._id ? p.category._id : p.category)?.toString();
        if (projCatIdStr === catIdStr) return true;

        // 2. Match technology array (e.g. React, Python, Flutter, Node.js)
        const techList = (p.technologies || []).map((t: string) => t.toLowerCase());
        if (techList.includes(catNameLower) || techList.includes(catSlugLower)) return true;

        return false;
      }).length;

      return {
        ...cat,
        projectCount: matchedCount,
      };
    });

    categoriesWithCount.sort((a, b) => b.projectCount - a.projectCount || a.name.localeCompare(b.name));
    return categoriesWithCount;
  }

  /**
   * Increment project count for a category (compatibility hook)
   */
  static async incrementProjectCount(categoryId: string) {
    if (!mongoose.Types.ObjectId.isValid(categoryId)) return null;
    return await Category.findByIdAndUpdate(categoryId, { $inc: { projectCount: 1 } });
  }
}

export default CategoryService;
