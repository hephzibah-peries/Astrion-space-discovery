import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  loadMissionFavourites,
  saveMissionFavourites,
} from '../../features/missions/services/missionFavouritesStorage';
import { getMissionById } from '../../features/missions/utils/missionsUtils';

export interface MissionFavouritesState {
  favouriteIds: string[];
  isLoading: boolean;
  isHydrated: boolean;
  error: string | null;
}

export const initialMissionFavouritesState: MissionFavouritesState = {
  favouriteIds: [],
  isLoading: true,
  isHydrated: false,
  error: null,
};

interface MissionsSliceRootState {
  missions: MissionFavouritesState;
}

let missionWriteQueue: Promise<boolean> = Promise.resolve(true);

const enqueueMissionSave = (ids: string[]): Promise<boolean> => {
  const nextWrite = missionWriteQueue.then(() => saveMissionFavourites(ids));
  missionWriteQueue = nextWrite.catch(() => false);
  return nextWrite;
};

export const hydrateMissionFavouritesThunk = createAsyncThunk<
  string[],
  void,
  { rejectValue: string }
>('missions/hydrateFavourites', async (_, { rejectWithValue }) => {
  try {
    return await loadMissionFavourites();
  } catch {
    return rejectWithValue('Unable to restore saved space missions.');
  }
});

export const addMissionFavouriteThunk = createAsyncThunk<
  { persisted: boolean },
  string,
  { state: MissionsSliceRootState; rejectValue: string }
>(
  'missions/addFavourite',
  async (_, { getState }) => {
    const persisted = await enqueueMissionSave(getState().missions.favouriteIds);
    return { persisted };
  },
  {
    condition: (missionId, { getState }) => {
      const mission = getMissionById(missionId);
      if (!mission) return false;
      return !getState().missions.favouriteIds.includes(mission.id);
    },
  }
);

export const removeMissionFavouriteThunk = createAsyncThunk<
  { persisted: boolean },
  string,
  { state: MissionsSliceRootState; rejectValue: string }
>(
  'missions/removeFavourite',
  async (_, { getState }) => {
    const persisted = await enqueueMissionSave(getState().missions.favouriteIds);
    return { persisted };
  },
  {
    condition: (missionId, { getState }) => {
      const normalized = missionId.trim().toLowerCase();
      return getState().missions.favouriteIds.includes(normalized);
    },
  }
);

export const toggleMissionFavouriteThunk = createAsyncThunk<
  boolean,
  string,
  { state: MissionsSliceRootState }
>('missions/toggleFavourite', async (missionId, { dispatch, getState }) => {
  if (!getState().missions.isHydrated) {
    await dispatch(hydrateMissionFavouritesThunk());
  }

  const normalized = missionId.trim().toLowerCase();
  const exists = getState().missions.favouriteIds.includes(normalized);
  if (exists) {
    await dispatch(removeMissionFavouriteThunk(normalized));
    return false;
  }

  await dispatch(addMissionFavouriteThunk(normalized));
  return true;
});

const missionsSlice = createSlice({
  name: 'missions',
  initialState: initialMissionFavouritesState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(hydrateMissionFavouritesThunk.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(hydrateMissionFavouritesThunk.fulfilled, (state, action) => {
        state.favouriteIds = action.payload;
        state.isLoading = false;
        state.isHydrated = true;
        state.error = null;
      })
      .addCase(hydrateMissionFavouritesThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.isHydrated = true;
        state.error = action.payload || 'Unable to restore saved space missions.';
      })
      .addCase(addMissionFavouriteThunk.pending, (state, action) => {
        const mission = getMissionById(action.meta.arg);
        if (mission && !state.favouriteIds.includes(mission.id)) {
          state.favouriteIds = [mission.id, ...state.favouriteIds];
          state.error = null;
        }
      })
      .addCase(addMissionFavouriteThunk.fulfilled, (state, action) => {
        if (!action.payload.persisted) {
          state.error = 'Saved in session, but failed to persist mission favourites.';
        }
      })
      .addCase(removeMissionFavouriteThunk.pending, (state, action) => {
        const normalized = action.meta.arg.trim().toLowerCase();
        state.favouriteIds = state.favouriteIds.filter((id) => id !== normalized);
        state.error = null;
      })
      .addCase(removeMissionFavouriteThunk.fulfilled, (state, action) => {
        if (!action.payload.persisted) {
          state.error = 'Removed in session, but failed to update mission favourites.';
        }
      });
  },
});

export const missionsReducer = missionsSlice.reducer;
