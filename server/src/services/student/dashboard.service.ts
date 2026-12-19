import { Types } from 'mongoose';
import { Order } from '../../models/Order.model';
import { Cart } from '../../models/Cart.model';
import { Wishlist } from '../../models/Wishlist.model';
import { Review } from '../../models/Review.model';
import { Notification } from '../../models/Notification.model';
import { User } from '../../models/user.model';
import { Project } from '../../models/project.model';
import { Download } from '../../models/Download.model';
import { Purchase } from '../../models/Purchase.model';

export class StudentDashboardService {
  /** Aggregate dashboard statistics for a student strictly from MongoDB */
  static async getDashboardStats(studentId: string) {
    const sid = new Types.ObjectId(studentId);
    
    const [allOrders, cart, wishlistDoc, reviewsCount, downloadsCount, userDoc, activePurchases] = await Promise.all([
      Order.find({ $or: [{ studentId: sid }, { student: sid }] }).lean(),
      Cart.findOne({ student: { $in: [sid, studentId] } }).lean(),
      Wishlist.findOne({ student: { $in: [sid, studentId] } }).lean(),
      Review.countDocuments({ studentId: sid }),
      Download.countDocuments({ studentId: sid }),
      User.findById(sid).select('-password -refreshToken').lean(),
      Purchase.find({ student: sid, status: { $ne: 'blocked' } }).lean(),
    ]);

    // 1. Orders breakdown
    const completedOrders = allOrders.filter(o => 
      o.paymentStatus && ['completed', 'paid'].includes(o.paymentStatus.toLowerCase())
    );
    const pendingOrders = allOrders.filter(o => 
      o.paymentStatus && ['pending', 'processing'].includes(o.paymentStatus.toLowerCase())
    );
    const completedOrdersCount = completedOrders.length;
    const pendingOrdersCount = pendingOrders.length;

    // 2. Purchased Projects: distinct project IDs owned by student
    const purchasedProjectIds = new Set<string>();
    activePurchases.forEach(p => {
      if (p.project) purchasedProjectIds.add(p.project.toString());
    });
    completedOrders.forEach(o => {
      (o.projects || []).forEach((p: any) => {
        if (p.projectId) purchasedProjectIds.add(p.projectId.toString());
      });
    });
    const purchasedProjectsCount = purchasedProjectIds.size;

    // 3. Total amount spent
    const totalAmountSpent = completedOrders.reduce((sum, order) => {
      const amt = order.grandTotal ?? order.totalAmount ?? 0;
      return sum + amt;
    }, 0);

    // 4. Wishlist items: count real, existing projects in the student's wishlist
    let wishlistItems = 0;
    if (wishlistDoc && wishlistDoc.projects && wishlistDoc.projects.length > 0) {
      wishlistItems = await Project.countDocuments({
        _id: { $in: wishlistDoc.projects }
      });
    }

    // 5. Downloads: real recorded download events or purchase download counts
    const purchaseDownloadSum = activePurchases.reduce((sum, p) => sum + (p.downloadCount || 0), 0);
    const downloadedProjects = Math.max(downloadsCount, purchaseDownloadSum);

    // 6. Reviews given
    const reviewsGiven = reviewsCount;

    // 7. Coupons used: real count from completed/processed orders with discount
    const couponsUsed = allOrders.filter(o => (o.discount && o.discount > 0)).length;

    // 8. Profile completion calculation based on real MongoDB profile data
    const fields = ['fullName', 'phone', 'college', 'course', 'branch', 'semester', 'bio', 'github', 'linkedin', 'portfolio'];
    const filled = fields.filter((f) => !!(userDoc as any)?.[f]).length;
    const hasSkills = ((userDoc as any)?.skills?.length || 0) > 0 ? 1 : 0;
    const hasAvatar = userDoc?.avatar && !userDoc.avatar.includes('ui-avatars.com') ? 1 : 0;
    const profileCompletion = Math.min(100, Math.round(((filled + hasSkills + hasAvatar) / (fields.length + 2)) * 100));

    return {
      studentInfo: {
        ...userDoc,
        _id: userDoc?._id?.toString() || studentId,
        profileCompletion,
      },
      stats: {
        purchasedProjects: purchasedProjectsCount,
        downloadedProjects,
        wishlistItems,
        pendingOrders: pendingOrdersCount,
        completedOrders: completedOrdersCount,
        reviewsGiven,
        couponsUsed,
        totalAmountSpent,
      }
    };
  }

