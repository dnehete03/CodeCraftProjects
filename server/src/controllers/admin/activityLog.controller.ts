import { Request, Response } from 'express';
import { ActivityLog } from '../../models/ActivityLog.model';

export class AdminActivityLogController {
  // Get all activity logs with pagination and search
  static async getLogs(req: Request, res: Response) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;
      const skip = (page - 1) * limit;
      const search = req.query.search as string;
      const status = req.query.status as string;
      const actionFilter = req.query.action as string;

      const query: any = {};
      
      if (search) {
        query.action = { $regex: search, $options: 'i' };
      }
      if (status) {
        query.status = status;
      }
      if (actionFilter) {
        query.action = actionFilter;
      }

      const logs = await ActivityLog.find(query)
        .populate('user', 'fullName email role avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

      const total = await ActivityLog.countDocuments(query);

      res.status(200).json({
        success: true,
        data: logs,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit)
        }
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // Clear all logs (Super Admin only)
  static async clearLogs(req: Request, res: Response) {
    try {
      const user = (req as any).user;
      
      if (user.role !== 'Super Admin') {
        return res.status(403).json({ success: false, message: 'Only Super Admin can clear logs' });
      }

      await ActivityLog.deleteMany({});
      
      res.status(200).json({ success: true, message: 'All activity logs have been cleared' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}
