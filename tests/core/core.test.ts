import { describe, it, expect } from 'vitest';
import {
  parseTLE,
  TLEParseError,
  SGP4Propagator,
  gmst,
  cartesianToElements,
  elementsToCartesian,
  propagateKeplerJ2,
  hohmannRaise,
} from '@core/index';
import type { ClassicalElements } from '@contracts/index';
import { ISS_TLE } from './test-data';

describe('TLE parsing', () => {
  it('parses the ISS TLE into elements and a UTC epoch', () => {
    const parsed = parseTLE([ISS_TLE.line1, ISS_TLE.line2]);
    expect(parsed.satelliteId).toBe('25544');
    expect(parsed.epoch).toMatch(/^2024-01-01T12:00:00/);
    expect(parsed.elements.inclinationDeg).toBeCloseTo(51.64, 3);
    expect(parsed.elements.eccentricity).toBeLessThan(0.01);
    expect(parsed.elements.semiMajorAxisKm).toBeGreaterThan(6700);
  });

  it('rejects a TLE with an invalid checksum', () => {
    const bad = ISS_TLE.line1.slice(0, 68) + '0' + ISS_TLE.line1.slice(69);
    const lines: readonly [string, string] = [bad, ISS_TLE.line2];
    expect(() => parseTLE(lines)).toThrow(TLEParseError);
  });

  it('rejects wrong line count', () => {
    expect(() => parseTLE(ISS_TLE.line1)).toThrow(/expected two lines/);
  });
});

describe('SGP4 propagation', () => {
  const prop = new SGP4Propagator([ISS_TLE.line1, ISS_TLE.line2]);

  it('returns a TEME state with finite vectors', () => {
    const state = prop.propagate('2024-01-01T12:00:00.000Z', 420, 50);
    expect(state.frame).toBe('TEME');
    expect(state.source).toBe('TLE_SGP4');
    expect(state.positionKm.every(Number.isFinite)).toBe(true);
    expect(Math.hypot(...state.positionKm)).toBeGreaterThan(RE_KM_APPROX);
  });

  it('matches the mean-motion-derived period within tolerance', () => {
    const state = prop.propagate('2024-01-01T12:00:00.000Z', 420, 50);
    const period = 2 * Math.PI * Math.sqrt(state.elements.semiMajorAxisKm ** 3 / 398600.4418);
    // ISS orbital period ~92.9 min = 5574 s; allow +/- 120 s.
    expect(period).toBeGreaterThan(5450);
    expect(period).toBeLessThan(5700);
    // Sanity: position magnitude near LEO altitude.
    const r = Math.hypot(...state.positionKm);
    expect(r).toBeGreaterThan(6700);
    expect(r).toBeLessThan(6900);
  });
});

const RE_KM_APPROX = 6378;

describe('frame and element conversions', () => {
  it('GMST is finite and advances with time', () => {
    const g1 = gmst('2024-01-01T00:00:00Z');
    const g2 = gmst('2024-01-01T01:00:00Z');
    expect(Number.isFinite(g1)).toBe(true);
    expect(g2).not.toBeCloseTo(g1, 3);
  });

  it('round-trips Cartesian <-> elements', () => {
    const el: ClassicalElements = {
      semiMajorAxisKm: 7000,
      eccentricity: 0.01,
      inclinationDeg: 51.6,
      raanDeg: 120,
      argPerigeeDeg: 80,
      trueAnomalyDeg: 30,
    };
    const { position, velocity } = elementsToCartesian(el);
    const back = cartesianToElements(position, velocity);
    expect(back.semiMajorAxisKm).toBeCloseTo(el.semiMajorAxisKm, 5);
    expect(back.eccentricity).toBeCloseTo(el.eccentricity, 6);
    expect(back.inclinationDeg).toBeCloseTo(el.inclinationDeg, 4);
    expect(back.raanDeg).toBeCloseTo(el.raanDeg, 4);
    expect(back.argPerigeeDeg).toBeCloseTo(el.argPerigeeDeg, 4);
    expect(back.trueAnomalyDeg).toBeCloseTo(el.trueAnomalyDeg, 4);
  });

  it('Kepler+J2 advances true anomaly without changing a/e/i', () => {
    const el: ClassicalElements = {
      semiMajorAxisKm: 7000,
      eccentricity: 0.001,
      inclinationDeg: 51.6,
      raanDeg: 120,
      argPerigeeDeg: 80,
      trueAnomalyDeg: 30,
    };
    const next = propagateKeplerJ2(el, 600);
    expect(next.semiMajorAxisKm).toBe(el.semiMajorAxisKm);
    expect(next.eccentricity).toBe(el.eccentricity);
    expect(next.inclinationDeg).toBe(el.inclinationDeg);
    expect(next.trueAnomalyDeg).not.toBeCloseTo(el.trueAnomalyDeg, 2);
  });
});

describe('Hohmann transfer', () => {
  const circularLEO: ClassicalElements = {
    semiMajorAxisKm: 6778,
    eccentricity: 0.001,
    inclinationDeg: 51.6,
    raanDeg: 0,
    argPerigeeDeg: 0,
    trueAnomalyDeg: 0,
  };

  it('computes a circular raise with positive delta-V and propellant', () => {
    const result = hohmannRaise(circularLEO, 800, 400, 100);
    expect(result.deltaV1KmS).toBeGreaterThan(0);
    expect(result.deltaV2KmS).toBeGreaterThan(0);
    expect(result.totalDeltaVKmS).toBeGreaterThan(result.deltaV1KmS);
    expect(result.flightTimeS).toBeGreaterThan(1000);
    expect(result.propellantKg).toBeGreaterThan(0);
    expect(result.propellantKg).toBeLessThan(100);
    expect(result.transferOrbit.semiMajorAxisKm).toBeGreaterThan(circularLEO.semiMajorAxisKm);
  });

  it('rejects a target below the starting orbit', () => {
    expect(() => hohmannRaise(circularLEO, 100, 400, 100)).toThrow(/must exceed/);
  });

  it('rejects an eccentric starting orbit', () => {
    expect(() => hohmannRaise({ ...circularLEO, eccentricity: 0.2 }, 800, 400, 100)).toThrow(/near-circular/);
  });
});
