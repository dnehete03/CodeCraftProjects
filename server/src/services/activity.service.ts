import { Types } from 'mongoose';
import { ActivityLog, IActivityLog } from '../models/ActivityLog.model';

export interface LogActivityParams {
  userId: string | Types.ObjectId;
  action: string;
  module?: string;
  description?: string;
  ipAddress?: string;
  browser?: string;
  device?: string;
  location?: string;
  status?: 'success' | 'failed' | 'warning';
  details?: Record<string, any>;
}

export class ActivityService {
  static async logActivity(params: LogActivityParams): Promise<IActivityLog> {
    const activity = await ActivityLog.create({
      user: new Types.ObjectId(params.userId.toString()),
      userModel: 'User',
      action: params.action,
      module: params.module || 'General',
      description: params.description || `${params.action} performed`,
      ipAddress: params.ipAddress || '127.0.0.1',
      browser: params.browser || 'Unknown',
      device: params.device || 'Desktop',
      location: params.location || 'Unknown',
      status: params.status || 'success',
      details: params.details || {},
    });
    return activity;
  }

  static async getStudentActivityLogs(userId: Types.ObjectId): Promise<IActivityLog[]> {
    return await ActivityLog.find({ user: userId }).sort({ createdAt: -1 }).limit(50);
  }

  static async getAllActivityLogsAdmin(query = ''): Promise<IActivityLog[]> {
    const filter: any = {};
    if (query) {
      filter.$or = [
        { action: new RegExp(query, 'i') },
        { module: new RegExp(query, 'i') },
        { description: new RegExp(query, 'i') },
      ];
    }
    return await ActivityLog.find(filter)
      .populate('user', 'fullName email role')
      .sort({ createdAt: -1 })
      .limit(100);
  }
}
