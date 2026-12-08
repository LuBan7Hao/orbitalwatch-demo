import { describe, it, expect } from 'vitest';
import { SimulationClock } from '@sim/clock';
import { PropagatorDispatcher } from '@sim/propagator';
import { ManeuverExecutor } from '@sim/maneuver-executor';
import { NoopController } from '@sim/gncs/controller';
import { Simulation } from '@sim/simulation';
import type { Maneuver, ScenarioDescriptor } from '@contracts/index';
import { ISS_TLE } from './test-data';

const scenario: ScenarioDescriptor = {
  id: '25544',
  name: 'ISS LEO',
  tle: [ISS_TLE.line1, ISS_TLE.line2],
  initialEpoch: '2024-01-01T12:00:00.000Z',
  cameraViewpoint: 'overview',
  talkingPoints: [],
  recommendedManeuver: 'HOHMANN_RAISE',
  dryMassKg: 400,
  initialPropellantKg: 100,
};

describe('SimulationClock', () => {
  it('plays, advances at rate, steps, and resets', () => {
    const clock = new SimulationClock('2024-01-01T00:00:00Z');
    expect(clock.playing).toBe(false);
    expect(clock.tick(10)).toBe(false);
    clock.play();
    clock.setRate(60);
    expect(clock.tick(2)).toBe(true);
    expect(Date.parse(clock.epoch) - Date.parse('2024-01-01T00:00:00Z')).toBeCloseTo(120_000, -3);
    clock.pause();
    const before = clock.epoch;
    clock.step(30);
    expect(Date.parse(clock.epoch) - Date.parse(before)).toBe(30_000);
    clock.reset();
    expect(clock.epoch).toBe('2024-01-01T00:00:00.000Z');
    expect(clock.playing).toBe(false);
  });
});

describe('PropagatorDispatcher', () => {
  it('routes TLE states to SGP4 and post-maneuver states to Kepler+J2', () => {
    const d = new PropagatorDispatcher();
    d.registerTLE('25544', [ISS_TLE.line1, ISS_TLE.line2]);
    const tleState = d.propagate('2024-01-01T12:10:00Z');
    expect(tleState.source).toBe('TLE_SGP4');

    d.setPostManeuver(
      '25544',
      '2024-01-01T12:10:00Z',
      { ...tleState.elements, semiMajorAxisKm: tleState.elements.semiMajorAxisKm + 100 },
      tleState.massKg,
      tleState.propellantKg,
    );
    const post = d.propagate('2024-01-01T13:10:00Z');
    expect(post.source).toBe('POST_MANEUVER_KEPLER');
    const rPost = Math.hypot(...post.positionKm);
    const rTle = Math.hypot(...tleState.positionKm);
    expect(rPost).toBeGreaterThan(rTle);
  });
});

describe('ManeuverExecutor', () => {
  const maneuver: Maneuver = {
    id: 'm1',
    kind: 'HOHMANN_RAISE',
    burnEpoch: '2024-01-01T12:00:30Z',
    durationS: 6,
    deltaV: [0.05, 0, 0],
    deltaVMagnitudeKmS: 0.05,
    propellantUsedKg: 5,
    status: 'PLANNED',
  };

  it('transitions planned -> burning -> completed', () => {
    const ex = new ManeuverExecutor();
    ex.plan(maneuver);
    expect(ex.active?.status).toBe('PLANNED');
    expect(ex.update('2024-01-01T12:00:32Z')).toBe(false);
    expect(ex.active?.status).toBe('BURNING');
    expect(ex.update('2024-01-01T12:00:37Z')).toBe(true);
    expect(ex.active?.status).toBe('COMPLETED');
  });

  it('aborts a planned maneuver', () => {
    const ex = new ManeuverExecutor();
    ex.plan(maneuver);
    ex.abort();
    expect(ex.active?.status).toBe('ABORTED');
    expect(ex.update('2024-01-01T12:01:00Z')).toBe(false);
  });
});

describe('GNC seam and telemetry', () => {
  it('runs with the no-op controller and reflects propellant after a burn', () => {
    const sim = new Simulation(scenario);
    sim.setController(new NoopController());
    sim.planHohmann(800);
    expect(sim.snapshot().activeManeuver?.status).toBe('PLANNED');
    const before = sim.snapshot().state.propellantKg;

    sim.clock.play();
    sim.clock.setRate(1);
    // Advance 40 wall seconds so the 30 s lead + 6 s burn complete.
    sim.tick(40);
    const snap = sim.snapshot();
    expect(snap.activeManeuver?.status).toBe('COMPLETED');
    expect(snap.state.source).toBe('POST_MANEUVER_KEPLER');
    expect(snap.state.propellantKg).toBeLessThan(before);
    expect(snap.state.massKg).toBeLessThan(scenario.dryMassKg + scenario.initialPropellantKg);
    expect(snap.altitudeKm).toBeGreaterThan(100);
  });
});
