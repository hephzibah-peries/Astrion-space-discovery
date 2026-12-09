export type CelestialBodyCategory = 'star' | 'terrestrial' | 'gas-giant' | 'ice-giant';

export interface CelestialBodyVisual {
  primaryColor: string;
  secondaryColor: string;
  glowColor: string;
  bandColor?: string;
  hasRing?: boolean;
  ringColor?: string;
  /** Illustrative visual diameter in dp for the non-scale orbital strip */
  illustrativeDiameterDp: number;
}

export interface CelestialBody {
  id: string;
  name: string;
  subtitle: string;
  /** 0 for the Sun, 1 through 8 for Mercury through Neptune */
  orderFromSun: number;
  category: CelestialBodyCategory;
  planetType: string;
  approximateDiameterKm: number;
  approximateDiameter: string;
  averageDistanceFromSun: string;
  distanceAu: number;
  orbitalPeriod: string;
  orbitalPeriodDays: number | null;
  rotationPeriod: string;
  knownMoonsCount: number;
  knownMoonsLabel: string;
  moonsCountNote: string;
  surfaceAndAtmosphere: string;
  overviewDescription: string;
  didYouKnow: string[];
  visual: CelestialBodyVisual;
}

export interface AdjacentCelestialBodies {
  previous: CelestialBody | null;
  next: CelestialBody | null;
  currentIndex: number;
  totalCount: number;
}

export interface EarthComparisonMetric {
  label: string;
  selectedValue: string;
  earthValue: string;
  comparisonSummary: string;
}
