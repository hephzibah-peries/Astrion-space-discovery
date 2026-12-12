import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { AstronomyEvent } from '../types/events.types';
import { EventReminderRecord } from './eventStorage';

export const ASTRONOMY_REMINDER_CHANNEL_ID = 'astronomy-events';
const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const FIVE_MINUTES_MS = 5 * 60 * 1000;

let handlerConfigured = false;

export const configureAstronomyNotifications = (): void => {
  if (handlerConfigured) return;
  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldPlaySound: true,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
    handlerConfigured = true;
  } catch {
    // Graceful no-op in unsupported test/non-native runtimes
  }
};

/**
 * Computes a safe reminder timestamp: 24h before the event, or 5 minutes from now
 * if the event starts within 24 hours. Returns null for past events.
 */
export const computeReminderTargetDate = (
  event: Pick<AstronomyEvent, 'dateTimeUtcIso'>,
  now: Date = new Date()
): Date | null => {
  const eventMs = Date.parse(event.dateTimeUtcIso);
  const nowMs = now.getTime();
  if (!Number.isFinite(eventMs) || eventMs <= nowMs) {
    return null;
  }

  const twentyFourHoursBefore = eventMs - ONE_DAY_MS;
  if (twentyFourHoursBefore > nowMs + 60_000) {
    return new Date(twentyFourHoursBefore);
  }

  const fallbackMs = Math.min(nowMs + FIVE_MINUTES_MS, eventMs - 15_000);
  if (fallbackMs <= nowMs) {
    return null;
  }
  return new Date(fallbackMs);
};

export type NotificationPermissionFailureReason =
  | 'permission-denied'
  | 'permission-blocked'
  | 'permission-error';

export interface NotificationPermissionCheckResult {
  granted: boolean;
  status: string;
  canAskAgain: boolean;
  reason?: NotificationPermissionFailureReason;
  message?: string;
}

export type ScheduleReminderFailureReason =
  | 'past-event'
  | NotificationPermissionFailureReason
  | 'scheduling-error';

export interface ScheduleReminderResult {
  ok: boolean;
  reason?: ScheduleReminderFailureReason;
  canOpenSettings?: boolean;
  message?: string;
  record?: EventReminderRecord;
}

const isPermissionGranted = (
  permission: Partial<Notifications.NotificationPermissionsStatus> | null | undefined
): boolean => {
  if (!permission) return false;
  if (permission.status === 'granted') return true;
  return permission.granted === true && permission.status !== 'denied';
};

export const ensureAstronomyNotificationChannel = async (): Promise<void> => {
  if (Platform.OS !== 'android') {
    return;
  }

  await Notifications.setNotificationChannelAsync(ASTRONOMY_REMINDER_CHANNEL_ID, {
    name: 'Astronomy Events',
    // eslint-disable-next-line import/namespace
    importance: Notifications.AndroidImportance.DEFAULT,
  });
};

const cancelDuplicateEventNotifications = async (
  eventId: string,
  explicitNotificationId?: string
): Promise<void> => {
  if (explicitNotificationId) {
    try {
      await Notifications.cancelScheduledNotificationAsync(explicitNotificationId);
    } catch {
      // Ignore if already fired or missing
    }
  }

  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    for (const item of scheduled) {
      if (item.content?.data?.eventId === eventId) {
        await Notifications.cancelScheduledNotificationAsync(item.identifier);
      }
    }
  } catch {
    // Graceful fallback if query is unavailable
  }
};

