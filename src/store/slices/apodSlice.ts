import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ApodItem } from '../../features/home/types/apod.types';
import { apodCache } from '../../features/home/services/apodCache';
import { nasaApi } from '../../features/home/services/nasaApi';
import { ApodFetchResult } from '../../features/offline/types/offline.types';

export interface ApodReduxState {
  data: ApodItem | null;
  catalogByDate: Record<string, ApodItem>;
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  isFromCache: boolean;
  cachedAt: number | null;
  statusNotice: string | null;
  hasHydrated: boolean;
}

export const initialApodState: ApodReduxState = {
  data: null,
  catalogByDate: {},
  isLoading: true,
  isRefreshing: false,
  error: null,
  isFromCache: false,
  cachedAt: null,
  statusNotice: null,
  hasHydrated: false,
};

interface HydratedApodResult {
  latest: ApodItem;
  items: Record<string, ApodItem>;
  cachedAt: number;
}

export const hydrateApodCacheThunk = createAsyncThunk<
  HydratedApodResult | null,
  void,
  { rejectValue: string }
>('apod/hydrateCache', async () => {
  const payload = await apodCache.hydrateFromStorage();
  if (!payload) {
    return null;
  }
  return {
    latest: payload.latest,
    items: payload.items,
    cachedAt: payload.cachedAt,
  };
});

export interface FetchApodParams {
  forceRefresh?: boolean;
  isOffline?: boolean;
}

export const fetchApodThunk = createAsyncThunk<
  ApodFetchResult,
  FetchApodParams | undefined,
  { rejectValue: string }
>('apod/fetchToday', async (params, { signal, rejectWithValue }) => {
  try {
    const result = await nasaApi.fetchTodayApodWithOfflineFallback({
      forceRefresh: params?.forceRefresh ?? false,
      isOffline: params?.isOffline ?? false,
      signal,
    });
    return result;
  } catch (err: any) {
    return rejectWithValue(
      err?.message || 'Unable to load Astronomy Picture of the Day.'
    );
  }
});

const apodSlice = createSlice({
  name: 'apod',
  initialState: initialApodState,
  reducers: {
    setApodStatusNotice(state, action: PayloadAction<string | null>) {
      state.statusNotice = action.payload;
    },
    clearApodError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateApodCacheThunk.fulfilled, (state, action) => {
        state.hasHydrated = true;
        if (!action.payload) {
          return;
        }
        state.catalogByDate = {
          ...state.catalogByDate,
          ...action.payload.items,
          [action.payload.latest.date]: action.payload.latest,
        };
        if (!state.data) {
          state.data = action.payload.latest;
          state.isLoading = false;
          state.isFromCache = true;
          state.cachedAt = action.payload.cachedAt;
        }
      })
      .addCase(hydrateApodCacheThunk.rejected, (state) => {
        state.hasHydrated = true;
      })
      .addCase(fetchApodThunk.pending, (state, action) => {
        const forceRefresh = action.meta.arg?.forceRefresh ?? false;
        if (forceRefresh) {
          state.isRefreshing = true;
        } else {
          state.isLoading = state.data === null;
        }
        state.error = null;
      })
      .addCase(fetchApodThunk.fulfilled, (state, action) => {
        const { item, fromCache, cachedAt, staleReason } = action.payload;
        state.data = item;
        state.catalogByDate[item.date] = item;
        state.isLoading = false;
        state.isRefreshing = false;
        state.error = null;
        state.isFromCache = fromCache;
        state.cachedAt = cachedAt;
        state.statusNotice = staleReason || null;
        state.hasHydrated = true;
      })
      .addCase(fetchApodThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.isRefreshing = false;
        if (action.meta.aborted) {
          return;
        }
        const message =
          action.payload ||
          action.error.message ||
          'Unable to load Astronomy Picture of the Day.';
        if (state.data) {
          state.error = null;
          state.statusNotice = message;
        } else {
          state.error = message;
        }
      });
  },
});

export const { setApodStatusNotice, clearApodError } = apodSlice.actions;
export const apodReducer = apodSlice.reducer;
