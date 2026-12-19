import React from 'react';
import { motion } from 'framer-motion';
import { WifiOff, RefreshCw } from 'lucide-react';
import { Button } from '../../components/ui/Button';

export const OfflinePage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6 text-slate-900 dark:text-slate-100 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-cyan-500/10 dark:bg-cyan-600/10 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-md w-full text-center relative z-10"
      >
        <div className="p-4 rounded-3xl bg-cyan-100 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400 inline-block mb-4 shadow-xl shadow-cyan-500/10">
          <WifiOff className="w-10 h-10" />
        </div>

        <h1 className="text-2xl font-bold mb-3">You're Offline</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-8">
          It looks like your device is not connected to the internet. Please check your network connection to access the marketplace.
        </p>

        <Button variant="primary" size="lg" onClick={() => window.location.reload()} leftIcon={<RefreshCw className="w-4 h-4" />}>
          Try Reconnecting
        </Button>
      </motion.div>
    </div>
  );
};
