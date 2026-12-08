import type { TelemetrySnapshot } from '@contracts/index';
import type { Simulation } from '@sim/simulation';
import { SceneManager } from './scene';
import { Earth } from './earth';
import { SatelliteModel } from './satellite';
import { OrbitLine } from './orbit-line';
import { BurnArc } from './burn-arc';
import { CameraRig } from './camera';

/** Renderer facade: consumes simulation data only; performs no orbital mechanics. */
export class RenderView {
  readonly sceneManager: SceneManager;
  readonly cameraRig: CameraRig;
  private readonly earth = new Earth();
  private readonly satellite = new SatelliteModel();
  private readonly orbitLine = new OrbitLine();
  private readonly burnArc = new BurnArc();
  private dragging = false;
  private lastPointer = { x: 0, y: 0 };

  constructor(container: HTMLElement) {
    this.sceneManager = new SceneManager(container);
    this.cameraRig = new CameraRig(this.sceneManager);
    this.sceneManager.scene.add(
      this.earth.mesh,
      this.satellite.group,
      this.orbitLine.line,
      this.burnArc.object,
    );
    this.bindInteraction(container);
  }

  private bindInteraction(container: HTMLElement): void {
    const canvas = this.sceneManager.renderer.domElement;
    canvas.addEventListener('pointerdown', (e) => {
      this.dragging = true;
      this.lastPointer = { x: e.clientX, y: e.clientY };
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!this.dragging) return;
      this.cameraRig.orbit(e.clientX - this.lastPointer.x, e.clientY - this.lastPointer.y);
      this.lastPointer = { x: e.clientX, y: e.clientY };
    });
    canvas.addEventListener('pointerup', () => { this.dragging = false; });
    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.cameraRig.zoom(e.deltaY);
    }, { passive: false });
    void container;
  }

  /** Update scene from a simulation snapshot and sampled data. */
  update(snapshot: TelemetrySnapshot, sim: Simulation): void {
    this.satellite.update(snapshot.state);
    this.earth.update(snapshot.clock.epoch);
    this.orbitLine.setFromSamples(sim.orbitSamples());

    const transfer = sim.transferSamples();
    const m = snapshot.activeManeuver;
    if (transfer && m?.transferOrbit) {
      this.burnArc.setTransfer(m.transferOrbit);
      this.burnArc.setVisible(true);
    } else {
      this.burnArc.setVisible(false);
    }
    this.sceneManager.render();
  }

  applyViewpoint(viewpoint: string): void {
    this.cameraRig.applyScenarioViewpoint(viewpoint);
  }

  dispose(): void {
    this.sceneManager.dispose();
  }
}
