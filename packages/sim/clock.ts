import type { SimClock } from '@contracts/index';

/** Mutable simulation clock implementing the SimClock contract. */
export class SimulationClock implements SimClock {
  epoch: string;
  rate = 1;
  playing = false;
  direction: 1 | -1 = 1;
  stepSeconds = 60;

  private initialEpoch: string;

  constructor(initialEpoch: string) {
    this.initialEpoch = new Date(initialEpoch).toISOString();
    this.epoch = this.initialEpoch;
  }

  play(): void {
    this.playing = true;
  }

  pause(): void {
    this.playing = false;
  }

  setRate(rate: number): void {
    if (!Number.isFinite(rate) || rate <= 0) throw new Error(`invalid clock rate ${rate}`);
    this.rate = rate;
  }

  setDirection(direction: 1 | -1): void {
    this.direction = direction;
  }

  step(seconds?: number): void {
    const dt = seconds ?? this.stepSeconds;
    this.epoch = new Date(Date.parse(this.epoch) + dt * 1000).toISOString();
  }

  /** Advance by wall-clock elapsed seconds multiplied by rate. Returns true if time changed. */
  tick(wallDeltaSeconds: number): boolean {
    if (!this.playing) return false;
    const delta = wallDeltaSeconds * this.rate * this.direction;
    this.epoch = new Date(Date.parse(this.epoch) + delta * 1000).toISOString();
    return true;
  }

  /** Rebase the clock onto a new scenario epoch (used when switching scenarios). */
  setInitialEpoch(epoch: string): void {
    this.initialEpoch = new Date(epoch).toISOString();
    this.epoch = this.initialEpoch;
    this.playing = false;
  }

  reset(): void {
    this.epoch = this.initialEpoch;
    this.playing = false;
  }
}
