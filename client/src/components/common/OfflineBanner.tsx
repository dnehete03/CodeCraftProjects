import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { WifiOff, RefreshCw } from 'lucide-react';

export const OfflineBanner: React.FC = () => {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <AnimatePresence>
      {isOffline && (
        <motion.div
          initial={{ opacity: 0, y: -40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -40 }}
          className="fixed top-0 left-0 right-0 z-[100] bg-rose-600 text-white text-xs font-semibold px-4 py-2 flex items-center justify-center gap-2 shadow-lg"
        >
          <WifiOff className="w-4 h-4 animate-bounce" />
          <span>You are currently offline. Showing cached content where available.</span>
          <button
            onClick={() => window.location.reload()}
            className="ml-2 underline inline-flex items-center gap-1 hover:text-rose-200"
          >
            <RefreshCw className="w-3 h-3" /> Reconnect
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
