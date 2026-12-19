import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Lock, LogIn, Home } from 'lucide-react';
import { Button } from '../../components/ui/Button';

export const UnauthorizedPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6 text-slate-900 dark:text-slate-100 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-amber-500/10 dark:bg-amber-600/10 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-md w-full text-center relative z-10"
      >
        <div className="p-4 rounded-3xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 inline-block mb-4 shadow-xl shadow-amber-500/10">
          <Lock className="w-10 h-10" />
        </div>

        <div className="text-4xl font-black mb-2">401</div>
        <h1 className="text-2xl font-bold mb-3">Authentication Required</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-8">
          You must be logged in to access this page. Please sign in to your CodeCraft account to continue.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link to="/login" className="w-full sm:w-auto">
            <Button variant="primary" size="lg" fullWidth leftIcon={<LogIn className="w-4 h-4" />}>
              Sign In Now
            </Button>
          </Link>

          <Link to="/" className="w-full sm:w-auto">
            <Button variant="outline" size="lg" fullWidth leftIcon={<Home className="w-4 h-4" />}>
              Go Home
            </Button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
};
