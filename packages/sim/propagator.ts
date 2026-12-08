import type { ClassicalElements, OrbitalState } from '@contracts/index';
import { SGP4Propagator } from '@core/sgp4';
import { elementsToCartesian, propagateKeplerJ2 } from '@core/elements';

/** Registry of SGP4 propagators keyed by satellite id. */
export class PropagatorDispatcher {
  private readonly sgp4 = new Map<string, SGP4Propagator>();
  private activeSatelliteId: string | null = null;
  private postManeuver: {
    satelliteId: string;
    baseEpoch: string;
    baseElements: ClassicalElements;
    massKg: number;
    propellantKg: number;
  } | null = null;

  registerTLE(satelliteId: string, tle: readonly [string, string]): void {
    this.sgp4.set(satelliteId, new SGP4Propagator(tle));
    this.activeSatelliteId = satelliteId;
    this.postManeuver = null;
  }

  /** Install a post-maneuver Kepler+J2 orbit with its own epoch; clears TLE propagation. */
  setPostManeuver(
    satelliteId: string,
    epoch: string,
    elements: ClassicalElements,
    massKg: number,
    propellantKg: number,
  ): void {
    this.postManeuver = {
      satelliteId,
      baseEpoch: epoch,
      baseElements: { ...elements },
      massKg,
      propellantKg,
    };
  }

  clearPostManeuver(): void {
    this.postManeuver = null;
  }

  hasPostManeuver(): boolean {
    return this.postManeuver !== null;
  }

  propagate(epoch: string): OrbitalState {
    if (this.postManeuver) {
      const pm = this.postManeuver;
      const dt = (Date.parse(epoch) - Date.parse(pm.baseEpoch)) / 1000;
      const elements = propagateKeplerJ2(pm.baseElements, dt);
      const { position, velocity } = elementsToCartesian(elements);
      return {
        satelliteId: pm.satelliteId,
        epoch: new Date(epoch).toISOString(),
        frame: 'TEME',
        positionKm: position,
        velocityKmS: velocity,
        elements,
        massKg: pm.massKg,
        propellantKg: pm.propellantKg,
        source: 'POST_MANEUVER_KEPLER',
      };
    }

    const propagator = this.activeSatelliteId
      ? this.sgp4.get(this.activeSatelliteId)
      : undefined;
    if (!propagator) throw new Error('no TLE registered with propagator dispatcher');
    return propagator.propagate(epoch, 0, 0);
  }
}
