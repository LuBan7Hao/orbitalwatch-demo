import type { ScenarioDescriptor } from '@contracts/index';

/** Optional polar / sun-synchronous LEO scenario. Declarative data only. */
export const POLAR_SSO: ScenarioDescriptor = {
  id: 'polar-sso',
  name: 'Polar / SSO Earth Observer', // machine-readable fallback; UI renders via i18n key `scenario.polar-sso`
  tle: [
    '1 40053U 14033A   24001.00000000  .00000000  00000-0  00000-0 0  9990',
    '2 40053  98.7000 200.0000 0012000  90.0000 270.0000 14.20000000 35006',
  ],
  initialEpoch: '2024-01-01T00:00:00.000Z',
  cameraViewpoint: 'followSatellite',
  talkingPoints: [
    'Sun-synchronous orbit: ~98.7° inclination, precession matches Earth’s orbit around the Sun.',
    'Near-polar ground tracks revisit most of the globe over multiple days.',
    'Only secular J2 drift is modeled — full SSO precession is approximate.',
  ],
  recommendedManeuver: 'HOHMANN_RAISE',
  dryMassKg: 1800,
  initialPropellantKg: 300,
};
