export type EventCategory =
  | 'Meteor Shower'
  | 'Lunar Eclipse'
  | 'Solar Eclipse'
  | 'Full Moon'
  | 'New Moon'
  | 'Planetary Conjunction';

export type EventCategoryFilter = EventCategory | 'All Events';

export type EventTimelineFilter = 'All' | 'Upcoming' | 'Past';

export const EVENT_CATEGORIES: EventCategory[] = [
  'Meteor Shower',
  'Lunar Eclipse',
  'Solar Eclipse',
  'Full Moon',
  'New Moon',
  'Planetary Conjunction',
];

export const GENERAL_VISIBILITY_NOTICE =
  'General regional visibility information is shown. Exact local visibility from Sri Lanka is not individually verified—check Time and Date or local astronomy guides for city-level viewing times.';

export interface AstronomyEvent {
  id: string;
  name: string;
  dateIso: string; // YYYY-MM-DD
  dateTimeUtcIso: string; // ISO 8601 UTC timestamp
  year: number;
  monthKey: string; // YYYY-MM
  monthLabel: string; // e.g. 'December 2026'
  displayDate: string;
  category: EventCategory;
  iconName: string;
  accentColor: string;
  shortDescription: string;
  detailedExplanation: string;
  whatHappens: string;
  howToObserve: string;
  visibilityInfo: string;
  isSriLankaVisibilityVerified: boolean;
  interestingFacts: string[];
  sourceUrl: string;
}