  /** Get recently purchased projects from real orders and purchases */
  static async getRecentPurchases(studentId: string) {
    const sid = new Types.ObjectId(studentId);
    const completedOrders = await Order.find({
      $or: [{ studentId: sid }, { student: sid }],
      paymentStatus: { $in: ['Completed', 'completed', 'Paid', 'paid'] }
    } as any)
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    const items: Array<{
      orderId: string;
      projectId: string;
      projectName: string;
      thumbnail: string | null;
      category: string;
      price: number;
      purchaseDate: string;
    }> = [];

    const seenProjectIds = new Set<string>();

    for (const order of completedOrders) {
      for (const p of order.projects || []) {
        const pIdStr = p.projectId ? p.projectId.toString() : '';
        if (pIdStr && !seenProjectIds.has(pIdStr)) {
          seenProjectIds.add(pIdStr);
          const proj = await Project.findById(p.projectId)
            .select('title thumbnail category price discountPrice')
            .populate('category', 'name')
            .lean();
          
          if (proj) {
            items.push({
              orderId: order._id.toString(),
              projectId: pIdStr,
              projectName: proj.title || p.title,
              thumbnail: proj.thumbnail || null,
              category: (proj.category as any)?.name || 'General',
              price: p.price ?? proj.discountPrice ?? proj.price ?? 0,
              purchaseDate: (order.createdAt || new Date()).toISOString(),
            });
          }
        }
      }
    }

    // Fallback: check Purchase collection if completed orders array was empty
    if (items.length < 5) {
      const directPurchases = await Purchase.find({
        student: sid,
        status: { $ne: 'blocked' }
      })
        .populate({
          path: 'project',
          select: 'title thumbnail category price discountPrice',
          populate: { path: 'category', select: 'name' }
        })
        .populate('order', '_id createdAt')
        .sort({ purchaseDate: -1 })
        .limit(5)
        .lean();

      for (const dp of directPurchases) {
        const proj = dp.project as any;
        if (proj && !seenProjectIds.has(proj._id.toString())) {
          seenProjectIds.add(proj._id.toString());
          items.push({
            orderId: dp.order?._id?.toString() || dp._id.toString(),
            projectId: proj._id.toString(),
            projectName: proj.title,
            thumbnail: proj.thumbnail || null,
            category: (proj.category as any)?.name || 'General',
            price: proj.discountPrice ?? proj.price ?? 0,
            purchaseDate: (dp.purchaseDate || (dp as any).createdAt || new Date()).toISOString(),
          });
        }
      }
    }

    return items.slice(0, 5);
  }

  /** Get recent downloads from MongoDB Download collection */
  static async getRecentDownloads(studentId: string) {
    const sid = new Types.ObjectId(studentId);
    const downloads = await Download.find({ studentId: sid })
      .populate('projectId', 'title thumbnail version')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    return downloads
      .filter((d: any) => d.projectId)
      .map((d: any) => {
        const proj = d.projectId as any;
        return {
          id: d._id.toString(),
          projectId: proj._id?.toString() || '',
          projectTitle: proj.title || 'Project Archive',
          thumbnail: proj.thumbnail || null,
          version: proj.version || '1.0.0',
          downloadDate: (d.createdAt || d.downloadDate || new Date()).toISOString(),
        };
      });
  }

  /** Get recommended projects based on real categories, excluding owned */
  static async getRecommendedProjects(studentId: string) {
    const sid = new Types.ObjectId(studentId);
    
    // Find already purchased projects to avoid recommending owned items
    const purchasedOrders = await Order.find({
      $or: [{ studentId: sid }, { student: sid }],
      paymentStatus: { $in: ['Completed', 'completed', 'Paid', 'paid'] }
    } as any).lean();

    const purchasedProjectIds = new Set<string>();
    purchasedOrders.forEach(o => {
      (o.projects || []).forEach((p: any) => {
        if (p.projectId) purchasedProjectIds.add(p.projectId.toString());
      });
    });

    const directPurchases = await Purchase.find({ student: sid, status: { $ne: 'blocked' } }).lean();
    directPurchases.forEach(p => {
      if (p.project) purchasedProjectIds.add(p.project.toString());
    });

    const excludedIds = Array.from(purchasedProjectIds).map(id => new Types.ObjectId(id));

    let preferredCategories: Types.ObjectId[] = [];
    if (excludedIds.length > 0) {
      const owned = await Project.find({ _id: { $in: excludedIds } }).select('category').lean();
      preferredCategories = owned.map(p => p.category).filter(Boolean);
    }

    let query: any = { status: 'Published' };
    if (excludedIds.length > 0) {
      query._id = { $nin: excludedIds };
    }

    let recommendations: any[] = [];
    if (preferredCategories.length > 0) {
      recommendations = await Project.find({ ...query, category: { $in: preferredCategories } })
        .populate('category', 'name')
        .sort({ downloads: -1, averageRating: -1 })
        .limit(4)
        .select('title slug thumbnail price discountPrice category technologies difficulty')
        .lean();
    }

    if (recommendations.length < 4) {
      const existingIds = recommendations.map(r => r._id);
      const remainingLimit = 4 - recommendations.length;
      const additional = await Project.find({
        ...query,
        _id: { $nin: [...excludedIds, ...existingIds] }
      })
        .populate('category', 'name')
        .sort({ downloads: -1, averageRating: -1 })
        .limit(remainingLimit)
        .select('title slug thumbnail price discountPrice category technologies difficulty')
        .lean();

      recommendations = [...recommendations, ...additional];
    }

    return recommendations;
  }

  /** Get real student notifications */
  static async getNotifications(studentId: string) {
    const sid = new Types.ObjectId(studentId);
    const notifications = await Notification.find({
      $or: [{ student: sid }, { userId: sid } as any]
    })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();
      
    const unreadCount = notifications.filter((n) => !n.read && !n.isRead).length;

    return {
      notifications: notifications.map((n) => ({
        id: n._id.toString(),
        title: n.title,
        message: n.message,
        createdAt: (n.createdAt || new Date()).toISOString(),
        read: n.read || n.isRead || false,
      })),
      unreadCount,
    };
  }
}
