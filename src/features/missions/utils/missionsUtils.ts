import { SPACE_MISSIONS } from '../data/missionsData';
import {
  MissionCategoryFilter,
  MissionStatusFilter,
  SpaceMission,
} from '../types/missions.types';

/**
 * Returns the complete curated NASA Space Missions dataset.
 */
export const getAllMissions = (): SpaceMission[] => SPACE_MISSIONS;

/**
 * Returns the featured mission for the Missions Explorer hero card.
 */
export const getFeaturedMission = (
  missions: SpaceMission[] = SPACE_MISSIONS
): SpaceMission | undefined => missions.find((m) => m.featured) || missions[0];

/**
 * Finds a mission by its stable ID.
 */
export const getMissionById = (
  missionId?: string | null,
  missions: SpaceMission[] = SPACE_MISSIONS
): SpaceMission | undefined => {
  if (!missionId || typeof missionId !== 'string') {
    return undefined;
  }
  const normalized = missionId.trim().toLowerCase();
  return missions.find((mission) => mission.id.toLowerCase() === normalized);
};

/**
 * Filters missions by search query, category, and status.
 */
export const filterMissions = (
  params: {
    searchQuery?: string;
    category?: MissionCategoryFilter;
    status?: MissionStatusFilter;
  },
  missions: SpaceMission[] = SPACE_MISSIONS
): SpaceMission[] => {
  const query = (params.searchQuery || '').trim().toLowerCase();
  const category = params.category || 'All Categories';
  const status = params.status || 'All Statuses';

  return missions.filter((mission) => {
    const matchesCategory =
      category === 'All Categories' || mission.category === category;
    const matchesStatus = status === 'All Statuses' || mission.status === status;

    if (!matchesCategory || !matchesStatus) {
      return false;
    }

    if (!query) {
      return true;
    }

    const haystack = [
      mission.name,
      mission.destination,
      mission.category,
      mission.status,
      mission.agency,
      mission.shortSummary,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(query);
  });
};
