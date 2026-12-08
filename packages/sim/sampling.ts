import type { ClassicalElements, Vec3 } from '@contracts/index';
import { elementsToCartesian, propagateKeplerJ2 } from '@core/elements';

/** Sample a trajectory from classical elements by true anomaly (TEME positions in km). */
export function sampleElements(el: ClassicalElements, count = 180): Vec3[] {
  const samples: Vec3[] = [];
  for (let i = 0; i <= count; i += 1) {
    const nu = (i / count) * 360;
    const { position } = elementsToCartesian({ ...el, trueAnomalyDeg: nu });
    samples.push(position);
  }
  return samples;
}

/** Sample a Kepler+J2 trajectory over one orbital period from a base epoch. */
export function sampleKeplerJ2(el: ClassicalElements, epoch: string, count = 180): Vec3[] {
  const period = 2 * Math.PI * Math.sqrt(el.semiMajorAxisKm ** 3 / 398600.4418);
  const samples: Vec3[] = [];
  for (let i = 0; i <= count; i += 1) {
    const dt = (i / count) * period;
    const advanced = propagateKeplerJ2(el, dt);
    const { position } = elementsToCartesian(advanced);
    samples.push(position);
  }
  void epoch; // epoch is informational; propagation is relative to base elements.
  return samples;
}
