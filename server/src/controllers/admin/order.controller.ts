import { Request, Response } from 'express';
import { OrderService } from '../../services/admin/order.service';

export class AdminOrderController {
  static async getOrders(req: Request, res: Response) {
    try {
      const { page = '1', limit = '10', search = '', paymentStatus, orderStatus, dateRange } = req.query as any;
      const result = await OrderService.getOrders({
        page: Number(page),
        limit: Number(limit),
        search: String(search),
        paymentStatus: paymentStatus ? String(paymentStatus) : undefined,
        orderStatus: orderStatus ? String(orderStatus) : undefined,
        dateRange: dateRange ? String(dateRange) : undefined,
      });
      return res.json({ success: true, ...result });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async getOrderById(req: Request, res: Response) {
    try {
      const orderId = req.params.id as string;
      const order = await OrderService.getOrderById(orderId);
      if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
      return res.json({ success: true, data: order });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async updateOrderStatus(req: Request, res: Response) {
    try {
      const orderId = req.params.id as string;
      const { status } = req.body;
      if (!status) return res.status(400).json({ success: false, message: 'Status is required' });
      const order = await OrderService.updateOrderStatus(orderId, status);
      return res.json({ success: true, data: order });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async updatePaymentStatus(req: Request, res: Response) {
    try {
      const orderId = req.params.id as string;
      const { paymentStatus } = req.body;
      if (!paymentStatus) return res.status(400).json({ success: false, message: 'Payment status is required' });
      const order = await OrderService.updatePaymentStatus(orderId, paymentStatus);
      return res.json({ success: true, data: order });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async updateDownloadAccess(req: Request, res: Response) {
    try {
      const orderId = req.params.id as string;
      const { downloadAccess } = req.body;
      if (typeof downloadAccess !== 'boolean') {
        return res.status(400).json({ success: false, message: 'downloadAccess boolean is required' });
      }
      const order = await OrderService.updateDownloadAccess(orderId, downloadAccess);
      return res.json({ success: true, data: order });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async updateRefundStatus(req: Request, res: Response) {
    try {
      const orderId = req.params.id as string;
      const { refundStatus } = req.body;
      if (!refundStatus) return res.status(400).json({ success: false, message: 'refundStatus is required' });
      const order = await OrderService.updateRefundStatus(orderId, refundStatus);
      return res.json({ success: true, data: order });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  static async deleteOrder(req: Request, res: Response) {
    try {
      const orderId = req.params.id as string;
      await OrderService.deleteOrder(orderId);
      return res.json({ success: true, message: 'Order deleted successfully' });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}
