import * as THREE from 'three';
import type { ClassicalElements } from '@contracts/index';
import { elementsToCartesian } from '@core/elements';
import { kmToScene } from './config';
import { OrbitLine } from './orbit-line';

/** Shows the transfer ellipse and a highlighted burn arc during a maneuver. */
export class BurnArc {
  readonly transferLine: OrbitLine;
  readonly arcLine: THREE.Line;
  private arcMaterial: THREE.LineBasicMaterial;
  private readonly group = new THREE.Group();

  constructor() {
    this.transferLine = new OrbitLine(0xff8c42);
    this.arcMaterial = new THREE.LineBasicMaterial({ color: 0xff3b30, linewidth: 3 });
    this.arcLine = new THREE.Line(new THREE.BufferGeometry(), this.arcMaterial);
    this.group.add(this.transferLine.line, this.arcLine);
    this.setVisible(false);
  }

  get object(): THREE.Group {
    return this.group;
  }

  /** Configure from the maneuver's transfer orbit; the arc is around perigee. */
  setTransfer(el: ClassicalElements): void {
    this.transferLine.setFromElements(el);
    const points: THREE.Vector3[] = [];
    for (let i = 0; i <= 24; i += 1) {
      const nu = -20 + (i / 24) * 40;
      const { position } = elementsToCartesian({ ...el, trueAnomalyDeg: nu });
      const [x, y, z] = kmToScene(position);
      points.push(new THREE.Vector3(x, y, z));
    }
    this.arcLine.geometry.dispose();
    this.arcLine.geometry = new THREE.BufferGeometry().setFromPoints(points);
  }

  setVisible(visible: boolean): void {
    this.group.visible = visible;
  }
}
