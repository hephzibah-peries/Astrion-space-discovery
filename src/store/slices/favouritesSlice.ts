import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { ApodItem } from '../../features/home/types/apod.types';
import {
  addFavouriteToList,
  loadFavourites,
  matchesFavouriteId,
  removeFavouriteFromList,
  saveFavourites,
} from '../../features/favourites/services/favouritesStorage';
import {
  FavouriteApodItem,
  FavouritesState,
} from '../../features/favourites/types/favourites.types';
import { isValidApodItem } from '../../features/offline/services/persistentApodCache';

export const initialFavouritesState: FavouritesState = {
  items: [],
  isLoading: true,
  isHydrated: false,
  error: null,
};

interface FavouritesSliceRootState {
  favourites: FavouritesState;
}

let storageWriteQueue: Promise<boolean> = Promise.resolve(true);

const enqueueFavouritesSave = (items: FavouriteApodItem[]): Promise<boolean> => {
  const nextWrite = storageWriteQueue.then(() => saveFavourites(items));
  storageWriteQueue = nextWrite.catch(() => false);
  return nextWrite;
};

export const hydrateFavouritesThunk = createAsyncThunk<
  FavouriteApodItem[],
  void,
  { rejectValue: string }
>('favourites/hydrate', async (_, { rejectWithValue }) => {
  try {
    return await loadFavourites();
  } catch {
    return rejectWithValue('Unable to restore saved favourites from device storage.');
  }
});

export const addFavouriteThunk = createAsyncThunk<
  { persisted: boolean },
  ApodItem,
  { state: FavouritesSliceRootState; rejectValue: string }
>(
  'favourites/add',
  async (_, { getState }) => {
    const persisted = await enqueueFavouritesSave(getState().favourites.items);
    return { persisted };
  },
  {
    condition: (item, { getState }) => {
      if (!isValidApodItem(item)) return false;
      const { items } = getState().favourites;
      return !items.some((existing) => existing.date === item.date);
    },
  }
);

export const removeFavouriteThunk = createAsyncThunk<
  { persisted: boolean },
  string,
  { state: FavouritesSliceRootState; rejectValue: string }
>(
  'favourites/remove',
  async (_, { getState }) => {
    const persisted = await enqueueFavouritesSave(getState().favourites.items);
    return { persisted };
  },
  {
    condition: (itemId, { getState }) => {
      const { items } = getState().favourites;
      return items.some((existing) => matchesFavouriteId(existing, itemId));
    },
  }
);

export const toggleFavouriteThunk = createAsyncThunk<
  boolean,
  ApodItem,
  { state: FavouritesSliceRootState }
>('favourites/toggle', async (item, { dispatch, getState }) => {
  if (!getState().favourites.isHydrated) {
    await dispatch(hydrateFavouritesThunk());
  }

  const exists = getState().favourites.items.some((entry) =>
    matchesFavouriteId(entry, item.date)
  );

  if (exists) {
    await dispatch(removeFavouriteThunk(item.date));
    return false;
  }

  await dispatch(addFavouriteThunk(item));
  return true;
});

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState: initialFavouritesState,
  reducers: {
    clearFavouritesError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateFavouritesThunk.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(hydrateFavouritesThunk.fulfilled, (state, action) => {
        state.items = action.payload;
        state.isLoading = false;
        state.isHydrated = true;
        state.error = null;
      })
      .addCase(hydrateFavouritesThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.isHydrated = true;
        state.error =
          action.payload || 'Unable to restore saved favourites from device storage.';
      })
      .addCase(addFavouriteThunk.pending, (state, action) => {
        const { items, changed } = addFavouriteToList(state.items, action.meta.arg);
        if (changed) {
          state.items = items;
          state.error = null;
        }
      })
      .addCase(addFavouriteThunk.fulfilled, (state, action) => {
        if (!action.payload.persisted) {
          state.error = 'Saved in session, but failed to persist to device storage.';
        }
      })
      .addCase(removeFavouriteThunk.pending, (state, action) => {
        const { items, changed } = removeFavouriteFromList(state.items, action.meta.arg);
        if (changed) {
          state.items = items;
          state.error = null;
        }
      })
      .addCase(removeFavouriteThunk.fulfilled, (state, action) => {
        if (!action.payload.persisted) {
          state.error = 'Removed in session, but failed to update device storage.';
        }
      });
  },
});

export const { clearFavouritesError } = favouritesSlice.actions;
export const favouritesReducer = favouritesSlice.reducer;
