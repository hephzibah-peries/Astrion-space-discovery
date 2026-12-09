import { SOLAR_SYSTEM_BODIES } from '../data/planetsData';
import {
  AdjacentCelestialBodies,
  CelestialBody,
  EarthComparisonMetric,
} from '../types/solarSystem.types';

/**
 * Returns all Solar System celestial bodies (the Sun + all eight planets).
 */
export const getAllCelestialBodies = (): CelestialBody[] => SOLAR_SYSTEM_BODIES;

/**
 * Returns only the eight major planets in order from the Sun.
 */
export const getPlanetsOnly = (): CelestialBody[] =>
  SOLAR_SYSTEM_BODIES.filter((body) => body.category !== 'star');

/**
 * Finds a celestial body by its stable ID (case-insensitive).
 */
export const getCelestialBodyById = (planetId?: string | null): CelestialBody | undefined => {
  if (!planetId || typeof planetId !== 'string') {
    return undefined;
  }
  const normalized = planetId.trim().toLowerCase();
  return SOLAR_SYSTEM_BODIES.find((body) => body.id === normalized);
};

/**
 * Resolves previous and next celestial bodies for boundary-safe navigation.
 */
export const getAdjacentCelestialBodies = (planetId: string): AdjacentCelestialBodies => {
  const normalized = planetId.trim().toLowerCase();
  const currentIndex = SOLAR_SYSTEM_BODIES.findIndex((body) => body.id === normalized);

  if (currentIndex === -1) {
    return {
      previous: null,
      next: null,
      currentIndex: -1,
      totalCount: SOLAR_SYSTEM_BODIES.length,
    };
  }

  return {
    previous: currentIndex > 0 ? SOLAR_SYSTEM_BODIES[currentIndex - 1] : null,
    next:
      currentIndex < SOLAR_SYSTEM_BODIES.length - 1 ? SOLAR_SYSTEM_BODIES[currentIndex + 1] : null,
    currentIndex,
    totalCount: SOLAR_SYSTEM_BODIES.length,
  };
};

/**
 * Formats a human-readable orbital position label.
 */
export const formatOrderLabel = (body: CelestialBody): string => {
  if (body.orderFromSun === 0) {
    return 'Central Star • Order 0';
  }
  return `Planet #${body.orderFromSun} of 8 from the Sun`;
};

/**
 * Builds clear scientific comparison rows relative to Earth.
 */
export const getEarthComparisonMetrics = (body: CelestialBody): EarthComparisonMetric[] => {
  const earth = getCelestialBodyById('earth')!;
  const diameterRatio = body.approximateDiameterKm / earth.approximateDiameterKm;

  const diameterSummary =
    body.id === 'earth'
      ? '1.00x (Reference)'
      : diameterRatio >= 1
        ? `~${diameterRatio.toFixed(1)}x wider than Earth`
        : `~${(diameterRatio * 100).toFixed(0)}% of Earth’s width`;

  const distanceSummary =
    body.orderFromSun === 0
      ? 'Solar System center'
      : body.id === 'earth'
        ? '1.00 AU (Reference)'
        : `${body.distanceAu.toFixed(2)}x Earth–Sun distance`;

  const yearSummary =
    body.orbitalPeriodDays === null
      ? 'Galactic orbit'
      : body.id === 'earth'
        ? '1.00 Earth year'
        : body.orbitalPeriodDays >= 365.25
          ? `~${(body.orbitalPeriodDays / 365.25).toFixed(1)} Earth years`
          : `~${Math.round((body.orbitalPeriodDays / 365.25) * 100)}% of an Earth year`;

  return [
    {
      label: 'Diameter',
      selectedValue: body.approximateDiameter,
      earthValue: earth.approximateDiameter,
      comparisonSummary: diameterSummary,
    },
    {
      label: 'Solar Distance',
      selectedValue: body.averageDistanceFromSun,
      earthValue: earth.averageDistanceFromSun,
      comparisonSummary: distanceSummary,
    },
    {
      label: 'Orbital Period',
      selectedValue: body.orbitalPeriod,
      earthValue: earth.orbitalPeriod,
      comparisonSummary: yearSummary,
    },
  ];
};
