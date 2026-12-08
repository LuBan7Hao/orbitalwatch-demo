import type { Maneuver, OrbitalState } from '@contracts/index';

/**
 * Owns the planned -> burning -> completed/aborted lifecycle.
 * The delta-V is applied at the planned burn epoch by applying the target orbit
 * to the propagator; propellant and mass are reduced at completion.
 */
export class ManeuverExecutor {
  private maneuver: Maneuver | null = null;
  private burned = false;

  get active(): Maneuver | undefined {
    return this.maneuver ?? undefined;
  }

  plan(maneuver: Maneuver): void {
    if (this.maneuver && (this.maneuver.status === 'BURNING')) {
      throw new Error('cannot plan a new maneuver while one is burning');
    }
    this.maneuver = { ...maneuver, status: 'PLANNED' };
    this.burned = false;
  }

  abort(): void {
    if (!this.maneuver) return;
    if (this.maneuver.status === 'COMPLETED') return;
    this.maneuver = { ...this.maneuver, status: 'ABORTED' };
  }

  clear(): void {
    this.maneuver = null;
    this.burned = false;
  }

  /**
   * Advance the state machine given the current epoch. Returns true if the
   * maneuver just completed (caller should install the post-maneuver orbit).
   */
  update(epoch: string): boolean {
    const m = this.maneuver;
    if (!m || m.status === 'COMPLETED' || m.status === 'ABORTED') return false;
    const now = Date.parse(epoch);
    const burn = Date.parse(m.burnEpoch);
    if (now < burn) return false;

    if (m.status === 'PLANNED') {
      this.maneuver = { ...m, status: 'BURNING' };
    }
    const burnEnd = burn + m.durationS * 1000;
    if (now >= burnEnd) {
      this.maneuver = { ...this.maneuver!, status: 'COMPLETED' };
      if (!this.burned) {
        this.burned = true;
        return true;
      }
    }
    return false;
  }

  /** Apply fuel/mass changes to a state after completion. */
  applyToState(state: OrbitalState): OrbitalState {
    const m = this.maneuver;
    if (!m || m.status !== 'COMPLETED') return state;
    return {
      ...state,
      massKg: state.massKg - m.propellantUsedKg,
      propellantKg: Math.max(0, state.propellantKg - m.propellantUsedKg),
    };
  }
}
