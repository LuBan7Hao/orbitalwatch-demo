import * as THREE from 'three';
import type { ClassicalElements, Vec3 } from '@contracts/index';
import { elementsToCartesian } from '@core/elements';
import { kmToScene } from './config';

/** Samples a sampled trajectory (provided by the sim layer) into a line. */
export class OrbitLine {
  readonly line: THREE.Line;
  private material: THREE.LineBasicMaterial;

  constructor(color = 0x53b9ff) {
    this.material = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.9 });
    this.line = new THREE.Line(new THREE.BufferGeometry(), this.material);
    this.line.name = 'orbit-line';
  }

  /** Update from sampled TEME positions (km) supplied by the simulation. */
  setFromSamples(samples: readonly Vec3[]): void {
    const points = samples.map((s) => {
      const [x, y, z] = kmToScene(s);
      return new THREE.Vector3(x, y, z);
    });
    this.line.geometry.dispose();
    this.line.geometry = new THREE.BufferGeometry().setFromPoints(points);
  }

  /** Convenience: sample classical elements by true anomaly (used for transfer orbit). */
  setFromElements(el: ClassicalElements, samples = 180): void {
    const points: THREE.Vector3[] = [];
    for (let i = 0; i <= samples; i += 1) {
      const nu = (i / samples) * 360;
      const { position } = elementsToCartesian({ ...el, trueAnomalyDeg: nu });
      const [x, y, z] = kmToScene(position);
      points.push(new THREE.Vector3(x, y, z));
    }
    this.line.geometry.dispose();
    this.line.geometry = new THREE.BufferGeometry().setFromPoints(points);
  }

  setVisible(visible: boolean): void {
    this.line.visible = visible;
  }
}
