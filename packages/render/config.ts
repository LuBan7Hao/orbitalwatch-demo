/** Scene units per kilometer. Earth radius ~= 6.378 scene units. */
export const KM_TO_SCENE = 1 / 1000;

/**
 * Map a TEME vector (z = north pole) to Three.js scene coordinates (y = up).
 * TEME (x, y, z) -> scene (x, z, -y) is a proper rotation preserving handedness.
 */
export function kmToScene(v: readonly [number, number, number]): [number, number, number] {
  return [v[0] * KM_TO_SCENE, v[2] * KM_TO_SCENE, -v[1] * KM_TO_SCENE];
}

/** GMST (radians about TEME z) maps to a scene-Y rotation of the same angle. */
export function gmstToSceneRotation(gmstRad: number): number {
  return gmstRad;
}
