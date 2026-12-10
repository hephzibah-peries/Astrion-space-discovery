import React, { useEffect, useCallback, useRef } from 'react';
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
import { HomeHeader } from '../features/home/components/HomeHeader';
import { ApodCard } from '../features/home/components/ApodCard';
import { ApodLoadingState } from '../features/home/components/ApodLoadingState';
import { ApodErrorState } from '../features/home/components/ApodErrorState';
import { DiscoverSpaceSection } from '../features/home/components/DiscoverSpaceSection';
import { useNetworkStatus } from '../features/offline/context/NetworkContext';
import { ConnectivityBanner } from '../features/offline/components/ConnectivityBanner';
import { useFavourites } from '../features/favourites/context/FavouritesContext';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  fetchApodThunk,
  hydrateApodCacheThunk,
  setApodStatusNotice,
} from '../store/slices/apodSlice';

export const HomeScreen: React.FC<TabScreenProps<'Home'>> = ({ navigation }) => {
  const { user, logout } = useAuth();
  const { isOffline, justReconnected, refreshNetworkStatus } = useNetworkStatus();
  const { isFavourite, toggleFavourite } = useFavourites();

  const dispatch = useAppDispatch();
  const {
    data,
    isLoading,
    isRefreshing,
    error,
    cachedAt,
    statusNotice,
    hasHydrated,
  } = useAppSelector((state) => state.apod);

  const activeRequestRef = useRef<{ abort: () => void } | null>(null);

  const loadApod = useCallback(
    async (forceRefresh = false, offlineOverride?: boolean) => {
      activeRequestRef.current?.abort();

      const offlineNow = offlineOverride !== undefined ? offlineOverride : isOffline;

      if (!forceRefresh && !hasHydrated) {
        await dispatch(hydrateApodCacheThunk());
      }

      const thunkPromise = dispatch(
        fetchApodThunk({
          forceRefresh,
          isOffline: offlineNow,
        })
      );
      activeRequestRef.current = thunkPromise;
      await thunkPromise;
    },
    [dispatch, hasHydrated, isOffline]
  );

  useEffect(() => {
    loadApod(false);
    return () => {
      activeRequestRef.current?.abort();
    };
  }, [loadApod]);

  useEffect(() => {
    if (justReconnected) {
      loadApod(true, false);
    }
  }, [justReconnected, loadApod]);

  const handleRefresh = async () => {
    const latestNetwork = await refreshNetworkStatus();
    if (latestNetwork.isOffline) {
      if (data) {
        dispatch(
          setApodStatusNotice(
            'Device is offline. Showing saved APOD telemetry until internet returns.'
          )
        );
      }
      return;
    }
    await loadApod(true, false);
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
          hasCachedData={Boolean(data)}
          cachedAt={cachedAt}
          statusNotice={statusNotice}
        />

        {/* Astronomy Picture of the Day (Featured Section) */}
        {isLoading && !data && <ApodLoadingState />}

        {!isLoading && error && !data && (
          <ApodErrorState
            message={error}
            onRetry={() => loadApod(true)}
            isRetrying={isLoading}
          />
        )}

        {data && (
          <ApodCard
            item={data}
            onViewDetails={handleViewDetails}
            isFavourite={isFavourite(data.date)}
            onToggleFavourite={toggleFavourite}
          />
        )}

        {/* Discover Space Section */}
        <DiscoverSpaceSection
          currentApod={data}
          onExploreApod={handleViewDetails}
          onOpenMissions={() => navigation.navigate('MissionsExplorer')}
          onOpenEvents={() => navigation.navigate('AstronomyEvents')}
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
