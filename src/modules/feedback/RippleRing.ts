/*
A thin ring that spreads and fades: where the ball is hit, and around the watch.
*/

import { type Camera, DoubleSide, Mesh, MeshBasicMaterial, RingGeometry } from "three";
import { ACCENT_COLOR } from "@/setting";

interface RippleOptions {
  /** Seconds it takes to spread and fade */
  duration: number;
  /** Radius in metres at the beginning and at the end */
  startRadius: number;
  endRadius: number;
}

/** A thin ring that spreads, fades and always faces the camera */
export class RippleRing {
  public readonly mesh: Mesh<RingGeometry, MeshBasicMaterial>;

  private readonly options: RippleOptions;

  public constructor(options: RippleOptions) {
    this.options = options;
    const material = new MeshBasicMaterial({
      color: ACCENT_COLOR,
      transparent: true,
      depthWrite: false,
      side: DoubleSide
    });
    this.mesh = new Mesh(new RingGeometry(0.955, 1, 72), material);
    this.mesh.visible = false;
  }

  /** @param age seconds since the ring began to spread; it is hidden before and after its duration */
  public update(age: number, camera: Camera): void {
    const { duration, startRadius, endRadius } = this.options;
    this.mesh.visible = age > 0 && age < duration;
    if (!this.mesh.visible) return;

    const remaining = 1 - age / duration;
    this.mesh.scale.setScalar(startRadius + (endRadius - startRadius) * (1 - remaining ** 3));
    this.mesh.material.opacity = remaining ** 1.5;
    this.mesh.parent!.getWorldQuaternion(this.mesh.quaternion).invert().multiply(camera.quaternion);
  }

  public hide(): void {
    this.mesh.visible = false;
  }
}
