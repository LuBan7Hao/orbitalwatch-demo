import type { ClassicalElements } from '@contracts/index';
import { MU_EARTH, RE_KM, ISP_S, G0 } from './constants';

export interface HohmannResult {
  deltaV1KmS: number;
  deltaV2KmS: number;
  totalDeltaVKmS: number;
  transferOrbit: ClassicalElements;
  targetOrbit: ClassicalElements;
  flightTimeS: number;
  propellantKg: number;
}

/**
 * Compute a Hohmann transfer from a near-circular orbit to a higher circular orbit.
 * @param current current near-circular elements (eccentricity must be < 0.05)
 * @param targetAltitudeKm altitude of the target circular orbit above Earth equator
 * @param dryMassKg mass after propellant is expended
 * @param propellantAvailableKg propellant available (used for validation)
 */
export function hohmannRaise(
  current: ClassicalElements,
  targetAltitudeKm: number,
  dryMassKg: number,
  propellantAvailableKg: number,
): HohmannResult {
  if (current.eccentricity >= 0.05) {
    throw new Error(`Hohmann raise requires a near-circular orbit (e < 0.05), got e=${current.eccentricity}`);
  }
  if (!Number.isFinite(targetAltitudeKm) || targetAltitudeKm <= 0) {
    throw new Error(`invalid target altitude ${targetAltitudeKm} km`);
  }

  const r1 = current.semiMajorAxisKm;
  const r2 = RE_KM + targetAltitudeKm;
  if (r2 <= r1) {
    throw new Error(`target radius ${r2.toFixed(1)} km must exceed current semi-major axis ${r1.toFixed(1)} km`);
  }

  const v1 = Math.sqrt(MU_EARTH / r1);
  const v2 = Math.sqrt(MU_EARTH / r2);
  const aTransfer = (r1 + r2) / 2;
  const vPerigee = Math.sqrt(MU_EARTH * (2 / r1 - 1 / aTransfer));
  const vApogee = Math.sqrt(MU_EARTH * (2 / r2 - 1 / aTransfer));

  const deltaV1 = vPerigee - v1;
  const deltaV2 = v2 - vApogee;
  const totalDeltaV = deltaV1 + deltaV2;

  const flightTime = Math.PI * Math.sqrt(aTransfer * aTransfer * aTransfer / MU_EARTH);

  // Rocket equation (Isp in seconds, g0 in m/s^2; deltaV in km/s -> *1000)
  const initialMass = dryMassKg + propellantAvailableKg;
  const propellantUsed = initialMass * (1 - Math.exp(-(totalDeltaV * 1000) / (ISP_S * G0)));

  if (propellantUsed > propellantAvailableKg) {
    throw new Error(
      `insufficient propellant: need ${propellantUsed.toFixed(2)} kg, have ${propellantAvailableKg.toFixed(2)} kg`,
    );
  }

  const transferOrbit: ClassicalElements = {
    semiMajorAxisKm: aTransfer,
    eccentricity: (r2 - r1) / (r2 + r1),
    inclinationDeg: current.inclinationDeg,
    raanDeg: current.raanDeg,
    argPerigeeDeg: current.argPerigeeDeg,
    trueAnomalyDeg: 0,
  };
  const targetOrbit: ClassicalElements = {
    ...current,
    semiMajorAxisKm: r2,
    eccentricity: 0,
    trueAnomalyDeg: 180,
  };

  return {
    deltaV1KmS: deltaV1,
    deltaV2KmS: deltaV2,
    totalDeltaVKmS: totalDeltaV,
    transferOrbit,
    targetOrbit,
    flightTimeS: flightTime,
    propellantKg: propellantUsed,
  };
}
