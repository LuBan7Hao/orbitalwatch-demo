import { describe, it, expect } from 'vitest';
import { parseTLE, SGP4Propagator, RE_KM } from '@core/index';
import { SCENARIOS, getScenario, defaultScenario } from '@scenarios/index';

describe('preset scenarios', () => {
  it('exposes at least two loadable scenarios', () => {
    expect(SCENARIOS.length).toBeGreaterThanOrEqual(2);
    expect(getScenario('iss-leo')).toBeDefined();
    expect(getScenario('geo-comsat')).toBeDefined();
    expect(defaultScenario().id).toBe('iss-leo');
    expect(getScenario('missing')).toBeUndefined();
  });

  it('every scenario has complete declarative fields and a parseable TLE', () => {
    for (const scenario of SCENARIOS) {
      expect(scenario.id).toBeTruthy();
      expect(scenario.name).toBeTruthy();
      expect(scenario.initialEpoch).toMatch(/^\d{4}-\d{2}-\d{2}T/);
      expect(scenario.cameraViewpoint).toBeTruthy();
      expect(scenario.talkingPoints.length).toBeGreaterThan(0);
      expect(scenario.recommendedManeuver).toBeTruthy();
      expect(scenario.dryMassKg).toBeGreaterThan(0);
      expect(scenario.initialPropellantKg).toBeGreaterThanOrEqual(0);

      const parsed = parseTLE(scenario.tle);
      expect(parsed.satelliteId).toBeTruthy();
      const state = new SGP4Propagator(scenario.tle).propagate(
        scenario.initialEpoch,
        scenario.dryMassKg,
        scenario.initialPropellantKg,
      );
      expect(Number.isFinite(state.positionKm[0])).toBe(true);
      expect(Number.isFinite(state.velocityKmS[0])).toBe(true);
    }
  });

  it('GEO scenario yields a geostationary-class orbit', () => {
    const geo = getScenario('geo-comsat')!;
    const state = new SGP4Propagator(geo.tle).propagate(geo.initialEpoch, 3000, 800);
    // Geostationary semi-major axis ~42164 km => altitude ~35786 km.
    expect(state.elements.semiMajorAxisKm).toBeGreaterThan(42000);
    expect(state.elements.semiMajorAxisKm).toBeLessThan(42300);
    expect(Math.abs(state.elements.eccentricity)).toBeLessThan(0.01);
    expect(state.elements.inclinationDeg).toBeLessThan(1);
    // Sanity: altitude above Earth radius in the geostationary belt.
    const radius = Math.hypot(...state.positionKm);
    expect(radius).toBeGreaterThan(RE_KM + 35000);
  });
});
