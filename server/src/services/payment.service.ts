/**
 * PaymentService — Razorpay Payment Integration
 *
 * Responsibilities:
 *  - createRazorpayOrder()       Create order on Razorpay; returns {orderId, amount, currency, key}
 *  - verifyPaymentSignature()    HMAC-SHA256 signature verification
 *  - capturePayment()            Validate cart, apply coupon, create Order + Purchase records, clear cart
 *  - generateReceipt()           Simple receipt string generator
 */

import Razorpay from 'razorpay';
import crypto from 'crypto';
import { Types } from 'mongoose';
import { CartService } from './cart.service';
import { CheckoutService } from './student/checkout.service';
import { Order } from '../models/Order.model';
import { Payment } from '../models/Payment.model';
import { PurchaseService } from './student/purchase.service';
import { Coupon } from '../models/Coupon.model';
import { Project } from '../models/project.model';
import { LicenseService } from './license.service';
import { User } from '../models/user.model';
import { NotificationService } from './notification.service';
import { EmailService } from './email.service';

// ─── Razorpay client (singleton) ──────────────────────────────────────────────
const razorpay = new Razorpay({
  key_id:     process.env.RAZORPAY_KEY_ID     || 'rzp_test_dummy_key_123',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'dummy_secret_123456789',
});

export class PaymentService {
  // ── 1. Generate a receipt string ──────────────────────────────────────────
  static generateReceipt(studentId: string): string {
    return `rcpt_${studentId.slice(-8)}_${Date.now()}`;
  }

  // ── 2. Create Razorpay order ───────────────────────────────────────────────
  static async createRazorpayOrder(
    studentId: Types.ObjectId,
    couponCode?: string
  ): Promise<{
    razorpayOrderId: string;
    amount: number;          // paise
    currency: string;
    key: string;
    cartTotal: number;       // rupees
    discountAmount: number;  // rupees
    gstAmount: number;       // rupees
    finalTotal: number;      // rupees
  }> {
    // 1. Load & validate cart
    const cart = await CartService.getCart(studentId);
    if (!cart.items.length) throw new Error('Cart is empty');

    // 2. Build project list from DB (never trust frontend amount)
    let total = 0;
    for (const item of cart.items) {
      const project = await Project.findById(item.project);
      if (!project) throw new Error('One or more projects in your cart no longer exist');
      if (project.status !== 'Published')
        throw new Error(`Project "${project.title}" is no longer available for purchase`);
      total += (project.discountPrice ?? project.price) * item.quantity;
    }

    // 3. Apply coupon discount (server-side)
    let discountAmount = 0;
    if (couponCode) {
      const { discount } = await CheckoutService.validateCoupon(couponCode, total);
      discountAmount = discount;
    }

    const taxableAmount = Math.max(0, total - discountAmount);
    const gstAmount = taxableAmount * 0.18;
    const finalTotal = taxableAmount + gstAmount;
    const amountInPaise = Math.round(finalTotal * 100);

    // 4. Create order on Razorpay
    const receipt = this.generateReceipt(studentId.toString());
    let rzpOrder: any;
    try {
      rzpOrder = await razorpay.orders.create({
        amount:   amountInPaise,
        currency: 'INR',
        receipt,
        notes: {
          studentId: studentId.toString(),
          couponCode: couponCode || '',
        },
      });
    } catch (rzpError: any) {
      // Razorpay SDK wraps errors as objects with error.description
      const reason =
        rzpError?.error?.description ||
        rzpError?.description ||
        rzpError?.message ||
        'Razorpay order creation failed. Check RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env';
      console.error('[PaymentService] Razorpay createOrder failed:', reason);
      throw new Error(reason);
    }

    // 5. Persist a Pending payment record
    await Payment.create({
      studentId,
      razorpayOrderId: rzpOrder.id,
      amount:   amountInPaise,
      currency: 'INR',
      status:   'Pending',
      receipt,
      subtotal: total,
      discount: discountAmount,
      gstPercentage: 18,
      gstAmount,
      grandTotal: finalTotal,
    });

    return {
      razorpayOrderId: rzpOrder.id,
      amount:   amountInPaise,
      currency: 'INR',
      key:      process.env.RAZORPAY_KEY_ID || '',
      cartTotal:      total,
      discountAmount,
      gstAmount,
      finalTotal,
    };
  }

  // ── 3. Verify Razorpay signature (HMAC-SHA256) ─────────────────────────────
  static verifyPaymentSignature(
    razorpayOrderId: string,
    razorpayPaymentId: string,
    razorpaySignature: string
  ): boolean {
    const body       = `${razorpayOrderId}|${razorpayPaymentId}`;
    const secret     = process.env.RAZORPAY_KEY_SECRET || '';
    const generated  = crypto.createHmac('sha256', secret).update(body).digest('hex');
    return generated === razorpaySignature;
  }

