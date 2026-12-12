import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { AuthProvider } from './src/features/auth/context/AuthContext';
import { NetworkProvider } from './src/features/offline/context/NetworkContext';
import { store } from './src/store/store';
import { hydrateApodCacheThunk } from './src/store/slices/apodSlice';
import { hydrateFavouritesThunk } from './src/store/slices/favouritesSlice';
import { hydrateMissionFavouritesThunk } from './src/store/slices/missionsSlice';
import { hydrateEventsThunk } from './src/store/slices/eventsSlice';
import { RootNavigator } from './src/navigation/RootNavigator';

export default function App() {
  useEffect(() => {
    // Warm up persistent APOD, Favourites, Missions, and Events into Redux
    store.dispatch(hydrateApodCacheThunk());
    store.dispatch(hydrateFavouritesThunk());
    store.dispatch(hydrateMissionFavouritesThunk());
    store.dispatch(hydrateEventsThunk());
  }, []);

  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <NetworkProvider>
          <AuthProvider>
            <StatusBar style="light" />
            <RootNavigator />
          </AuthProvider>
        </NetworkProvider>
      </SafeAreaProvider>
    </Provider>
  );
}
