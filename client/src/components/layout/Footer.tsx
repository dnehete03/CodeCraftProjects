import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Code2, Mail, Send, CheckCircle2, ArrowRight, ShieldCheck, Sparkles, Globe, Loader2, AlertCircle } from 'lucide-react';
import { FaGithub, FaLinkedinIn, FaInstagram, FaWhatsapp } from 'react-icons/fa6';
import { toast } from 'react-hot-toast';
import { NewsletterAPI } from '../../api/newsletter.api';

const FOOTER_LINKS = {
  Company: [
    { label: 'About Us', path: '/about' },
    { label: 'Our Mission', path: '/about' },
    { label: 'Careers', path: '/careers' },
    { label: 'Press & Media', path: '/blogs' },
    { label: 'Contact', path: '/contact' },
  ],
  Projects: [
    { label: 'Home', path: '/' },
    { label: 'All Projects', path: '/projects' },
    { label: 'AI Project Finder', path: '/ai-project-finder' },
    { label: 'Pricing Plans', path: '/pricing' },
    { label: 'Tech Blogs', path: '/blogs' },
  ],
  Categories: [
    { label: 'Web Development', path: '/categories?category=web-development' },
    { label: 'Mobile Apps', path: '/categories?category=mobile-apps' },
    { label: 'Machine Learning', path: '/categories?category=machine-learning' },
    { label: 'Blockchain & Web3', path: '/categories?category=blockchain-web3' },
    { label: 'IoT & Hardware', path: '/categories?category=iot-hardware' },
  ],
  Support: [
    { label: 'Help Center', path: '/help-center' },
    { label: 'Documentation', path: '/documentation' },
    { label: 'FAQs', path: '/faq' },
    { label: 'System Status', path: '/system-status' },
    { label: 'Report Issue', path: '/report-issue' },
  ],
  Legal: [
    { label: 'Privacy Policy', path: '/privacy' },
    { label: 'Terms of Service', path: '/terms' },
    { label: 'Refund Policy', path: '/refund-policy' },
    { label: 'Cancellation Policy', path: '/cancellation-policy' },
  ],
};

