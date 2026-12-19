import { Request, Response } from 'express';
import { InvoiceService } from '../services/invoice.service';
import mongoose from 'mongoose';
import path from 'path';
import fs from 'fs';

export class InvoiceController {
  /**
   * POST /api/v1/invoice/generate
   */
  static async generateInvoice(req: Request, res: Response) {
    try {
      const { orderId, paymentId } = req.body;
      if (!orderId || !paymentId) {
        res.status(400).json({ success: false, message: 'orderId and paymentId are required' });
        return;
      }

      const invoice = await InvoiceService.generateInvoice(
        new mongoose.Types.ObjectId(orderId as string),
        paymentId
      );

      res.status(201).json({ success: true, data: invoice });
    } catch (error: any) {
      console.error('[InvoiceController] generateInvoice failed:', error);
      res.status(500).json({ success: false, message: error.message || 'Failed to generate invoice' });
    }
  }

  /**
   * GET /api/v1/invoice/:id
   */
  static async getInvoice(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const user = (req as any).user;

      const invoice = await InvoiceService.getInvoiceById(id as string);
      if (!invoice) {
        res.status(404).json({ success: false, message: 'Invoice not found' });
        return;
      }

      // Security: Check if student is owner, or user is Admin/Super Admin
      if (user.role === 'Student' && invoice.studentId.toString() !== user._id.toString()) {
        res.status(403).json({ success: false, message: 'Forbidden. You do not own this invoice.' });
        return;
      }

      res.status(200).json({ success: true, data: invoice });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch invoice' });
    }
  }

  /**
   * GET /api/v1/student/invoices
   */
  static async getStudentInvoices(req: Request, res: Response) {
    try {
      const user = (req as any).user;
      const invoices = await InvoiceService.getInvoicesByStudentId(
        new mongoose.Types.ObjectId(user._id as string)
      );

      res.status(200).json({ success: true, data: invoices });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch invoices' });
    }
  }

  /**
   * GET /api/v1/invoice/download/:id
   */
  static async downloadInvoicePDF(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const user = (req as any).user;

      const invoice = await InvoiceService.getInvoiceById(id as string);
      if (!invoice) {
        res.status(404).json({ success: false, message: 'Invoice not found' });
        return;
      }

      // Security Check
      if (user.role === 'Student' && invoice.studentId.toString() !== user._id.toString()) {
        res.status(403).json({ success: false, message: 'Forbidden. You do not own this invoice.' });
        return;
      }

      if (!invoice.invoicePdf) {
        res.status(400).json({ success: false, message: 'PDF file path not generated for this invoice.' });
        return;
      }

      const filePath = path.join(__dirname, '../..', invoice.invoicePdf);
      if (!fs.existsSync(filePath)) {
        res.status(404).json({ success: false, message: 'PDF file not found on disk.' });
        return;
      }

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="Invoice_${invoice.invoiceNumber}.pdf"`);

      const fileStream = fs.createReadStream(filePath);
      fileStream.pipe(res);
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to download invoice PDF' });
    }
  }

  /**
   * GET /api/v1/admin/invoices (Admin only dashboard)
   */
  static async getAdminInvoices(req: Request, res: Response) {
    try {
      const search = req.query.search as string;
      const range = req.query.range as any;

      const invoices = await InvoiceService.getInvoicesAdmin({ search, range });
      res.status(200).json({ success: true, count: invoices.length, data: invoices });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch admin invoices' });
    }
  }
}
