import { NetworkStatus } from '../types/offline.types';

export interface RawNetInfoSnapshot {
  isConnected: boolean | null | undefined;
  isInternetReachable: boolean | null | undefined;
  type?: string | null;
}

/**
 * Derives a consistent offline status from NetInfo state snapshots.
 * Treats explicit disconnection or failed reachability checks as offline,
 * while avoiding false alarms during initial null probe states.
 */
export const deriveOfflineState = (snapshot: RawNetInfoSnapshot): boolean => {
  if (snapshot.isConnected === false) {
    return true;
  }
  if (snapshot.isInternetReachable === false) {
    return true;
  }
  return false;
};

/**
 * Formats a NetInfo snapshot into ASTRION's typed NetworkStatus model.
 */
export const buildNetworkStatus = (
  snapshot: RawNetInfoSnapshot,
  justReconnected = false
): NetworkStatus => {
  const isOffline = deriveOfflineState(snapshot);
  return {
    isConnected: snapshot.isConnected !== false,
    isInternetReachable:
      typeof snapshot.isInternetReachable === 'boolean' ? snapshot.isInternetReachable : null,
    isOffline,
    connectionType: snapshot.type ? String(snapshot.type) : 'unknown',
    lastUpdatedAt: Date.now(),
    justReconnected: !isOffline && justReconnected,
  };
};
