import type { ClassicalElements } from './orbital-state';
import type { Vec3 } from './frame';

export type ManeuverKind =
  | 'HOHMANN_RAISE'
  | 'HOHMANN_LOWER'
  | 'CIRCULARIZE'
  | 'CUSTOM_DELTA_V';

export type ManeuverStatus = 'PLANNED' | 'BURNING' | 'COMPLETED' | 'ABORTED';

export interface Maneuver {
  id: string;
  kind: ManeuverKind;
  burnEpoch: string;
  durationS: number;
  deltaV: Vec3;
  deltaVMagnitudeKmS: number;
  propellantUsedKg: number;
  transferOrbit?: ClassicalElements;
  targetOrbit?: ClassicalElements;
  status: ManeuverStatus;
}
