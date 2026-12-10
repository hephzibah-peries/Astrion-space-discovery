import { configureStore } from '@reduxjs/toolkit';
import { apodReducer } from './slices/apodSlice';
import { favouritesReducer } from './slices/favouritesSlice';
import { missionsReducer } from './slices/missionsSlice';

export const createAppStore = () =>
  configureStore({
    reducer: {
      apod: apodReducer,
      favourites: favouritesReducer,
      missions: missionsReducer,
    },
  });

export const store = createAppStore();

export type AppStore = ReturnType<typeof createAppStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
