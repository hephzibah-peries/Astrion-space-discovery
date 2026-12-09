import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/features/auth/context/AuthContext';
import { NetworkProvider } from './src/features/offline/context/NetworkContext';
import { FavouritesProvider } from './src/features/favourites/context/FavouritesContext';
import { apodCache } from './src/features/home/services/apodCache';
import { RootNavigator } from './src/navigation/RootNavigator';

export default function App() {
  useEffect(() => {
    // Warm up persistent APOD cache on startup for immediate offline availability
    apodCache.hydrateFromStorage().catch(() => {
      // Non-fatal: screens handle empty cache gracefully
    });
  }, []);

  return (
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
  );
}
