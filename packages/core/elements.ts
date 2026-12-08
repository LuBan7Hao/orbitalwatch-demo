import type { ClassicalElements, Vec3 } from '@contracts/index';
import { DEG2RAD, RAD2DEG, MU_EARTH, RE_KM, J2, wrapDegrees } from './constants';

/** Convert TEME Cartesian position+velocity to classical elements. */
export function cartesianToElements(r: Vec3, v: Vec3): ClassicalElements {
  const [rx, ry, rz] = r;
  const [vx, vy, vz] = v;
  const rMag = Math.hypot(rx, ry, rz);
  const vMag = Math.hypot(vx, vy, vz);

  // Specific angular momentum h = r x v
  const hx = ry * vz - rz * vy;
  const hy = rz * vx - rx * vz;
  const hz = rx * vy - ry * vx;
  const hMag = Math.hypot(hx, hy, hz);

  // Node vector n = k x h
  const nx = -hy;
  const ny = hx;
  const nMag = Math.hypot(nx, ny);

  const inclination = Math.acos(clamp(hz / hMag, -1, 1));
  const raan = nMag > 1e-12 ? Math.atan2(ny, nx) : 0;

  // Eccentricity vector e = ((v^2 - mu/r) r - (r.v) v) / mu
  const rv = rx * vx + ry * vy + rz * vz;
  const factor = vMag * vMag - MU_EARTH / rMag;
  const ex = (factor * rx - rv * vx) / MU_EARTH;
  const ey = (factor * ry - rv * vy) / MU_EARTH;
  const ez = (factor * rz - rv * vz) / MU_EARTH;
  const eccentricity = Math.hypot(ex, ey, ez);

  let argPerigee = 0;
  if (nMag > 1e-12 && eccentricity > 1e-12) {
    argPerigee = Math.acos(clamp((nx * ex + ny * ey) / (nMag * eccentricity), -1, 1));
    if (ez < 0) argPerigee = 2 * Math.PI - argPerigee;
  } else if (eccentricity > 1e-12) {
    argPerigee = Math.atan2(ey, ex);
  }

  let trueAnomaly = 0;
  if (eccentricity > 1e-12) {
    trueAnomaly = Math.acos(clamp((ex * rx + ey * ry + ez * rz) / (eccentricity * rMag), -1, 1));
    if (rv < 0) trueAnomaly = 2 * Math.PI - trueAnomaly;
  } else if (nMag > 1e-12) {
    trueAnomaly = Math.acos(clamp((nx * rx + ny * ry) / (nMag * rMag), -1, 1));
    if (rz < 0) trueAnomaly = 2 * Math.PI - trueAnomaly;
  }

  const energy = vMag * vMag / 2 - MU_EARTH / rMag;
  const semiMajorAxis = -MU_EARTH / (2 * energy);

  return {
    semiMajorAxisKm: semiMajorAxis,
    eccentricity,
    inclinationDeg: inclination * RAD2DEG,
    raanDeg: wrapDegrees(raan * RAD2DEG),
    argPerigeeDeg: wrapDegrees(argPerigee * RAD2DEG),
    trueAnomalyDeg: wrapDegrees(trueAnomaly * RAD2DEG),
  };
}

/** Convert classical elements to TEME Cartesian position+velocity. */
export function elementsToCartesian(el: ClassicalElements): { position: Vec3; velocity: Vec3 } {
  const a = el.semiMajorAxisKm;
  const e = el.eccentricity;
  const i = el.inclinationDeg * DEG2RAD;
  const raan = el.raanDeg * DEG2RAD;
  const argp = el.argPerigeeDeg * DEG2RAD;
  const nu = el.trueAnomalyDeg * DEG2RAD;

  const p = a * (1 - e * e);
  const r = p / (1 + e * Math.cos(nu));

  // Perifocal frame
  const xP = r * Math.cos(nu);
  const yP = r * Math.sin(nu);
  const sqrtMuP = Math.sqrt(MU_EARTH / p);
  const vxP = -sqrtMuP * Math.sin(nu);
  const vyP = sqrtMuP * (e + Math.cos(nu));

  const cosO = Math.cos(raan);
  const sinO = Math.sin(raan);
  const cosi = Math.cos(i);
  const sini = Math.sin(i);
  const cosw = Math.cos(argp);
  const sinw = Math.sin(argp);

  // Rotation matrix PQW -> TEME (perifocal to inertial)
  const R11 = cosO * cosw - sinO * sinw * cosi;
  const R12 = -cosO * sinw - sinO * cosw * cosi;
  const R21 = sinO * cosw + cosO * sinw * cosi;
  const R22 = -sinO * sinw + cosO * cosw * cosi;
  const R31 = sinw * sini;
  const R32 = cosw * sini;

  return {
    position: [
      R11 * xP + R12 * yP,
      R21 * xP + R22 * yP,
      R31 * xP + R32 * yP,
    ],
    velocity: [
      R11 * vxP + R12 * vyP,
      R21 * vxP + R22 * vyP,
      R31 * vxP + R32 * vyP,
    ],
  };
}

/** Solve Kepler's equation M = E - e sin(E) for E. */
export function solveKepler(M: number, e: number): number {
  let E = e < 0.8 ? M : Math.PI;
  for (let iter = 0; iter < 30; iter += 1) {
    const f = E - e * Math.sin(E) - M;
    const fp = 1 - e * Math.cos(E);
    const dE = -f / fp;
    E += dE;
    if (Math.abs(dE) < 1e-12) break;
  }
  return E;
}

function wrapRad(angle: number): number {
  return ((angle % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
}

/**
 * Kepler + J2 secular propagation (demo-level). Includes J2 secular drift
 * in RAAN and argument of perigee, and mean anomaly advance from mean motion.
 */
export function propagateKeplerJ2(base: ClassicalElements, dtSeconds: number): ClassicalElements {
  const a = base.semiMajorAxisKm;
  const e = base.eccentricity;
  const i = base.inclinationDeg * DEG2RAD;
  const n = Math.sqrt(MU_EARTH / (a * a * a)); // rad/s
  const p = a * (1 - e * e);
  const factor = (3 * J2 * RE_KM * RE_KM * n) / (2 * p * p);
  const raanDot = -factor * Math.cos(i);
  const argpDot = factor * (5 * Math.cos(i) * Math.cos(i) - 1) / 2;

  const raan = wrapRad(base.raanDeg * DEG2RAD + raanDot * dtSeconds);
  const argp = wrapRad(base.argPerigeeDeg * DEG2RAD + argpDot * dtSeconds);

  // Mean anomaly at base epoch: M0 = E0 - e sin(E0)
  const nu0 = base.trueAnomalyDeg * DEG2RAD;
  const E0 = 2 * Math.atan2(
    Math.sqrt(1 - e) * Math.sin(nu0 / 2),
    Math.sqrt(1 + e) * Math.cos(nu0 / 2),
  );
  const M0 = E0 - e * Math.sin(E0);
  const M = wrapRad(M0 + n * dtSeconds);
  const E = solveKepler(M, e);
  const nu = wrapRad(2 * Math.atan2(
    Math.sqrt(1 + e) * Math.sin(E / 2),
    Math.sqrt(1 - e) * Math.cos(E / 2),
  ));

  return {
    semiMajorAxisKm: a,
    eccentricity: e,
    inclinationDeg: base.inclinationDeg,
    raanDeg: raan * RAD2DEG,
    argPerigeeDeg: argp * RAD2DEG,
    trueAnomalyDeg: nu * RAD2DEG,
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
