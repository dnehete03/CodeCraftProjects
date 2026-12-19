// server/src/controllers/student/checkout.controller.ts
// Handles checkout request from a logged‑in student.

import { Request, Response } from 'express';
import { Types } from 'mongoose';
import { CheckoutService } from '../../services/student/checkout.service';

export class CheckoutController {
  static async validateCoupon(req: Request, res: Response) {
    try {
      const { couponCode, totalAmount } = req.body;
      if (!couponCode || totalAmount == null) {
        return res.status(400).json({ success: false, message: 'couponCode and totalAmount are required' });
      }
      const result = await CheckoutService.validateCoupon(couponCode, Number(totalAmount));
      res.status(200).json({ success: true, data: result });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  /**
   * POST /student/checkout
   * Body: { couponCode?: string }
   */
  static async checkout(req: Request, res: Response) {
    try {
      const studentId = (req as any).user._id as Types.ObjectId;
      const { couponCode } = req.body || {};
      const result = await CheckoutService.checkout(studentId, couponCode);
      res.status(200).json({ success: true, data: result });
    } catch (error: any) {
      console.error('Checkout error:', error);
      res.status(400).json({ success: false, message: error.message });
    }
  }
}
