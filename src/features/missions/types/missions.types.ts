export type MissionCategory =
  | 'Human Spaceflight'
  | 'Mars Exploration'
  | 'Space Telescopes'
  | 'Deep Space Exploration';

export type MissionCategoryFilter = MissionCategory | 'All Categories';

export type MissionStatus = 'Active' | 'Completed' | 'Planned';

export type MissionStatusFilter = MissionStatus | 'All Statuses';

export const MISSION_CATEGORIES: MissionCategory[] = [
  'Human Spaceflight',
  'Mars Exploration',
  'Space Telescopes',
  'Deep Space Exploration',
];

export const MISSION_STATUSES: MissionStatus[] = ['Active', 'Completed', 'Planned'];

export interface SpaceMission {
  id: string;
  name: string;
  agency: string;
  category: MissionCategory;
  status: MissionStatus;
  featured: boolean;
  launchDate: string;
  destination: string;
  shortSummary: string;
  description: string;
  imageUrl: string;
  fallbackIcon: string;
  accentColor: string;
  objectives: string[];
  discoveries: string[];
  interestingFacts: string[];
  officialUrl: string;
}
