import { ApodItem } from '../../home/types/apod.types';

/**
 * Assignment-required AsyncStorage key for persistent Favourites storage.
 */
export const FAVOURITES_STORAGE_KEY = '@orbit/favourites';

/**
 * Current schema version for persisted Favourites payloads.
 */
export const FAVOURITES_SCHEMA_VERSION = 1;

/**
 * Persisted favourite APOD entry. Uses `date` as the stable unique identifier.
 */
export interface FavouriteApodItem extends ApodItem {
  savedAt: number;
}

export interface PersistedFavouritesPayload {
  version: number;
  items: FavouriteApodItem[];
  updatedAt: number;
}

export interface FavouritesState {
  items: FavouriteApodItem[];
  isLoading: boolean;
  isHydrated: boolean;
  error: string | null;
}

export interface FavouritesContextType extends FavouritesState {
  addFavourite: (item: ApodItem) => Promise<boolean>;
  removeFavourite: (itemId: string) => Promise<boolean>;
  toggleFavourite: (item: ApodItem) => Promise<boolean>;
  isFavourite: (itemId: string) => boolean;
  getFavouriteById: (itemId: string) => FavouriteApodItem | undefined;
  refreshFavourites: () => Promise<void>;
}
