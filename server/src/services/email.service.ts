import nodemailer from 'nodemailer';
import path from 'path';
import { getWelcomeEmailTemplate } from '../templates/welcome.template';
import { getForgotPasswordEmailTemplate } from '../templates/forgotPassword.template';
import { getOrderConfirmationEmailTemplate, OrderDetailsInput } from '../templates/orderConfirmation.template';
import { getPaymentSuccessEmailTemplate, PaymentSuccessDetails } from '../templates/paymentSuccess.template';
import { getPaymentFailedEmailTemplate } from '../templates/paymentFailed.template';
import { getInvoiceEmailTemplate, InvoiceEmailDetails } from '../templates/invoice.template';
import { getDownloadReadyEmailTemplate } from '../templates/downloadReady.template';
import { getNewsletterWelcomeEmailTemplate } from '../templates/newsletterWelcome.template';
import { Invoice } from '../models/Invoice.model';

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  attachments?: any[];
}

export class EmailService {
  private static transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER || 'noreply@codecraft.com',
      pass: process.env.SMTP_PASS || 'password',
    },
  });

  /**
   * Universal HTML Template wrapper with logo, styled body, CTA button, and responsive layout
   */
  private static renderTemplate(
    title: string,
    contentHtml: string,
    ctaText?: string,
    ctaUrl?: string
  ): string {
    const primaryColor = '#2563eb';
    const ctaButton =
      ctaText && ctaUrl
        ? `<div style="margin-top: 25px; text-align: center;">
             <a href="${ctaUrl}" style="background-color: ${primaryColor}; color: #ffffff; padding: 12px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">${ctaText}</a>
           </div>`
        : '';

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Segoe UI', Arial, sans-serif; background-color: #f4f6f8; margin: 0; padding: 0; }
          .container { max-width: 600px; margin: 30px auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
          .header { background-color: #0f172a; padding: 24px; text-align: center; color: #ffffff; }
          .header h1 { margin: 0; font-size: 22px; font-weight: 800; letter-spacing: 0.5px; }
          .content { padding: 32px; color: #334155; line-height: 1.6; }
          .footer { background-color: #f8fafc; padding: 20px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>CodeCraft Projects</h1>
          </div>
          <div class="content">
            <h2 style="color: #0f172a; margin-top: 0;">${title}</h2>
            ${contentHtml}
            ${ctaButton}
          </div>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} CodeCraft Projects Marketplace. All rights reserved.</p>
            <p>Support: support@codecraftprojects.com</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Core send email method (gracefully handles dev/offline SMTP mode)
   */
  static async sendEmail(options: EmailOptions): Promise<boolean> {
    try {
      if (process.env.NODE_ENV === 'test' || !process.env.SMTP_USER) {
        console.log(`[EmailService] Mock dispatch to ${options.to}: ${options.subject}`);
        return true;
      }
      const from = `"CodeCraft Projects" <${process.env.EMAIL_FROM || process.env.SMTP_USER || 'noreply@codecraft.com'}>`;
      await this.transporter.sendMail({
        from,
        to: options.to,
        subject: options.subject,
        html: options.html,
        attachments: options.attachments,
      });
      return true;
    } catch (err: any) {
      console.error('[EmailService] Dispatch failed:', err.message);
      return false;
    }
  }

  static async sendMail(toOrOptions: any, subject?: string, html?: string): Promise<boolean> {
    if (typeof toOrOptions === 'object') {
      return this.sendEmail({
        to: toOrOptions.to,
        subject: toOrOptions.subject,
        html: toOrOptions.html || toOrOptions.text || '',
      });
    }
    return this.sendEmail({
      to: String(toOrOptions),
      subject: subject || '',
      html: html || '',
    });
  }

  static async sendVerificationOTP(to: string, otp: string): Promise<boolean> {
    const html = this.renderTemplate(
      'Email Verification Code',
      `<p>Your verification OTP code for CodeCraft Projects is: <strong style="font-size: 24px; letter-spacing: 2px;">${otp}</strong>.</p>
       <p>This code expires in 10 minutes. Do not share this code with anyone.</p>`
    );
    return this.sendEmail({ to, subject: 'Verify Your Email - CodeCraft', html });
  }

  // ── TEMPLATED EVENT EMAIL DISPATCHERS ─────────────────────────────────────

  static async sendWelcomeEmail(to: string, name: string): Promise<boolean> {
    const html = getWelcomeEmailTemplate(name);
    return this.sendEmail({ to, subject: '🎉 Welcome to CodeCraft Projects Marketplace', html });
  }

  static async sendForgotPasswordEmail(to: string, name: string, otp: string): Promise<boolean> {
    const html = getForgotPasswordEmailTemplate(name, to, otp);
    return this.sendEmail({ to, subject: 'Reset Your CodeCraft Password', html });
  }

  static async sendOrderConfirmationEmail(to: string, name: string, order: any): Promise<boolean> {
    const details: OrderDetailsInput = {
      orderId: order._id.toString(),
      orderDate: order.createdAt,
      projects: order.projects.map((p: any) => ({ title: p.title, price: p.price })),
      subtotal: order.subtotal || order.totalAmount,
      tax: order.gstAmount || 0,
      discount: order.discount || 0,
      grandTotal: order.grandTotal || order.totalAmount,
      paymentMethod: order.paymentMethod || 'Razorpay',
    };
    const html = getOrderConfirmationEmailTemplate(name, details);
    return this.sendEmail({ to, subject: 'Your Order is Confirmed 🎉', html });
  }

  static async sendPaymentSuccessEmail(to: string, name: string, order: any): Promise<boolean> {
    const details: PaymentSuccessDetails = {
      paymentId: order.transactionId || 'N/A',
      orderId: order._id.toString(),
      amountPaid: order.grandTotal || order.totalAmount,
      tax: order.gstAmount || 0,
    };
    const html = getPaymentSuccessEmailTemplate(name, details);
    return this.sendEmail({ to, subject: 'Payment Successful', html });
  }

  static async sendPaymentFailedEmail(to: string, name: string, orderId: string, reason: string): Promise<boolean> {
    const html = getPaymentFailedEmailTemplate(name, orderId, reason);
    return this.sendEmail({ to, subject: 'Payment Failed', html });
  }

  static async sendInvoiceEmail(toEmail: string, studentName: string, invoiceNumber: string, pdfFilePath: string): Promise<boolean> {
    try {
      const invoice = await Invoice.findOne({ invoiceNumber });
      const details: InvoiceEmailDetails = {
        invoiceNumber,
        orderNumber: invoice ? invoice.orderId.toString() : 'N/A',
        amount: invoice ? invoice.totalAmount : 0,
        tax: invoice ? invoice.gstAmount : 0,
      };
      const html = getInvoiceEmailTemplate(studentName, details);
      return await this.sendEmail({
        to: toEmail,
        subject: 'Your Invoice is Ready',
        html,
        attachments: [
          {
            filename: `Invoice_${invoiceNumber}.pdf`,
            path: pdfFilePath,
            contentType: 'application/pdf',
          },
        ],
      });
    } catch (err: any) {
      console.error('[EmailService] Invoice generation dispatch failed:', err.message);
      return false;
    }
  }

  static async sendDownloadReadyEmail(to: string, name: string, projectName: string, purchaseDate: Date): Promise<boolean> {
    const html = getDownloadReadyEmailTemplate(name, projectName, purchaseDate);
    return this.sendEmail({ to, subject: 'Your Project is Ready to Download', html });
  }

  static async sendRefundStatusEmail(
    to: string,
    name: string,
    refundId: string,
    status: string,
    amount: number
  ): Promise<boolean> {
    const html = this.renderTemplate(
      `Refund Request ${status}`,
      `<p>Hi ${name},</p>
       <p>Your refund request (ID: <strong>${refundId}</strong>) for ₹${amount.toLocaleString(
        'en-IN'
      )} has been updated to: <strong>${status}</strong>.</p>`,
      'View Refund Status',
      'http://localhost:5173/student/refunds'
    );
    return this.sendEmail({ to, subject: `Refund ${status} - CodeCraft`, html });
  }

  static async sendNewsletterWelcomeEmail(to: string): Promise<boolean> {
    const html = getNewsletterWelcomeEmailTemplate(to);
    return this.sendEmail({
      to,
      subject: 'Welcome to CodeCraft Insights 🚀',
      html,
    });
  }
}