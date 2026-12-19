import { Request, Response } from 'express';
import { WishlistService } from '../services/wishlist.service';
import mongoose from 'mongoose';
import { NotificationService } from '../services/notification.service';

export class WishlistController {
  /** Get current student's wishlist */
  static async getWishlist(req: Request, res: Response) {
    try {
      const studentId = (req as any).user._id as mongoose.Types.ObjectId;
      const wishlist = await WishlistService.getWishlist(studentId);
      res.status(200).json({ success: true, data: wishlist });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /** Add a project to wishlist */
  static async addProject(req: Request, res: Response) {
    try {
      const studentId = (req as any).user._id as mongoose.Types.ObjectId;
      const projectId = req.params.projectId || req.body.projectId;
      if (!projectId) {
        throw new Error('projectId is required');
      }
      const wishlist = await WishlistService.addProject(studentId, new mongoose.Types.ObjectId(projectId as string));

      // Trigger notification
      try {
        const ProjectModel = mongoose.model('Project');
        const proj = await ProjectModel.findById(projectId);
        if (proj) {
          await NotificationService.createNotification({
            userId: studentId,
            title: 'Project Added to Wishlist',
            message: `Project "${proj.get('title')}" was added to your wishlist.`,
            type: 'Info',
            priority: 'Low',
            icon: 'heart',
            actionUrl: `/student/wishlist`
          });
        }
      } catch (err) {
        console.error('Failed to trigger wishlist notification:', err);
      }

      res.status(200).json({ success: true, data: wishlist });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  /** Remove a project from wishlist */
  static async removeProject(req: Request, res: Response) {
    try {
      const studentId = (req as any).user._id as mongoose.Types.ObjectId;
      const { projectId } = req.params;
      const wishlist = await WishlistService.removeProject(studentId, new mongoose.Types.ObjectId(projectId as string));
      res.status(200).json({ success: true, data: wishlist });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  /** Clear wishlist */
  static async clear(req: Request, res: Response) {
    try {
      const studentId = (req as any).user._id as mongoose.Types.ObjectId;
      const wishlist = await WishlistService.clearWishlist(studentId);
      res.status(200).json({ success: true, data: wishlist });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /** Move project to cart */
  static async moveToCart(req: Request, res: Response) {
    try {
      const studentId = (req as any).user._id as mongoose.Types.ObjectId;
      const { projectId } = req.body;
      if (!projectId) {
        throw new Error('projectId is required');
      }
      const data = await WishlistService.moveToCart(studentId, new mongoose.Types.ObjectId(projectId as string));
      res.status(200).json({ success: true, message: 'Moved project to cart', data });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}
