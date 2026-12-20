import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Code2, ShieldAlert, Activity } from 'lucide-react';
import { API_URL } from '../../config';

export default function AdminFooter() {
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
    <footer className="mt-auto border-t border-gray-200/80 dark:border-gray-800/80 bg-white/95 dark:bg-gray-950/95 backdrop-blur-sm text-gray-500 dark:text-gray-400 font-sans text-xs">
      <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-4 sm:py-5">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Left: Brand & Workspace Badge */}
          <div className="flex items-center gap-3">
            <Link to="/admin/dashboard" className="inline-flex items-center gap-2 group">
              <div className="w-6 h-6 rounded-md bg-slate-900 dark:bg-slate-800 flex items-center justify-center text-white border border-slate-700 shadow-xs group-hover:scale-105 transition-transform">
                <Code2 className="w-3.5 h-3.5 text-blue-500" />
              </div>
              <span className="font-serif font-bold text-xs text-gray-900 dark:text-white tracking-tight">
                CodeCraft
              </span>
            </Link>
            <span className="text-gray-300 dark:text-gray-700">•</span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700">
              <ShieldAlert className="w-3 h-3 text-blue-500" />
              <span>Admin Workspace</span>
            </span>
          </div>

          {/* Center: Minimal Useful & Legal Links */}
          <div className="flex flex-wrap items-center justify-center gap-x-4 sm:gap-x-6 gap-y-1 text-[11px] font-medium">
            <Link to="/" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
              Home
            </Link>
            <Link to="/admin/projects" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
              Projects
            </Link>
            <Link to="/admin/support" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
              Support
            </Link>
            <Link to="/admin/documentation" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
              Documentation
            </Link>
            <span className="text-gray-300 dark:text-gray-700 hidden sm:inline">•</span>
            <Link to="/admin/privacy" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
              Privacy Policy
            </Link>
            <Link to="/admin/terms" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
              Terms of Service
            </Link>
          </div>

          {/* Right: Copyright & System Status */}
          <div className="flex items-center gap-3 text-[11px]">
            <span>© {currentYear} CodeCraft Projects</span>
            <span className="text-gray-300 dark:text-gray-700">•</span>
            <Link
              to="/admin/system-status"
              className="inline-flex items-center gap-1.5 hover:text-gray-900 dark:hover:text-white transition-colors"
              title="View system status"
            >
              <Activity className="w-3 h-3 text-blue-500" />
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
