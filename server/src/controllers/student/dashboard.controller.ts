// server/src/controllers/student/dashboard.controller.ts
import { Request, Response } from 'express';
import { StudentDashboardService } from '../../services/student/dashboard.service';

export class StudentDashboardController {
  // GET /api/v1/student/dashboard
  static async getDashboard(req: Request, res: Response) {
    try {
      const studentId = (req as any).user?._id?.toString() || (req as any).user?.id;
      const data = await StudentDashboardService.getDashboardStats(studentId);
      return res.json({ success: true, data });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  // GET /api/v1/student/dashboard/recent-purchases
  static async getRecentPurchases(req: Request, res: Response) {
    try {
      const studentId = (req as any).user?._id?.toString() || (req as any).user?.id;
      const data = await StudentDashboardService.getRecentPurchases(studentId);
      return res.json({ success: true, data });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  // GET /api/v1/student/dashboard/recent-downloads
  static async getRecentDownloads(req: Request, res: Response) {
    try {
      const studentId = (req as any).user?._id?.toString() || (req as any).user?.id;
      const data = await StudentDashboardService.getRecentDownloads(studentId);
      return res.json({ success: true, data });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  // GET /api/v1/student/dashboard/recommended-projects
  static async getRecommendedProjects(req: Request, res: Response) {
    try {
      const studentId = (req as any).user?._id?.toString() || (req as any).user?.id;
      const data = await StudentDashboardService.getRecommendedProjects(studentId);
      return res.json({ success: true, data });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  // GET /api/v1/student/dashboard/notifications
  static async getNotifications(req: Request, res: Response) {
    try {
      const studentId = (req as any).user?._id?.toString() || (req as any).user?.id;
      const data = await StudentDashboardService.getNotifications(studentId);
      return res.json({ success: true, data });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}
