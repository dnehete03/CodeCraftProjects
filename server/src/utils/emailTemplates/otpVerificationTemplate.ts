export interface OTPTemplateOptions {
  userName?: string;
  otp: string;
  expiryTime?: string;
  title?: string;
  subtitle?: string;
  clientUrl?: string;
}

export const generateOtpVerificationEmail = ({
  userName = "Developer",
  otp,
  expiryTime = "10 minutes",
  title = "Verify Your Email Address",
  subtitle = "Welcome to CodeCraft Projects! Thank you for creating your account.",
  clientUrl = process.env.CLIENT_URL || "http://localhost:5173",
}: OTPTemplateOptions): string => {
  // Format OTP with spaces if numeric (e.g. 482731 -> 4 8 2 7 3 1)
  const formattedOtp = otp.split("").join(" ");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #090d16; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased; color: #f1f5f9;">
  <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #090d16; table-layout: fixed; padding: 40px 10px;">
    <tr>
      <td align="center">
        <!-- Main Card Container -->
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 580px; background-color: #0f172a; border-radius: 20px; overflow: hidden; border: 1px solid #1e293b; box-shadow: 0 20px 40px rgba(0, 0, 0, 0.6);">
          
          <!-- Top Gradient Accent Header Bar -->
          <tr>
            <td style="background: linear-gradient(135deg, #0284c7 0%, #2563eb 50%, #4f46e5 100%); height: 6px; font-size: 0; line-height: 0;">&nbsp;</td>
          </tr>

          <!-- Header Brand Section -->
          <tr>
            <td style="padding: 36px 40px 24px 40px; text-align: center; border-b: 1px solid #1e293b;">
              <table border="0" cellpadding="0" cellspacing="0" align="center">
                <tr>
                  <td align="center">
                    <!-- Logo Icon -->
                    <div style="display: inline-block; width: 48px; height: 48px; border-radius: 14px; background: linear-gradient(135deg, #0284c7 0%, #2563eb 100%); line-height: 48px; text-align: center; color: #ffffff; font-weight: 800; font-size: 20px; letter-spacing: -0.5px; box-shadow: 0 8px 16px rgba(2, 132, 199, 0.35);">
                      CC
                    </div>
                  </td>
                </tr>
                <tr>
                  <td style="padding-top: 12px; text-align: center;">
                    <span style="font-size: 22px; font-weight: 800; color: #ffffff; letter-spacing: -0.5px; display: block;">
                      CodeCraft <span style="color: #38bdf8;">Projects</span>
                    </span>
                    <span style="font-size: 11px; font-weight: 600; color: #94a3b8; text-transform: uppercase; letter-spacing: 1.5px; margin-top: 4px; display: block;">
                      AI-Powered Academic Project Marketplace
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body Content -->
          <tr>
            <td style="padding: 24px 40px 36px 40px;">
              <h1 style="margin: 0 0 16px 0; font-size: 24px; font-weight: 700; color: #ffffff; text-align: center; letter-spacing: -0.3px;">
                ${title}
              </h1>

              <p style="margin: 0 0 12px 0; font-size: 15px; line-height: 1.6; color: #cbd5e1;">
                Hello <strong style="color: #ffffff;">${userName}</strong>,
              </p>

              <p style="margin: 0 0 24px 0; font-size: 15px; line-height: 1.6; color: #94a3b8;">
                ${subtitle} To verify your email address, please use the One-Time Password (OTP) below:
              </p>

              <!-- OTP Card -->
              <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #1e293b; border-radius: 14px; border: 1px solid #334155; margin: 24px 0;">
                <tr>
                  <td style="padding: 24px; text-align: center;">
                    <span style="display: block; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; color: #94a3b8; margin-bottom: 8px;">
                      Verification Code
                    </span>
                    <div style="font-size: 38px; font-weight: 800; letter-spacing: 12px; color: #38bdf8; font-family: 'Courier New', Courier, monospace; line-height: 1.2; text-shadow: 0 2px 10px rgba(56, 189, 248, 0.2);">
                      ${formattedOtp}
                    </div>
                  </td>
                </tr>
              </table>

              <!-- Warning Box -->
              <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: rgba(245, 158, 11, 0.08); border-left: 4px solid #f59e0b; border-radius: 8px; margin-bottom: 28px;">
                <tr>
                  <td style="padding: 14px 16px;">
                    <p style="margin: 0 0 6px 0; font-size: 13px; font-weight: 600; color: #fbbf24;">
                      ⚠️ Security Notice:
                    </p>
                    <ul style="margin: 0; padding-left: 18px; font-size: 12px; color: #cbd5e1; line-height: 1.6;">
                      <li>This OTP is valid for <strong>${expiryTime}</strong> only.</li>
                      <li>Never share your OTP with anyone under any circumstances.</li>
                      <li>CodeCraft Projects staff will never ask for your OTP.</li>
                    </ul>
                  </td>
                </tr>
              </table>

              <!-- Call To Action Button -->
              <table border="0" cellpadding="0" cellspacing="0" width="100%">
                <tr>
                  <td align="center">
                    <a href="${clientUrl}" target="_blank" style="display: inline-block; background: linear-gradient(135deg, #0284c7 0%, #2563eb 100%); color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 9999px; font-weight: 600; font-size: 14px; shadow: 0 4px 14px rgba(37, 99, 235, 0.4); border: 0;">
                      Visit CodeCraft Projects &rarr;
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer Section -->
          <tr>
            <td style="padding: 24px 40px; background-color: #090d16; border-top: 1px solid #1e293b; text-align: center;">
              <p style="margin: 0 0 8px 0; font-size: 12px; color: #64748b;">
                Need help? Contact our support team at 
                <a href="mailto:support@codecraftprojects.com" style="color: #38bdf8; text-decoration: none; font-weight: 500;">support@codecraftprojects.com</a>
              </p>
              <p style="margin: 0 0 8px 0; font-size: 12px; color: #475569;">
                &copy; 2026 CodeCraft Projects. All Rights Reserved.
              </p>
              <p style="margin: 0; font-size: 11px; color: #334155; font-style: italic;">
                This is an automated system email. Please do not reply directly to this message.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
};
