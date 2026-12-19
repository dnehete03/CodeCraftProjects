import { renderBaseLayout } from './base.layout';

export function getWelcomeEmailTemplate(name: string): string {
  const contentHtml = `
    <h2 style="color: #ffffff; font-size: 20px; font-weight: 700; margin-top: 0; margin-bottom: 16px;">
      Welcome to CodeCraft, ${name}! 🎉
    </h2>
    <p>We are thrilled to welcome you to the <strong>CodeCraft Projects Marketplace</strong>, the premier platform designed specifically for students to find high-quality academic web applications, database source codes, and development guides.</p>
    
    <div class="glass-card">
      <h3 style="color: #ffffff; font-size: 16px; margin-top: 0; margin-bottom: 8px;">Your Account is Ready</h3>
      <p style="margin: 0; font-size: 14px;">You can now log in to access your personal dashboard, browse premium listings, download invoices, track purchases, and get instant access to files.</p>
    </div>

    <p>To help you get started, we recommend exploring the catalog of featured projects or reading our setup guides.</p>
    
    <div style="margin-top: 30px; text-align: center;">
      <a href="http://localhost:5173/student/dashboard" style="background: rgba(99, 102, 241, 0.1); border: 1px solid #4f46e5; color: #818cf8; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 14px; display: inline-block; margin-left: 10px;">
        Go to Dashboard
      </a>
    </div>

    <p style="margin-top: 30px; font-size: 13px; color: #94a3b8;">
      Have questions or need technical support? Visit our <a href="http://localhost:5173/student/support" class="btn-link">Support Desk</a>.
    </p>
  `;

  return renderBaseLayout({
    title: '🎉 Welcome to CodeCraft Projects Marketplace',
    preheader: 'Welcome to CodeCraft! Explore premium projects and academic source code.',
    contentHtml,
    ctaText: 'Explore Projects',
    ctaUrl: 'http://localhost:5173/projects'
  });
}
