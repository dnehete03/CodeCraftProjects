import { renderBaseLayout } from './base.layout';

export interface PaymentSuccessDetails {
  paymentId: string;
  orderId: string;
  amountPaid: number;
  tax: number;
}

export function getPaymentSuccessEmailTemplate(
  name: string,
  details: PaymentSuccessDetails
): string {
  const { paymentId, orderId, amountPaid, tax } = details;

  const contentHtml = `
    <h2 style="color: #ffffff; font-size: 20px; font-weight: 700; margin-top: 0; margin-bottom: 16px;">
      Payment Successful ✅
    </h2>
    <p>Hi ${name},</p>
    <p>Your payment has been successfully processed! Here is a summary of your payment transaction:</p>

    <div class="glass-card">
      <table style="width: 100%; font-size: 14px; line-height: 2;">
        <tr>
          <td style="color: #94a3b8; font-weight: 500;">Payment ID</td>
          <td style="text-align: right; color: #ffffff; font-family: monospace;">${paymentId}</td>
        </tr>
        <tr>
          <td style="color: #94a3b8; font-weight: 500;">Order ID</td>
          <td style="text-align: right; color: #ffffff; font-family: monospace;">#${orderId}</td>
        </tr>
        <tr>
          <td style="color: #94a3b8; font-weight: 500;">GST (included)</td>
          <td style="text-align: right; color: #ffffff;">₹${tax.toLocaleString('en-IN')}</td>
        </tr>
        <tr style="border-top: 1px solid #374151;">
          <td style="color: #ffffff; font-weight: 700; padding-top: 10px;">Amount Paid</td>
          <td style="text-align: right; color: #818cf8; font-weight: 700; font-size: 16px; padding-top: 10px;">₹${amountPaid.toLocaleString('en-IN')}</td>
        </tr>
      </table>
    </div>

    <div style="margin-top: 30px; text-align: center;">
      <a href="http://localhost:5173/student/invoices" style="background: rgba(255, 255, 255, 0.05); border: 1px solid #374151; color: #d1d5db; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 14px; display: inline-block;">
        View Invoice
      </a>
      <a href="http://localhost:5173/student/downloads" style="background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%); color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 14px; display: inline-block; margin-left: 10px; box-shadow: 0 4px 10px rgba(99, 102, 241, 0.3);">
        Download Projects
      </a>
    </div>

    <p style="margin-top: 30px; font-size: 13px; color: #94a3b8;">
      If you did not make this purchase or if there is an error, please reach out to our team at <a href="http://localhost:5173/student/support" class="btn-link">Support</a>.
    </p>
  `;

  return renderBaseLayout({
    title: 'Payment Successful',
    preheader: `Thank you for your payment of ₹${amountPaid.toLocaleString('en-IN')}. Transaction ID: ${paymentId}.`,
    contentHtml,
  });
}
