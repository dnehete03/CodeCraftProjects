import { Types } from 'mongoose';
import { Invoice, IInvoice } from '../models/Invoice.model';
import { Order } from '../models/Order.model';
import { User } from '../models/user.model';
import { generateQRCode } from '../utils/qrGenerator';
import { generateInvoicePDF } from '../utils/pdfGenerator';
import { sendInvoiceEmail } from '../utils/emailInvoice';
import path from 'path';

export class InvoiceService {
  /**
   * Generates a new invoice number like: CC-2026-000001
   */
  private static async getNextInvoiceNumber(): Promise<string> {
    const currentYear = new Date().getFullYear();
    const prefix = `CC-${currentYear}-`;

    // Find the latest invoice created this year
    const lastInvoice = await Invoice.findOne({
      invoiceNumber: new RegExp(`^${prefix}`),
    })
      .sort({ createdAt: -1 })
      .select('invoiceNumber');

    let nextSeq = 1;
    if (lastInvoice) {
      const parts = lastInvoice.invoiceNumber.split('-');
      const lastSeq = parseInt(parts[2], 10);
      if (!isNaN(lastSeq)) {
        nextSeq = lastSeq + 1;
      }
    }

    const seqString = nextSeq.toString().padStart(6, '0');
    return `${prefix}${seqString}`;
  }

  /**
   * Generates and stores an invoice for a successful payment.
   */
  static async generateInvoice(orderId: Types.ObjectId, paymentId: string): Promise<IInvoice> {
    // 1. Validations
    const order = await Order.findById(orderId).populate({
      path: 'items.project',
      select: 'title price discountPrice',
    });
    if (!order) {
      throw new Error('Order not found');
    }

    const student = await User.findById(order.studentId);
    if (!student) {
      throw new Error('Student not found');
    }

    // Check if invoice already exists for this order
    const existingInvoice = await Invoice.findOne({ orderId });
    if (existingInvoice) {
      return existingInvoice;
    }

    // 2. Calculations
    const invoiceNumber = await this.getNextInvoiceNumber();

    const subtotal = order.subtotal || order.totalAmount;
    const discount = order.discount || 0;
    const gstPercentage = order.gstPercentage || 18;
    const gstAmount = order.gstAmount || (subtotal - discount) * 0.18;
    const totalAmount = order.grandTotal || (subtotal + gstAmount - discount);

    // Map projects from order items
    const projects = order.projects.map((item: any) => {
      const originalPrice = item.price;
      const lineSubtotal = originalPrice * 1; // quantity is 1
      const lineGst = lineSubtotal * 0.18;
      const lineTotal = lineSubtotal + lineGst;

      return {
        projectId: item.projectId,
        projectName: item.title,
        price: originalPrice,
        discount: 0,
        quantity: 1,
        subtotal: lineSubtotal,
        gstAmount: lineGst,
        total: lineTotal,
      };
    });

    // GST Split (CGST + SGST if Maharashtra, else IGST)
    let cgst = 0;
    let sgst = 0;
    let igst = 0;
    const companyState = 'Maharashtra';
    const studentState = (student as any).billingAddress?.state || 'Maharashtra';

    if (studentState.trim().toLowerCase() === companyState.toLowerCase()) {
      cgst = gstAmount / 2;
      sgst = gstAmount / 2;
    } else {
      igst = gstAmount;
    }

    // 3. Create Invoice Document
    const invoice = new Invoice({
      invoiceNumber,
      studentId: student._id,
      orderId: order._id,
      paymentId,
      projects,
      subtotal,
      discount,
      gstPercentage,
      gstAmount,
      cgst,
      sgst,
      igst,
      totalAmount,
      currency: 'INR',
      invoiceStatus: 'Paid',
      studentGstNumber: (student as any).gstNumber || undefined,
      billingAddress: (student as any).billingAddress || {
        line1: 'Online Delivery',
        city: 'Pune',
        state: 'Maharashtra',
        postalCode: '411001',
        country: 'India',
      },
    });

    await invoice.save();

    // 4. Generate QR Code
    const verificationUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/verify-invoice/${invoiceNumber}`;
    const qrCodeDataUrl = await generateQRCode(
      `Invoice: ${invoiceNumber}\nOrder: ${order._id}\nPayment: ${paymentId}\nUrl: ${verificationUrl}`
    );

    // 5. Generate PDF
    const pdfPath = await generateInvoicePDF(
      invoice,
      {
        name: student.fullName,
        email: student.email,
        phone: (student as any).phone || '',
        college: (student as any).college || '',
      },
      qrCodeDataUrl
    );

    // Save PDF Path relative to base upload
    invoice.invoicePdf = `/uploads/invoices/${invoiceNumber}.pdf`;
    await invoice.save();

    // 6. Send Email Receipt
    try {
      await sendInvoiceEmail(student.email, student.fullName, invoiceNumber, pdfPath);
    } catch (emailErr) {
      console.error('[InvoiceService] Failed to send email receipt:', emailErr);
    }

    return invoice;
  }

  static async getInvoiceById(id: string): Promise<IInvoice | null> {
    return await Invoice.findById(id).populate('studentId', 'fullName email');
  }

  static async getInvoicesByStudentId(studentId: Types.ObjectId): Promise<IInvoice[]> {
    return await Invoice.find({ studentId }).sort({ createdAt: -1 });
  }

  /**
   * Search and filter invoices (Admin only)
   */
  static async getInvoicesAdmin(filters: {
    search?: string;
    range?: 'Today' | 'Week' | 'Month' | 'Year';
  }): Promise<IInvoice[]> {
    const query: any = {};

    // 1. Date filter
    if (filters.range) {
      const now = new Date();
      let startDate = new Date();

      if (filters.range === 'Today') {
        startDate.setHours(0, 0, 0, 0);
      } else if (filters.range === 'Week') {
        startDate.setDate(now.getDate() - 7);
      } else if (filters.range === 'Month') {
        startDate.setMonth(now.getMonth() - 1);
      } else if (filters.range === 'Year') {
        startDate.setFullYear(now.getFullYear() - 1);
      }
      query.createdAt = { $gte: startDate };
    }

    // 2. Search filter
    if (filters.search) {
      const regex = new RegExp(filters.search, 'i');
      query.$or = [
        { invoiceNumber: regex },
        { paymentId: regex },
      ];
    }

    return await Invoice.find(query)
      .populate('studentId', 'fullName email')
      .sort({ createdAt: -1 });
  }
}
