import type { Maneuver } from './maneuver';
import type { OrbitalState } from './orbital-state';

export interface SimClock {
  epoch: string;
  rate: number;
  playing: boolean;
  direction: 1 | -1;
  stepSeconds: number;
}

export interface TelemetrySnapshot {
  clock: SimClock;
  state: OrbitalState;
  activeManeuver?: Maneuver;
  altitudeKm: number;
  speedKmS: number;
}
