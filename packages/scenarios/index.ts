import type { ScenarioDescriptor } from '@contracts/index';
import { ISS_LEO } from './iss-leo';
import { GEO_COMSAT } from './geo-comsat';
import { POLAR_SSO } from './polar-sso';

export { ISS_LEO, GEO_COMSAT, POLAR_SSO };

/** Declarative catalogue of loadable demo scenarios. */
export const SCENARIOS: readonly ScenarioDescriptor[] = [ISS_LEO, GEO_COMSAT, POLAR_SSO];

export function getScenario(id: string): ScenarioDescriptor | undefined {
  return SCENARIOS.find((s) => s.id === id);
}

export function defaultScenario(): ScenarioDescriptor {
  return SCENARIOS[0];
}
