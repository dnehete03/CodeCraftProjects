import { Request, Response } from 'express';
import { PurchaseService } from '../../services/student/purchase.service';

export class PurchaseController {
  static async getPurchases(req: Request, res: Response) {
    try {
      const studentId = (req as any).user._id.toString();
      const purchases = await PurchaseService.getPurchasesByStudent(studentId);
      res.status(200).json({ success: true, data: purchases });
    } catch (error: any) {
      console.error('Get purchases error:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async getPurchaseById(req: Request, res: Response) {
    try {
      const id = req.params.id as string;
      const purchase = await PurchaseService.getPurchaseById(id);
      if (!purchase) {
        return res.status(404).json({ success: false, message: 'Purchase not found' });
      }
      res.status(200).json({ success: true, data: purchase });
    } catch (error: any) {
      console.error('Get purchase by id error:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  }
}
