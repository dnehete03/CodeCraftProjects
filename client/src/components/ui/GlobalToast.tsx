import React from 'react';
import { Toaster } from 'react-hot-toast';

export const GlobalToast: React.FC = () => {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 4000,
        style: {
          background: 'rgba(15, 23, 42, 0.85)',
          color: '#f8fafc',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(51, 65, 85, 0.8)',
          borderRadius: '16px',
          fontSize: '13px',
          fontWeight: 500,
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3), 0 8px 10px -6px rgba(0, 0, 0, 0.3)',
          padding: '12px 16px',
        },
        success: {
          iconTheme: {
            primary: '#10b981',
            secondary: '#ffffff',
          },
        },
        error: {
          iconTheme: {
            primary: '#f43f5e',
            secondary: '#ffffff',
          },
        },
      }}
    />
  );
};
