import { Request, Response } from 'express';
import { Invoice } from '../../models/Invoice.model';
import { User } from '../../models/user.model';
import { sendInvoiceEmail } from '../../utils/emailInvoice';
import path from 'path';
import { Types } from 'mongoose';

export class AdminInvoiceController {
  /**
   * GET /api/v1/admin/invoices
   * Queries invoices with filters (for invoices page)
   */
  static async getInvoices(req: Request, res: Response) {
    try {
      const {
        page = '1',
        limit = '20',
        search = '',
        status,
        dateRange,
        minAmount,
        maxAmount,
        exportFormat
      } = req.query as any;

      const query: any = {};

      // Status filter
      if (status) {
        query.invoiceStatus = status;
      }

      // Date range filter
      if (dateRange) {
        const now = new Date();
        if (dateRange === 'today') {
          const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          query.createdAt = { $gte: startOfDay };
        } else if (dateRange === 'this_week') {
          const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
          startOfWeek.setHours(0, 0, 0, 0);
          query.createdAt = { $gte: startOfWeek };
        } else if (dateRange === 'this_month') {
          const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
          query.createdAt = { $gte: startOfMonth };
        }
      }

      // Amount range filter
      if (minAmount || maxAmount) {
        query.totalAmount = {};
        if (minAmount) {
          query.totalAmount.$gte = Number(minAmount);
        }
        if (maxAmount) {
          query.totalAmount.$lte = Number(maxAmount);
        }
      }

      // Search by Invoice ID, Order ID, or Student Name/Email
      if (search) {
        if (Types.ObjectId.isValid(search)) {
          query.$or = [{ _id: search }, { orderId: search }];
        } else {
          // Find matching students
          const matchingStudents = await User.find({
            $or: [
              { fullName: { $regex: search, $options: 'i' } },
              { email: { $regex: search, $options: 'i' } },
            ],
          }).select('_id');
          const studentIds = matchingStudents.map((s) => s._id);

          query.$or = [
            { invoiceNumber: { $regex: search, $options: 'i' } },
            { paymentId: { $regex: search, $options: 'i' } },
            { studentId: { $in: studentIds } },
          ];
        }
      }

      // If export Format is requested
      if (exportFormat === 'csv') {
        const invoices = await Invoice.find(query)
          .populate('studentId', 'fullName email')
          .sort({ createdAt: -1 });

        return res.json({ success: true, invoices });
      }

      const pNum = Number(page);
      const lNum = Number(limit);
      const total = await Invoice.countDocuments(query);
      const invoices = await Invoice.find(query)
        .populate('studentId', 'fullName email')
        .skip((pNum - 1) * lNum)
        .limit(lNum)
        .sort({ createdAt: -1 });

      return res.json({
        success: true,
        total,
        page: pNum,
        limit: lNum,
        invoices
      });
    } catch (error: any) {
      console.error('[AdminInvoiceController] getInvoices error:', error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * POST /api/v1/admin/invoices/:id/email
   * Re-sends the invoice email to the student
   */
  static async sendInvoiceEmail(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const invoice = await Invoice.findById(id).populate('studentId', 'fullName email');
      if (!invoice) {
        return res.status(404).json({ success: false, message: 'Invoice not found' });
      }

      const student: any = invoice.studentId;
      const pdfPath = path.join(__dirname, '../../../../server', invoice.invoicePdf || '');

      await sendInvoiceEmail(student.email, student.fullName, invoice.invoiceNumber, pdfPath);

      return res.json({ success: true, message: 'Invoice email sent successfully' });
    } catch (error: any) {
      console.error('[AdminInvoiceController] sendInvoiceEmail error:', error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}
