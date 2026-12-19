import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ServerCrash, RefreshCw, Home } from 'lucide-react';
import { Button } from '../../components/ui/Button';

export const ServerErrorPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6 text-slate-900 dark:text-slate-100 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-purple-500/10 dark:bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-md w-full text-center relative z-10"
      >
        <div className="p-4 rounded-3xl bg-purple-100 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 inline-block mb-4 shadow-xl shadow-purple-500/10">
          <ServerCrash className="w-10 h-10" />
        </div>

        <div className="text-4xl font-black mb-2">500</div>
        <h1 className="text-2xl font-bold mb-3">Internal Server Error</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-8">
          Our servers encountered an unexpected condition. Our engineering team has been notified. Please refresh or try again later.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button variant="primary" size="lg" onClick={() => window.location.reload()} leftIcon={<RefreshCw className="w-4 h-4" />}>
            Reload Page
          </Button>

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
