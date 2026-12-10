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

export interface ScheduleReminderResult {
  ok: boolean;
  reason?: 'past-event' | 'permission-denied' | 'scheduling-error';
  message?: string;
  record?: EventReminderRecord;
}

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

export const ensureNotificationPermission = async (): Promise<boolean> => {
  try {
    configureAstronomyNotifications();

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(ASTRONOMY_REMINDER_CHANNEL_ID, {
        name: 'Astronomy Events',
        importance: Notifications.AndroidImportance.DEFAULT,
        sound: 'default',
      });
    }

    const current = await Notifications.getPermissionsAsync();
    if (current.status === 'granted') {
      return true;
    }

    const requested = await Notifications.requestPermissionsAsync();
    return requested.status === 'granted';
  } catch {
    return false;
  }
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

  const granted = await ensureNotificationPermission();
  if (!granted) {
    return {
      ok: false,
      reason: 'permission-denied',
      message:
        'Notification permission was not granted. You can still save this event offline and enable notifications later in device settings.',
    };
  }

  try {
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
      message: 'Unable to schedule a local reminder on this device.',
    };
  }
};

export const cancelAstronomyEventReminder = async (
  eventId: string,
  notificationId?: string
): Promise<void> => {
  await cancelDuplicateEventNotifications(eventId, notificationId);
};
