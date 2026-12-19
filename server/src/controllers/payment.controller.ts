import { Request, Response } from 'express';
import { Types } from 'mongoose';
import { PaymentService } from '../services/payment.service';
import { InvoiceService } from '../services/invoice.service';

export class PaymentController {
  /**
   * POST /api/v1/payment/create-order
   * Body: { couponCode?: string }
   * Creates a Razorpay order from the student's current cart.
   * Amount is ALWAYS calculated from the DB — never from the frontend.
   */
  static async createOrder(req: Request, res: Response) {
    try {
      const studentId = (req as any).user._id as Types.ObjectId;
      const { couponCode } = req.body || {};

      const data = await PaymentService.createRazorpayOrder(studentId, couponCode);

      return res.status(200).json({
        success: true,
        data,
      });
    } catch (error: any) {
      console.error('[PaymentController] createOrder error:', error.message);
      return res.status(400).json({
        success: false,
        message: error.message || 'Failed to create payment order',
      });
    }
  }

  /**
   * POST /api/v1/payment/verify
   * Body: { razorpay_order_id, razorpay_payment_id, razorpay_signature, couponCode? }
   *
   * 1. Verify HMAC-SHA256 signature
   * 2. Create Order + Purchase records
   * 3. Clear cart
   * 4. Return order details
   */
  static async verifyPayment(req: Request, res: Response) {
    try {
      const studentId = (req as any).user._id as Types.ObjectId;
      const {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
        couponCode,
      } = req.body;

      // Validate required fields
      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return res.status(400).json({
          success: false,
          message: 'Missing required payment verification fields',
        });
      }

      // Verify HMAC signature
      const isValid = PaymentService.verifyPaymentSignature(
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature
      );

      if (!isValid) {
        // Mark payment as failed in DB
        await PaymentService.markPaymentFailed(
          razorpay_order_id,
          'SIGNATURE_INVALID',
          'Razorpay signature verification failed'
        );
        return res.status(400).json({
          success: false,
          message: 'Payment verification failed. Invalid signature.',
        });
      }

      // Capture payment — create Order, Purchase records, clear cart
      const { order } = await PaymentService.capturePayment(
        studentId,
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
        couponCode
      );

      // Generate invoice + PDF + Email automatically
      try {
        await InvoiceService.generateInvoice(order._id, razorpay_payment_id);
      } catch (invoiceErr) {
        console.error('[PaymentController] Auto-generation of invoice failed:', invoiceErr);
      }

      return res.status(200).json({
        success: true,
        data: {
          orderId:           order._id,
          razorpayPaymentId: razorpay_payment_id,
          razorpayOrderId:   razorpay_order_id,
          totalAmount:       order.totalAmount,
          projects:          order.projects,
        },
      });
    } catch (error: any) {
      console.error('[PaymentController] verifyPayment error:', error.message);
      return res.status(500).json({
        success: false,
        message: error.message || 'Payment verification failed',
      });
    }
  }

  /**
   * POST /api/v1/payment/failed
   * Body: { razorpay_order_id, error_code, error_description }
   * Called by frontend when Razorpay modal fires payment.failed event.
   */
  static async handlePaymentFailed(req: Request, res: Response) {
    try {
      const { razorpay_order_id, error_code, error_description } = req.body;
      if (razorpay_order_id) {
        await PaymentService.markPaymentFailed(razorpay_order_id, error_code, error_description);
      }
      return res.status(200).json({ success: true, message: 'Failure recorded' });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}
