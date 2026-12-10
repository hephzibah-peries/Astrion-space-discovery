import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { AuthProvider } from './src/features/auth/context/AuthContext';
import { NetworkProvider } from './src/features/offline/context/NetworkContext';
import { FavouritesProvider } from './src/features/favourites/context/FavouritesContext';
import { store } from './src/store/store';
import { hydrateApodCacheThunk } from './src/store/slices/apodSlice';
import { hydrateFavouritesThunk } from './src/store/slices/favouritesSlice';
import { RootNavigator } from './src/navigation/RootNavigator';

export default function App() {
  useEffect(() => {
    // Warm up persistent APOD and Favourites state into Redux for offline-first startup
    store.dispatch(hydrateApodCacheThunk());
    store.dispatch(hydrateFavouritesThunk());
  }, []);

  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <NetworkProvider>
          <AuthProvider>
            <FavouritesProvider>
              <StatusBar style="light" />
              <RootNavigator />
            </FavouritesProvider>
          </AuthProvider>
        </NetworkProvider>
      </SafeAreaProvider>
    </Provider>
  );
}
