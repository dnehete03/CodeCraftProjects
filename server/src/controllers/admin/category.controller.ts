import { Request, Response } from 'express';
import { CategoryService } from '../../services/admin/category.service';

export class AdminCategoryController {
  static async createCategory(req: Request, res: Response) {
    try {
      const creatorId = (req as any).user?._id?.toString() || (req as any).user?.id || req.body.createdBy || '65afbe85334fc4be9ecb1be7';
      const data = await CategoryService.createCategory(req.body, (req as any).file?.path, creatorId);
      return res.status(201).json({ success: true, data });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async getCategories(req: Request, res: Response) {
    try {
      const { page = '1', limit = '20', search = '' } = req.query as any;
      const result = await CategoryService.getCategories({ page: Number(page), limit: Number(limit), search: String(search) });
      return res.json({ success: true, ...result });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async getCategory(req: Request, res: Response) {
    try {
      const category = await CategoryService.getCategoryById(req.params.id as string);
      if (!category) return res.status(404).json({ success: false, message: 'Category not found' });
      return res.json({ success: true, data: category });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async updateCategory(req: Request, res: Response) {
    try {
      const data = await CategoryService.updateCategory(req.params.id as string, req.body, (req as any).file?.path);
      return res.json({ success: true, data });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async deleteCategory(req: Request, res: Response) {
    try {
      await CategoryService.deleteCategory(req.params.id as string);
      return res.json({ success: true, message: 'Category deleted' });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async toggleStatus(req: Request, res: Response) {
    try {
      const { status } = req.body;
      const category = await CategoryService.toggleStatus(req.params.id as string, status);
      return res.json({ success: true, data: category });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}