  // ── 4. Capture payment — runs after successful signature verification ───────
  static async capturePayment(
    studentId: Types.ObjectId,
    razorpayOrderId: string,
    razorpayPaymentId: string,
    razorpaySignature: string,
    couponCode?: string
  ) {
    // Load cart (still intact — only cleared here on success)
    const cart = await CartService.getCart(studentId);
    if (!cart.items.length) throw new Error('Cart is empty');

    // Build order items from DB (trusted source)
    const orderProjects: { projectId: Types.ObjectId; title: string; price: number }[] = [];
    let total = 0;
    for (const item of cart.items) {
      const project = await Project.findById(item.project);
      if (!project) continue;
      const price = project.discountPrice ?? project.price;
      total += price * item.quantity;
      orderProjects.push({ projectId: project._id as Types.ObjectId, title: project.title, price });
    }

    // Apply coupon server-side
    let discountAmount = 0;
    if (couponCode) {
      const { coupon, discount } = await CheckoutService.validateCoupon(couponCode, total);
      discountAmount = discount;
      coupon.usedCount += 1;
      await coupon.save();
    }

    const taxableAmount = Math.max(0, total - discountAmount);
    const gstAmount = taxableAmount * 0.18;
    const finalTotal = taxableAmount + gstAmount;

    // Create Order document
    const order = await Order.create({
      studentId,
      projects:      orderProjects,
      totalAmount:   finalTotal,
      paymentMethod: 'Razorpay',
      paymentStatus: 'Completed',
      orderStatus:   'Completed',
      transactionId: razorpayPaymentId,
      subtotal:      total,
      discount:      discountAmount,
      gstPercentage: 18,
      gstAmount,
      grandTotal:    finalTotal,
    });

    // Update Payment record → Success
    await Payment.findOneAndUpdate(
      { razorpayOrderId },
      {
        orderId:            order._id,
        razorpayPaymentId,
        razorpaySignature,
        status:             'Success',
        paymentMethod:      'Razorpay',
        subtotal:           total,
        discount:           discountAmount,
        gstPercentage:      18,
        gstAmount,
        grandTotal:         finalTotal,
      }
    );

    // Create Purchase records → grants download access
    await PurchaseService.recordPurchase(order);

    // Generate Licenses for each project in the order & increment sales
    for (const item of orderProjects) {
      await LicenseService.createLicense(studentId, order._id, item.projectId);
      await Project.findByIdAndUpdate(item.projectId, { $inc: { purchaseCount: 1 } });
    }

    // Clear cart
    await CartService.clearCart(studentId);

    // Dynamic Notifications
    try {
      const student = await User.findById(studentId);
      const studentName = student ? student.fullName : 'Student';

      // Trigger automatic emails
      if (student && student.email) {
        try {
          await EmailService.sendOrderConfirmationEmail(student.email, studentName, order);
          await EmailService.sendPaymentSuccessEmail(student.email, studentName, order);
          
          for (const item of orderProjects) {
            await EmailService.sendDownloadReadyEmail(student.email, studentName, item.title, order.createdAt);
          }
        } catch (emailErr) {
          console.error('[PaymentService] Failed to send automated checkout emails:', emailErr);
        }
      }

      // 1. Payment Successful
      await NotificationService.createNotification({
        userId: studentId,
        title: 'Payment Successful',
        message: `Your payment of ₹${finalTotal.toLocaleString('en-IN')} was captured successfully.`,
        type: 'Success',
        priority: 'High',
        category: 'PAYMENT_SUCCESS',
        referenceId: order._id.toString(),
        targetRoute: 'StudentPurchases',
        icon: 'credit-card',
        actionUrl: `/student/orders`
      });

      // 2. Order Successful
      await NotificationService.createNotification({
        userId: studentId,
        title: 'Order Successful',
        message: `Order #${order._id.toString().slice(-8).toUpperCase()} has been completed successfully.`,
        type: 'Success',
        priority: 'Medium',
        category: 'ORDER_CONFIRMED',
        referenceId: order._id.toString(),
        targetRoute: 'Orders',
        icon: 'shopping-bag',
        actionUrl: `/student/orders`
      });

      // 3. Project Download Ready
      await NotificationService.createNotification({
        userId: studentId,
        title: 'Project Download Ready',
        message: `Your purchased project(s) are now ready for download.`,
        type: 'Success',
        priority: 'High',
        category: 'PURCHASE_AVAILABLE',
        referenceId: order._id.toString(),
        targetRoute: 'Downloads',
        icon: 'download',
        actionUrl: `/student/downloads`
      });

      // 4. Coupon Applied (if any)
      if (couponCode && discountAmount > 0) {
        await NotificationService.createNotification({
          userId: studentId,
          title: 'Coupon Applied',
          message: `Coupon "${couponCode}" was applied, saving ₹${discountAmount.toLocaleString('en-IN')}.`,
          type: 'Info',
          priority: 'Low',
          category: 'SYSTEM',
          referenceId: couponCode,
          targetRoute: 'Orders',
          icon: 'tag',
          actionUrl: `/student/orders`
        });
      }
    } catch (notificationErr) {
      console.error('[PaymentService] Failed to generate checkout notifications:', notificationErr);
    }

    return { order };
  }

  // ── 5. Mark payment as failed ──────────────────────────────────────────────
  static async markPaymentFailed(
    razorpayOrderId: string,
    errorCode?: string,
    errorDescription?: string
  ) {
    const payment = await Payment.findOneAndUpdate(
      { razorpayOrderId },
      { status: 'Failed', errorCode, errorDescription },
      { new: true }
    );

    if (payment) {
      try {
        const student = await User.findById(payment.studentId);
        if (student && student.email) {
          await EmailService.sendPaymentFailedEmail(
            student.email,
            student.fullName,
            payment.razorpayOrderId,
            errorDescription || 'Transaction declined'
          );
        }
      } catch (emailErr) {
        console.error('[PaymentService] Failed to send payment failed email:', emailErr);
      }
    }

    return payment;
  }
}
