import { Request, Response } from 'express';
import { Project } from '../../models/project.model';
import { Order } from '../../models/Order.model';
import { User } from '../../models/user.model';
import { Review } from '../../models/Review.model';
import { Coupon } from '../../models/Coupon.model';
import { Category } from '../../models/category.model';
import { Download } from '../../models/Download.model';
import { Payment } from '../../models/Payment.model';
import { Refund } from '../../models/Refund.model';

export const getStats = async (req: Request, res: Response) => {
  try {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const currentYear = now.getFullYear();
    const startOfYear = new Date(currentYear, 0, 1);
    const endOfYear = new Date(currentYear, 11, 31, 23, 59, 59, 999);

    const [
      totalProjects,
      publishedProjects,
      draftProjects,
      totalStudents,
      activeStudents,
      totalOrders,
      todayOrders,
      successfulPayments,
      pendingPayments,
      failedPayments,
      refundedPayments,
      totalCouponsUsed,
      revenueResult,
      todayRevenueResult,
      monthlyRevenueResult,
      monthlySalesResult,
      distinctBuyers,
      recentPayments,
      recentOrders,
      recentStudents,
      recentDownloads,
      recentRefunds
    ] = await Promise.all([
      Project.countDocuments(),
      Project.countDocuments({ status: 'Published' }),
      Project.countDocuments({ status: 'Draft' }),
      User.countDocuments({ role: 'Student' }),
      User.countDocuments({ role: 'Student', accountStatus: 'active' }),
      Order.countDocuments({ paymentStatus: { $in: ['Completed', 'completed'] } }),
      Order.countDocuments({ paymentStatus: { $in: ['Completed', 'completed'] }, createdAt: { $gte: startOfDay } }),
      Payment.countDocuments({ status: 'Success' }),
      Payment.countDocuments({ status: 'Pending' }),
      Payment.countDocuments({ status: 'Failed' }),
      Payment.countDocuments({ status: 'Refunded' }),
      Order.countDocuments({ paymentStatus: { $in: ['Completed', 'completed'] }, discount: { $gt: 0 } }),
      Order.aggregate([
        { $match: { paymentStatus: { $in: ['Completed', 'completed'] } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]),
      Order.aggregate([
        { $match: { paymentStatus: { $in: ['Completed', 'completed'] }, createdAt: { $gte: startOfDay } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]),
      Order.aggregate([
        { $match: { paymentStatus: { $in: ['Completed', 'completed'] }, createdAt: { $gte: startOfMonth } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]),
      Order.aggregate([
        { 
          $match: { 
            paymentStatus: { $in: ['Completed', 'completed'] },
            createdAt: { $gte: startOfYear, $lte: endOfYear }
          } 
        },
        {
          $group: {
            _id: { $month: "$createdAt" },
            sales: { $sum: 1 },
            revenue: { $sum: "$totalAmount" }
          }
        },
        { $sort: { "_id": 1 } }
      ]),
      Order.distinct('studentId', { paymentStatus: { $in: ['Completed', 'completed'] } }),
      
      // Recent activities:
      Payment.find()
        .populate('studentId', 'fullName email avatar')
        .sort({ createdAt: -1 })
        .limit(10),
      Order.find()
        .populate('studentId', 'fullName email avatar')
        .sort({ createdAt: -1 })
        .limit(10),
      User.find({ role: 'Student' })
        .sort({ createdAt: -1 })
        .limit(10)
        .select('fullName email avatar createdAt'),
      Download.find()
        .populate('studentId', 'fullName email')
        .populate('projectId', 'title')
        .sort({ createdAt: -1 })
        .limit(10),
      Refund.find()
        .populate('studentId', 'fullName email')
        .populate('orderId', 'totalAmount paymentStatus orderStatus')
        .sort({ createdAt: -1 })
        .limit(10)
    ]);

    const totalRevenue = revenueResult[0]?.total || 0;
    const todayRevenue = todayRevenueResult[0]?.total || 0;
    const monthlyRevenue = monthlyRevenueResult[0]?.total || 0;
    const averageOrderValue = totalOrders > 0 ? (totalRevenue / totalOrders).toFixed(2) : 0;
    
    const buyersCount = distinctBuyers.length;
    const conversionRate = totalStudents > 0 ? ((buyersCount / totalStudents) * 100).toFixed(2) + '%' : '0%';

    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const salesMap = new Map<number, { sales: number; revenue: number }>();
    monthlySalesResult.forEach((m: any) => {
      salesMap.set(m._id, { sales: m.sales || 0, revenue: m.revenue || 0 });
    });

    const monthlySalesGraph = months.map((name, idx) => {
      const monthData = salesMap.get(idx + 1) || { sales: 0, revenue: 0 };
      return {
        name,
        sales: monthData.sales,
        revenue: monthData.revenue
      };
    });

    return res.json({
      success: true,
      stats: {
        totalRevenue,
        todayRevenue,
        monthlyRevenue,
        totalOrders,
        todayOrders,
        successfulPayments,
        pendingPayments,
        failedPayments,
        refundedPayments,
        totalStudents,
        activeStudents,
        totalProjects,
        publishedProjects,
        draftProjects,
        couponsUsed: totalCouponsUsed,
        averageOrderValue,
        conversionRate,
      },
      recentActivity: {
        recentPayments,
        recentOrders,
        recentStudents,
        recentDownloads,
        recentRefunds,
      },
      monthlySalesGraph
    });
  } catch (err: any) {
    console.error('Dashboard stats error:', err);
    return res.status(500).json({ success: false, message: err.message || 'Server error' });
  }
};

export const getRecentProjects = async (req: Request, res: Response) => {
  try {
    const projects = await Project.find()
      .populate('category', 'name')
      .sort({ createdAt: -1 })
      .limit(5)
      .select('thumbnail title category price status createdAt');
    return res.json({ success: true, projects });
  } catch (err: any) {
    console.error('Recent projects error:', err);
    return res.status(500).json({ success: false, message: err.message || 'Server error' });
  }
};

export const getRecentOrders = async (req: Request, res: Response) => {
  try {
    const orders = await Order.find()
      .populate('studentId', 'fullName email avatar')
      .sort({ createdAt: -1 })
      .limit(5)
      .select('transactionId studentId totalAmount orderStatus createdAt');
    return res.json({ success: true, orders });
  } catch (err: any) {
    console.error('Recent orders error:', err);
    return res.status(500).json({ success: false, message: err.message || 'Server error' });
  }
};

export const getRecentStudents = async (req: Request, res: Response) => {
  try {
    const students = await User.find({ role: 'Student' })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('avatar fullName email createdAt');
    return res.json({ success: true, students });
  } catch (err: any) {
    console.error('Recent students error:', err);
    return res.status(500).json({ success: false, message: err.message || 'Server error' });
  }
};

export const adminGlobalSearch = async (req: Request, res: Response) => {
  try {
    const query = String(req.query.q || '').trim();
    if (!query) {
      return res.json({
        success: true,
        data: { projects: [], students: [], orders: [], payments: [] }
      });
    }

    const regex = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

    const [projects, students, orders, payments] = await Promise.all([
      Project.find({
        $or: [{ title: regex }, { technologies: regex }, { status: regex }]
      })
        .select('title slug thumbnail price status category')
        .populate('category', 'name')
        .limit(5)
        .lean(),

      User.find({
        role: 'Student',
        $or: [{ fullName: regex }, { email: regex }]
      })
        .select('fullName email avatar accountStatus')
        .limit(5)
        .lean(),

      Order.find({
        $or: [
          { transactionId: regex },
          { orderStatus: regex },
          { paymentStatus: regex }
        ]
      })
        .populate('studentId', 'fullName email')
        .select('totalAmount orderStatus paymentStatus createdAt transactionId')
        .limit(5)
        .lean(),

      Payment.find({
        $or: [
          { razorpayPaymentId: regex },
          { razorpayOrderId: regex },
          { status: regex }
        ]
      })
        .populate('studentId', 'fullName email')
        .select('amount status razorpayPaymentId createdAt')
        .limit(5)
        .lean()
    ]);

    return res.json({
      success: true,
      data: {
        projects,
        students,
        orders,
        payments
      }
    });
  } catch (err: any) {
    console.error('Admin search error:', err);
    return res.status(500).json({ success: false, message: err.message || 'Server error' });
  }
};
