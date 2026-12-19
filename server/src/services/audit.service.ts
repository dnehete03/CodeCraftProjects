import { Types } from 'mongoose';
import { AuditLog, IAuditLog } from '../models/AuditLog.model';

export interface LogAuditParams {
  adminId: string | Types.ObjectId;
  action: string;
  module: string;
  oldData?: Record<string, any>;
  newData?: Record<string, any>;
  ipAddress?: string;
}

export class AuditService {
  static async logAudit(params: LogAuditParams): Promise<IAuditLog> {
    const audit = await AuditLog.create({
      adminId: new Types.ObjectId(params.adminId.toString()),
      action: params.action,
      module: params.module,
      oldData: params.oldData,
      newData: params.newData,
      ipAddress: params.ipAddress || '127.0.0.1',
    });
    return audit;
  }

  static async getAllAuditLogsAdmin(moduleQuery = ''): Promise<IAuditLog[]> {
    const filter: any = {};
    if (moduleQuery) {
      filter.module = new RegExp(moduleQuery, 'i');
    }
    return await AuditLog.find(filter)
      .populate('adminId', 'fullName email role')
      .sort({ createdAt: -1 })
      .limit(100);
  }
}
