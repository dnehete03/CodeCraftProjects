import { Request, Response } from 'express';
import { CouponService } from '../../services/admin/coupon.service';

export class AdminCouponController {
  static async getCoupons(req: Request, res: Response) {
    try {
      const { page = '1', limit = '10', search = '', status } = req.query as any;
      const result = await CouponService.getCoupons({
        page: Number(page),
        limit: Number(limit),
        search: String(search),
        status: status ? String(status) : undefined,
      });
      return res.json({ success: true, ...result });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async getCouponById(req: Request, res: Response) {
    try {
      const couponId = req.params.id as string;
      const coupon = await CouponService.getCouponById(couponId);
      if (!coupon) return res.status(404).json({ success: false, message: 'Coupon not found' });
      return res.json({ success: true, data: coupon });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async createCoupon(req: Request, res: Response) {
    try {
      const adminId = (req as any).user?._id;
      const coupon = await CouponService.createCoupon(req.body, adminId);
      return res.status(201).json({ success: true, data: coupon });
    } catch (error: any) {
      return res.status(400).json({ success: false, message: error.message });
    }
  }

  static async updateCoupon(req: Request, res: Response) {
    try {
      const couponId = req.params.id as string;
      const coupon = await CouponService.updateCoupon(couponId, req.body);
      if (!coupon) return res.status(404).json({ success: false, message: 'Coupon not found' });
      return res.json({ success: true, data: coupon });
    } catch (error: any) {
      return res.status(400).json({ success: false, message: error.message });
    }
  }

  static async toggleStatus(req: Request, res: Response) {
    try {
      const couponId = req.params.id as string;
      const { status } = req.body;
      const coupon = await CouponService.toggleStatus(couponId, status);
      return res.json({ success: true, data: coupon });
    } catch (error: any) {
      return res.status(400).json({ success: false, message: error.message });
    }
  }

  static async deleteCoupon(req: Request, res: Response) {
    try {
      const couponId = req.params.id as string;
      await CouponService.deleteCoupon(couponId);
      return res.json({ success: true, message: 'Coupon deleted successfully' });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}
