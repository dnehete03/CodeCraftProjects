export interface BaseLayoutOptions {
  title: string;
  preheader?: string;
  contentHtml: string;
  ctaText?: string;
  ctaUrl?: string;
}

export function renderBaseLayout(options: BaseLayoutOptions): string {
  const { title, preheader = '', contentHtml, ctaText, ctaUrl } = options;

  const ctaButton = ctaText && ctaUrl
    ? `
      <div style="margin: 30px 0; text-align: center;">
        <a href="${ctaUrl}" target="_blank" style="background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%); color: #ffffff; padding: 14px 32px; text-decoration: none; border-radius: 10px; font-weight: bold; font-size: 15px; display: inline-block; box-shadow: 0 4px 10px rgba(99, 102, 241, 0.3); transition: all 0.2s;">
          ${ctaText}
        </a>
      </div>
    `
    : '';

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <meta http-equiv="X-UA-Compatible" content="IE=edge">
      <title>${title}</title>
      <style>
        body {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
          background-color: #0b0f19;
          margin: 0;
          padding: 0;
          -webkit-font-smoothing: antialiased;
        }
        table {
          border-collapse: collapse;
          width: 100%;
        }
        td {
          font-family: inherit;
        }
        .wrapper {
          width: 100%;
          background-color: #0b0f19;
          padding: 40px 20px;
        }
        .container {
          max-width: 600px;
          margin: 0 auto;
          background: #111827;
          border: 1px solid #1f2937;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.3);
        }
        .header {
          background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
          padding: 35px 40px;
          text-align: center;
        }
        .header h1 {
          margin: 0;
          font-size: 26px;
          font-weight: 800;
          color: #ffffff;
          letter-spacing: -0.5px;
        }
        .header p {
          margin: 5px 0 0 0;
          font-size: 14px;
          color: #e0e7ff;
        }
        .content {
          padding: 40px;
          color: #d1d5db;
          font-size: 15px;
          line-height: 1.6;
        }
        .glass-card {
          background: rgba(31, 41, 55, 0.5);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 12px;
          padding: 24px;
          margin: 20px 0;
        }
        .footer {
          background-color: #0f172a;
          padding: 30px 40px;
          text-align: center;
          border-top: 1px solid #1e293b;
        }
        .footer p {
          margin: 5px 0;
          font-size: 12px;
          color: #64748b;
        }
        .footer a {
          color: #818cf8;
          text-decoration: none;
          margin: 0 8px;
          font-size: 12px;
        }
        .footer a:hover {
          text-decoration: underline;
        }
        .btn-link {
          color: #818cf8;
          text-decoration: underline;
        }
      </style>
    </head>
    <body>
      <span style="display: none; max-height: 0px; overflow: hidden;">
        ${preheader}
      </span>
      <div class="wrapper">
        <table role="presentation" cellpadding="0" cellspacing="0">
          <tr>
            <td align="center">
              <div class="container">
                <!-- Header -->
                <div class="header">
                  <h1>CodeCraft Projects</h1>
                  <p>Premium Student Project Marketplace</p>
                </div>
                
                <!-- Body Content -->
                <div class="content">
                  ${contentHtml}
                  ${ctaButton}
                </div>
                
                <!-- Footer -->
                <div class="footer">
                  <p style="font-weight: 600; color: #94a3b8; margin-bottom: 12px;">CodeCraft Projects</p>
                  <p style="margin-bottom: 16px;">
                    <a href="http://localhost:5173/student/privacy">Privacy Policy</a>
                    <span style="color: #334155;">•</span>
                    <a href="http://localhost:5173/student/terms">Terms of Service</a>
                    <span style="color: #334155;">•</span>
                    <a href="http://localhost:5173/student/support">Support</a>
                    <span style="color: #334155;">•</span>
                    <a href="http://localhost:5173/student/documentation">Documentation</a>
                  </p>
                  <p>&copy; 2026 CodeCraft Projects. All rights reserved.</p>
                  <p style="font-size: 11px; margin-top: 10px; color: #475569;">You are receiving this email because you registered on CodeCraft Projects.</p>
                </div>
              </div>
            </td>
          </tr>
        </table>
      </div>
    </body>
    </html>
  `;
}
