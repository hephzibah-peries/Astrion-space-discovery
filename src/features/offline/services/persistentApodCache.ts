import AsyncStorage from '@react-native-async-storage/async-storage';
import { ApodItem } from '../../home/types/apod.types';
import {
  APOD_CACHE_SCHEMA_VERSION,
  APOD_CACHE_STORAGE_KEY,
  PersistentApodCachePayload,
} from '../types/offline.types';

const MAX_PERSISTED_ITEMS = 30;

/**
 * Validates that an unknown object has the minimum required fields of an ApodItem.
 */
export const isValidApodItem = (candidate: unknown): candidate is ApodItem => {
  if (!candidate || typeof candidate !== 'object') {
    return false;
  }

  const item = candidate as Partial<ApodItem>;
  return (
    typeof item.date === 'string' &&
    item.date.trim().length > 0 &&
    typeof item.title === 'string' &&
    item.title.trim().length > 0 &&
    typeof item.explanation === 'string' &&
    typeof item.url === 'string' &&
    item.url.trim().length > 0
  );
};

/**
 * Normalizes a persisted cache payload and filters out any malformed entries.
 */
export const parsePersistentApodCache = (
  rawJson: string | null
): PersistentApodCachePayload | null => {
  if (!rawJson || typeof rawJson !== 'string') {
    return null;
  }

  try {
    const parsed = JSON.parse(rawJson) as Partial<PersistentApodCachePayload>;
    if (!parsed || typeof parsed !== 'object' || !isValidApodItem(parsed.latest)) {
      return null;
    }

    const sanitizedItems: Record<string, ApodItem> = {
      [parsed.latest.date]: parsed.latest,
    };

    if (parsed.items && typeof parsed.items === 'object') {
      for (const [key, value] of Object.entries(parsed.items)) {
        if (isValidApodItem(value)) {
          sanitizedItems[key] = value;
        }
      }
    }

    const cachedAt =
      typeof parsed.cachedAt === 'number' && Number.isFinite(parsed.cachedAt)
        ? parsed.cachedAt
        : Date.now();

    return {
      version: typeof parsed.version === 'number' ? parsed.version : APOD_CACHE_SCHEMA_VERSION,
      latest: parsed.latest,
      items: sanitizedItems,
      cachedAt,
    };
  } catch {
    return null;
  }
};

/**
 * Reads the persisted APOD cache from AsyncStorage under @orbit/apod-cache.
 */
export const loadPersistentApodCache = async (): Promise<PersistentApodCachePayload | null> => {
  try {
    const raw = await AsyncStorage.getItem(APOD_CACHE_STORAGE_KEY);
    return parsePersistentApodCache(raw);
  } catch {
    return null;
  }
};

/**
 * Saves valid APOD data to AsyncStorage under @orbit/apod-cache.
 * Never overwrites valid cached data with invalid or empty payloads.
 */
export const savePersistentApodCache = async (
  latest: ApodItem,
  additionalItems: Record<string, ApodItem> = {}
): Promise<boolean> => {
  if (!isValidApodItem(latest)) {
    return false;
  }

  try {
    const existing = await loadPersistentApodCache();
    const mergedItems: Record<string, ApodItem> = {
      ...(existing?.items || {}),
    };

    for (const [key, item] of Object.entries(additionalItems)) {
      if (isValidApodItem(item)) {
        mergedItems[item.date || key] = item;
      }
    }

    mergedItems[latest.date] = latest;

    // Keep the most recent items sorted by date descending so storage remains compact.
    const sortedDates = Object.keys(mergedItems)
      .sort((a, b) => b.localeCompare(a))
      .slice(0, MAX_PERSISTED_ITEMS);

    const boundedItems: Record<string, ApodItem> = {};
    for (const dateKey of sortedDates) {
      boundedItems[dateKey] = mergedItems[dateKey];
    }
    boundedItems[latest.date] = latest;

    const payload: PersistentApodCachePayload = {
      version: APOD_CACHE_SCHEMA_VERSION,
      latest,
      items: boundedItems,
      cachedAt: Date.now(),
    };

    await AsyncStorage.setItem(APOD_CACHE_STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
};

/**
 * Clears the persisted APOD cache from AsyncStorage.
 */
export const clearPersistentApodCache = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(APOD_CACHE_STORAGE_KEY);
  } catch {
    // Graceful no-op if storage is unavailable
  }
};
