import { renderBaseLayout } from './base.layout';

export function getPaymentFailedEmailTemplate(
  name: string,
  orderId: string,
  reason: string
): string {
  const contentHtml = `
    <h2 style="color: #f87171; font-size: 20px; font-weight: 700; margin-top: 0; margin-bottom: 16px;">
      Payment Failed ⚠️
    </h2>
    <p>Hi ${name},</p>
    <p>We attempted to process your payment for order <strong>#${orderId}</strong>, but the transaction could not be completed.</p>

    <div class="glass-card" style="border-left: 4px solid #ef4444;">
      <h4 style="color: #ffffff; font-size: 14px; margin-top: 0; margin-bottom: 4px;">Declined Reason</h4>
      <p style="margin: 0; font-size: 13px; color: #fca5a5;">${reason || 'The card transaction was declined by the issuing bank.'}</p>
    </div>

    <p>No funds have been deducted from your account. You can retry the payment using the link below:</p>

    <div style="margin-top: 30px; text-align: center;">
      <a href="http://localhost:5173/student/cart" style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 14px; display: inline-block; box-shadow: 0 4px 10px rgba(239, 68, 68, 0.3);">
        Retry Payment
      </a>
      <a href="http://localhost:5173/student/support" style="background: rgba(255, 255, 255, 0.05); border: 1px solid #374151; color: #d1d5db; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 14px; display: inline-block; margin-left: 10px;">
        Contact Support
      </a>
    </div>

    <p style="margin-top: 30px; font-size: 13px; color: #94a3b8;">
      If you need immediate technical help, please raise a ticket in our <a href="http://localhost:5173/student/support" class="btn-link">Support Desk</a>.
    </p>
  `;

  return renderBaseLayout({
    title: 'Payment Failed',
    preheader: `Your payment for order #${orderId} failed. Learn more and retry.`,
    contentHtml,
  });
}
