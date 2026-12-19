import { Request, Response } from 'express';
import { Payment } from '../../models/Payment.model';
import { User } from '../../models/user.model';
import { Order } from '../../models/Order.model';
import { Types } from 'mongoose';

export class AdminPaymentController {
  /**
   * GET /api/v1/admin/payments
   * Queries and filters all payments (for payments page)
   */
  static async getPayments(req: Request, res: Response) {
    try {
      const {
        page = '1',
        limit = '20',
        search = '',
        status,
        dateRange,
        minAmount,
        maxAmount,
        exportFormat
      } = req.query as any;

      const query: any = {};

      // Status filter
      if (status) {
        query.status = status;
      }

      // Date range filter
      if (dateRange) {
        const now = new Date();
        if (dateRange === 'today') {
          const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          query.createdAt = { $gte: startOfDay };
        } else if (dateRange === 'this_week') {
          const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
          startOfWeek.setHours(0, 0, 0, 0);
          query.createdAt = { $gte: startOfWeek };
        } else if (dateRange === 'this_month') {
          const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
          query.createdAt = { $gte: startOfMonth };
        }
      }

      // Amount range filter (paise in DB)
      if (minAmount || maxAmount) {
        query.amount = {};
        if (minAmount) {
          query.amount.$gte = Number(minAmount) * 100;
        }
        if (maxAmount) {
          query.amount.$lte = Number(maxAmount) * 100;
        }
      }

      // Search by Transaction ID, Razorpay IDs, or Student Name/Email
      if (search) {
        if (Types.ObjectId.isValid(search)) {
          query.$or = [{ _id: search }, { orderId: search }];
        } else {
          // Find matching students
          const matchingStudents = await User.find({
            $or: [
              { fullName: { $regex: search, $options: 'i' } },
              { email: { $regex: search, $options: 'i' } },
            ],
          }).select('_id');
          const studentIds = matchingStudents.map((s) => s._id);

          query.$or = [
            { razorpayOrderId: { $regex: search, $options: 'i' } },
            { razorpayPaymentId: { $regex: search, $options: 'i' } },
            { studentId: { $in: studentIds } },
          ];
        }
      }

      // If export format is requested, retrieve all records
      if (exportFormat === 'csv') {
        const payments = await Payment.find(query)
          .populate('studentId', 'fullName email')
          .populate('orderId', 'projects')
          .sort({ createdAt: -1 });

        return res.json({ success: true, payments });
      }

      const pNum = Number(page);
      const lNum = Number(limit);
      const total = await Payment.countDocuments(query);
      const payments = await Payment.find(query)
        .populate('studentId', 'fullName email')
        .populate('orderId', 'projects')
        .skip((pNum - 1) * lNum)
        .limit(lNum)
        .sort({ createdAt: -1 });

      return res.json({
        success: true,
        total,
        page: pNum,
        limit: lNum,
        payments
      });
    } catch (error: any) {
      console.error('[AdminPaymentController] getPayments error:', error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * POST /api/v1/admin/payments/:id/refund
   * Manually trigger refund status
   */
  static async triggerRefund(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const payment = await Payment.findById(id);
      if (!payment) {
        return res.status(404).json({ success: false, message: 'Payment not found' });
      }

      payment.status = 'Refunded';
      await payment.save();

      if (payment.orderId) {
        await Order.findByIdAndUpdate(payment.orderId, {
          paymentStatus: 'Refunded',
          orderStatus: 'Cancelled',
          downloadAccess: false
        });
      }

      return res.json({ success: true, message: 'Payment refunded successfully', data: payment });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}
