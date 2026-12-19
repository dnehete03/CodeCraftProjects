import { renderBaseLayout } from './base.layout';

export function getDownloadReadyEmailTemplate(
  name: string,
  projectName: string,
  purchaseDate: Date
): string {
  const dateStr = new Date(purchaseDate).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const contentHtml = `
    <h2 style="color: #ffffff; font-size: 20px; font-weight: 700; margin-top: 0; margin-bottom: 16px;">
      Your Project is Ready to Download 🚀
    </h2>
    <p>Hi ${name},</p>
    <p>We are pleased to inform you that your download access for <strong>${projectName}</strong> has been granted. You can download your files immediately.</p>

    <div class="glass-card">
      <table style="width: 100%; font-size: 14px; line-height: 1.8;">
        <tr>
          <td style="color: #94a3b8; font-weight: 500;">Project Name</td>
          <td style="text-align: right; color: #ffffff; font-weight: 600;">${projectName}</td>
        </tr>
        <tr>
          <td style="color: #94a3b8; font-weight: 500;">Purchase Date</td>
          <td style="text-align: right; color: #ffffff;">${dateStr}</td>
        </tr>
        <tr>
          <td style="color: #94a3b8; font-weight: 500;">Access Status</td>
          <td style="text-align: right; color: #34d399; font-weight: 600;">Active & Ready</td>
        </tr>
      </table>
    </div>

    <div style="margin-top: 30px; text-align: center;">
      <a href="http://localhost:5173/student/downloads" style="background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%); color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 14px; display: inline-block; box-shadow: 0 4px 10px rgba(99, 102, 241, 0.3);">
        Download Project Files
      </a>
    </div>

    <p style="margin-top: 30px; font-size: 13px; color: #94a3b8;">
      If you run into any issues during installation or setup, please check our <a href="http://localhost:5173/student/documentation" class="btn-link">Documentation Guides</a> or drop us a message at the <a href="http://localhost:5173/student/support" class="btn-link">Support Link</a>.
    </p>
  `;

  return renderBaseLayout({
    title: 'Your Project is Ready to Download',
    preheader: `Download access has been granted for ${projectName}. Click to download.`,
    contentHtml,
  });
}
