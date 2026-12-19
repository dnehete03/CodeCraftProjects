import { renderBaseLayout } from './base.layout';

export interface InvoiceEmailDetails {
  invoiceNumber: string;
  orderNumber: string;
  amount: number;
  tax: number;
}

export function getInvoiceEmailTemplate(
  name: string,
  details: InvoiceEmailDetails
): string {
  const { invoiceNumber, orderNumber, amount, tax } = details;

  const contentHtml = `
    <h2 style="color: #ffffff; font-size: 20px; font-weight: 700; margin-top: 0; margin-bottom: 16px;">
      Your Invoice is Ready 📄
    </h2>
    <p>Hi ${name},</p>
    <p>Your official tax invoice for order <strong>#${orderNumber}</strong> has been generated and is attached to this email as a PDF.</p>

    <div class="glass-card">
      <table style="width: 100%; font-size: 14px; line-height: 2;">
        <tr>
          <td style="color: #94a3b8; font-weight: 500;">Invoice Number</td>
          <td style="text-align: right; color: #ffffff; font-family: monospace;">${invoiceNumber}</td>
        </tr>
        <tr>
          <td style="color: #94a3b8; font-weight: 500;">Order Number</td>
          <td style="text-align: right; color: #ffffff; font-family: monospace;">#${orderNumber}</td>
        </tr>
        <tr>
          <td style="color: #94a3b8; font-weight: 500;">GST (included)</td>
          <td style="text-align: right; color: #ffffff;">₹${tax.toLocaleString('en-IN')}</td>
        </tr>
        <tr style="border-top: 1px solid #374151;">
          <td style="color: #ffffff; font-weight: 700; padding-top: 10px;">Total Amount</td>
          <td style="text-align: right; color: #818cf8; font-weight: 700; font-size: 16px; padding-top: 10px;">₹${amount.toLocaleString('en-IN')}</td>
        </tr>
      </table>
    </div>

    <div style="margin-top: 30px; text-align: center;">
      <a href="http://localhost:5173/student/invoices" style="background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%); color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 14px; display: inline-block; box-shadow: 0 4px 10px rgba(99, 102, 241, 0.3);">
        Download Invoice
      </a>
    </div>

    <p style="margin-top: 30px; font-size: 13px; color: #94a3b8;">
      Thank you for purchasing with CodeCraft Projects. All invoices are stored and downloadable at any time under your student profile dashboard.
    </p>
  `;

  return renderBaseLayout({
    title: 'Your Invoice is Ready',
    preheader: `Invoice ${invoiceNumber} is ready. Tax invoice PDF is attached.`,
    contentHtml,
  });
}
