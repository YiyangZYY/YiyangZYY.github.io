/*
The touch on its way back from the robot to the person: one bright thread.
*/

import { Color, DoubleSide, Mesh, ShaderMaterial, Vector3 } from "three";
import type { Palette } from "@/setting";
import { SheetGeometry, sheetVertexShader } from "@/utils/SheetGeometry";

/** How high the thread arches between the two, in metres */
const ARCH = 0.2;

/** Trips after which the tail, too, has arrived */
const TRIPS_UNTIL_GONE = 1.75;

/** The bright thread that carries a touch from the robot back to the person */
export class PulseThread {
  /** In the picture's own axes: right, up, near */
  public readonly mesh: Mesh<SheetGeometry, ShaderMaterial>;

  private readonly point = new Vector3();

  public constructor(palette: Palette) {
    this.mesh = new Mesh(new SheetGeometry(90, 8), createPulseMaterial(palette.pulse));
    this.mesh.frustumCulled = false;
  }

  /**
   * Shows the pulse on its way
   * @param progress 0 when it leaves the robot, 1 when its head reaches the person
   * @param from where the robot was touched
   * @param to where the person feels it
   * @param gap how far apart the two stand, where 2 is the width of the picture
   */
  public update(progress: number, from: Vector3, to: Vector3, gap: number): void {
    this.mesh.visible = progress > 0 && progress < TRIPS_UNTIL_GONE;
    if (!this.mesh.visible) return;

    this.mesh.material.uniforms.head.value = progress;
    this.mesh.material.uniforms.gap.value = gap;
    this.mesh.geometry.shape((along, across, target, offset) => {
      const middle = Math.sin(Math.PI * along);
      const halfWidth = 0.008 + 0.03 * middle;
      this.point.copy(from).lerp(to, along);
      this.point.y += ARCH * middle + across * halfWidth;
      this.point.toArray(target, offset);
    });
  }

  public hide(): void {
    this.mesh.visible = false;
  }
}

function createPulseMaterial(color: string): ShaderMaterial {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    uniforms: { gap: { value: 0 }, head: { value: 0 }, color: { value: new Color(color) } },
    vertexShader: sheetVertexShader,
    fragmentShader: `
      uniform float head;
      uniform vec3 color;
      varying vec2 spot;

      void main() {
        float tail = smoothstep(head - 0.95, head - 0.05, spot.x) * (1.0 - smoothstep(head - 0.06, head, spot.x));
        float side = abs(spot.y - 0.5) * 2.0;
        float core = 1.0 - smoothstep(0.12, 0.3, side);
        float strands = 1.0 - smoothstep(0.25, 0.5, abs(fract(spot.y * 5.0) - 0.5));
        strands *= 1.0 - smoothstep(0.6, 1.0, side);
        float alpha = tail * tail * (core + 0.4 * strands + 0.12 * (1.0 - side));
        gl_FragColor = vec4(color, clamp(alpha, 0.0, 1.0));
        #include <colorspace_fragment>
      }`
  });
}
