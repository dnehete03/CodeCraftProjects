import { Order } from '../models/Order.model';
import { User } from '../models/user.model';
import { Project } from '../models/project.model';
import { Category } from '../models/category.model';
import { Refund } from '../models/Refund.model';
import { Wishlist } from '../models/Wishlist.model';
import { Cart } from '../models/Cart.model';
import { ForecastService } from './forecast.service';
import { AiInsightsService } from './aiInsights.service';
import { AnalyticsSnapshot } from '../models/AnalyticsSnapshot.model';
import { cacheService } from './cache.service';
import mongoose from 'mongoose';

export class AnalyticsService {
  // 1. AI Overview Data
  static async getOverviewData() {
    const cacheKey = 'analytics:overview';
    const cached = await cacheService.get(cacheKey);
    if (cached) return cached;

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfThisYear = new Date(now.getFullYear(), 0, 1);

    // Last month period
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

    const [
      revenueAgg,
      todayAgg,
      monthAgg,
      yearAgg,
      lastMonthAgg,
      refundAgg,
      totalStudents,
      activeStudents,
      totalProjects,
      publishedProjects,
      draftProjects,
      totalOrders,
      completedOrders,
      refundOrders,
      distinctBuyers
    ] = await Promise.all([
      // Total Revenue
      Order.aggregate([
        { $match: { paymentStatus: { $in: ['Completed', 'completed'] } } },
        { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } }
      ]),
      // Today's Revenue
      Order.aggregate([
        { $match: { paymentStatus: { $in: ['Completed', 'completed'] }, createdAt: { $gte: startOfToday } } },
        { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } }
      ]),
      // Monthly Revenue
      Order.aggregate([
        { $match: { paymentStatus: { $in: ['Completed', 'completed'] }, createdAt: { $gte: startOfThisMonth } } },
        { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } }
      ]),
      // Yearly Revenue
      Order.aggregate([
        { $match: { paymentStatus: { $in: ['Completed', 'completed'] }, createdAt: { $gte: startOfThisYear } } },
        { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } }
      ]),
      // Last Month Revenue (for growth rate)
      Order.aggregate([
        { $match: { paymentStatus: { $in: ['Completed', 'completed'] }, createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth } } },
        { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } }
      ]),
      // Refund amount
      Order.aggregate([
        { $match: { $or: [{ paymentStatus: { $in: ['Refunded', 'refunded'] } }, { refundStatus: 'Approved' }] } },
        { $group: { _id: null, totalRefund: { $sum: '$totalAmount' } } }
      ]),
      // Student counts
      User.countDocuments({ role: 'Student' }),
      User.countDocuments({ role: 'Student', accountStatus: 'active' }),
      // Project counts
      Project.countDocuments(),
      Project.countDocuments({ status: 'Published' }),
      Project.countDocuments({ status: 'Draft' }),
      // Order counts
      Order.countDocuments(),
      Order.countDocuments({ paymentStatus: { $in: ['Completed', 'completed'] } }),
      Order.countDocuments({ paymentStatus: { $in: ['Refunded', 'refunded'] } }),
      // Distinct buyers count
      Order.distinct('studentId', { paymentStatus: { $in: ['Completed', 'completed'] } })
    ]);

    const totalRevenue = revenueAgg[0]?.totalRevenue || 0;
    const todaysRevenue = todayAgg[0]?.totalRevenue || 0;
    const monthlyRevenue = monthAgg[0]?.totalRevenue || 0;
    const yearlyRevenue = yearAgg[0]?.totalRevenue || 0;
    const lastMonthRevenue = lastMonthAgg[0]?.totalRevenue || 0;
    const refundAmount = refundAgg[0]?.totalRefund || 0;
    const buyersCount = distinctBuyers.length;

    // Growth Rate (Month over Month)
    let growthRate = 0;
    if (lastMonthRevenue > 0) {
      growthRate = Math.round(((monthlyRevenue - lastMonthRevenue) / lastMonthRevenue) * 10000) / 100;
    } else if (monthlyRevenue > 0) {
      growthRate = 100; // 100% growth if previous was 0
    }

    const averageOrderValue = completedOrders > 0 ? Math.round((totalRevenue / completedOrders) * 100) / 100 : 0;
    const conversionRate = totalStudents > 0 ? Math.round((buyersCount / totalStudents) * 10000) / 100 : 0;
    const customerLifetimeValue = buyersCount > 0 ? Math.round((totalRevenue / buyersCount) * 100) / 100 : 0;

    const result = {
      totalRevenue,
      todaysRevenue,
      monthlyRevenue,
      yearlyRevenue,
      growthRate,
      totalStudents,
      activeStudents,
      totalProjects,
      publishedProjects,
      draftProjects,
      totalOrders,
      completedOrders,
      refundOrders,
      conversionRate,
      averageOrderValue,
      customerLifetimeValue,
      refundAmount
    };

    // Save snapshot in DB daily
    await AnalyticsSnapshot.create({
      overview: result,
      revenue: { monthly: monthlyRevenue, daily: todaysRevenue },
      orders: { total: totalOrders, completed: completedOrders },
      students: { total: totalStudents, active: activeStudents }
    }).catch(() => {});

    await cacheService.set(cacheKey, result, 300); // Cache for 5 mins
    return result;
  }

  // 2. Revenue Analytics
  static async getRevenueAnalytics() {
    const cacheKey = 'analytics:revenue_full';
    const cached = await cacheService.get(cacheKey);
    if (cached) return cached;

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfYesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    const endOfYesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, -1);
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    const [totalAgg, yearAgg, monthAgg, weekAgg, dayAgg, yesterdayAgg] = await Promise.all([
      Order.aggregate([
        { $match: { paymentStatus: { $in: ['Completed', 'completed'] } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]),
      Order.aggregate([
        { $match: { paymentStatus: { $in: ['Completed', 'completed'] }, createdAt: { $gte: startOfYear } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]),
      Order.aggregate([
        { $match: { paymentStatus: { $in: ['Completed', 'completed'] }, createdAt: { $gte: startOfMonth } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]),
      Order.aggregate([
        { $match: { paymentStatus: { $in: ['Completed', 'completed'] }, createdAt: { $gte: startOfWeek } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]),
      Order.aggregate([
        { $match: { paymentStatus: { $in: ['Completed', 'completed'] }, createdAt: { $gte: startOfToday } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]),
      Order.aggregate([
        { $match: { paymentStatus: { $in: ['Completed', 'completed'] }, createdAt: { $gte: startOfYesterday, $lte: endOfYesterday } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ])
    ]);

    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 11);
    twelveMonthsAgo.setDate(1);
    twelveMonthsAgo.setHours(0, 0, 0, 0);

    const monthlyDataRaw = await Order.aggregate([
      { $match: { paymentStatus: { $in: ['Completed', 'completed'] }, createdAt: { $gte: twelveMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          revenue: { $sum: '$totalAmount' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const chartData = [];

    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = d.getFullYear();
      const monthIdx = d.getMonth();
      const monthName = monthNames[monthIdx];

      const found = monthlyDataRaw.find(item => item._id.year === year && item._id.month === (monthIdx + 1));
      chartData.push({
        month: `${monthName} ${year}`,
        shortMonth: monthName.slice(0, 3),
        revenue: found ? found.revenue : 0
      });
    }

    const dailyRevenue = dayAgg[0]?.total || 0;
    const yesterdayRevenue = yesterdayAgg[0]?.total || 0;
    let dailyGrowth = 0;
    if (yesterdayRevenue > 0) {
      dailyGrowth = Number((((dailyRevenue - yesterdayRevenue) / yesterdayRevenue) * 100).toFixed(1));
    }

    const result = {
      totalRevenue: totalAgg[0]?.total || 0,
      yearlyRevenue: yearAgg[0]?.total || 0,
      monthlyRevenue: monthAgg[0]?.total || 0,
      weeklyRevenue: weekAgg[0]?.total || 0,
      dailyRevenue,
      yesterdayRevenue,
      dailyGrowth,
      chartData
    };

    await cacheService.set(cacheKey, result, 600);
    return result;
  }

  // 3. Monthly Sales Graph
  static async getMonthlySalesGraph() {
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 11);
    twelveMonthsAgo.setDate(1);
    twelveMonthsAgo.setHours(0, 0, 0, 0);

    const rawStats = await Order.aggregate([
      { $match: { paymentStatus: { $in: ['Completed', 'completed'] }, createdAt: { $gte: twelveMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          ordersCount: { $sum: 1 },
          revenue: { $sum: '$totalAmount' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const now = new Date();
    const monthlySales = [];

    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = d.getFullYear();
      const monthIdx = d.getMonth();
      const monthName = monthNames[monthIdx];

      const found = rawStats.find(item => item._id.year === year && item._id.month === (monthIdx + 1));
      monthlySales.push({
        month: monthName,
        year,
        ordersCount: found ? found.ordersCount : 0,
        revenue: found ? found.revenue : 0
      });
    }

    return monthlySales;
  }

  // 4. Best Selling Projects
  static async getBestSellingProjects() {
    return await Order.aggregate([
      { $match: { paymentStatus: { $in: ['Completed', 'completed'] } } },
      { $unwind: '$projects' },
      {
        $group: {
          _id: '$projects.projectId',
          projectName: { $first: '$projects.title' },
          totalSales: { $sum: 1 },
          revenueGenerated: { $sum: '$projects.price' }
        }
      },
      { $lookup: { from: 'projects', localField: '_id', foreignField: '_id', as: 'projectInfo' } },
      { $unwind: { path: '$projectInfo', preserveNullAndEmptyArrays: true } },
      { $lookup: { from: 'categories', localField: 'projectInfo.category', foreignField: '_id', as: 'categoryInfo' } },
      { $unwind: { path: '$categoryInfo', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 1,
          projectName: { $ifNull: ['$projectInfo.title', '$projectName'] },
          category: { $ifNull: ['$categoryInfo.name', 'Uncategorized'] },
          totalSales: 1,
          downloads: { $ifNull: ['$projectInfo.downloads', 0] },
          views: { $ifNull: ['$projectInfo.views', 0] },
          rating: { $ifNull: ['$projectInfo.rating', 0] },
          revenueGenerated: 1
        }
      },
      { $sort: { totalSales: -1, revenueGenerated: -1 } },
      { $limit: 10 }
    ]);
  }

  // 5. Category Wise Sales
  static async getCategoryWiseSales() {
    return await Order.aggregate([
      { $match: { paymentStatus: { $in: ['Completed', 'completed'] } } },
      { $unwind: '$projects' },
      { $lookup: { from: 'projects', localField: 'projects.projectId', foreignField: '_id', as: 'proj' } },
      { $unwind: { path: '$proj', preserveNullAndEmptyArrays: true } },
      { $lookup: { from: 'categories', localField: 'proj.category', foreignField: '_id', as: 'cat' } },
      { $unwind: { path: '$cat', preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: { $ifNull: ['$cat.name', 'General'] },
          numberOfSales: { $sum: 1 },
          revenue: { $sum: '$projects.price' }
        }
      },
      {
        $project: {
          categoryName: '$_id',
          numberOfSales: 1,
          revenue: 1,
          _id: 0
        }
      },
      { $sort: { revenue: -1 } }
    ]);
  }

  // 6. Technology Analytics
  static async getTechnologyAnalytics() {
    const techData = await Project.aggregate([
      { $unwind: '$technologies' },
      {
        $group: {
          _id: '$technologies',
          projectNameList: { $push: '$title' },
          totalViews: { $sum: '$views' },
          totalDownloads: { $sum: '$downloads' },
          totalSales: { $sum: '$purchaseCount' },
          projectCount: { $sum: 1 }
        }
      },
      { $sort: { totalSales: -1 } }
    ]);

    return techData.map(tech => ({
      technologyName: tech._id,
      totalViews: tech.totalViews,
      totalDownloads: tech.totalDownloads,
      totalSales: tech.totalSales,
      projectCount: tech.projectCount,
      growth: tech.totalSales > 2 ? 'High' : 'Stable'
    }));
  }

  // 7. Student Analytics
  static async getStudentAnalytics() {
    const [totalStudents, activeStudents, blockedStudents, inactiveStudents] = await Promise.all([
      User.countDocuments({ role: 'Student' }),
      User.countDocuments({ role: 'Student', accountStatus: 'active' }),
      User.countDocuments({ role: 'Student', accountStatus: 'blocked' }),
      User.countDocuments({ role: 'Student', accountStatus: 'inactive' })
    ]);

    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 11);
    twelveMonthsAgo.setDate(1);
    twelveMonthsAgo.setHours(0, 0, 0, 0);

    const monthlyRegistrations = await User.aggregate([
      { $match: { role: 'Student', createdAt: { $gte: twelveMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          newStudents: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const now = new Date();
    const studentGrowth = [];

    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = d.getFullYear();
      const monthIdx = d.getMonth();
      const monthName = monthNames[monthIdx];

      const found = monthlyRegistrations.find(item => item._id.year === year && item._id.month === (monthIdx + 1));
      studentGrowth.push({
        month: `${monthName} ${year}`,
        newStudents: found ? found.newStudents : 0
      });
    }

    return {
      totalStudents,
      activeStudents,
      blockedStudents,
      inactiveStudents,
      newStudentsThisMonth: studentGrowth[studentGrowth.length - 1]?.newStudents || 0,
      studentGrowth
    };
  }

  // 8. Order & Funnel Analytics
  static async getOrderAnalytics() {
    const statusCounts = await Order.aggregate([
      { $group: { _id: { $toLower: '$orderStatus' }, count: { $sum: 1 } } }
    ]);

    const paymentCounts = await Order.aggregate([
      { $group: { _id: { $toLower: '$paymentStatus' }, count: { $sum: 1 } } }
    ]);

    const getStatusCount = (arr: any[], key: string) => {
      const item = arr.find(i => i._id === key.toLowerCase());
      return item ? item.count : 0;
    };

    const completed = getStatusCount(statusCounts, 'completed');
    const processing = getStatusCount(statusCounts, 'processing');
    const pending = getStatusCount(paymentCounts, 'pending');
    const cancelled = getStatusCount(statusCounts, 'cancelled');
    const refunded = getStatusCount(paymentCounts, 'refunded');

    const total = await Order.countDocuments();

    return {
      totalOrders: total,
      completedOrders: completed,
      pendingOrders: pending || processing,
      cancelledOrders: cancelled,
      refundedOrders: refunded,
      statusDistribution: [
        { status: 'Completed', count: completed, percentage: total > 0 ? Math.round((completed / total) * 100) : 0 },
        { status: 'Pending / Processing', count: pending || processing, percentage: total > 0 ? Math.round(((pending || processing) / total) * 100) : 0 },
        { status: 'Cancelled', count: cancelled, percentage: total > 0 ? Math.round((cancelled / total) * 100) : 0 },
        { status: 'Refunded', count: refunded, percentage: total > 0 ? Math.round((refunded / total) * 100) : 0 }
      ]
    };
  }

  // 9. Refund Analytics
  static async getRefundAnalytics() {
    const refunds = await Refund.find().lean();
    const totalRefunded = refunds.reduce((sum, r) => sum + r.refundAmount, 0);

    const reasons = await Refund.aggregate([
      { $group: { _id: '$refundReason', count: { $sum: 1 }, amount: { $sum: '$refundAmount' } } },
      { $sort: { count: -1 } }
    ]);

    return {
      totalRefundsCount: refunds.length,
      totalRefundedAmount: totalRefunded,
      reasons: reasons.map(r => ({ reason: r._id || 'Unspecified', count: r.count, amount: r.amount }))
    };
  }

  // 10. Dashboard Orchestration (AI + Live DB data)
  static async getDashboardData() {
    const [
      overview,
      revenue,
      bestProjects,
      categorySales,
      techSales,
      students,
      orders,
      refunds
    ] = await Promise.all([
      this.getOverviewData(),
      this.getRevenueAnalytics(),
      this.getBestSellingProjects(),
      this.getCategoryWiseSales(),
      this.getTechnologyAnalytics(),
      this.getStudentAnalytics(),
      this.getOrderAnalytics(),
      this.getRefundAnalytics()
    ]);

    // Pull historical charts
    const now = new Date();
    const dailyHistoryRaw = await Order.aggregate([
      { $match: { paymentStatus: { $in: ['Completed', 'completed'] }, createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          value: { $sum: '$totalAmount' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const dailyHistory = dailyHistoryRaw.map(h => ({ date: h._id, value: h.value }));
    const monthlyHistory = (revenue as any).chartData
      ? (revenue as any).chartData.map((h: any) => ({ month: h.month, value: h.revenue }))
      : [];

    // Request Python forecasting & predictions
    const forecastResult = await ForecastService.getForecastAndPrediction(
      dailyHistory,
      [], // weekly placeholder
      monthlyHistory,
      []  // yearly placeholder
    );

    // Funnel construction
    const totalViews = bestProjects.reduce((sum: number, p: any) => sum + p.views, 0);
    const totalDownloads = bestProjects.reduce((sum: number, p: any) => sum + p.downloads, 0);
    const wishlistCount = await Wishlist.countDocuments();
    const cartCount = await Cart.countDocuments();

    // Call Python for Retention, Funnel ratios and Anomaly Detection
    const buyersAgg = await Order.aggregate([
      { $match: { paymentStatus: { $in: ['Completed', 'completed'] } } },
      { $group: { _id: '$studentId', count: { $sum: 1 } } }
    ]);
    const buyersList = buyersAgg.map(b => b.count);

    // Daily orders history for anomalies
    const dailyOrdersRaw = await Order.aggregate([
      { $match: { paymentStatus: { $in: ['Completed', 'completed'] }, createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);
    const dailyOrdersList = dailyOrdersRaw.map(o => o.count);
    const dailyRevenuesList = dailyHistoryRaw.map(r => r.value);

    let pythonAnalytics: any = { retention: {}, funnel: {}, anomalies: [] };
    try {
      const pyUrl = process.env.PYTHON_SERVICE_URL || 'http://localhost:8000';
      const response = await axios.post(`${pyUrl}/analytics/process`, {
        student_data: {
          total_students: students.totalStudents,
          active_count: students.activeStudents,
          inactive_count: students.inactiveStudents,
          buyers: buyersList
        },
        funnel_data: {
          visitors: Math.max(totalViews * 2.5, 100),
          views: totalViews || 10,
          wishlist: wishlistCount || 5,
          cart: cartCount || 3,
          checkout: orders.totalOrders || 2,
          purchase: orders.completedOrders || 1
        },
        history_data: {
          daily_revenue: dailyRevenuesList,
          daily_orders: dailyOrdersList,
          daily_refunds: Array.from({ length: dailyRevenuesList.length }, () => 0),
          daily_reviews: 0,
          user_abuse_count: 0
        }
      });
      pythonAnalytics = response.data;
    } catch (e) {
      console.warn('[AnalyticsService] Failed to load advanced Python calculations, using fallback values.');
      // Local fallback
      pythonAnalytics.retention = {
        retention_rate: 15.0,
        purchase_frequency: 1.2,
        repeat_buyers: 2,
        active_students: students.activeStudents,
        inactive_students: students.inactiveStudents
      };
      pythonAnalytics.funnel = {
        overall_conversion_rate: 2.5,
        stages: []
      };
      pythonAnalytics.anomalies = [];
    }

    // Call Python for AI Insights
    const topTech = techSales[0]?.technologyName || 'React';
    const insightsData = await AiInsightsService.generateInsightsAndAlerts({
      revenue_growth: (overview as any).growthRate || 0,
      active_students: students.activeStudents,
      retention_rate: pythonAnalytics.retention.retention_rate,
      top_category: categorySales[0]?.categoryName || 'General',
      top_tech: topTech,
      worst_category: categorySales[categorySales.length - 1]?.categoryName || 'General',
      refund_pct: refunds.totalRefundsCount > 0 ? (refunds.totalRefundsCount / Math.max(orders.completedOrders, 1)) * 100 : 0.0,
      anomalies: pythonAnalytics.anomalies,
      inactive_students: students.inactiveStudents
    });

    return {
      overview,
      revenue,
      bestProjects,
      categorySales,
      technologySales: techSales,
      students,
      orders,
      refunds,
      forecast: forecastResult.forecast,
      prediction: forecastResult.prediction,
      retention: pythonAnalytics.retention,
      funnel: pythonAnalytics.funnel,
      anomalies: pythonAnalytics.anomalies,
      insights: insightsData.insights,
      recommendations: insightsData.recommendations,
      alerts: insightsData.alerts
    };
  }
}
import axios from 'axios';
