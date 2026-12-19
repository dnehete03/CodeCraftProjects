// server/src/services/student/checkout.service.ts
// Handles the end‑to‑end checkout flow: create order, payment, purchase records, and clear cart.

import { Types } from 'mongoose';
import { CartService } from '../../services/cart.service';
import { Order, IOrderProject } from '../../models/Order.model';
import { Payment } from '../../models/Payment.model';
import { PurchaseService } from './purchase.service';
import { Project } from '../../models/project.model';
import { Coupon } from '../../models/Coupon.model';
import { LicenseService } from '../license.service';

export class CheckoutService {
  static async validateCoupon(couponCode: string, totalAmount: number) {
    const coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), status: 'active' });
    if (!coupon) throw new Error('Invalid or expired coupon code');
    if (new Date() > coupon.expiryDate) throw new Error('Coupon has expired');
    if (coupon.usedCount >= coupon.usageLimit) throw new Error('Coupon usage limit reached');
    if (totalAmount < coupon.minimumPurchaseAmount) throw new Error(`Minimum purchase amount for this coupon is ₹${coupon.minimumPurchaseAmount}`);

    let discount = 0;
    if (coupon.discountType === 'fixed') {
      discount = coupon.discountValue;
    } else if (coupon.discountType === 'percentage') {
      discount = (totalAmount * coupon.discountValue) / 100;
      if (coupon.maximumDiscount && discount > coupon.maximumDiscount) {
        discount = coupon.maximumDiscount;
      }
    }

    const taxableAmount = Math.max(0, totalAmount - discount);
    const gstAmount = taxableAmount * 0.18;
    const grandTotal = taxableAmount + gstAmount;

    return {
      coupon,
      discount,
      subtotal: totalAmount,
      gstPercentage: 18,
      gstAmount,
      grandTotal,
    };
  }

  /**
   * Create an order from the student's current cart.
   * Returns the order and payment records.
   */
  static async checkout(studentId: Types.ObjectId, couponCode?: string) {
    // 1️⃣ Load cart and ensure it has items
    const cart = await CartService.getCart(studentId);
    if (!cart.items.length) {
      throw new Error('Cart is empty');
    }

    // 2️⃣ Build order project list and calculate total
    const orderProjects: IOrderProject[] = [];
    let total = 0;
    for (const item of cart.items) {
      const project = await Project.findById(item.project);
      if (!project) continue; // skip missing project
      if (project.status !== 'Published') {
        throw new Error(`Project "${project.title}" is no longer available for purchase`);
      }
      const price = project.discountPrice || project.price;
      total += price * item.quantity;
      orderProjects.push({
        projectId: project._id,
        title: project.title,
        price,
      } as IOrderProject);
    }

    // 3️⃣ Apply coupon discount if couponCode provided
    let discountAmount = 0;
    if (couponCode) {
      const { coupon, discount } = await this.validateCoupon(couponCode, total);
      discountAmount = discount;
      coupon.usedCount += 1;
      await coupon.save();
    }

    const taxableAmount = Math.max(0, total - discountAmount);
    const gstAmount = taxableAmount * 0.18;
    const finalTotal = taxableAmount + gstAmount;

    // 4️⃣ Create Order document (mock payment completed)
    const order = await Order.create({
      studentId,
      projects: orderProjects,
      totalAmount: finalTotal,
      paymentMethod: 'Mock',
      paymentStatus: 'Completed',
      orderStatus: 'Completed',
      subtotal: total,
      discount: discountAmount,
      gstPercentage: 18,
      gstAmount,
      grandTotal: finalTotal,
    });

    // 5️⃣ Record payment (mock successful capture)
    const payment = await Payment.create({
      studentId,
      orderId: order._id,
      razorpayOrderId: `MOCK_${order._id}`,
      amount: Math.round(finalTotal * 100), // convert to paise
      currency: 'INR',
      status: 'Success',
      subtotal: total,
      discount: discountAmount,
      gstPercentage: 18,
      gstAmount,
      grandTotal: finalTotal,
    });

    // 6️⃣ Create purchase records for each project in the order
    await PurchaseService.recordPurchase(order);

    // Generate Licenses for each project in the order
    for (const item of orderProjects) {
      await LicenseService.createLicense(studentId, order._id, item.projectId);
    }

    // 7️⃣ Clear the student's cart
    await CartService.clearCart(studentId);

    return { order, payment };
  }
}
