import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { ApodItem } from '../../home/types/apod.types';
import {
  addFavouriteToList,
  loadFavourites,
  matchesFavouriteId,
  removeFavouriteFromList,
  saveFavourites,
} from '../services/favouritesStorage';
import {
  FavouritesContextType,
  FavouritesState,
  FavouriteApodItem,
} from '../types/favourites.types';

const INITIAL_STATE: FavouritesState = {
  items: [],
  isLoading: true,
  isHydrated: false,
  error: null,
};

const FavouritesContext = createContext<FavouritesContextType | undefined>(undefined);

export const FavouritesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<FavouritesState>(INITIAL_STATE);
  const itemsRef = useRef<FavouriteApodItem[]>([]);
  const hydrationPromiseRef = useRef<Promise<FavouriteApodItem[]> | null>(null);
  const writeQueueRef = useRef<Promise<boolean>>(Promise.resolve(true));

  const hydrate = useCallback(async (): Promise<FavouriteApodItem[]> => {
    try {
      const loaded = await loadFavourites();
      itemsRef.current = loaded;
      setState({
        items: loaded,
        isLoading: false,
        isHydrated: true,
        error: null,
      });
      return loaded;
    } catch {
      setState((prev) => ({
        ...prev,
        isLoading: false,
        isHydrated: true,
        error: 'Unable to restore saved favourites from device storage.',
      }));
      return itemsRef.current;
    }
  }, []);

  useEffect(() => {
    hydrationPromiseRef.current = hydrate();
  }, [hydrate]);

  const persistList = useCallback((nextItems: FavouriteApodItem[]): Promise<boolean> => {
    const nextWrite = writeQueueRef.current.then(() => saveFavourites(nextItems));
    writeQueueRef.current = nextWrite.catch(() => false);
    return nextWrite;
  }, []);

  const ensureHydrated = useCallback(async () => {
    if (hydrationPromiseRef.current) {
      await hydrationPromiseRef.current;
    }
  }, []);

  const addFavourite = useCallback(
    async (item: ApodItem): Promise<boolean> => {
      await ensureHydrated();
      const { items: nextItems, changed } = addFavouriteToList(itemsRef.current, item);
      if (!changed) {
        return false;
      }

      itemsRef.current = nextItems;
      setState((prev) => ({
        ...prev,
        items: nextItems,
        error: null,
      }));

      const persisted = await persistList(nextItems);
      if (!persisted) {
        setState((prev) => ({
          ...prev,
          error: 'Saved in session, but failed to persist to device storage.',
        }));
      }
      return persisted;
    },
    [ensureHydrated, persistList]
  );

  const removeFavourite = useCallback(
    async (itemId: string): Promise<boolean> => {
      await ensureHydrated();
      const { items: nextItems, changed } = removeFavouriteFromList(itemsRef.current, itemId);
      if (!changed) {
        return false;
      }

      itemsRef.current = nextItems;
      setState((prev) => ({
        ...prev,
        items: nextItems,
        error: null,
      }));

      const persisted = await persistList(nextItems);
      if (!persisted) {
        setState((prev) => ({
          ...prev,
          error: 'Removed in session, but failed to update device storage.',
        }));
      }
      return persisted;
    },
    [ensureHydrated, persistList]
  );

  const isFavourite = useCallback(
    (itemId: string): boolean => state.items.some((item) => matchesFavouriteId(item, itemId)),
    [state.items]
  );

  const getFavouriteById = useCallback(
    (itemId: string): FavouriteApodItem | undefined =>
      state.items.find((item) => matchesFavouriteId(item, itemId)),
    [state.items]
  );

  const toggleFavourite = useCallback(
    async (item: ApodItem): Promise<boolean> => {
      await ensureHydrated();
      const exists = itemsRef.current.some((entry) => matchesFavouriteId(entry, item.date));
      if (exists) {
        await removeFavourite(item.date);
        return false;
      }
      await addFavourite(item);
      return true;
    },
    [addFavourite, ensureHydrated, removeFavourite]
  );

  const refreshFavourites = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true }));
    hydrationPromiseRef.current = hydrate();
    await hydrationPromiseRef.current;
  }, [hydrate]);

  return (
    <FavouritesContext.Provider
      value={{
        ...state,
        addFavourite,
        removeFavourite,
        toggleFavourite,
        isFavourite,
        getFavouriteById,
        refreshFavourites,
      }}
    >
      {children}
    </FavouritesContext.Provider>
  );
};

export const useFavourites = (): FavouritesContextType => {
  const context = useContext(FavouritesContext);
  if (!context) {
    throw new Error('useFavourites must be used within a FavouritesProvider');
  }
  return context;
};