const SOCIAL_LINKS = [
  { icon: FaGithub, href: 'https://github.com', label: 'GitHub' },
  { icon: FaLinkedinIn, href: 'https://linkedin.com', label: 'LinkedIn' },
  { icon: FaInstagram, href: 'https://www.instagram.com/codecraft018?stkn=MWJuMGZpY3Znaml1OA==', label: 'Instagram' },
  { icon: FaWhatsapp, href: 'https://whatsapp.com', label: 'WhatsApp' },
  { icon: Mail, href: 'mailto:support@codecraft.com', label: 'Email' },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      setStatusMessage({ type: 'error', text: 'Please enter your email address.' });
      return;
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(cleanEmail)) {
      setStatusMessage({
        type: 'error',
        text: 'Please enter a valid email format (e.g. name@example.com).',
      });
      return;
    }

    setIsSubmitting(true);
    setStatusMessage(null);

    try {
      const res = await NewsletterAPI.subscribe(cleanEmail, 'footer');

      if (res.success) {
        setEmail('');
        const successMsg =
          res.message || "You're subscribed! Check your inbox for a confirmation email.";
        setStatusMessage({
          type: 'success',
          text: successMsg,
        });
        toast.success(successMsg);
      } else if (res.alreadySubscribed) {
        const infoMsg = res.message || 'This email is already subscribed.';
        setStatusMessage({
          type: 'info',
          text: infoMsg,
        });
        toast(infoMsg, { icon: 'ℹ️' });
      }
    } catch (err: any) {
      const errMsg =
        err.response?.data?.message ||
        (err.response?.status === 409
          ? 'This email is already subscribed.'
          : 'Failed to subscribe. Please try again later.');

      const isConflict = err.response?.status === 409 || err.response?.data?.alreadySubscribed;

      setStatusMessage({
        type: isConflict ? 'info' : 'error',
        text: errMsg,
      });

      if (isConflict) {
        toast(errMsg, { icon: 'ℹ️' });
      } else {
        toast.error(errMsg);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <footer className="relative bg-[#17221F] text-[#D8D5CF] border-t border-[#2A3732] font-sans antialiased overflow-hidden">
      {/* Subtle organic gradient texture */}
      <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(#C87941_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        {/* ── Top Newsletter Banner Card ── */}
        <div className="mb-16 p-8 md:p-10 rounded-2xl bg-[#1D2B27] border border-[#2D3E38] shadow-xl relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-[#C87941]/15 text-[#E5A072] border border-[#C87941]/30 mb-3.5">
                <Sparkles className="w-3.5 h-3.5 text-[#C87941]" />
                <span>CodeCraft Insights</span>
              </div>
              <h2 className="text-2xl md:text-3xl font-serif font-normal text-[#F7F4EF] tracking-tight">
                Subscribe to CodeCraft Insights
              </h2>
              <p className="text-[#A2AAA4] text-sm mt-2 max-w-xl leading-relaxed">
                Curated academic software blueprints, engineering guides, and project updates delivered weekly to your inbox. No spam.
              </p>
            </div>

            <div className="lg:col-span-5 space-y-3">
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-grow">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A8580]" />
                  <input
                    type="email"
                    required
                    disabled={isSubmitting}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (statusMessage) setStatusMessage(null);
                    }}
                    placeholder="Enter your email address..."
                    className="w-full pl-10 pr-4 py-3 bg-[#15201D] border border-[#30423C] rounded-lg text-sm text-[#F7F4EF] placeholder-[#7A8580] outline-none focus:border-[#C87941] focus:ring-1 focus:ring-[#C87941] transition-all disabled:opacity-60"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-3 rounded-lg bg-[#C87941] hover:bg-[#B56A35] text-white font-medium text-sm transition-all hover:shadow-md active:scale-[0.99] flex items-center justify-center gap-2 shrink-0 group disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Joining...</span>
                    </>
                  ) : (
                    <>
                      <span>Join Now</span>
                      <Send className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                    </>
                  )}
                </button>
              </form>

              {statusMessage && (
                <div
                  className={`flex items-start gap-2.5 p-3 rounded-lg text-xs font-medium animate-fadeIn ${statusMessage.type === 'success'
                    ? 'bg-emerald-950/60 border border-emerald-700/40 text-emerald-300'
                    : statusMessage.type === 'info'
                      ? 'bg-amber-950/60 border border-amber-700/40 text-amber-300'
                      : 'bg-rose-950/60 border border-rose-700/40 text-rose-300'
                    }`}
                >
                  {statusMessage.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : statusMessage.type === 'info' ? (
                    <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  )}
                  <span>{statusMessage.text}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── Main Links Grid ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10 pb-12">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-5">
            <Link to="/" className="inline-flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-lg bg-[#243B36] flex items-center justify-center text-[#F7F4EF] border border-[#344E48] shadow-sm group-hover:scale-105 transition-transform">
                <Code2 className="w-5 h-5 text-[#C87941]" />
              </div>
              <span className="text-xl font-serif text-[#F7F4EF] tracking-tight">
                CodeCraft<span className="text-[#C87941] italic font-serif ml-1">Projects</span>
              </span>
            </Link>

            <p className="text-[#9BA49F] text-sm leading-relaxed max-w-sm">
              Your Idea. Our Code. Your Success. The curated marketplace for production-grade academic software projects and blueprints.
            </p>

            <div className="flex items-center gap-2.5 text-xs text-[#8A948F] bg-[#1B2724] border border-[#2B3B36] px-3.5 py-2 rounded-lg w-fit">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>All Systems Operational</span>
              <span className="text-[#43524D]">|</span>
              <ShieldCheck className="w-3.5 h-3.5 text-[#C87941]" />
              <span>256-bit SSL Verified</span>
            </div>

            {/* Social Icons */}
            <div className="flex items-center gap-2.5 pt-1">
              {SOCIAL_LINKS.map((Social, idx) => (
                <a
                  key={idx}
                  href={Social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={Social.label}
                  className="w-9 h-9 rounded-lg bg-[#1D2B27] border border-[#2E3F39] flex items-center justify-center text-[#9BA49F] hover:text-[#F7F4EF] hover:border-[#C87941]/50 hover:bg-[#243530] transition-all"
                >
                  <Social.icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xs font-medium text-[#F7F4EF] tracking-wider uppercase mb-5 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C87941]" />
              Projects
            </h3>
            <ul className="space-y-3 text-sm">
              {FOOTER_LINKS.Projects.map((link) => (
                <li key={link.path + link.label}>
                  <Link
                    to={link.path}
                    className="text-[#9BA49F] hover:text-[#F7F4EF] hover:translate-x-0.5 transition-all inline-flex items-center gap-1 group"
                  >
                    <span>{link.label}</span>
                    <ArrowRight className="w-3 h-3 opacity-0 -translate-x-1.5 group-hover:opacity-100 group-hover:translate-x-0 text-[#C87941] transition-all" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-xs font-medium text-[#F7F4EF] tracking-wider uppercase mb-5 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#52796F]" />
              Categories
            </h3>
            <ul className="space-y-3 text-sm">
              {FOOTER_LINKS.Categories.map((link) => (
                <li key={link.path + link.label}>
                  <Link
                    to={link.path}
                    className="text-[#9BA49F] hover:text-[#F7F4EF] hover:translate-x-0.5 transition-all inline-flex items-center gap-1 group"
                  >
                    <span>{link.label}</span>
                    <ArrowRight className="w-3 h-3 opacity-0 -translate-x-1.5 group-hover:opacity-100 group-hover:translate-x-0 text-[#C87941] transition-all" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-xs font-medium text-[#F7F4EF] tracking-wider uppercase mb-5 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#84A98C]" />
              Support
            </h3>
            <ul className="space-y-3 text-sm">
              {FOOTER_LINKS.Support.map((link) => (
                <li key={link.path + link.label}>
                  <Link
                    to={link.path}
                    className="text-[#9BA49F] hover:text-[#F7F4EF] hover:translate-x-0.5 transition-all inline-flex items-center gap-1 group"
                  >
                    <span>{link.label}</span>
                    <ArrowRight className="w-3 h-3 opacity-0 -translate-x-1.5 group-hover:opacity-100 group-hover:translate-x-0 text-[#C87941] transition-all" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-xs font-medium text-[#F7F4EF] tracking-wider uppercase mb-5 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C87941]" />
              Legal
            </h3>
            <ul className="space-y-3 text-sm">
              {FOOTER_LINKS.Legal.map((link) => (
                <li key={link.path + link.label}>
                  <Link
                    to={link.path}
                    className="text-[#9BA49F] hover:text-[#F7F4EF] hover:translate-x-0.5 transition-all inline-flex items-center gap-1 group"
                  >
                    <span>{link.label}</span>
                    <ArrowRight className="w-3 h-3 opacity-0 -translate-x-1.5 group-hover:opacity-100 group-hover:translate-x-0 text-[#C87941] transition-all" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="h-[1px] w-full bg-[#243530] my-2" />

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#8A948F]">
          <p>© {currentYear} CodeCraft Projects Inc. All rights reserved.</p>

          <div className="flex items-center gap-6">
            <Link to="/privacy" className="hover:text-[#F7F4EF] transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-[#F7F4EF] transition-colors">
              Terms of Service
            </Link>
            <Link to="/refund-policy" className="hover:text-[#F7F4EF] transition-colors">
              Refund Policy
            </Link>
          </div>

          <div className="flex items-center gap-2 text-[#7A8580]">
            <Globe className="w-3.5 h-3.5 text-[#C87941]" />
            <span>Built for Builders</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
