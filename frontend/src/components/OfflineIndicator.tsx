"use client";

import React, { useState, useEffect } from 'react';
import { WifiOff } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const OfflineIndicator: React.FC = () => {
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    setIsOffline(!navigator.onLine);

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
          initial={{ y: -40, opacity: 0, scale: 0.9 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: -40, opacity: 0, scale: 0.9 }}
          transition={{ type: "spring", damping: 22, stiffness: 300 }}
          className="fixed top-3 left-1/2 -translate-x-1/2 z-[9999]"
          style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
        >
          <div className="flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/25 shadow-sm"
            style={{ background: "rgba(42,110,110,0.10)", backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)" }}>
            <span className="relative flex items-center justify-center w-4 h-4">
              <span className="absolute inset-0 rounded-full bg-primary/25 animate-ping" style={{ animationDuration: "2.5s" }} />
              <WifiOff className="relative w-3 h-3 text-primary" />
            </span>
            <span className="text-[10px] font-bold text-primary uppercase tracking-widest">Offline</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
