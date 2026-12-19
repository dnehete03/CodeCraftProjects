import { Request } from 'express';
import { ActivityLog } from '../models/ActivityLog.model';
import mongoose from 'mongoose';

export const logActivity = async (
  req: Request,
  action: string,
  status: 'success' | 'failed' | 'warning' = 'success',
  details?: Record<string, any>
) => {
  try {
    const user = (req as any).user;
    if (!user || !user._id) return;

    // Basic extraction from user-agent
    const userAgent = req.headers['user-agent'] || '';
    let browser = 'Unknown';
    let os = 'Unknown';
    let device = 'Desktop';

    if (userAgent.includes('Chrome')) browser = 'Chrome';
    else if (userAgent.includes('Firefox')) browser = 'Firefox';
    else if (userAgent.includes('Safari')) browser = 'Safari';
    else if (userAgent.includes('Edge')) browser = 'Edge';

    if (userAgent.includes('Windows')) os = 'Windows';
    else if (userAgent.includes('Mac')) os = 'MacOS';
    else if (userAgent.includes('Linux')) os = 'Linux';
    else if (userAgent.includes('Android')) { os = 'Android'; device = 'Mobile'; }
    else if (userAgent.includes('iPhone') || userAgent.includes('iPad')) { os = 'iOS'; device = 'Mobile'; }

    const ipAddress = req.ip || req.connection.remoteAddress || 'Unknown';

    await ActivityLog.create({
      action,
      user: new mongoose.Types.ObjectId(user._id),
      ipAddress,
      browser,
      os,
      device,
      status,
      details,
    });
  } catch (error) {
    console.error('Failed to log activity:', error);
  }
};
