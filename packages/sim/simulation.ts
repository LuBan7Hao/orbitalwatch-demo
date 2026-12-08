import type {
  Maneuver,
  OrbitalState,
  ScenarioDescriptor,
  TelemetrySnapshot,
  Vec3,
} from '@contracts/index';
import { hohmannRaise } from '@core/maneuver';
import { sampleElements, sampleKeplerJ2 } from './sampling';
import { SimulationClock } from './clock';
import { PropagatorDispatcher } from './propagator';
import { ManeuverExecutor } from './maneuver-executor';
import { NoopController, type Controller } from './gncs/controller';

/** Facade the composition root and UI drive. */
export class Simulation {
  readonly clock: SimulationClock;
  private readonly propagator = new PropagatorDispatcher();
  private readonly executor = new ManeuverExecutor();
  private controller: Controller = new NoopController();
  private scenario: ScenarioDescriptor | null = null;
  private massKg = 0;
  private propellantKg = 0;
  private currentState: OrbitalState | null = null;

  constructor(scenario: ScenarioDescriptor) {
    this.clock = new SimulationClock(scenario.initialEpoch);
    this.loadScenario(scenario);
  }

  loadScenario(scenario: ScenarioDescriptor): void {
    this.scenario = scenario;
    this.propagator.registerTLE(scenario.id, scenario.tle);
    this.massKg = scenario.dryMassKg + scenario.initialPropellantKg;
    this.propellantKg = scenario.initialPropellantKg;
    this.executor.clear();
    this.clock.setInitialEpoch(scenario.initialEpoch);
    this.currentState = this.propagator.propagate(this.clock.epoch);
    this.currentState = { ...this.currentState, massKg: this.massKg, propellantKg: this.propellantKg };
  }

  resetToTLE(): void {
    if (!this.scenario) return;
    this.loadScenario(this.scenario);
  }

  setController(controller: Controller): void {
    this.controller = controller;
  }

  /** Plan a Hohmann raise at the current epoch plus a short lead time. */
  planHohmann(targetAltitudeKm: number): Maneuver {
    if (!this.scenario) throw new Error('no scenario loaded');
    const state = this.propagateAt(this.clock.epoch);
    const result = hohmannRaise(state.elements, targetAltitudeKm, this.scenario.dryMassKg, this.propellantKg);
    const burnEpoch = new Date(Date.parse(this.clock.epoch) + 30_000).toISOString();
    const maneuver: Maneuver = {
      id: `mnv-${Date.now()}`,
      kind: 'HOHMANN_RAISE',
      burnEpoch,
      durationS: 6,
      deltaV: [result.deltaV1KmS, 0, 0],
      deltaVMagnitudeKmS: result.totalDeltaVKmS,
      propellantUsedKg: result.propellantKg,
      transferOrbit: result.transferOrbit,
      targetOrbit: result.targetOrbit,
      status: 'PLANNED',
    };
    this.executor.plan(maneuver);
    return maneuver;
  }

  /** Advance the clock and state machine by wall-clock elapsed seconds. */
  tick(wallDeltaSeconds: number): void {
    const changed = this.clock.tick(wallDeltaSeconds);
    if (changed) this.updateState();
  }

  step(): void {
    this.clock.step();
    this.updateState();
  }

  private updateState(): void {
    // Optional future controller hook — demo stub returns no command.
    const snapshot = this.snapshot();
    const command = this.controller.nextCommand(snapshot);
    if (command) {
      this.planHohmann(command.targetAltitudeKm);
    }

    const completed = this.executor.update(this.clock.epoch);
    if (completed) {
      const m = this.executor.active!;
      if (m.targetOrbit) {
        this.propellantKg = Math.max(0, this.propellantKg - m.propellantUsedKg);
        this.massKg -= m.propellantUsedKg;
        this.propagator.setPostManeuver(
          this.scenario!.id,
          this.clock.epoch,
          m.targetOrbit,
          this.massKg,
          this.propellantKg,
        );
      }
    }

    this.currentState = this.propagateAt(this.clock.epoch);
    if (this.propagator.hasPostManeuver()) {
      this.currentState = { ...this.currentState, massKg: this.massKg, propellantKg: this.propellantKg };
    }
  }

  private propagateAt(epoch: string): OrbitalState {
    const state = this.propagator.propagate(epoch);
    return {
      ...state,
      massKg: this.massKg || state.massKg,
      propellantKg: this.propellantKg || state.propellantKg,
    };
  }

  /** Sampled orbit track (TEME km) for the renderer — never computed in render layer. */
  orbitSamples(): Vec3[] {
    const state = this.currentState ?? this.propagateAt(this.clock.epoch);
    return this.propagator.hasPostManeuver()
      ? sampleKeplerJ2(state.elements, this.clock.epoch)
      : sampleElements(state.elements);
  }

  /** Transfer orbit samples while a maneuver is planned/burning. */
  transferSamples(): Vec3[] | null {
    const m = this.executor.active;
    if (!m || !m.transferOrbit || m.status === 'COMPLETED' || m.status === 'ABORTED') return null;
    return sampleElements(m.transferOrbit);
  }

  snapshot(): TelemetrySnapshot {
    const state = this.currentState ?? this.propagateAt(this.clock.epoch);
    const altitudeKm = Math.hypot(...state.positionKm) - 6378.137;
    const speedKmS = Math.hypot(...state.velocityKmS);
    return {
      clock: { ...this.clock },
      state,
      activeManeuver: this.executor.active ? { ...this.executor.active } : undefined,
      altitudeKm,
      speedKmS,
    };
  }
}
