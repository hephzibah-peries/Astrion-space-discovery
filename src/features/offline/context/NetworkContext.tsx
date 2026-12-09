import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import NetInfo, { NetInfoState } from '@react-native-community/netinfo';
import { NetworkContextType, NetworkStatus } from '../types/offline.types';
import { buildNetworkStatus } from '../utils/networkUtils';

const INITIAL_STATUS: NetworkStatus = {
  isConnected: true,
  isInternetReachable: null,
  isOffline: false,
  connectionType: 'unknown',
  lastUpdatedAt: null,
  justReconnected: false,
};

const NetworkContext = createContext<NetworkContextType | undefined>(undefined);

export const NetworkProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [status, setStatus] = useState<NetworkStatus>(INITIAL_STATUS);
  const wasOfflineRef = useRef<boolean>(false);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const applyNetInfoState = useCallback((netState: NetInfoState) => {
    const isNowOffline =
      netState.isConnected === false || netState.isInternetReachable === false;
    const recoveredFromOffline = wasOfflineRef.current && !isNowOffline;

    wasOfflineRef.current = isNowOffline;
    const nextStatus = buildNetworkStatus(netState, recoveredFromOffline);
    setStatus(nextStatus);

    if (reconnectTimerRef.current) {
      clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }

    if (recoveredFromOffline) {
      reconnectTimerRef.current = setTimeout(() => {
        setStatus((prev) => (prev.justReconnected ? { ...prev, justReconnected: false } : prev));
      }, 4000);
    }
  }, []);

  const refreshNetworkStatus = useCallback(async (): Promise<NetworkStatus> => {
    try {
      const netState = await NetInfo.fetch();
      applyNetInfoState(netState);
      return buildNetworkStatus(netState, false);
    } catch {
      return status;
    }
  }, [applyNetInfoState, status]);

  useEffect(() => {
    let isMounted = true;

    NetInfo.fetch()
      .then((initialState) => {
        if (isMounted) {
          applyNetInfoState(initialState);
        }
      })
      .catch(() => {
        // Keep initial state if NetInfo fetch is unavailable
      });

    const unsubscribe = NetInfo.addEventListener((netState) => {
      if (isMounted) {
        applyNetInfoState(netState);
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
      }
    };
  }, [applyNetInfoState]);

  return (
    <NetworkContext.Provider
      value={{
        ...status,
        refreshNetworkStatus,
      }}
    >
      {children}
    </NetworkContext.Provider>
  );
};

export const useNetworkStatus = (): NetworkContextType => {
  const context = useContext(NetworkContext);
  if (!context) {
    throw new Error('useNetworkStatus must be used within a NetworkProvider');
  }
  return context;
};
