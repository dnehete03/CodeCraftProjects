import { Coupon, ICoupon } from '../../models/Coupon.model';
import { Types } from 'mongoose';
import { NotificationService } from '../notification.service';

export class CouponService {
  static async getCoupons({
    page = 1,
    limit = 10,
    search = '',
    status,
  }: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
  }) {
    const query: any = {};

    if (status) {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { code: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await Coupon.countDocuments(query);
    const coupons = await Coupon.find(query)
      .populate('createdBy', 'fullName email')
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ createdAt: -1 });

    return { total, page, limit, coupons };
  }

  static async getCouponById(id: string) {
    if (!Types.ObjectId.isValid(id)) return null;
    return await Coupon.findById(id).populate('createdBy', 'fullName email');
  }

  static async createCoupon(data: Partial<ICoupon>, adminId?: string) {
    const code = (data.code || '').toUpperCase().trim();
    const existing = await Coupon.findOne({ code });
    if (existing) {
      throw new Error(`Coupon code '${code}' already exists`);
    }

    const coupon = new Coupon({
      ...data,
      code,
      createdBy: adminId ? new Types.ObjectId(adminId) : undefined,
    });

    const saved = await coupon.save();

    // Dispatch system alert notification for Coupon Created
    try {
      await NotificationService.createNotification({
        userId: adminId || '65afbe85334fc4be9ecb1be7', // fallback default admin
        title: 'Coupon Created',
        message: `New coupon code '${code}' was created with ${data.discountValue || 0}${data.discountType === 'percentage' ? '%' : ' INR'} discount.`,
        type: 'Success',
        priority: 'Low',
        icon: 'tag',
        actionUrl: `/admin/coupons`,
      });
    } catch (e) {
      console.error('Failed to trigger coupon notification:', e);
    }

    return saved;
  }

  static async updateCoupon(id: string, data: Partial<ICoupon>) {
    if (data.code) {
      const code = data.code.toUpperCase().trim();
      const existing = await Coupon.findOne({ code, _id: { $ne: id } });
      if (existing) {
        throw new Error(`Coupon code '${code}' already exists`);
      }
      data.code = code;
    }

    return await Coupon.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  }

  static async toggleStatus(id: string, status?: 'active' | 'inactive') {
    const coupon = await Coupon.findById(id);
    if (!coupon) throw new Error('Coupon not found');

    const newStatus = status || (coupon.status === 'active' ? 'inactive' : 'active');
    coupon.status = newStatus;
    return await coupon.save();
  }

  static async deleteCoupon(id: string) {
    return await Coupon.findByIdAndDelete(id);
  }
}
