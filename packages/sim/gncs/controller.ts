import type { TelemetrySnapshot } from '@contracts/index';

/** Command a future GNC implementation can issue in place of a precomputed maneuver. */
export interface DeltaVCommand {
  kind: 'HOHMANN_RAISE';
  targetAltitudeKm: number;
  burnEpoch: string;
}

/**
 * Guidance & control seam. A real controller can implement this interface and
 * be handed to the simulation without changing the clock or telemetry contracts.
 */
export interface Controller {
  /** Return a command when guidance decides to maneuver, otherwise null. */
  nextCommand(snapshot: TelemetrySnapshot): DeltaVCommand | null;
}

/** Demo stub: issues no commands; the simulation uses precomputed maneuvers. */
export class NoopController implements Controller {
  nextCommand(_snapshot: TelemetrySnapshot): DeltaVCommand | null {
    return null;
  }
}
