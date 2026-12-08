import type { Frame, Vec3 } from './frame';

export interface ClassicalElements {
  semiMajorAxisKm: number;
  eccentricity: number;
  inclinationDeg: number;
  raanDeg: number;
  argPerigeeDeg: number;
  trueAnomalyDeg: number;
}

export type PropagationSource = 'TLE_SGP4' | 'POST_MANEUVER_KEPLER';

export interface OrbitalState {
  satelliteId: string;
  epoch: string;
  frame: Frame;
  positionKm: Vec3;
  velocityKmS: Vec3;
  elements: ClassicalElements;
  massKg: number;
  propellantKg: number;
  source: PropagationSource;
}
