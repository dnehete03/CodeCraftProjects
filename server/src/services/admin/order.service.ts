import { Order } from '../../models/Order.model';
import { User } from '../../models/user.model';
import { Types } from 'mongoose';

export class OrderService {
  static async getOrders({
    page = 1,
    limit = 10,
    search = '',
    paymentStatus,
    orderStatus,
    dateRange,
  }: {
    page?: number;
    limit?: number;
    search?: string;
    paymentStatus?: string;
    orderStatus?: string;
    dateRange?: string;
  }) {
    const query: any = {};

    // Filter by Payment Status (Enforce display of ONLY Paid Orders by default)
    if (paymentStatus) {
      query.paymentStatus = { $regex: new RegExp(`^${paymentStatus}$`, 'i') };
    } else {
      query.paymentStatus = { $in: ['Completed', 'completed', 'Refunded', 'refunded', 'Refund Requested', 'Refund Approved'] };
    }

    // Filter by Order Status
    if (orderStatus) {
      query.orderStatus = { $regex: new RegExp(`^${orderStatus}$`, 'i') };
    }

    // Filter by Date Range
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

    // Handle Search by Order ID, Transaction ID, or Student Name/Email
    if (search) {
      if (Types.ObjectId.isValid(search)) {
        query._id = search;
      } else {
        // Find matching student IDs first
        const matchingStudents = await User.find({
          $or: [
            { fullName: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } },
          ],
        }).select('_id');
        const studentIds = matchingStudents.map((s) => s._id);

        query.$or = [
          { transactionId: { $regex: search, $options: 'i' } },
          { studentId: { $in: studentIds } },
        ];
      }
    }

    const total = await Order.countDocuments(query);
    const orders = await Order.find(query)
      .populate('studentId', 'fullName email phone college avatar')
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ createdAt: -1 });

    return { total, page, limit, orders };
  }

  static async getOrderById(id: string) {
    if (!Types.ObjectId.isValid(id)) return null;
    return await Order.findById(id).populate('studentId', 'fullName email phone college avatar course branch semester');
  }

  static async updateOrderStatus(id: string, status: string) {
    return await Order.findByIdAndUpdate(
      id,
      { orderStatus: status },
      { new: true }
    ).populate('studentId', 'fullName email phone college avatar');
  }

  static async updatePaymentStatus(id: string, paymentStatus: string) {
    return await Order.findByIdAndUpdate(
      id,
      { paymentStatus },
      { new: true }
    ).populate('studentId', 'fullName email phone college avatar');
  }

  static async updateDownloadAccess(id: string, downloadAccess: boolean) {
    return await Order.findByIdAndUpdate(
      id,
      { downloadAccess },
      { new: true }
    ).populate('studentId', 'fullName email phone college avatar');
  }

  static async updateRefundStatus(id: string, refundStatus: string) {
    const updateData: any = { refundStatus };
    if (refundStatus === 'Approved') {
      updateData.paymentStatus = 'Refunded';
      updateData.downloadAccess = false;
    }
    return await Order.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    ).populate('studentId', 'fullName email phone college avatar');
  }

  static async deleteOrder(id: string) {
    return await Order.findByIdAndDelete(id);
  }
}
