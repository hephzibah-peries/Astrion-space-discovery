import { ApodItem } from '../types/apod.types';
import {
  isValidApodItem,
  loadPersistentApodCache,
  savePersistentApodCache,
} from '../../offline/services/persistentApodCache';
import { PersistentApodCachePayload } from '../../offline/types/offline.types';

/**
 * Hybrid in-memory + persistent cache for APOD items.
 * Prevents redundant network fetches during tab switches and restores
 * previously fetched APOD telemetry offline via AsyncStorage (@orbit/apod-cache).
 */
class ApodCache {
  private cache: Map<string, ApodItem> = new Map();
  private itemsByDate: Map<string, ApodItem> = new Map();
  private todayApod: ApodItem | null = null;
  private lastFetchedTime: number = 0;
  private hydrated: boolean = false;
  private readonly CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes TTL

  setToday(item: ApodItem): void {
    if (!isValidApodItem(item)) return;
    this.todayApod = item;
    this.lastFetchedTime = Date.now();
    this.cache.set('today', item);
    this.cache.set('apod-today', item);
    this.cache.set(item.date, item);
    this.cache.set(`apod-${item.date}`, item);
    this.itemsByDate.set(item.date, item);
  }

  async persistToday(item: ApodItem): Promise<boolean> {
    if (!isValidApodItem(item)) {
      return false;
    }
    this.setToday(item);
    const itemsRecord: Record<string, ApodItem> = {};
    this.itemsByDate.forEach((value, key) => {
      itemsRecord[key] = value;
    });
    return savePersistentApodCache(item, itemsRecord);
  }

  getToday(): ApodItem | null {
    if (!this.todayApod) return null;
    const isExpired = Date.now() - this.lastFetchedTime > this.CACHE_TTL_MS;
    if (isExpired) return null;
    return this.todayApod;
  }

  /**
   * Returns the latest cached APOD even if the 15-minute freshness TTL has expired.
   * Used when offline or when a network refresh fails.
   */
  getStaleToday(): ApodItem | null {
    return this.todayApod || this.cache.get('today') || null;
  }

  getLastFetchedTime(): number | null {
    return this.lastFetchedTime > 0 ? this.lastFetchedTime : null;
  }

  set(id: string, item: ApodItem): void {
    if (!isValidApodItem(item)) return;
    this.cache.set(id, item);
    this.cache.set(item.date, item);
    this.cache.set(`apod-${item.date}`, item);
    this.itemsByDate.set(item.date, item);
  }

  get(id: string): ApodItem | undefined {
    if (id === 'today' || id === 'apod-today') {
      return this.todayApod || this.cache.get('today');
    }
    return this.cache.get(id);
  }

  async hydrateFromStorage(force = false): Promise<PersistentApodCachePayload | null> {
    if (this.hydrated && !force && this.todayApod) {
      const itemsRecord: Record<string, ApodItem> = {};
      this.itemsByDate.forEach((value, key) => {
        itemsRecord[key] = value;
      });
      return {
        version: 1,
        latest: this.todayApod,
        items: itemsRecord,
        cachedAt: this.lastFetchedTime || Date.now(),
      };
    }

    const payload = await loadPersistentApodCache();
    this.hydrated = true;

    if (!payload) {
      return null;
    }

    for (const item of Object.values(payload.items)) {
      if (isValidApodItem(item)) {
        this.set(item.date, item);
      }
    }

    this.todayApod = payload.latest;
    this.lastFetchedTime = payload.cachedAt;
    this.cache.set('today', payload.latest);
    this.cache.set('apod-today', payload.latest);
    this.cache.set(payload.latest.date, payload.latest);
    this.cache.set(`apod-${payload.latest.date}`, payload.latest);
    this.itemsByDate.set(payload.latest.date, payload.latest);

    return payload;
  }

  clear(): void {
    this.cache.clear();
    this.itemsByDate.clear();
    this.todayApod = null;
    this.lastFetchedTime = 0;
    this.hydrated = false;
  }
}

export const apodCache = new ApodCache();
