import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import NetworkService from '../services/network/network.service';

interface NetworkContextType {
  isOnline: boolean;
  wasOffline: boolean;
  checkConnectivity: () => Promise<boolean>;
}

const NetworkContext = createContext<NetworkContextType | undefined>(undefined);

export const NetworkProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isOnline, setIsOnline] = useState<boolean>(NetworkService.getStatus());
  const [wasOffline, setWasOffline] = useState<boolean>(false);

  useEffect(() => {
    // Subscribe to NetworkService status changes
    const unsubscribe = NetworkService.subscribe((online) => {
      setIsOnline((prev) => {
        if (!prev && online) {
          // Transitioned from offline to online
          setWasOffline(true);
        }
        return online;
      });
    });

    // Run initial connection check
    NetworkService.checkConnection();

    return () => {
      unsubscribe();
    };
  }, []);

  const checkConnectivity = useCallback(async () => {
    return await NetworkService.checkConnection();
  }, []);

  return (
    <NetworkContext.Provider
      value={{
        isOnline,
        wasOffline,
        checkConnectivity,
      }}
    >
      {children}
    </NetworkContext.Provider>
  );
};

export const useNetwork = (): NetworkContextType => {
  const context = useContext(NetworkContext);
  if (!context) {
    throw new Error('useNetwork must be used within a NetworkProvider');
  }
  return context;
};
