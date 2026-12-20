import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Code2, ShieldCheck, Activity } from 'lucide-react';
import { API_URL } from '../../config';

export default function StudentFooter() {
  const currentYear = new Date().getFullYear();
  const [isOnline, setIsOnline] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    const checkSystemHealth = async () => {
      try {
        const res = await fetch(`${API_URL}/health`);
        if (isMounted) {
          setIsOnline(res.ok);
        }
      } catch {
        if (isMounted) {
          setIsOnline(false);
        }
      }
    };

    checkSystemHealth();
    const interval = setInterval(checkSystemHealth, 45000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <footer className="mt-auto border-t border-slate-200/80 dark:border-slate-800/80 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm text-slate-600 dark:text-slate-400 font-sans text-xs">
      <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-6 sm:py-8">
        
        {/* Compact 4-Column Utility Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 pb-6 border-b border-slate-100 dark:border-slate-850">
          
          {/* Col 1: Brand & Tagline */}
          <div className="space-y-2">
            <Link to="/student/dashboard" className="inline-flex items-center gap-2 group">
              <div className="w-7 h-7 rounded-lg bg-slate-900 dark:bg-slate-800 flex items-center justify-center text-white border border-slate-800 dark:border-slate-700 shadow-xs group-hover:scale-105 transition-transform">
                <Code2 className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400" />
              </div>
              <span className="font-serif font-bold text-sm text-slate-900 dark:text-white tracking-tight">
                CodeCraft
              </span>
            </Link>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium tracking-wide">
              Build. Learn. Create.
            </p>
            <div className="pt-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-900/60">
                <ShieldCheck className="w-3 h-3 text-blue-500" />
                <span>Student Workspace</span>
              </span>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="space-y-2">
            <h4 className="font-serif font-bold text-xs uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Quick Links
            </h4>
            <ul className="space-y-1.5 text-[11px]">
              <li>
                <Link to="/" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/student/projects" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Browse Projects
                </Link>
              </li>
              <li>
                <Link to="/student/purchases" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  My Purchases
                </Link>
              </li>
              <li>
                <Link to="/student/downloads" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Downloads
                </Link>
              </li>
              <li>
                <Link to="/student/wishlist" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Wishlist
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Support */}
          <div className="space-y-2">
            <h4 className="font-serif font-bold text-xs uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Support
            </h4>
            <ul className="space-y-1.5 text-[11px]">
              <li>
                <Link to="/student/help-center" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Help Center
                </Link>
              </li>
              <li>
                <Link to="/student/documentation" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Documentation
                </Link>
              </li>
              <li>
                <Link to="/student/faq" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  FAQs
                </Link>
              </li>
              <li>
                <Link to="/student/support" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Report Issue
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Legal */}
          <div className="space-y-2">
            <h4 className="font-serif font-bold text-xs uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Legal
            </h4>
            <ul className="space-y-1.5 text-[11px]">
              <li>
                <Link to="/student/privacy" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/student/terms" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/refund-policy" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Refund Policy
                </Link>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar: Copyright & System Status */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500 dark:text-slate-400">
          <div>
            © {currentYear} CodeCraft Projects. All rights reserved.
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/student/system-status"
              className="inline-flex items-center gap-2 hover:text-slate-900 dark:hover:text-white transition-colors"
              title="View live operational status"
            >
              <Activity className="w-3.5 h-3.5 text-blue-500" />
              <span>System Status:</span>
              {isOnline ? (
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Online
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 font-semibold text-rose-600 dark:text-rose-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                  Offline
                </span>
              )}
            </Link>
          </div>
        </div>

      </div>
    </footer>
  );
}
