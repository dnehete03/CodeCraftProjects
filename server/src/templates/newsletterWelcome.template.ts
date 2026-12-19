import { renderBaseLayout } from './base.layout';

export function getNewsletterWelcomeEmailTemplate(email: string): string {
  const contentHtml = `
    <div style="text-align: left; padding: 4px 0;">
      <h2 style="color: #ffffff; font-size: 22px; font-weight: 800; margin-top: 0; margin-bottom: 12px; letter-spacing: -0.3px;">
        Welcome to CodeCraft Insights! 🚀
      </h2>
      
      <p style="font-size: 15px; color: #cbd5e1; line-height: 1.6; margin-bottom: 20px;">
        You're officially subscribed. From now on, we'll keep you updated with the latest academic projects, developer resources, AI tools, technology trends, and CodeCraft updates.
      </p>

      <div class="glass-card" style="background: rgba(30, 41, 59, 0.7); border: 1px solid rgba(99, 102, 241, 0.2); border-radius: 14px; padding: 22px; margin: 24px 0;">
        <h3 style="color: #818cf8; font-size: 15px; font-weight: 700; margin-top: 0; margin-bottom: 12px; text-transform: uppercase; letter-spacing: 0.8px;">
          What you can expect in your inbox:
        </h3>
        <ul style="margin: 0; padding-left: 18px; color: #e2e8f0; font-size: 14px; line-height: 1.8;">
          <li><strong style="color: #ffffff;">🚀 New Academic Projects:</strong> Early access to newly launched, production-ready project source codes.</li>
          <li><strong style="color: #ffffff;">🛠️ Tech Stack Updates:</strong> In-depth architecture guides for MERN, Python AI, Next.js, and Cloud services.</li>
          <li><strong style="color: #ffffff;">🤖 AI Tools & Guides:</strong> AI prompt templates, system design frameworks, and viva prep materials.</li>
          <li><strong style="color: #ffffff;">📚 Developer Resources:</strong> Comprehensive documentation, ER diagrams, and setup instructions.</li>
          <li><strong style="color: #ffffff;">🏷️ Exclusive Offers:</strong> Subscriber-only discount coupons and promotional bundles.</li>
        </ul>
      </div>

      <p style="font-size: 15px; color: #cbd5e1; line-height: 1.6; margin-top: 20px;">
        Thanks for joining the CodeCraft community. We're excited to support your developer journey!
      </p>

      <div style="margin-top: 30px; text-align: center;">
        <a href="http://localhost:5173/projects" style="background: linear-gradient(135deg, #2563eb 0%, #4f46e5 100%); color: #ffffff; padding: 12px 28px; text-decoration: none; border-radius: 10px; font-weight: 700; font-size: 14px; display: inline-block; box-shadow: 0 4px 14px rgba(37, 99, 235, 0.35);">
          Explore All Projects
        </a>
      </div>

      <p style="margin-top: 35px; font-size: 12px; color: #64748b; border-top: 1px solid rgba(255, 255, 255, 0.08); padding-top: 16px; text-align: center;">
        Subscribed with <strong>${email}</strong>. If you didn't request this subscription, you can safely ignore this email.
      </p>
    </div>
  `;

  return renderBaseLayout({
    title: 'Welcome to CodeCraft Insights 🚀',
    preheader: "You're subscribed to CodeCraft Insights. Discover new academic projects, AI tools, and developer resources.",
    contentHtml,
    ctaText: 'Visit CodeCraft',
    ctaUrl: 'http://localhost:5173',
  });
}
