import AsyncStorage from '@react-native-async-storage/async-storage';
import { ApodItem } from '../../home/types/apod.types';
import { isValidApodItem } from '../../offline/services/persistentApodCache';
import {
  FAVOURITES_SCHEMA_VERSION,
  FAVOURITES_STORAGE_KEY,
  FavouriteApodItem,
  PersistedFavouritesPayload,
} from '../types/favourites.types';

/**
 * Checks whether a candidate item matches a favourite entry by its APOD date
 * or `apod-<date>` route identifier.
 */
export const matchesFavouriteId = (item: Pick<ApodItem, 'date'>, itemId: string): boolean => {
  if (!itemId) return false;
  return item.date === itemId || `apod-${item.date}` === itemId;
};

/**
 * Validates and normalizes an unknown entry into a FavouriteApodItem.
 */
export const toFavouriteApodItem = (
  candidate: unknown,
  fallbackSavedAt = Date.now()
): FavouriteApodItem | null => {
  if (!isValidApodItem(candidate)) {
    return null;
  }

  const rawSavedAt = (candidate as Partial<FavouriteApodItem>).savedAt;
  const savedAt =
    typeof rawSavedAt === 'number' && Number.isFinite(rawSavedAt) ? rawSavedAt : fallbackSavedAt;

  return {
    ...candidate,
    savedAt,
  };
};

/**
 * Filters malformed items, deduplicates by `date`, and orders most recently saved first.
 */
export const deduplicateFavourites = (candidates: unknown[]): FavouriteApodItem[] => {
  const byDate = new Map<string, FavouriteApodItem>();

  for (const entry of candidates) {
    const normalized = toFavouriteApodItem(entry);
    if (!normalized) continue;

    if (!byDate.has(normalized.date)) {
      byDate.set(normalized.date, normalized);
    }
  }

  return Array.from(byDate.values()).sort((a, b) => b.savedAt - a.savedAt);
};

/**
 * Safely parses persisted JSON from @orbit/favourites without crashing on corrupt data.
 */
export const parseFavouritesPayload = (rawJson: string | null): FavouriteApodItem[] => {
  if (!rawJson || typeof rawJson !== 'string') {
    return [];
  }

  try {
    const parsed = JSON.parse(rawJson) as unknown;

    if (Array.isArray(parsed)) {
      return deduplicateFavourites(parsed);
    }

    if (
      parsed &&
      typeof parsed === 'object' &&
      Array.isArray((parsed as Partial<PersistedFavouritesPayload>).items)
    ) {
      return deduplicateFavourites((parsed as PersistedFavouritesPayload).items);
    }

    return [];
  } catch {
    return [];
  }
};

/**
 * Pure helper to add an APOD item to favourites while preventing duplicates.
 */
export const addFavouriteToList = (
  current: FavouriteApodItem[],
  item: ApodItem
): { items: FavouriteApodItem[]; changed: boolean } => {
  if (!isValidApodItem(item)) {
    return { items: current, changed: false };
  }

  if (current.some((existing) => existing.date === item.date)) {
    return { items: current, changed: false };
  }

  const nextEntry: FavouriteApodItem = {
    ...item,
    savedAt: Date.now(),
  };

  return {
    items: [nextEntry, ...current],
    changed: true,
  };
};

/**
 * Pure helper to remove an APOD item by date or `apod-<date>` identifier.
 */
export const removeFavouriteFromList = (
  current: FavouriteApodItem[],
  itemId: string
): { items: FavouriteApodItem[]; changed: boolean } => {
  const next = current.filter((item) => !matchesFavouriteId(item, itemId));
  if (next.length === current.length) {
    return { items: current, changed: false };
  }

  return {
    items: next,
    changed: true,
  };
};

/**
 * Loads saved favourites from AsyncStorage (@orbit/favourites).
 */
export const loadFavourites = async (): Promise<FavouriteApodItem[]> => {
  try {
    const raw = await AsyncStorage.getItem(FAVOURITES_STORAGE_KEY);
    return parseFavouritesPayload(raw);
  } catch {
    return [];
  }
};

/**
 * Persists the deduplicated favourites list to AsyncStorage (@orbit/favourites).
 */
export const saveFavourites = async (items: FavouriteApodItem[]): Promise<boolean> => {
  try {
    const payload: PersistedFavouritesPayload = {
      version: FAVOURITES_SCHEMA_VERSION,
      items: deduplicateFavourites(items),
      updatedAt: Date.now(),
    };
    await AsyncStorage.setItem(FAVOURITES_STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
};

/**
 * Clears all persisted favourites from AsyncStorage.
 */
export const clearFavourites = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(FAVOURITES_STORAGE_KEY);
  } catch {
    // Graceful no-op
  }
};
