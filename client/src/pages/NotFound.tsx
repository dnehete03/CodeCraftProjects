import PageTransition from '../components/layout/PageTransition';
import { Link } from 'react-router-dom';
import { AlertCircle, Home, Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <PageTransition className="min-h-[75vh] flex flex-col items-center justify-center text-center px-4 py-12 text-[#1A1D1A]">
      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EAE4D9] border border-[#DDD7CE] text-[#243B36] text-xs font-semibold uppercase tracking-wider mb-6">
        <AlertCircle className="w-3.5 h-3.5 text-[#C87941]" />
        <span>Error 404</span>
      </div>
      <div className="text-8xl sm:text-9xl font-serif font-bold text-[#1A1D1A] tracking-tighter mb-4 select-none">
        404
      </div>
      <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#111827] dark:text-[#111827] tracking-tight mb-3">
        Page Not Found
      </h1>
      <p className="text-sm text-[#525852] max-w-sm mb-8 leading-relaxed">
        The page you are looking for might have been moved, renamed, or is temporarily unavailable.
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#243B36] hover:bg-[#1A2E2A] text-[#F7F4EF] font-medium text-sm rounded-lg transition-colors shadow-sm"
        >
          <Home className="w-4 h-4" />
          Back to Home
        </Link>
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#FFFCF8] border border-[#DDD7CE] hover:bg-[#F4EFE6] text-[#1A1D1A] font-medium text-sm rounded-lg transition-colors"
        >
          <Compass className="w-4 h-4 text-[#C87941]" />
          Explore Projects
        </Link>
      </div>
    </PageTransition>
  );
}
