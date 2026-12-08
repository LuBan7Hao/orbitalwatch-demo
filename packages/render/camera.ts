import type { SceneManager } from './scene';

export type CameraPreset = 'overview' | 'topDown' | 'followSatellite';

const PRESETS: Record<CameraPreset, [number, number, number]> = {
  overview: [18, 12, 22],
  topDown: [0, 32, 0.01],
  followSatellite: [9, 6, 11],
};

/** Applies camera presets and scenario viewpoints. Mouse orbit/zoom via OrbitControls-like math. */
export class CameraRig {
  private readonly scene: SceneManager;
  private yaw = 0;
  private pitch = 0.5;

  constructor(scene: SceneManager) {
    this.scene = scene;
    this.applyPreset('overview');
  }

  applyPreset(preset: string): void {
    const key = (preset in PRESETS ? preset : 'overview') as CameraPreset;
    const [x, y, z] = PRESETS[key];
    this.scene.camera.position.set(x, y, z);
    this.scene.camera.lookAt(0, 0, 0);
  }

  applyScenarioViewpoint(viewpoint: string): void {
    this.applyPreset(viewpoint);
  }

  /** Orbit the camera around the Earth using pointer deltas. */
  orbit(deltaX: number, deltaY: number): void {
    const radius = this.scene.camera.position.length();
    this.yaw += deltaX * 0.005;
    this.pitch = Math.max(-1.4, Math.min(1.4, this.pitch + deltaY * 0.005));
    const y = radius * Math.sin(this.pitch);
    const r = radius * Math.cos(this.pitch);
    this.scene.camera.position.set(r * Math.sin(this.yaw), y, r * Math.cos(this.yaw));
    this.scene.camera.lookAt(0, 0, 0);
  }

  zoom(delta: number): void {
    const pos = this.scene.camera.position;
    const factor = Math.exp(delta * 0.001);
    pos.multiplyScalar(factor);
    pos.clampLength(8, 400);
  }
}
