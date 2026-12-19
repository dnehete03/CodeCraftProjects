import { Request, Response } from 'express';
import { StudentPortalService } from '../services/studentPortal.service';

export class StudentPortalController {
  // Wishlist
  static async getWishlist(req: Request, res: Response): Promise<void> {
    try {
      const studentId = (req as any).user?.id || (req as any).user?._id;
      const wishlist = await StudentPortalService.getWishlist(studentId);
      res.status(200).json({ success: true, data: wishlist });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch wishlist' });
    }
  }

  static async addToWishlist(req: Request, res: Response): Promise<void> {
    try {
      const studentId = (req as any).user?.id || (req as any).user?._id;
      const { projectId } = req.body;
      if (!projectId) {
        res.status(400).json({ success: false, message: 'projectId is required' });
        return;
      }
      const wishlist = await StudentPortalService.addToWishlist(studentId, projectId);
      res.status(200).json({ success: true, message: 'Added to wishlist', data: wishlist });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to add to wishlist' });
    }
  }

  static async removeFromWishlist(req: Request, res: Response): Promise<void> {
    try {
      const studentId = (req as any).user?.id || (req as any).user?._id;
      const { projectId } = req.params;
      const wishlist = await StudentPortalService.removeFromWishlist(studentId, projectId as string);
      res.status(200).json({ success: true, message: 'Removed from wishlist', data: wishlist });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to remove from wishlist' });
    }
  }

  static async moveToCart(req: Request, res: Response): Promise<void> {
    try {
      const studentId = (req as any).user?.id || (req as any).user?._id;
      const { projectId } = req.body;
      if (!projectId) {
        res.status(400).json({ success: false, message: 'projectId is required' });
        return;
      }
      const data = await StudentPortalService.moveToCart(studentId, projectId);
      res.status(200).json({ success: true, message: 'Moved project to cart', data });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to move project to cart' });
    }
  }

  // Cart
  static async getCart(req: Request, res: Response): Promise<void> {
    try {
      const studentId = (req as any).user?.id || (req as any).user?._id;
      const cart = await StudentPortalService.getCart(studentId);
      res.status(200).json({ success: true, data: cart });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch cart' });
    }
  }

  static async addToCart(req: Request, res: Response): Promise<void> {
    try {
      const studentId = (req as any).user?.id || (req as any).user?._id;
      const { projectId } = req.body;
      if (!projectId) {
        res.status(400).json({ success: false, message: 'projectId is required' });
        return;
      }
      const cart = await StudentPortalService.addToCart(studentId, projectId);
      res.status(200).json({ success: true, message: 'Added to cart', data: cart });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to add to cart' });
    }
  }

  static async removeFromCart(req: Request, res: Response): Promise<void> {
    try {
      const studentId = (req as any).user?.id || (req as any).user?._id;
      const { projectId } = req.params;
      const cart = await StudentPortalService.removeFromCart(studentId, projectId as string);
      res.status(200).json({ success: true, message: 'Removed from cart', data: cart });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to remove from cart' });
    }
  }

  static async clearCart(req: Request, res: Response): Promise<void> {
    try {
      const studentId = (req as any).user?.id || (req as any).user?._id;
      const cart = await StudentPortalService.clearCart(studentId);
      res.status(200).json({ success: true, message: 'Cart cleared', data: cart });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to clear cart' });
    }
  }

  // Purchases
  static async getPurchasedProjects(req: Request, res: Response): Promise<void> {
    try {
      const studentId = (req as any).user?.id || (req as any).user?._id;
      const purchases = await StudentPortalService.getPurchasedProjects(studentId);
      res.status(200).json({ success: true, count: purchases.length, data: purchases });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch purchased projects' });
    }
  }

  // Downloads
  static async getDownloads(req: Request, res: Response): Promise<void> {
    try {
      const studentId = (req as any).user?.id || (req as any).user?._id;
      const downloads = await StudentPortalService.getDownloads(studentId);
      res.status(200).json({ success: true, count: downloads.length, data: downloads });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch downloads' });
    }
  }

  static async logDownload(req: Request, res: Response): Promise<void> {
    try {
      const studentId = (req as any).user?.id || (req as any).user?._id;
      const { orderId, url } = req.body;
      const record = await StudentPortalService.logDownload(studentId, orderId, url);
      res.status(201).json({ success: true, data: record });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to log download' });
    }
  }

  // Orders
  static async getOrders(req: Request, res: Response): Promise<void> {
    try {
      const studentId = (req as any).user?.id || (req as any).user?._id;
      const orders = await StudentPortalService.getOrders(studentId);
      res.status(200).json({ success: true, count: orders.length, data: orders });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch orders' });
    }
  }

  // Notifications
  static async getNotifications(req: Request, res: Response): Promise<void> {
    try {
      const studentId = (req as any).user?.id || (req as any).user?._id;
      const data = await StudentPortalService.getNotifications(studentId);
      res.status(200).json({ success: true, data });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch notifications' });
    }
  }

  static async markNotificationRead(req: Request, res: Response): Promise<void> {
    try {
      const studentId = (req as any).user?.id || (req as any).user?._id;
      const { id } = req.params;
      const data = await StudentPortalService.markAsRead(id as string, studentId);
      res.status(200).json({ success: true, data });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to mark notification as read' });
    }
  }

  static async markAllNotificationsRead(req: Request, res: Response): Promise<void> {
    try {
      const studentId = (req as any).user?.id || (req as any).user?._id;
      const data = await StudentPortalService.markAllAsRead(studentId);
      res.status(200).json({ success: true, data });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to mark all notifications as read' });
    }
  }

  static async deleteNotification(req: Request, res: Response): Promise<void> {
    try {
      const studentId = (req as any).user?.id || (req as any).user?._id;
      const { id } = req.params;
      const data = await StudentPortalService.deleteNotification(id as string, studentId);
      res.status(200).json({ success: true, data });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to delete notification' });
    }
  }

  static async deleteAllNotifications(req: Request, res: Response): Promise<void> {
    try {
      const studentId = (req as any).user?.id || (req as any).user?._id;
      const data = await StudentPortalService.deleteAllNotifications(studentId);
      res.status(200).json({ success: true, data });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to delete all notifications' });
    }
  }
}
