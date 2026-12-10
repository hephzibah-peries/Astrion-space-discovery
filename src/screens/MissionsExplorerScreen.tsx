import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { MainStackScreenProps } from '../navigation/navigation.types';
import { ConnectivityBanner } from '../features/offline/components/ConnectivityBanner';
import {
  MISSION_CATEGORIES,
  MISSION_STATUSES,
  MissionCategoryFilter,
  MissionStatusFilter,
  SpaceMission,
} from '../features/missions/types/missions.types';
import {
  filterMissions,
  getAllMissions,
  getFeaturedMission,
} from '../features/missions/utils/missionsUtils';
import { MissionCard } from '../features/missions/components/MissionCard';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { toggleMissionFavouriteThunk } from '../store/slices/missionsSlice';

const CATEGORY_OPTIONS: MissionCategoryFilter[] = ['All Categories', ...MISSION_CATEGORIES];
const STATUS_OPTIONS: MissionStatusFilter[] = ['All Statuses', ...MISSION_STATUSES];

export const MissionsExplorerScreen: React.FC<MainStackScreenProps<'MissionsExplorer'>> = ({
  navigation,
}) => {
  const dispatch = useAppDispatch();
  const favouriteIds = useAppSelector((state) => state.missions.favouriteIds);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] =
    useState<MissionCategoryFilter>('All Categories');
  const [selectedStatus, setSelectedStatus] =
    useState<MissionStatusFilter>('All Statuses');
  const [savedOnly, setSavedOnly] = useState(false);

  const allMissions = useMemo(() => getAllMissions(), []);
  const featuredMission = useMemo(() => getFeaturedMission(allMissions), [allMissions]);

  const filteredMissions = useMemo(() => {
    const base = filterMissions(
      {
        searchQuery,
        category: selectedCategory,
        status: selectedStatus,
      },
      allMissions
    );
    return savedOnly ? base.filter((m) => favouriteIds.includes(m.id)) : base;
  }, [allMissions, favouriteIds, savedOnly, searchQuery, selectedCategory, selectedStatus]);

  const hasActiveFilters =
    savedOnly ||
    searchQuery.trim().length > 0 ||
    selectedCategory !== 'All Categories' ||
    selectedStatus !== 'All Statuses';

  const handleOpenMission = (missionId: string) => {
    navigation.navigate('MissionDetail', { missionId });
  };

  const handleToggleFavourite = (missionId: string) => {
    dispatch(toggleMissionFavouriteThunk(missionId));
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All Categories');
    setSelectedStatus('All Statuses');
    setSavedOnly(false);
  };

  const renderHeader = () => (
    <View>
      <ConnectivityBanner />

      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.75}
          accessibilityRole="button"
          accessibilityLabel="Back to Discoveries"
        >
          <Ionicons name="arrow-back" size={16} color={colors.primary} />
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>

        <View style={styles.countPill}>
          <Text style={styles.countPillText}>{filteredMissions.length} Missions</Text>
        </View>
      </View>

      <View style={styles.header}>
        <Text style={styles.badgeText}>✦ NASA MISSION ARCHIVE</Text>
        <Text style={styles.title}>Space Missions</Text>
        <Text style={styles.subtitle}>
          Explore historic lunar landings, active Mars rovers, space observatories, and deep-space
          voyagers—available anytime offline.
        </Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={18} color={colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search missions, destinations, or agencies..."
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          autoCorrect={false}
          accessibilityLabel="Search space missions"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity
            onPress={() => setSearchQuery('')}
            style={styles.clearButton}
            accessibilityRole="button"
            accessibilityLabel="Clear mission search"
          >
            <Ionicons name="close-circle" size={18} color={colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Category Filter Chips */}
      <Text style={styles.filterLabel}>CATEGORY</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
      >
        {CATEGORY_OPTIONS.map((category) => {
          const active = selectedCategory === category;
          return (
            <TouchableOpacity
              key={category}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => setSelectedCategory(category)}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel={`Filter by ${category}`}
              accessibilityState={{ selected: active }}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {category}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Status Filter Chips */}
      <Text style={styles.filterLabel}>MISSION STATUS & SAVED</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
      >
        <TouchableOpacity
          style={[styles.chip, savedOnly && styles.chipActive]}
          onPress={() => setSavedOnly((prev) => !prev)}
          activeOpacity={0.75}
          accessibilityRole="button"
          accessibilityLabel={`Toggle saved missions filter (${favouriteIds.length} saved)`}
          accessibilityState={{ selected: savedOnly }}
        >
          <Text style={[styles.chipText, savedOnly && styles.chipTextActive]}>
            ★ Saved ({favouriteIds.length})
          </Text>
        </TouchableOpacity>
        {STATUS_OPTIONS.map((status) => {
          const active = selectedStatus === status;
          return (
            <TouchableOpacity
              key={status}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => setSelectedStatus(status)}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel={`Filter by status ${status}`}
              accessibilityState={{ selected: active }}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{status}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Featured Mission Section (when unfiltered) */}
      {!hasActiveFilters && featuredMission && (
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionTitle}>Featured Mission</Text>
          <MissionCard
            mission={featuredMission}
            isFeatured
            isFavourite={favouriteIds.includes(featuredMission.id)}
            onPress={handleOpenMission}
            onToggleFavourite={handleToggleFavourite}
          />
        </View>
      )}

      <Text style={styles.sectionTitle}>
        {hasActiveFilters ? 'Matching Missions' : 'All Missions'}
      </Text>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyCard}>
      <Text style={styles.emptyIcon}>🛰️</Text>
      <Text style={styles.emptyTitle}>No Missions Match Your Filter</Text>
      <Text style={styles.emptySubtitle}>
        Try adjusting your search query, category, or mission status filter.
      </Text>
      <TouchableOpacity
        style={styles.resetButton}
        onPress={handleResetFilters}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel="Reset mission filters"
      >
        <Text style={styles.resetButtonText}>Reset All Filters</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <FlatList<SpaceMission>
        data={filteredMissions}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyState}
        renderItem={({ item }) => (
          <MissionCard
            mission={item}
            isFavourite={favouriteIds.includes(item.id)}
            onPress={handleOpenMission}
            onToggleFavourite={handleToggleFavourite}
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
    paddingTop: 12,
    paddingBottom: 36,
    flexGrow: 1,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: colors.surfaceSubtle,
    minHeight: 44,
  },
  backButtonText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  countPill: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.3)',
  },
  countPillText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '800',
  },
  header: {
    marginBottom: 16,
  },
  badgeText: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    minHeight: 48,
    marginBottom: 14,
  },
  searchInput: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 14,
    paddingVertical: 10,
  },
  clearButton: {
    minWidth: 36,
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.textMuted,
    letterSpacing: 0.9,
    marginBottom: 8,
  },
  chipsRow: {
    gap: 8,
    paddingBottom: 14,
  },
  chip: {
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    minHeight: 44,
    justifyContent: 'center',
  },
  chipActive: {
    backgroundColor: 'rgba(56, 189, 248, 0.14)',
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  chipTextActive: {
    color: colors.primary,
  },
  sectionBlock: {
    marginTop: 4,
    marginBottom: 6,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 12,
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 26,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyIcon: {
    fontSize: 38,
    marginBottom: 10,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 6,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 18,
  },
  resetButton: {
    backgroundColor: colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    minHeight: 44,
    justifyContent: 'center',
  },
  resetButtonText: {
    color: colors.background,
    fontSize: 13,
    fontWeight: '800',
  },
});
