import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Text,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { useAuth } from '../features/auth/context/AuthContext';
import { TabScreenProps } from '../navigation/navigation.types';
import { ApodState } from '../features/home/types/apod.types';
import { nasaApi } from '../features/home/services/nasaApi';
import { HomeHeader } from '../features/home/components/HomeHeader';
import { ApodCard } from '../features/home/components/ApodCard';
import { ApodLoadingState } from '../features/home/components/ApodLoadingState';
import { ApodErrorState } from '../features/home/components/ApodErrorState';
import { DiscoverSpaceSection } from '../features/home/components/DiscoverSpaceSection';
import { useNetworkStatus } from '../features/offline/context/NetworkContext';
import { ConnectivityBanner } from '../features/offline/components/ConnectivityBanner';
import { useFavourites } from '../features/favourites/context/FavouritesContext';

export const HomeScreen: React.FC<TabScreenProps<'Home'>> = ({ navigation }) => {
  const { user, logout } = useAuth();
  const { isOffline, justReconnected, refreshNetworkStatus } = useNetworkStatus();
  const { isFavourite, toggleFavourite } = useFavourites();

  const [state, setState] = useState<ApodState>({
    data: null,
    isLoading: true,
    error: null,
    isFromCache: false,
    cachedAt: null,
    statusNotice: null,
  });
  const [isRefreshing, setIsRefreshing] = useState(false);
  const activeControllerRef = useRef<AbortController | null>(null);

  const loadApod = useCallback(
    async (forceRefresh = false, offlineOverride?: boolean) => {
      activeControllerRef.current?.abort();
      const controller = new AbortController();
      activeControllerRef.current = controller;

      const offlineNow = offlineOverride !== undefined ? offlineOverride : isOffline;

      try {
        setState((prev) => ({
          ...prev,
          isLoading: !forceRefresh && prev.data === null,
          error: null,
          statusNotice: forceRefresh && offlineNow ? prev.statusNotice : null,
        }));

        // Immediately hydrate persisted cache before network attempt when starting up
        if (!forceRefresh) {
          const restored = await nasaApi.restoreCachedApod();
          if (restored && !controller.signal.aborted) {
            setState((prev) => ({
              ...prev,
              data: prev.data || restored.item,
              isLoading: false,
              isFromCache: prev.data ? prev.isFromCache : true,
              cachedAt: prev.cachedAt || restored.cachedAt,
            }));
          }
        }

        const result = await nasaApi.fetchTodayApodWithOfflineFallback({
          forceRefresh,
          isOffline: offlineNow,
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        setState({
          data: result.item,
          isLoading: false,
          error: null,
          isFromCache: result.fromCache,
          cachedAt: result.cachedAt,
          statusNotice: result.staleReason || null,
        });
      } catch (err: any) {
        if (err?.name !== 'AbortError' && !controller.signal.aborted) {
          setState((prev) => ({
            data: prev.data, // preserve valid cached data if refresh fails
            isLoading: false,
            error: prev.data
              ? null
              : err?.message || 'Unable to load Astronomy Picture of the Day.',
            isFromCache: prev.isFromCache,
            cachedAt: prev.cachedAt,
            statusNotice: prev.data
              ? err?.message || 'Refresh failed. Showing saved APOD telemetry.'
              : null,
          }));
        }
      }
    },
    [isOffline]
  );

  useEffect(() => {
    loadApod(false);
    return () => {
      activeControllerRef.current?.abort();
    };
  }, [loadApod]);

  useEffect(() => {
    if (justReconnected) {
      loadApod(true, false);
    }
  }, [justReconnected, loadApod]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    const latestNetwork = await refreshNetworkStatus();
    if (latestNetwork.isOffline) {
      setState((prev) => ({
        ...prev,
        statusNotice: prev.data
          ? 'Device is offline. Showing saved APOD telemetry until internet returns.'
          : prev.statusNotice,
      }));
      setIsRefreshing(false);
      return;
    }
    await loadApod(true, false);
    setIsRefreshing(false);
  };

  const handleViewDetails = (itemId: string) => {
    navigation.navigate('Details', { itemId });
  };

  const handleLogout = () => {
    Alert.alert(
      'Terminate Mission Session',
      'Are you sure you want to sign out of ASTRION? Your secure session will be cleared from Expo SecureStore.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await logout();
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        {/* Header with User Info & Live/Offline Status */}
        <HomeHeader user={user} isOffline={isOffline} />

        {/* Connectivity & Offline Fallback Status Banner */}
        <ConnectivityBanner
          onRetry={() => loadApod(true)}
          hasCachedData={Boolean(state.data)}
          cachedAt={state.cachedAt}
          statusNotice={state.statusNotice}
        />

        {/* Astronomy Picture of the Day (Featured Section) */}
        {state.isLoading && !state.data && <ApodLoadingState />}

        {!state.isLoading && state.error && !state.data && (
          <ApodErrorState
            message={state.error}
            onRetry={() => loadApod(true)}
            isRetrying={state.isLoading}
          />
        )}

        {state.data && (
          <ApodCard
            item={state.data}
            onViewDetails={handleViewDetails}
            isFavourite={isFavourite(state.data.date)}
            onToggleFavourite={toggleFavourite}
          />
        )}

        {/* Discover Space Section */}
        <DiscoverSpaceSection
          currentApod={state.data}
          onExploreApod={handleViewDetails}
        />

        {/* Sign Out Action Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout} activeOpacity={0.8}>
          <Text style={styles.logoutText}>Sign Out of Mission Control</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContainer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 36,
  },
  logoutButton: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  logoutText: {
    color: '#F87171',
    fontSize: 14,
    fontWeight: '700',
  },
});
