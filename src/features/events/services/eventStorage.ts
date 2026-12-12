import AsyncStorage from '@react-native-async-storage/async-storage';
import { getEventById } from '../utils/eventsUtils';

export const ASTRONOMY_EVENTS_STORAGE_KEY = '@orbit/astronomy-events';
export const ASTRONOMY_EVENTS_SCHEMA_VERSION = 1;

export interface EventReminderRecord {
  notificationId: string;
  scheduledForIso: string;
}

export interface PersistedEventsState {
  version: number;
  savedEventIds: string[];
  reminders: Record<string, EventReminderRecord>;
  updatedAt: number;
}

export const deduplicateEventIds = (candidates: unknown[]): string[] => {
  const unique: string[] = [];
  const seen = new Set<string>();

  for (const entry of candidates) {
    if (typeof entry !== 'string') continue;
    const normalized = entry.trim().toLowerCase();
    if (!normalized || seen.has(normalized)) continue;
    if (!getEventById(normalized)) continue;
    seen.add(normalized);
    unique.push(normalized);
  }

  return unique;
};

export const sanitizeRemindersMap = (
  rawReminders: unknown
): Record<string, EventReminderRecord> => {
  if (!rawReminders || typeof rawReminders !== 'object') {
    return {};
  }

  const sanitized: Record<string, EventReminderRecord> = {};
  for (const [key, value] of Object.entries(rawReminders)) {
    const event = getEventById(key);
    if (!event || !value || typeof value !== 'object') continue;

    const candidate = value as Partial<EventReminderRecord>;
    if (
      typeof candidate.notificationId === 'string' &&
      candidate.notificationId.trim().length > 0 &&
      typeof candidate.scheduledForIso === 'string' &&
      candidate.scheduledForIso.trim().length > 0
    ) {
      sanitized[event.id] = {
        notificationId: candidate.notificationId,
        scheduledForIso: candidate.scheduledForIso,
      };
    }
  }

  return sanitized;
};

export const parsePersistedEventsState = (
  rawJson: string | null
): { savedEventIds: string[]; reminders: Record<string, EventReminderRecord> } => {
  if (!rawJson || typeof rawJson !== 'string') {
    return { savedEventIds: [], reminders: {} };
  }

  try {
    const parsed = JSON.parse(rawJson) as Partial<PersistedEventsState>;
    if (!parsed || typeof parsed !== 'object') {
      return { savedEventIds: [], reminders: {} };
    }

    return {
      savedEventIds: Array.isArray(parsed.savedEventIds)
        ? deduplicateEventIds(parsed.savedEventIds)
        : [],
      reminders: sanitizeRemindersMap(parsed.reminders),
    };
  } catch {
    return { savedEventIds: [], reminders: {} };
  }
};

export const loadPersistedEventsState = async (): Promise<{
  savedEventIds: string[];
  reminders: Record<string, EventReminderRecord>;
}> => {
  try {
    const raw = await AsyncStorage.getItem(ASTRONOMY_EVENTS_STORAGE_KEY);
    return parsePersistedEventsState(raw);
  } catch {
    return { savedEventIds: [], reminders: {} };
  }
};

export const savePersistedEventsState = async (
  savedEventIds: string[],
  reminders: Record<string, EventReminderRecord>
): Promise<boolean> => {
  try {
    const payload: PersistedEventsState = {
      version: ASTRONOMY_EVENTS_SCHEMA_VERSION,
      savedEventIds: deduplicateEventIds(savedEventIds),
      reminders: sanitizeRemindersMap(reminders),
      updatedAt: Date.now(),
    };
    await AsyncStorage.setItem(ASTRONOMY_EVENTS_STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
};
