// server/src/controllers/student/download.controller.ts
import { Request, Response } from 'express';
import { PurchaseService } from '../../services/student/purchase.service';
import { Order } from '../../models/Order.model';
import path from 'path';
import fs from 'fs';

export class DownloadController {
  // GET /api/v1/student/downloads
  static async getDownloads(req: Request, res: Response) {
    try {
      const studentId = (req as any).user?._id?.toString() || (req as any).user?.id;
      const purchases = await PurchaseService.getPurchasesByStudent(studentId);
      return res.json({ success: true, data: purchases });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  // GET /api/v1/student/purchases/:id
  static async getPurchaseDetails(req: Request, res: Response) {
    try {
      const purchaseId = req.params.id as string;
      const purchase = await PurchaseService.getPurchaseById(purchaseId);
      if (!purchase) return res.status(404).json({ success: false, message: 'Purchase not found' });
      return res.json({ success: true, data: purchase });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  // GET /api/v1/student/download/:projectId
  static async downloadProject(req: Request, res: Response) {
    try {
      const projectId = req.params.projectId as string;
      const studentId = ((req as any).user?._id?.toString() || (req as any).user?.id) as string;
      // Enforce download limit and get purchase record
      await PurchaseService.incrementDownload(projectId, studentId);

      const baseDir = process.env.PROJECT_FILES_DIR || path.resolve('uploads/projects');
      const filePath = path.join(baseDir, projectId, 'package.zip'); // example file name

      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ success: false, message: 'File not found' });
      }

      res.setHeader('Cache-Control', 'no-store');
      return res.download(filePath, (err) => {
        if (err) {
          console.error('Download error:', err);
          // If headers already sent, cannot send JSON
          if (!res.headersSent) {
            return res.status(500).json({ success: false, message: 'Download failed' });
          }
        }
      });
    } catch (error: any) {
      const status = error.message === 'Download limit reached' ? 403 : 500;
      return res.status(status).json({ success: false, message: error.message });
    }
  }
}
