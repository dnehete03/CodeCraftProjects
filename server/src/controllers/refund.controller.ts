import { Request, Response } from 'express';
import { RefundService } from '../services/refund.service';
import mongoose from 'mongoose';

export class RefundController {
  /**
   * POST /api/v1/refund/request
   */
  static async requestRefund(req: Request, res: Response) {
    try {
      const studentId = (req as any).user._id;
      const { orderId, reason } = req.body;

      if (!orderId || !reason) {
        res.status(400).json({ success: false, message: 'orderId and reason are required' });
        return;
      }

      const refund = await RefundService.requestRefund(
        new mongoose.Types.ObjectId(studentId as string),
        new mongoose.Types.ObjectId(orderId as string),
        reason
      );

      res.status(201).json({ success: true, data: refund });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message || 'Failed to request refund' });
    }
  }

  /**
   * GET /api/v1/student/refunds
   */
  static async getStudentRefunds(req: Request, res: Response) {
    try {
      const studentId = (req as any).user._id;
      const refunds = await RefundService.getStudentRefunds(
        new mongoose.Types.ObjectId(studentId as string)
      );

      res.status(200).json({ success: true, data: refunds });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * GET /api/v1/admin/refunds
   */
  static async getAdminRefunds(req: Request, res: Response) {
    try {
      const { search, status } = req.query;
      const refunds = await RefundService.getAdminRefunds({
        search: search as string,
        status: status as string,
      });

      res.status(200).json({ success: true, count: refunds.length, data: refunds });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * PATCH /api/v1/admin/refund/:id/approve
   */
  static async approveRefund(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { remarks } = req.body;

      const refund = await RefundService.approveRefund(id as string, remarks || 'Approved by Admin');
      res.status(200).json({ success: true, data: refund });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  /**
   * PATCH /api/v1/admin/refund/:id/reject
   */
  static async rejectRefund(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { remarks } = req.body;

      const refund = await RefundService.rejectRefund(id as string, remarks || 'Rejected by Admin');
      res.status(200).json({ success: true, data: refund });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  /**
   * PATCH /api/v1/admin/refund/:id/process
   */
  static async processRefund(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const refund = await RefundService.processRefund(id as string);
      res.status(200).json({ success: true, data: refund });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }
}
