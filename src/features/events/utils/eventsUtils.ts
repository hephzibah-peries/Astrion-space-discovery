import { ASTRONOMY_EVENTS } from '../data/eventsData';
import {
  AstronomyEvent,
  EventCategoryFilter,
  EventTimelineFilter,
} from '../types/events.types';

/**
 * Determines whether an event is upcoming relative to a reference Date.
 */
export const isUpcomingEvent = (
  event: Pick<AstronomyEvent, 'dateIso' | 'dateTimeUtcIso'>,
  referenceDate: Date = new Date()
): boolean => {
  const eventTimestamp = Date.parse(event.dateTimeUtcIso);
  if (Number.isFinite(eventTimestamp)) {
    return eventTimestamp >= referenceDate.getTime();
  }
  const refIso = referenceDate.toISOString().slice(0, 10);
  return event.dateIso >= refIso;
};

/**
 * Returns all events sorted chronologically (ascending by date).
 */
export const getAllAstronomyEvents = (
  events: AstronomyEvent[] = ASTRONOMY_EVENTS
): AstronomyEvent[] => {
  return [...events].sort((a, b) => a.dateTimeUtcIso.localeCompare(b.dateTimeUtcIso));
};

/**
 * Finds an astronomy event by its stable ID.
 */
export const getEventById = (
  eventId?: string | null,
  events: AstronomyEvent[] = ASTRONOMY_EVENTS
): AstronomyEvent | undefined => {
  if (!eventId || typeof eventId !== 'string') {
    return undefined;
  }
  const normalized = eventId.trim().toLowerCase();
  return events.find((event) => event.id.toLowerCase() === normalized);
};

/**
 * Extracts distinct month filters (`YYYY-MM`, label) in chronological order.
 */
export const getAvailableEventMonths = (
  events: AstronomyEvent[] = ASTRONOMY_EVENTS
): Array<{ key: string; label: string }> => {
  const map = new Map<string, string>();
  for (const event of getAllAstronomyEvents(events)) {
    if (!map.has(event.monthKey)) {
      map.set(event.monthKey, event.monthLabel);
    }
  }
  return Array.from(map.entries()).map(([key, label]) => ({ key, label }));
};

/**
 * Filters astronomy events by category, month, and timeline (Upcoming / Past / All).
 */
export const filterAstronomyEvents = (
  params: {
    category?: EventCategoryFilter;
    timeline?: EventTimelineFilter;
    monthKey?: string;
    referenceDate?: Date;
  },
  events: AstronomyEvent[] = ASTRONOMY_EVENTS
): AstronomyEvent[] => {
  const category = params.category || 'All Events';
  const timeline = params.timeline || 'All';
  const monthKey = params.monthKey || 'ALL';
  const referenceDate = params.referenceDate || new Date();

  const ordered = getAllAstronomyEvents(events);

  return ordered.filter((event) => {
    const matchesCategory = category === 'All Events' || event.category === category;
    const matchesMonth = monthKey === 'ALL' || event.monthKey === monthKey;

    if (!matchesCategory || !matchesMonth) {
      return false;
    }

    if (timeline === 'Upcoming') {
      return isUpcomingEvent(event, referenceDate);
    }
    if (timeline === 'Past') {
      return !isUpcomingEvent(event, referenceDate);
    }
    return true;
  });
};

/**
 * Splits a list of events into Upcoming (chronological) and Past (most recent first).
 */
export const splitEventsByTimeline = (
  events: AstronomyEvent[] = ASTRONOMY_EVENTS,
  referenceDate: Date = new Date()
): { upcoming: AstronomyEvent[]; past: AstronomyEvent[] } => {
  const ordered = getAllAstronomyEvents(events);
  const upcoming: AstronomyEvent[] = [];
  const past: AstronomyEvent[] = [];

  for (const event of ordered) {
    if (isUpcomingEvent(event, referenceDate)) {
      upcoming.push(event);
    } else {
      past.push(event);
    }
  }

  past.sort((a, b) => b.dateTimeUtcIso.localeCompare(a.dateTimeUtcIso));

  return { upcoming, past };
};
