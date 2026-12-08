import { twoline2satrec, propagate, type SatRec } from 'satellite.js';
import type { OrbitalState, Vec3 } from '@contracts/index';
import { parseTLE, TLEParseError, type ParsedTLE } from './tle';
import { cartesianToElements } from './elements';

/** Thin wrapper around satellite.js SGP4, isolated so upper layers never call it directly. */
export class SGP4Propagator {
  readonly parsed: ParsedTLE;
  private readonly satrec: SatRec;

  constructor(tle: string | readonly [string, string]) {
    this.parsed = parseTLE(tle);
    this.satrec = twoline2satrec(this.parsed.line1, this.parsed.line2);
    if (this.satrec.error !== 0) {
      throw new TLEParseError(`satellite.js rejected TLE with error code ${this.satrec.error}`);
    }
  }

  propagate(epoch: string, massKg: number, propellantKg: number): OrbitalState {
    const date = new Date(epoch);
    if (Number.isNaN(date.getTime())) throw new TLEParseError(`invalid UTC epoch '${epoch}'`);
    const result = propagate(this.satrec, date);
    if (!result) {
      throw new Error(`SGP4 propagation failed at ${epoch}`);
    }
    const positionKm: Vec3 = [result.position.x, result.position.y, result.position.z];
    const velocityKmS: Vec3 = [result.velocity.x, result.velocity.y, result.velocity.z];
    return {
      satelliteId: this.parsed.satelliteId,
      epoch: date.toISOString(),
      frame: 'TEME',
      positionKm,
      velocityKmS,
      elements: cartesianToElements(positionKm, velocityKmS),
      massKg,
      propellantKg,
      source: 'TLE_SGP4',
    };
  }
}
