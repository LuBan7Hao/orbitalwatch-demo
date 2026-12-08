import type { ScenarioDescriptor } from '@contracts/index';

/** Low-Earth-orbit scenario using a published ISS-like TLE. Declarative data only. */
export const ISS_LEO: ScenarioDescriptor = {
  id: 'iss-leo',
  name: 'ISS — Low Earth Orbit', // machine-readable fallback; UI renders via i18n key `scenario.iss-leo`
  tle: [
    '1 25544U 98067A   24001.50000000  .00016717  00000-0  30172-3 0  9002',
    '2 25544  51.6400 208.9163 0006703 130.5360 325.0288 15.72125391563537',
  ],
  initialEpoch: '2024-01-01T12:00:00.000Z',
  cameraViewpoint: 'overview',
  talkingPoints: [
    'LEO at ~420 km: ~15.7 rev/day, period ~92 minutes.',
    'TEME position/velocity is shown; Earth rotates underneath via GMST.',
    'A Hohmann raise is demo-level: post-burn orbit is Kepler+J2, not a new TLE.',
  ],
  recommendedManeuver: 'HOHMANN_RAISE',
  dryMassKg: 420000,
  initialPropellantKg: 60000,
};
