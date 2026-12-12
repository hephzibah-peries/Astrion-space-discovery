import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { TabScreenProps } from '../navigation/navigation.types';
import { ConnectivityBanner } from '../features/offline/components/ConnectivityBanner';
import { useFavourites } from '../features/favourites/context/FavouritesContext';
import { FavouriteApodCard } from '../features/favourites/components/FavouriteApodCard';
import { FavouriteApodItem } from '../features/favourites/types/favourites.types';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { getMissionById } from '../features/missions/utils/missionsUtils';
import { MissionCard } from '../features/missions/components/MissionCard';
import {
  hydrateMissionFavouritesThunk,
  toggleMissionFavouriteThunk,
} from '../store/slices/missionsSlice';
import { SpaceMission } from '../features/missions/types/missions.types';
import { getEventById, isUpcomingEvent } from '../features/events/utils/eventsUtils';
import { EventCard } from '../features/events/components/EventCard';
import { hydrateEventsThunk } from '../store/slices/eventsSlice';
import { AstronomyEvent } from '../features/events/types/events.types';

type FavouritesTab = 'apod' | 'missions' | 'events';

export const FavouritesScreen: React.FC<TabScreenProps<'Favourites'>> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const { items, isLoading, error, removeFavourite, refreshFavourites } = useFavourites();
  const { favouriteIds: missionIds } = useAppSelector((state) => state.missions);
  const { savedEventIds, reminders } = useAppSelector((state) => state.events);
  const [activeTab, setActiveTab] = useState<FavouritesTab>('apod');
  const [refreshing, setRefreshing] = useState(false);

  const savedMissions = useMemo(
    () =>
      missionIds
        .map((id) => getMissionById(id))
        .filter((item): item is SpaceMission => Boolean(item)),
    [missionIds]
  );

  const savedEvents = useMemo(
    () =>
      savedEventIds
        .map((id) => getEventById(id))
        .filter((item): item is AstronomyEvent => Boolean(item)),
    [savedEventIds]
  );

  const totalSaved = items.length + savedMissions.length + savedEvents.length;

  const handleOpenDetails = (itemId: string) => {
    navigation.navigate('Details', { itemId });
  };

  const handleRemove = async (itemId: string) => {
    await removeFavourite(itemId);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([
      refreshFavourites(),
      dispatch(hydrateMissionFavouritesThunk()),
      dispatch(hydrateEventsThunk()),
    ]);
    setRefreshing(false);
  };

  const renderHeader = () => (
    <View>
      <ConnectivityBanner />

      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <Text style={styles.badgeText}>✦ ARCHIVE REPOSITORY</Text>
          {totalSaved > 0 && (
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{totalSaved} Saved</Text>
            </View>
          )}
        </View>
        <Text style={styles.title}>Cosmic Favourites</Text>
        <Text style={styles.subtitle}>
          Saved APOD discoveries, NASA missions, and astronomy events available anytime offline
        </Text>
      </View>

      {/* Segmented Category Tabs */}
      <View style={styles.tabRow}>
        <TouchableOpacity
          style={[styles.tabChip, activeTab === 'apod' && styles.tabChipActive]}
          onPress={() => setActiveTab('apod')}
          activeOpacity={0.75}
          accessibilityRole="button"
          accessibilityLabel={`Saved APOD items (${items.length})`}
          accessibilityState={{ selected: activeTab === 'apod' }}
        >
          <Text style={[styles.tabText, activeTab === 'apod' && styles.tabTextActive]}>
            APOD ({items.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabChip, activeTab === 'missions' && styles.tabChipActive]}
          onPress={() => setActiveTab('missions')}
          activeOpacity={0.75}
          accessibilityRole="button"
          accessibilityLabel={`Saved missions (${savedMissions.length})`}
          accessibilityState={{ selected: activeTab === 'missions' }}
        >
          <Text style={[styles.tabText, activeTab === 'missions' && styles.tabTextActive]}>
            Missions ({savedMissions.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabChip, activeTab === 'events' && styles.tabChipActive]}
          onPress={() => setActiveTab('events')}
          activeOpacity={0.75}
          accessibilityRole="button"
          accessibilityLabel={`Saved astronomy events (${savedEvents.length})`}
          accessibilityState={{ selected: activeTab === 'events' }}
        >
          <Text style={[styles.tabText, activeTab === 'events' && styles.tabTextActive]}>
            Events ({savedEvents.length})
          </Text>
        </TouchableOpacity>
      </View>

      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
    </View>
  );

  const renderEmptyState = () => {
    if (isLoading && activeTab === 'apod') {
      return (
        <View style={styles.emptyCard}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Restoring saved discoveries from storage...</Text>
        </View>
      );
    }

    if (activeTab === 'missions') {
      return (
        <View style={styles.emptyCard}>
          <View style={styles.iconCircle}>
            <Text style={styles.emptyIcon}>🚀</Text>
          </View>
          <Text style={styles.emptyTitle}>No Saved Missions Yet</Text>
          <Text style={styles.emptyDescription}>
            Bookmark NASA missions such as JWST, Perseverance, Artemis, or Voyager in Space
            Missions to access them quickly here offline.
          </Text>
          <TouchableOpacity
            style={styles.browseButton}
            onPress={() => navigation.navigate('MissionsExplorer')}
            activeOpacity={0.8}
          >
            <Text style={styles.browseButtonText}>Browse Space Missions  →</Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (activeTab === 'events') {
      return (
        <View style={styles.emptyCard}>
          <View style={styles.iconCircle}>
            <Text style={styles.emptyIcon}>📅</Text>
          </View>
          <Text style={styles.emptyTitle}>No Saved Astronomy Events Yet</Text>
          <Text style={styles.emptyDescription}>
            Save upcoming eclipses, meteor showers, and conjunctions in Astronomy Events to
            keep track of skywatching highlights offline.
          </Text>
          <TouchableOpacity
            style={styles.browseButton}
            onPress={() => navigation.navigate('AstronomyEvents')}
            activeOpacity={0.8}
          >
            <Text style={styles.browseButtonText}>Explore Astronomy Events  →</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={styles.emptyCard}>
        <View style={styles.iconCircle}>
          <Text style={styles.emptyIcon}>🔭</Text>
        </View>
        <Text style={styles.emptyTitle}>No Cosmic Favourites Yet</Text>
        <Text style={styles.emptyDescription}>
          Save NASA Astronomy Picture of the Day discoveries from Home or Details to view them
          here anytime, even without an internet connection.
        </Text>

        <TouchableOpacity
          style={styles.browseButton}
          onPress={() => navigation.navigate('Home')}
          activeOpacity={0.8}
        >
          <Text style={styles.browseButtonText}>Explore Today&apos;s Discovery  →</Text>
        </TouchableOpacity>
      </View>
    );
  };

  if (activeTab === 'missions') {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <FlatList<SpaceMission>
          data={savedMissions}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={renderEmptyState}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
          renderItem={({ item }) => (
            <MissionCard
              mission={item}
              isFavourite
              onPress={(missionId) => navigation.navigate('MissionDetail', { missionId })}
              onToggleFavourite={(missionId) =>
                dispatch(toggleMissionFavouriteThunk(missionId))
              }
            />
          )}
        />
      </SafeAreaView>
    );
  }

  if (activeTab === 'events') {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <FlatList<AstronomyEvent>
          data={savedEvents}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={renderEmptyState}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
          renderItem={({ item }) => (
            <EventCard
              event={item}
              isUpcoming={isUpcomingEvent(item)}
              isSaved
              hasReminder={Boolean(reminders[item.id])}
              onPress={(eventId) => navigation.navigate('EventDetail', { eventId })}
            />
          )}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <FlatList<FavouriteApodItem>
        data={items}
        keyExtractor={(item) => item.date}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        renderItem={({ item }) => (
          <FavouriteApodCard
            item={item}
            onOpenDetails={handleOpenDetails}
            onRemove={handleRemove}
          />
        )}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 36,
    flexGrow: 1,
  },
  header: {
    marginBottom: 16,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  badgeText: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  countBadge: {
    backgroundColor: 'rgba(56, 189, 248, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.35)',
    borderRadius: 10,
    paddingVertical: 3,
    paddingHorizontal: 9,
  },
  countBadgeText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '700',
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: 1,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  tabRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 18,
  },
  tabChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  tabChipActive: {
    backgroundColor: 'rgba(56, 189, 248, 0.14)',
    borderColor: colors.primary,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  tabTextActive: {
    color: colors.primary,
  },
  errorBox: {
    backgroundColor: colors.errorBg,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.35)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    color: '#FCA5A5',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  loadingText: {
    marginTop: 14,
    fontSize: 13,
    color: colors.textSecondary,
  },
  iconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyIcon: {
    fontSize: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyDescription: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  browseButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  browseButtonText: {
    fontSize: 13,
    color: colors.background,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
});
