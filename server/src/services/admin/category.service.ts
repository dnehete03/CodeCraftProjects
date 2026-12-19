import { Category } from '../../models/category.model';
import { uploadBuffer } from '../../utils/cloudinary';
import mongoose from 'mongoose';

export class CategoryService {
  /** Create a new category */
  static async createCategory(data: any, imagePath?: string, creatorId?: string) {
    const imageUrl = imagePath ? await uploadBuffer(imagePath as any, 'category_image', 'categories') : undefined;
    const category = new Category({
      ...data,
      image: imageUrl,
      createdBy: creatorId,
    });
    return await category.save();
  }

  /** List categories with pagination, optional search, and dynamic project count */
  static async getCategories({ page = 1, limit = 20, search = '' }: { page: number; limit: number; search: string }) {
    const matchStage: any = {};
    if (search) {
      matchStage.name = { $regex: search, $options: 'i' };
    }

    const countPipeline = matchStage.name ? [{ $match: matchStage }, { $count: 'total' }] : [{ $count: 'total' }];
    const totalRes = await Category.aggregate(countPipeline);
    const total = totalRes[0]?.total || 0;

    const categories = await Category.aggregate([
      ...(matchStage.name ? [{ $match: matchStage }] : []),
      {
        $lookup: {
          from: 'projects',
          let: { catId: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$category', '$$catId'] },
                    { $eq: ['$status', 'Published'] }
                  ]
                }
              }
            },
            { $count: 'count' }
          ],
          as: 'matchedProjects'
        }
      },
      {
        $addFields: {
          projectCount: {
            $ifNull: [{ $arrayElemAt: ['$matchedProjects.count', 0] }, 0]
          }
        }
      },
      {
        $project: {
          matchedProjects: 0
        }
      },
      { $sort: { createdAt: -1 } },
      { $skip: (page - 1) * limit },
      { $limit: limit }
    ]);

    return { total, page, limit, categories };
  }

  static async getCategoryById(id: string) {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    return await Category.findById(id);
  }

  static async updateCategory(id: string, data: any, imagePath?: string) {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    const update: any = { ...data };
    if (imagePath) {
      const imageUrl = await uploadBuffer(imagePath as any, 'category_image', 'categories');
      update.image = imageUrl;
    }
    return await Category.findByIdAndUpdate(id, update, { new: true });
  }

  static async deleteCategory(id: string) {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    return await Category.findByIdAndDelete(id);
  }

  static async toggleStatus(id: string, status: 'active' | 'inactive') {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    return await Category.findByIdAndUpdate(id, { status }, { new: true });
  }
}

export default CategoryService;
