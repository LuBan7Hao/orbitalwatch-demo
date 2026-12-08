import { gstime } from 'satellite.js';

/** Greenwich Mean Sidereal Time (radians) for a UTC epoch. */
export function gmst(epoch: string | Date): number {
  const date = typeof epoch === 'string' ? new Date(epoch) : epoch;
  if (Number.isNaN(date.getTime())) throw new Error(`invalid UTC epoch '${String(epoch)}'`);
  return gstime(date);
}

/** Rotate a TEME vector into ECEF using GMST (Z-axis rotation). */
export function temeToEcef(v: readonly [number, number, number], epoch: string | Date): [number, number, number] {
  const theta = gmst(epoch);
  const [x, y, z] = v;
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  return [c * x + s * y, -s * x + c * y, z];
}
