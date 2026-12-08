import * as THREE from 'three';
import type { OrbitalState } from '@contracts/index';
import { kmToScene } from './config';

/** Simple satellite model: a bus with two solar panels. */
export class SatelliteModel {
  readonly group = new THREE.Group();

  constructor() {
    const bus = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.12, 0.12),
      new THREE.MeshPhongMaterial({ color: 0xd9dde6, shininess: 60 }),
    );
    this.group.add(bus);

    const panelGeom = new THREE.BoxGeometry(0.28, 0.008, 0.1);
    const panelMat = new THREE.MeshPhongMaterial({ color: 0x1b4f8a, shininess: 30 });
    const left = new THREE.Mesh(panelGeom, panelMat);
    left.position.x = -0.24;
    const right = new THREE.Mesh(panelGeom, panelMat);
    right.position.x = 0.24;
    this.group.add(left, right);

    // Small marker sphere so the satellite stays visible when zoomed out.
    const marker = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xffcf40 }),
    );
    this.group.add(marker);

    this.group.name = 'satellite';
  }

  /** Place the satellite from a propagated state; no mechanics computed here. */
  update(state: OrbitalState): void {
    const [x, y, z] = kmToScene(state.positionKm);
    this.group.position.set(x, y, z);
  }
}
