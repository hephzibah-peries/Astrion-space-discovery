import AsyncStorage from '@react-native-async-storage/async-storage';
import { getMissionById } from '../utils/missionsUtils';

export const MISSION_FAVOURITES_STORAGE_KEY = '@orbit/mission-favourites';
export const MISSION_FAVOURITES_SCHEMA_VERSION = 1;

interface PersistedMissionFavouritesPayload {
  version: number;
  ids: string[];
  updatedAt: number;
}

/**
 * Validates, normalizes, and deduplicates mission favourite IDs against the local catalog.
 */
export const deduplicateMissionIds = (candidates: unknown[]): string[] => {
  const unique: string[] = [];
  const seen = new Set<string>();

  for (const entry of candidates) {
    if (typeof entry !== 'string') continue;
    const trimmed = entry.trim().toLowerCase();
    if (!trimmed || seen.has(trimmed)) continue;
    if (!getMissionById(trimmed)) continue;
    seen.add(trimmed);
    unique.push(trimmed);
  }

  return unique;
};

/**
 * Safely parses @orbit/mission-favourites JSON without crashing on corrupted payloads.
 */
export const parseMissionFavouritesPayload = (rawJson: string | null): string[] => {
  if (!rawJson || typeof rawJson !== 'string') {
    return [];
  }

  try {
    const parsed = JSON.parse(rawJson) as unknown;
    if (Array.isArray(parsed)) {
      return deduplicateMissionIds(parsed);
    }
    if (
      parsed &&
      typeof parsed === 'object' &&
      Array.isArray((parsed as Partial<PersistedMissionFavouritesPayload>).ids)
    ) {
      return deduplicateMissionIds((parsed as PersistedMissionFavouritesPayload).ids);
    }
    return [];
  } catch {
    return [];
  }
};

export const loadMissionFavourites = async (): Promise<string[]> => {
  try {
    const raw = await AsyncStorage.getItem(MISSION_FAVOURITES_STORAGE_KEY);
    return parseMissionFavouritesPayload(raw);
  } catch {
    return [];
  }
};

export const saveMissionFavourites = async (ids: string[]): Promise<boolean> => {
  try {
    const payload: PersistedMissionFavouritesPayload = {
      version: MISSION_FAVOURITES_SCHEMA_VERSION,
      ids: deduplicateMissionIds(ids),
      updatedAt: Date.now(),
    };
    await AsyncStorage.setItem(MISSION_FAVOURITES_STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
};
