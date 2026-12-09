import { ApodItem } from '../../home/types/apod.types';

/**
 * Assignment-required AsyncStorage key for persistent APOD caching.
 */
export const APOD_CACHE_STORAGE_KEY = '@orbit/apod-cache';

/**
 * Current schema version for persisted APOD cache payloads.
 */
export const APOD_CACHE_SCHEMA_VERSION = 1;

export interface NetworkStatus {
  isConnected: boolean;
  isInternetReachable: boolean | null;
  isOffline: boolean;
  connectionType: string;
  lastUpdatedAt: number | null;
  justReconnected: boolean;
}

export interface NetworkContextType extends NetworkStatus {
  refreshNetworkStatus: () => Promise<NetworkStatus>;
}

export interface PersistentApodCachePayload {
  version: number;
  latest: ApodItem;
  items: Record<string, ApodItem>;
  cachedAt: number;
}

export interface ApodFetchResult {
  item: ApodItem;
  fromCache: boolean;
  cachedAt: number | null;
  staleReason?: string;
}
