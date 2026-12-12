import React, { useCallback } from 'react';
import { ApodItem } from '../../home/types/apod.types';
import { matchesFavouriteId } from '../services/favouritesStorage';
import {
  FavouritesContextType,
  FavouriteApodItem,
} from '../types/favourites.types';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import {
  addFavouriteThunk,
  hydrateFavouritesThunk,
  removeFavouriteThunk,
  toggleFavouriteThunk,
} from '../../../store/slices/favouritesSlice';

/**
 * Backward-compatible provider wrapper; state is stored in the central Redux store.
 */
export const FavouritesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return <>{children}</>;
};

export const useFavourites = (): FavouritesContextType => {
  const dispatch = useAppDispatch();
  const state = useAppSelector((root) => root.favourites);

  const addFavourite = useCallback(
    async (item: ApodItem): Promise<boolean> => {
      const action = await dispatch(addFavouriteThunk(item));
      if (addFavouriteThunk.fulfilled.match(action)) {
        return action.payload.persisted;
      }
      return false;
    },
    [dispatch]
  );

  const removeFavourite = useCallback(
    async (itemId: string): Promise<boolean> => {
      const action = await dispatch(removeFavouriteThunk(itemId));
      if (removeFavouriteThunk.fulfilled.match(action)) {
        return action.payload.persisted;
      }
      return false;
    },
    [dispatch]
  );

  const toggleFavourite = useCallback(
    async (item: ApodItem): Promise<boolean> => {
      const action = await dispatch(toggleFavouriteThunk(item));
      if (toggleFavouriteThunk.fulfilled.match(action)) {
        return action.payload;
      }
      return false;
    },
    [dispatch]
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

  const refreshFavourites = useCallback(async () => {
    await dispatch(hydrateFavouritesThunk());
  }, [dispatch]);

  return {
    ...state,
    addFavourite,
    removeFavourite,
    toggleFavourite,
    isFavourite,
    getFavouriteById,
    refreshFavourites,
  };
};
