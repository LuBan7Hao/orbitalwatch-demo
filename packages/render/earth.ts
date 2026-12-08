import * as THREE from 'three';
import { gmst } from '@core/frames';
import { gmstToSceneRotation, KM_TO_SCENE } from './config';
import { RE_KM } from '@core/constants';

export class Earth {
  readonly mesh: THREE.Mesh;
  private textureLoaded = false;

  constructor() {
    const geometry = new THREE.SphereGeometry(RE_KM * KM_TO_SCENE, 64, 48);
    const material = new THREE.MeshPhongMaterial({
      color: 0x3d6fa8,
      shininess: 12,
      specular: 0x333333,
    });
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.name = 'earth';

    const loader = new THREE.TextureLoader();
    loader.load(
      '/textures/earth/earth.jpg',
      (texture) => {
        material.map = texture;
        material.needsUpdate = true;
        this.textureLoaded = true;
      },
      undefined,
      () => {
        // Texture is optional: keep the flat-color fallback for offline demos.
      },
    );
  }

  /** Rotate by GMST so TEME positions stay aligned with the surface. */
  update(epoch: string): void {
    this.mesh.rotation.y = gmstToSceneRotation(gmst(epoch));
  }

  isTextureLoaded(): boolean {
    return this.textureLoaded;
  }
}
