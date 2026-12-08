/** Earth gravitational parameter (km^3/s^2). */
export const MU_EARTH = 398600.4418;

/** Earth equatorial radius (km), WGS-84. */
export const RE_KM = 6378.137;

/** J2 zonal harmonic coefficient. */
export const J2 = 1.08262668e-3;

/** Specific impulse of the demo thruster (s). */
export const ISP_S = 300;

/** Standard gravity (m/s^2). */
export const G0 = 9.80665;

export const DEG2RAD = Math.PI / 180;
export const RAD2DEG = 180 / Math.PI;

export function wrapDegrees(deg: number): number {
  return ((deg % 360) + 360) % 360;
}
