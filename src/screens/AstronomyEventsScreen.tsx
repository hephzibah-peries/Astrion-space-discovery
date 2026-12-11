import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  SectionList,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { MainStackScreenProps } from '../navigation/navigation.types';
import { ConnectivityBanner } from '../features/offline/components/ConnectivityBanner';
import {
  AstronomyEvent,
  EVENT_CATEGORIES,
  EventCategoryFilter,
  EventTimelineFilter,
} from '../features/events/types/events.types';
import {
  filterAstronomyEvents,
  getAllAstronomyEvents,
  getAvailableEventMonths,
  isUpcomingEvent,
  splitEventsByTimeline,
} from '../features/events/utils/eventsUtils';
import { EventCard } from '../features/events/components/EventCard';
import { useAppSelector } from '../store/hooks';

const CATEGORY_OPTIONS: EventCategoryFilter[] = ['All Events', ...EVENT_CATEGORIES];
const TIMELINE_OPTIONS: EventTimelineFilter[] = ['All', 'Upcoming', 'Past'];

interface EventSection {
  title: string;
  subtitle: string;
  data: AstronomyEvent[];
}

export const AstronomyEventsScreen: React.FC<MainStackScreenProps<'AstronomyEvents'>> = ({
  navigation,
}) => {
  const { savedEventIds, reminders } = useAppSelector((state) => state.events);
  const [selectedTimeline, setSelectedTimeline] = useState<EventTimelineFilter>('All');
  const [selectedCategory, setSelectedCategory] =
    useState<EventCategoryFilter>('All Events');
  const [selectedMonth, setSelectedMonth] = useState<string>('ALL');

  const nowRef = useMemo(() => new Date(), []);
  const allEvents = useMemo(() => getAllAstronomyEvents(), []);
  const monthOptions = useMemo(() => getAvailableEventMonths(allEvents), [allEvents]);

  const filteredEvents = useMemo(
    () =>
      filterAstronomyEvents(
        {
          category: selectedCategory,
          timeline: selectedTimeline,
          monthKey: selectedMonth,
          referenceDate: nowRef,
        },
        allEvents
      ),
    [allEvents, nowRef, selectedCategory, selectedMonth, selectedTimeline]
  );

  const sections = useMemo<EventSection[]>(() => {
    const { upcoming, past } = splitEventsByTimeline(filteredEvents, nowRef);
    const result: EventSection[] = [];
    if (upcoming.length > 0) {
      result.push({
        title: `Upcoming Events (${upcoming.length})`,
        subtitle: 'Chronological schedule of upcoming sky events',
        data: upcoming,
      });
    }
    if (past.length > 0) {
      result.push({
        title: `Past Events (${past.length})`,
        subtitle: 'Recent 2026 astronomical highlights',
        data: past,
      });
    }
    return result;
  }, [filteredEvents, nowRef]);

  const handleOpenEvent = (eventId: string) => {
    navigation.navigate('EventDetail', { eventId });
  };

  const handleResetFilters = () => {
    setSelectedTimeline('All');
    setSelectedCategory('All Events');
    setSelectedMonth('ALL');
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
          <Text style={styles.countPillText}>{filteredEvents.length} Events</Text>
        </View>
      </View>

      <View style={styles.header}>
        <Text style={styles.badgeText}>✦ CELESTIAL CALENDAR (2026–2027)</Text>
        <Text style={styles.title}>Astronomy Events</Text>
        <Text style={styles.subtitle}>
          Verified eclipses, meteor shower peaks, lunar phases, and planetary conjunctions
          available offline.
        </Text>
      </View>

      {/* Timeline Filter (All / Upcoming / Past) */}
      <Text style={styles.filterLabel}>TIMELINE</Text>
      <View style={styles.timelineRow}>
        {TIMELINE_OPTIONS.map((option) => {
          const active = selectedTimeline === option;
          return (
            <TouchableOpacity
              key={option}
              style={[styles.timelineChip, active && styles.chipActive]}
              onPress={() => setSelectedTimeline(option)}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel={`Show ${option} events`}
              accessibilityState={{ selected: active }}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{option}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Calendar Month Strip */}
      <Text style={styles.filterLabel}>BROWSE BY MONTH & YEAR</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
      >
        <TouchableOpacity
          style={[styles.chip, selectedMonth === 'ALL' && styles.chipActive]}
          onPress={() => setSelectedMonth('ALL')}
          activeOpacity={0.75}
          accessibilityRole="button"
          accessibilityLabel="Show all event dates"
          accessibilityState={{ selected: selectedMonth === 'ALL' }}
        >
          <Text style={[styles.chipText, selectedMonth === 'ALL' && styles.chipTextActive]}>
            All Dates
          </Text>
        </TouchableOpacity>
        {monthOptions.map((month) => {
          const active = selectedMonth === month.key;
          return (
            <TouchableOpacity
              key={month.key}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => setSelectedMonth(month.key)}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel={`Filter events in ${month.label}`}
              accessibilityState={{ selected: active }}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {month.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Category Filter */}
      <Text style={styles.filterLabel}>EVENT CATEGORY</Text>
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
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyCard}>
      <Text style={styles.emptyIcon}>📅</Text>
      <Text style={styles.emptyTitle}>No Events Match Selected Filters</Text>
      <Text style={styles.emptySubtitle}>
        Try selecting a different month, category, or timeline view.
      </Text>
      <TouchableOpacity
        style={styles.resetButton}
        onPress={handleResetFilters}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel="Reset astronomy event filters"
      >
        <Text style={styles.resetButtonText}>Show All Events</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <SectionList<AstronomyEvent, EventSection>
        sections={sections}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        stickySectionHeadersEnabled={false}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyState}
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Text style={styles.sectionSubtitle}>{section.subtitle}</Text>
          </View>
        )}
        renderItem={({ item }) => (
          <EventCard
            event={item}
            isUpcoming={isUpcomingEvent(item, nowRef)}
            isSaved={savedEventIds.includes(item.id)}
            hasReminder={Boolean(reminders[item.id])}
            onPress={handleOpenEvent}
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
  filterLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.textMuted,
    letterSpacing: 0.9,
    marginBottom: 8,
  },
  timelineRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  timelineChip: {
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
  sectionHeader: {
    marginTop: 6,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: colors.textMuted,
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
