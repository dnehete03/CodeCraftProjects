import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Home, Compass, AlertCircle, ArrowLeft } from 'lucide-react';
import { Button } from '../../components/ui/Button';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[75vh] flex items-center justify-center p-6 text-[#1A1D1A] relative overflow-hidden">
      <div className="max-w-md w-full text-center relative z-10 py-12">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EAE4D9] border border-[#DDD7CE] text-[#243B36] text-xs font-semibold uppercase tracking-wider mb-6">
          <AlertCircle className="w-3.5 h-3.5 text-[#C87941]" />
          <span>Error 404</span>
        </div>

        {/* 404 Big Number */}
        <div className="text-8xl sm:text-9xl font-serif font-bold text-[#1A1D1A] tracking-tighter mb-4 select-none">
          404
        </div>

        {/* Heading: BLACK / DARK as strictly required */}
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#111827] dark:text-[#111827] tracking-tight mb-3">
          Page Not Found
        </h1>

        {/* Secondary text */}
        <p className="text-sm text-[#525852] leading-relaxed mb-8 max-w-sm mx-auto">
          The page you are looking for might have been moved, renamed, or is temporarily unavailable in the CodeCraft repository directory.
        </p>

        {/* Navigation Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link to="/" className="w-full sm:w-auto">
            <Button
              variant="primary"
              size="lg"
              fullWidth
              leftIcon={<Home className="w-4 h-4" />}
              className="bg-[#243B36] hover:bg-[#1A2E2A] text-[#F7F4EF] text-sm font-medium border-0 shadow-sm"
            >
              Back to Home
            </Button>
          </Link>

          <Link to="/projects" className="w-full sm:w-auto">
            <Button
              variant="outline"
              size="lg"
              fullWidth
              leftIcon={<Compass className="w-4 h-4 text-[#C87941]" />}
              className="bg-[#FFFCF8] border-[#DDD7CE] text-[#1A1D1A] hover:bg-[#F4EFE6] text-sm font-medium"
            >
              Explore Projects
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
