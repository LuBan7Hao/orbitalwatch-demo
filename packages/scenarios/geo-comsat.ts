import type { ScenarioDescriptor } from '@contracts/index';

/** Geostationary communications satellite. Declarative data only. */
export const GEO_COMSAT: ScenarioDescriptor = {
  id: 'geo-comsat',
  name: 'GEO Comsat', // machine-readable fallback; UI renders via i18n key `scenario.geo-comsat`
  tle: [
    '1 41866U 16071A   24001.00000000 -.00000150  00000-0  00000-0 0  9994',
    '2 41866   0.0100  85.0000 0002000 250.0000 110.0000  1.00270000 29003',
  ],
  initialEpoch: '2024-01-01T00:00:00.000Z',
  cameraViewpoint: 'topDown',
  talkingPoints: [
    'GEO: semi-major axis ~42,164 km, period ~1 sidereal day (~1.0027 rev/day).',
    'Near-zero inclination and eccentricity keep the satellite over one longitude.',
    'Transfer and station-keeping here are illustrative; no real station-keeping is modeled.',
  ],
  recommendedManeuver: 'HOHMANN_RAISE',
  dryMassKg: 3000,
  initialPropellantKg: 800,
};
