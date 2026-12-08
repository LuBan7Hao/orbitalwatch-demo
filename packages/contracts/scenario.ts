import type { ManeuverKind } from './maneuver';

export interface ScenarioDescriptor {
  id: string;
  name: string;
  tle: readonly [string, string];
  initialEpoch: string;
  cameraViewpoint: string;
  talkingPoints: readonly string[];
  recommendedManeuver: ManeuverKind;
  dryMassKg: number;
  initialPropellantKg: number;
}