export const ensureNotificationPermissionStatus =
  async (): Promise<NotificationPermissionCheckResult> => {
    configureAstronomyNotifications();

    // Ensure the Android notification channel exists before checking/requesting permission.
    if (Platform.OS === 'android') {
      try {
        await ensureAstronomyNotificationChannel();
      } catch {
        // Never mask permission status as denied if channel initialization throws.
      }
    }

    try {
      const current = await Notifications.getPermissionsAsync();
      if (isPermissionGranted(current)) {
        return {
          granted: true,
          status: current.status ?? 'granted',
          canAskAgain: current.canAskAgain ?? true,
        };
      }

      if (current?.canAskAgain === false) {
        return {
          granted: false,
          status: current.status ?? 'denied',
          canAskAgain: false,
          reason: 'permission-blocked',
          message:
            'Notifications are disabled for Expo Go and Android cannot show the permission prompt again. Open Android Settings > Apps > Expo Go > Notifications, enable notifications, then tap Set Local Reminder again. You can still save this event offline.',
        };
      }

      const requested = await Notifications.requestPermissionsAsync({
        ios: {
          allowAlert: true,
          allowBadge: true,
          allowSound: true,
        },
        android: {},
      });

      if (isPermissionGranted(requested)) {
        return {
          granted: true,
          status: requested.status ?? 'granted',
          canAskAgain: requested.canAskAgain ?? true,
        };
      }

      if (requested?.canAskAgain === false) {
        return {
          granted: false,
          status: requested?.status ?? 'denied',
          canAskAgain: false,
          reason: 'permission-blocked',
          message:
            'Notifications are disabled for Expo Go and Android will not show the permission prompt again. Open Android Settings > Apps > Expo Go > Notifications, enable notifications, then tap Set Local Reminder again. You can still save this event offline.',
        };
      }

      return {
        granted: false,
        status: requested?.status ?? 'denied',
        canAskAgain: requested?.canAskAgain ?? true,
        reason: 'permission-denied',
        message:
          'Notification permission was not granted. Please allow notifications when prompted or enable them in Expo Go notification settings. You can still save this event offline.',
      };
    } catch (error) {
      const detail = error instanceof Error && error.message ? ` (${error.message})` : '';
      return {
        granted: false,
        status: 'undetermined',
        canAskAgain: true,
        reason: 'permission-error',
        message: `Unable to check notification permission on this device${detail}. You can still save this event offline.`,
      };
    }
  };

export const hasNotificationPermissionGranted = async (): Promise<boolean> => {
  try {
    const current = await Notifications.getPermissionsAsync();
    return isPermissionGranted(current);
  } catch {
    return false;
  }
};

export const ensureNotificationPermission = async (): Promise<boolean> => {
  const result = await ensureNotificationPermissionStatus();
  return result.granted;
};

export const scheduleAstronomyEventReminder = async (
  event: AstronomyEvent,
  existingNotificationId?: string
): Promise<ScheduleReminderResult> => {
  const targetDate = computeReminderTargetDate(event);
  if (!targetDate) {
    return {
      ok: false,
      reason: 'past-event',
      message: 'Reminders can only be scheduled for upcoming astronomy events.',
    };
  }

  const permission = await ensureNotificationPermissionStatus();
  if (!permission.granted) {
    const reason = permission.reason ?? 'permission-denied';
    return {
      ok: false,
      reason,
      canOpenSettings: reason === 'permission-blocked' || reason === 'permission-denied',
      message:
        permission.message ||
        'Notification permission was not granted. You can still save this event offline and enable notifications later in Expo Go settings.',
    };
  }

  try {
    if (Platform.OS === 'android') {
      await ensureAstronomyNotificationChannel();
    }

    await cancelDuplicateEventNotifications(event.id, existingNotificationId);

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: `Upcoming Sky Event: ${event.name}`,
        body: `${event.displayDate} — ${event.shortDescription}`,
        data: { eventId: event.id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: targetDate,
        channelId: Platform.OS === 'android' ? ASTRONOMY_REMINDER_CHANNEL_ID : undefined,
      },
    });

    return {
      ok: true,
      record: {
        notificationId,
        scheduledForIso: targetDate.toISOString(),
      },
    };
  } catch {
    return {
      ok: false,
      reason: 'scheduling-error',
      message:
        'Unable to schedule a local reminder on this device. You can still save this event offline.',
    };
  }
};

export const cancelAstronomyEventReminder = async (
  eventId: string,
  notificationId?: string
): Promise<void> => {
  await cancelDuplicateEventNotifications(eventId, notificationId);
};
