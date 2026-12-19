import { renderBaseLayout } from './base.layout';

export interface PurchasedProjectItem {
  title: string;
  price: number;
}

export interface OrderDetailsInput {
  orderId: string;
  orderDate: Date;
  projects: PurchasedProjectItem[];
  subtotal: number;
  tax: number;
  discount: number;
  grandTotal: number;
  paymentMethod: string;
}

export function getOrderConfirmationEmailTemplate(
  name: string,
  details: OrderDetailsInput
): string {
  const {
    orderId,
    orderDate,
    projects,
    subtotal,
    tax,
    discount,
    grandTotal,
    paymentMethod,
  } = details;

  const dateStr = new Date(orderDate).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const projectsHtml = projects
    .map(
      (p) => `
      <tr style="border-bottom: 1px solid #1f2937;">
        <td style="padding: 12px 0; color: #ffffff; font-weight: 500;">${p.title}</td>
        <td style="padding: 12px 0; text-align: right; color: #ffffff;">₹${p.price.toLocaleString('en-IN')}</td>
      </tr>
    `
    )
    .join('');

  const contentHtml = `
    <h2 style="color: #ffffff; font-size: 20px; font-weight: 700; margin-top: 0; margin-bottom: 16px;">
      Your Order is Confirmed 🎉
    </h2>
    <p>Hi ${name},</p>
    <p>Thank you for your purchase! Your order <strong>#${orderId}</strong> has been successfully processed. The details of your order are below:</p>

    <div class="glass-card">
      <table style="width: 100%; font-size: 13px; color: #94a3b8; margin-bottom: 15px;">
        <tr>
          <td><strong>Order ID:</strong> #${orderId}</td>
          <td style="text-align: right;"><strong>Date:</strong> ${dateStr}</td>
        </tr>
        <tr>
          <td><strong>Payment Method:</strong> ${paymentMethod}</td>
          <td></td>
        </tr>
      </table>

      <h4 style="color: #ffffff; font-size: 14px; margin-top: 20px; margin-bottom: 8px; border-bottom: 1px solid #374151; padding-bottom: 5px;">Items Ordered</h4>
      <table style="width: 100%; font-size: 14px;">
        ${projectsHtml}
      </table>

      <table style="width: 100%; font-size: 14px; margin-top: 20px; border-top: 1px solid #374151; padding-top: 10px;">
        <tr style="color: #94a3b8;">
          <td style="padding: 4px 0;">Subtotal</td>
          <td style="padding: 4px 0; text-align: right;">₹${subtotal.toLocaleString('en-IN')}</td>
        </tr>
        <tr style="color: #94a3b8;">
          <td style="padding: 4px 0;">GST (18%)</td>
          <td style="padding: 4px 0; text-align: right;">₹${tax.toLocaleString('en-IN')}</td>
        </tr>
        <tr style="color: #94a3b8;">
          <td style="padding: 4px 0;">Discount</td>
          <td style="padding: 4px 0; text-align: right;">-₹${discount.toLocaleString('en-IN')}</td>
        </tr>
        <tr style="color: #ffffff; font-weight: 700; font-size: 16px;">
          <td style="padding: 10px 0 0 0;">Grand Total</td>
          <td style="padding: 10px 0 0 0; text-align: right; color: #818cf8;">₹${grandTotal.toLocaleString('en-IN')}</td>
        </tr>
      </table>
    </div>

    <div style="margin-top: 30px; text-align: center;">
      <a href="http://localhost:5173/student/invoices" style="background: rgba(255, 255, 255, 0.05); border: 1px solid #374151; color: #d1d5db; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 14px; display: inline-block;">
        View Invoice
      </a>
      <a href="http://localhost:5173/student/downloads" style="background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%); color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 14px; display: inline-block; margin-left: 10px; box-shadow: 0 4px 10px rgba(99, 102, 241, 0.3);">
        Download Files
      </a>
    </div>

    <p style="margin-top: 30px; font-size: 13px; color: #94a3b8;">
      If you run into any setup problems, please visit our <a href="http://localhost:5173/student/support" class="btn-link">Support Desk</a>.
    </p>
  `;

  return renderBaseLayout({
    title: 'Your Order is Confirmed 🎉',
    preheader: `Thank you for your order #${orderId}. Click to view details and downloads.`,
    contentHtml,
  });
}
