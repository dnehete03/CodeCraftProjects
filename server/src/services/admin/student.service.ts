import { User } from '../../models/user.model';
import { Order } from '../../models/Order.model';
import { Payment } from '../../models/Payment.model';
import { Invoice } from '../../models/Invoice.model';
import { Download } from '../../models/Download.model';
import { Wishlist } from '../../models/Wishlist.model';
import { Review } from '../../models/Review.model';
import { Types } from 'mongoose';

export class StudentService {
  /** Get list of students with pagination, search and status filter */
  static async getStudents({ page = 1, limit = 20, search = '', status }: { page: number; limit: number; search: string; status?: string }) {
    const query: any = { role: 'Student' };
    if (search) {
      const regex = { $regex: search, $options: 'i' };
      query.$or = [{ fullName: regex }, { email: regex }, { college: regex }];
    }
    if (status) {
      query.accountStatus = status;
    }
    const total = await User.countDocuments(query);
    const students = await User.find(query)
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ createdAt: -1 })
      .select('-password -refreshToken -otp -otpExpiry');
    return { total, page, limit, students };
  }

  static async getStudentById(id: string) {
    const student = await User.findById(id).select('-password -refreshToken -otp -otpExpiry');
    if (!student) return null;

    // Fetch purchase history (orders)
    const orders = await Order.find({ studentId: student._id })
      .populate('projects', 'title category price')
      .sort({ createdAt: -1 });

    const completedOrders = orders.filter((o) => ['Completed', 'completed'].includes(o.paymentStatus));

    // Calculate rich statistics
    const totalPurchases = completedOrders.length;
    const totalAmountSpent = completedOrders.reduce((acc, o) => acc + (o.totalAmount || 0), 0);

    // Extract unique purchased projects
    const purchasedProjectsMap = new Map();
    completedOrders.forEach((o) => {
      o.projects.forEach((p) => {
        purchasedProjectsMap.set(p.projectId.toString(), {
          projectId: p.projectId,
          title: p.title,
          price: p.price,
          purchaseDate: o.createdAt
        });
      });
    });
    const purchasedProjects = Array.from(purchasedProjectsMap.values());

    // Fetch student payment history
    const paymentHistory = await Payment.find({ studentId: student._id })
      .sort({ createdAt: -1 });

    // Fetch student invoices
    const invoices = await Invoice.find({ studentId: student._id })
      .sort({ createdAt: -1 });

    // Fetch student downloads
    const downloads = await Download.find({ studentId: student._id })
      .populate('projectId', 'title')
      .sort({ createdAt: -1 });

    // Fetch wishlist and review count
    const [wishlistDoc, reviewCount] = await Promise.all([
      Wishlist.findOne({ student: student._id }),
      Review.countDocuments({ studentId: student._id }),
    ]);
    const wishlistCount = wishlistDoc?.projects?.length || 0;

    // Get last purchase
    const lastPurchase = completedOrders[0] || null;

    // Calculate coupons used count
    const couponsUsed = completedOrders.filter((o) => o.discount && o.discount > 0).length;

    return {
      student,
      orders,
      totalPurchases,
      totalAmountSpent,
      purchasedProjects,
      paymentHistory,
      invoices,
      downloads,
      wishlistCount,
      reviewCount,
      lastPurchase,
      couponsUsed
    };
  }

  static async updateStatus(id: string, newStatus: 'active' | 'inactive' | 'blocked') {
    const update: any = { accountStatus: newStatus };
    if (newStatus === 'blocked') {
      update.blockedAt = new Date();
      update.blockedReason = 'Admin blocked';
    } else if (newStatus === 'active') {
      update.blockedAt = undefined;
      update.blockedReason = undefined;
    }
    return await User.findByIdAndUpdate(id, update, { new: true }).select('-password -refreshToken -otp -otpExpiry');
  }

  static async deleteStudent(id: string) {
    return await User.findByIdAndDelete(id);
  }
}
