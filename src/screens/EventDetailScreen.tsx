import React, { useEffect, useMemo } from 'react';
import {
  AppState,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Linking,
  Alert,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { MainStackScreenProps } from '../navigation/navigation.types';
import { ConnectivityBanner } from '../features/offline/components/ConnectivityBanner';
import { useNetworkStatus } from '../features/offline/context/NetworkContext';
import { GENERAL_VISIBILITY_NOTICE } from '../features/events/types/events.types';
import { getEventById, isUpcomingEvent } from '../features/events/utils/eventsUtils';
import { hasNotificationPermissionGranted } from '../features/events/services/eventNotifications';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  cancelEventReminderThunk,
  clearReminderFailure,
  scheduleEventReminderThunk,
  toggleSavedEventThunk,
} from '../store/slices/eventsSlice';

export const EventDetailScreen: React.FC<MainStackScreenProps<'EventDetail'>> = ({
  route,
  navigation,
}) => {
  const { eventId } = route.params;
  const { isOffline } = useNetworkStatus();
  const dispatch = useAppDispatch();
  const { savedEventIds, reminders, lastReminderFailure } = useAppSelector((state) => state.events);

  const event = useMemo(() => getEventById(eventId), [eventId]);
  const isUpcoming = event ? isUpcomingEvent(event) : false;
  const isSaved = event ? savedEventIds.includes(event.id) : false;
  const activeReminder = event ? reminders[event.id] : undefined;
  const activeReminderFailure =
    event && lastReminderFailure?.eventId === event.id ? lastReminderFailure : null;

  useEffect(() => {
    if (!activeReminderFailure) {
      return;
    }

    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState !== 'active') return;
      hasNotificationPermissionGranted()
        .then((granted) => {
          if (granted) {
            dispatch(clearReminderFailure());
          }
        })
        .catch(() => {
          // Safe no-op if OS check fails
        });
    });

    return () => {
      subscription.remove();
    };
  }, [activeReminderFailure, dispatch]);

  const handleOpenNotificationSettings = async () => {
    try {
      await Linking.openSettings();
    } catch {
      Alert.alert(
        'Open Device Settings',
        'Please open Android Settings > Apps > Expo Go > Notifications and allow notifications.'
      );
    }
  };

  const handleToggleReminder = async () => {
    if (!event) return;

    if (activeReminder) {
      await dispatch(cancelEventReminderThunk(event.id));
      Alert.alert('Reminder Cancelled', `Local reminder removed for ${event.name}.`);
      return;
    }

    const action = await dispatch(scheduleEventReminderThunk(event.id));
    if (scheduleEventReminderThunk.fulfilled.match(action)) {
      const scheduledTime = new Date(action.payload.record.scheduledForIso).toLocaleString();
      Alert.alert(
        'Reminder Scheduled',
        `You will receive a local reminder for ${event.name} around ${scheduledTime}.`
      );
    } else if (scheduleEventReminderThunk.rejected.match(action)) {
      const message = action.payload || 'Could not schedule reminder for this event.';
      const shouldOfferSettings = /expo go|settings|permission/i.test(message);

      if (shouldOfferSettings) {
        Alert.alert('Reminder Unavailable', message, [
          { text: 'Not Now', style: 'cancel' },
          { text: 'Open Settings', onPress: handleOpenNotificationSettings },
        ]);
      } else {
        Alert.alert('Reminder Unavailable', message);
      }
    }
  };

  const handleOpenSource = async () => {
    if (!event) return;
    if (isOffline) {
      Alert.alert(
        'Offline Mode',
        'An internet connection is required to open external astronomical references.'
      );
      return;
    }
    try {
      const canOpen = await Linking.canOpenURL(event.sourceUrl);
      if (canOpen) {
        await Linking.openURL(event.sourceUrl);
      }
    } catch {
      Alert.alert('Unable to Open Link', 'Could not launch the external reference link.');
    }
  };

  if (!event) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>📅</Text>
          <Text style={styles.errorTitle}>Event Not Found</Text>
          <Text style={styles.errorSubtitle}>
            No astronomical event matched identifier "{eventId}".
          </Text>
          <TouchableOpacity
            style={styles.returnButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Return to Astronomy Events"
          >
            <Text style={styles.returnButtonText}>Return to Astronomy Events</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <ConnectivityBanner />

        {/* Top Bar */}
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="Back to Astronomy Events"
          >
            <Ionicons name="arrow-back" size={16} color={colors.primary} />
            <Text style={styles.backButtonText}>Events</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.saveButton, isSaved && styles.saveButtonActive]}
            onPress={() => dispatch(toggleSavedEventThunk(event.id))}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel={isSaved ? 'Remove saved event' : 'Save event'}
            accessibilityState={{ selected: isSaved }}
          >
            <Ionicons
              name={isSaved ? 'bookmark' : 'bookmark-outline'}
              size={17}
              color={isSaved ? '#FBBF24' : colors.primary}
            />
            <Text style={[styles.saveButtonText, isSaved && styles.saveButtonTextActive]}>
              {isSaved ? 'Saved' : 'Save Event'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Hero Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroPills}>
            <View
              style={[
                styles.timelinePill,
                isUpcoming ? styles.upcomingPill : styles.pastPill,
              ]}
            >
              <Text
                style={[
                  styles.timelineText,
                  isUpcoming ? styles.upcomingText : styles.pastText,
                ]}
              >
                {isUpcoming ? 'UPCOMING' : 'PAST EVENT'}
              </Text>
            </View>
            <View style={styles.categoryPill}>
              <Text style={styles.categoryText}>{event.category}</Text>
            </View>
          </View>

          <Text style={styles.title}>{event.name}</Text>
          <Text style={styles.dateText}>
            {event.displayDate} • Year {event.year}
          </Text>
          {activeReminder && (
            <View style={styles.reminderBadge}>
              <Ionicons name="notifications" size={14} color={colors.success} />
              <Text style={styles.reminderBadgeText}>
                Reminder set for {new Date(activeReminder.scheduledForIso).toLocaleDateString()}
              </Text>
            </View>
          )}
          <Text style={styles.description}>{event.detailedExplanation}</Text>
        </View>

        {/* Optional Local Reminder Card */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Ionicons
              name={activeReminder ? 'notifications' : 'notifications-outline'}
              size={17}
              color={activeReminder ? colors.success : colors.primary}
            />
            <Text style={styles.sectionTitle}>Local Event Reminder</Text>
          </View>
          <Text style={styles.sectionBody}>
            {!isUpcoming
              ? 'This event has already occurred. You can still save it for reference.'
              : activeReminder
                ? 'A local notification reminder is scheduled 24 hours prior to this event.'
                : 'Optionally schedule a local device reminder (permission requested only when enabled).'}
          </Text>
          {isUpcoming && !activeReminder && activeReminderFailure && (
            <View style={styles.reminderWarningBox}>
              <Text style={styles.reminderWarningText}>{activeReminderFailure.message}</Text>
              {activeReminderFailure.canOpenSettings && (
                <TouchableOpacity
                  style={styles.openSettingsButton}
                  onPress={handleOpenNotificationSettings}
                  activeOpacity={0.8}
                  accessibilityRole="button"
                  accessibilityLabel="Open Expo Go notification settings"
                >
                  <Ionicons name="settings-outline" size={15} color={colors.primary} />
                  <Text style={styles.openSettingsButtonText}>Open Expo Go Settings</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
          <TouchableOpacity
            style={[
              styles.reminderActionButton,
              activeReminder && styles.reminderCancelButton,
              !isUpcoming && styles.reminderDisabledButton,
            ]}
            disabled={!isUpcoming}
            onPress={handleToggleReminder}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={
              activeReminder ? `Cancel reminder for ${event.name}` : `Enable reminder for ${event.name}`
            }
          >
            <Ionicons
              name={activeReminder ? 'notifications-off-outline' : 'notifications-outline'}
              size={17}
              color={activeReminder ? '#FCA5A5' : colors.background}
            />
            <Text
              style={[
                styles.reminderActionText,
                activeReminder && styles.reminderCancelText,
              ]}
            >
              {activeReminder
                ? 'Cancel Reminder'
                : isUpcoming
                  ? 'Set Local Reminder'
                  : 'Past Event (Reminder Unavailable)'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* What Happens */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Ionicons name="planet-outline" size={17} color={colors.primary} />
            <Text style={styles.sectionTitle}>What Happens During This Event</Text>
          </View>
          <Text style={styles.sectionBody}>{event.whatHappens}</Text>
        </View>

        {/* How to Observe */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Ionicons name="eye-outline" size={17} color={colors.accentCyan} />
            <Text style={styles.sectionTitle}>How to Observe</Text>
          </View>
          <Text style={styles.sectionBody}>{event.howToObserve}</Text>
        </View>

        {/* Visibility Information & Disclaimer */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Ionicons name="globe-outline" size={17} color={colors.accentPurple} />
            <Text style={styles.sectionTitle}>Visibility Information</Text>
          </View>
          <Text style={styles.sectionBody}>{event.visibilityInfo}</Text>
          {!event.isSriLankaVisibilityVerified && (
            <View style={styles.disclaimerBox}>
              <Ionicons name="information-circle-outline" size={16} color={colors.warning} />
              <Text style={styles.disclaimerText}>{GENERAL_VISIBILITY_NOTICE}</Text>
            </View>
          )}
        </View>

        {/* Interesting Facts */}
        <View style={styles.factsCard}>
          <View style={styles.sectionHeader}>
            <Ionicons name="bulb-outline" size={17} color="#FBBF24" />
            <Text style={[styles.sectionTitle, { color: '#FCD34D' }]}>
              Interesting Astronomical Facts
            </Text>
          </View>
          {event.interestingFacts.map((fact, idx) => (
            <View key={fact} style={styles.factRow}>
              <View style={styles.factBadge}>
                <Text style={styles.factBadgeText}>{idx + 1}</Text>
              </View>
              <Text style={styles.sectionBody}>{fact}</Text>
            </View>
          ))}
        </View>

        {/* Source Link */}
        <TouchableOpacity
          style={styles.sourceButton}
          onPress={handleOpenSource}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel={`Open source guide for ${event.name}`}
        >
          <Text style={styles.sourceButtonText}>Open Reliable Astronomical Source  ↗</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.returnButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Return to Astronomy Events"
        >
          <Text style={styles.returnButtonText}>Return to Astronomy Events</Text>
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
  container: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 36,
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
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.35)',
    minHeight: 44,
  },
  saveButtonActive: {
    backgroundColor: 'rgba(251, 191, 36, 0.14)',
    borderColor: 'rgba(251, 191, 36, 0.45)',
  },
  saveButtonText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  saveButtonTextActive: {
    color: '#FCD34D',
  },
  heroCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
  },
  heroPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  timelinePill: {
    paddingVertical: 3,
    paddingHorizontal: 9,
    borderRadius: 7,
    borderWidth: 1,
  },
  upcomingPill: {
    backgroundColor: colors.successBg,
    borderColor: 'rgba(16, 185, 129, 0.35)',
  },
  pastPill: {
    backgroundColor: 'rgba(100, 116, 139, 0.16)',
    borderColor: 'rgba(100, 116, 139, 0.35)',
  },
  timelineText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  upcomingText: {
    color: colors.success,
  },
  pastText: {
    color: colors.textSecondary,
  },
  categoryPill: {
    paddingVertical: 3,
    paddingHorizontal: 9,
    borderRadius: 7,
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.3)',
  },
  categoryText: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '800',
  },
  title: {
    fontSize: 23,
    fontWeight: '900',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  dateText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.accentPurple,
    marginBottom: 10,
  },
  reminderBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: colors.successBg,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
    marginBottom: 10,
  },
  reminderBadgeText: {
    color: colors.success,
    fontSize: 11,
    fontWeight: '700',
  },
  description: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  sectionCard: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  sectionBody: {
    flex: 1,
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  disclaimerBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: colors.warningBg,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
    borderRadius: 10,
    padding: 10,
    marginTop: 12,
  },
  disclaimerText: {
    flex: 1,
    fontSize: 11,
    color: '#FDE68A',
    lineHeight: 16,
  },
  factsCard: {
    backgroundColor: 'rgba(251, 191, 36, 0.08)',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(251, 191, 36, 0.28)',
    marginBottom: 16,
  },
  factRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 8,
  },
  factBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(251, 191, 36, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  factBadgeText: {
    color: '#FCD34D',
    fontSize: 11,
    fontWeight: '800',
  },
  sourceButton: {
    width: '100%',
    paddingVertical: 13,
    borderRadius: 12,
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 46,
    marginBottom: 12,
  },
  sourceButtonText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '700',
  },
  returnButton: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  returnButtonText: {
    color: colors.background,
    fontSize: 14,
    fontWeight: '800',
  },
  reminderActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: colors.primary,
    minHeight: 44,
  },
  reminderCancelButton: {
    backgroundColor: 'rgba(239, 68, 68, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.35)',
  },
  reminderDisabledButton: {
    opacity: 0.45,
  },
  reminderActionText: {
    color: colors.background,
    fontSize: 13,
    fontWeight: '800',
  },
  reminderCancelText: {
    color: '#FCA5A5',
  },
  reminderWarningBox: {
    marginTop: 10,
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
    gap: 10,
  },
  reminderWarningText: {
    fontSize: 12,
    color: '#FDE68A',
    lineHeight: 17,
  },
  openSettingsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.35)',
    minHeight: 44,
  },
  openSettingsButtonText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  errorIcon: {
    fontSize: 44,
    marginBottom: 10,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 6,
  },
  errorSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 20,
    textAlign: 'center',
  },
});
