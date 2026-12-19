import { renderBaseLayout } from './base.layout';

export function getForgotPasswordEmailTemplate(name: string, email: string, otp: string): string {
  const resetUrl = `http://localhost:5173/reset-password?email=${encodeURIComponent(email)}&otp=${encodeURIComponent(otp)}`;

  const contentHtml = `
    <h2 style="color: #ffffff; font-size: 20px; font-weight: 700; margin-top: 0; margin-bottom: 16px;">
      Reset Your CodeCraft Password
    </h2>
    <p>Hi ${name},</p>
    <p>We received a request to reset the password associated with your account. You can reset your password immediately using the link below:</p>

    <div class="glass-card" style="text-align: center;">
      <p style="margin: 0 0 10px 0; font-size: 13px; color: #94a3b8;">Your password reset verification code is:</p>
      <span style="font-size: 28px; font-weight: 800; color: #ffffff; letter-spacing: 4px; display: inline-block; padding: 10px 20px; background: rgba(255, 255, 255, 0.05); border-radius: 8px;">
        ${otp}
      </span>
      <p style="margin: 10px 0 0 0; font-size: 12px; color: #f87171;">This verification code and link will expire in <strong>15 minutes</strong>.</p>
    </div>

    <p style="font-size: 13px;">If the button does not work, copy and paste this URL into your browser:</p>
    <p style="font-size: 12px; word-break: break-all; background: #1f2937; padding: 12px; border-radius: 6px; color: #818cf8; margin: 8px 0;">
      ${resetUrl}
    </p>

    <p style="margin-top: 30px; font-size: 12px; color: #64748b;">
      <strong>Security Notice:</strong> If you did not make this request, you can safely ignore this email. Your password will remain unchanged.
    </p>
  `;

  return renderBaseLayout({
    title: 'Reset Your CodeCraft Password',
    preheader: 'Verification code to reset your CodeCraft Projects password.',
    contentHtml,
    ctaText: 'Reset Password',
    ctaUrl: resetUrl
  });
}
