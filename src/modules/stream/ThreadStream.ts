/*
The movement on its way from the person to the robot: a sheet of fine threads for each hand.
*/

import { Color, DoubleSide, Group, type IUniform, Mesh, ShaderMaterial, Vector3 } from "three";
import { ACCENT_COLOR, type Palette, ROBOT_DELAY } from "@/setting";
import { SheetGeometry, sheetVertexShader } from "@/utils/SheetGeometry";
import type { HandTrack } from "./HandTrack";

interface Sheet {
  track: HandTrack;
  geometry: SheetGeometry;
}

/**
 * The movement on its way from the person to the robot: a sheet of fine threads for each hand
 *
 * Each sheet takes its shape from where that hand has been, loosened into slow waves,
 * and fades out before it reaches either body.
 */
export class ThreadStream {
  /** In the picture's own axes: right, up, near */
  public readonly group = new Group();

  private readonly period: number;
  private readonly sheets: Sheet[];
  private readonly uniforms: Record<string, IUniform>;
  private readonly handPosition = new Vector3();

  /**
   * @param tracks path of each hand, in the picture's own axes
   * @param period length of the round in seconds
   * @param palette colours of the page
   */
  public constructor(tracks: HandTrack[], period: number, palette: Palette) {
    this.period = period;
    this.uniforms = {
      robotColor: { value: new Color(ACCENT_COLOR) },
      personColor: { value: new Color(palette.threadAtPerson) },
      strength: { value: 0 },
      gap: { value: 0 },
      turn: { value: 0 }
    };
    this.sheets = tracks.map((track, index) => ({ track, geometry: this.addSheet(index) }));
  }

  /**
   * Shows the threads as they are at a moment
   * @param time seconds into the round
   * @param strength 0 invisible, 1 full
   * @param gap how far apart the two stand, where 2 is the width of the picture
   */
  public update(time: number, strength: number, gap: number): void {
    this.group.visible = strength > 0.002;
    if (!this.group.visible) return;

    this.uniforms.strength.value = strength;
    this.uniforms.gap.value = gap;
    this.uniforms.turn.value = time / this.period;
    this.sheets.forEach((sheet, index) => this.shapeSheet(sheet, index, time));
  }

  private shapeSheet({ track, geometry }: Sheet, index: number, time: number): void {
    const phase = (time / this.period) * Math.PI * 2;
    const hand = this.handPosition;

    geometry.shape((along, across, target, offset) => {
      const middle = Math.sin(Math.PI * along);
      const slowWave = 0.1 * Math.sin(along * 5.5 + phase * 3 + index * 2.4);
      const quickWave = 0.05 * Math.sin(along * 9 + phase * 5 + index);
      const lift = middle * middle * (slowWave + quickWave);
      const twist = along * 3.4 + 0.9 * Math.sin(phase * 2 + index * 1.7 + along * 2) + index * 1.3;
      const spread = across * (0.015 + 0.125 * middle);

      track.read(time + ROBOT_DELAY * along + across * 0.13, hand);
      target[offset] = hand.x + spread * 0.25;
      target[offset + 1] = hand.y + lift + spread * Math.cos(twist);
      target[offset + 2] = hand.z + spread * Math.sin(twist);
    });
  }

  private addSheet(index: number): SheetGeometry {
    const geometry = new SheetGeometry(110, 14);
    const mesh = new Mesh(geometry, this.createMaterial(index * 31.7));
    mesh.frustumCulled = false;
    this.group.add(mesh);
    return geometry;
  }

  private createMaterial(seed: number): ShaderMaterial {
    return new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      uniforms: { ...this.uniforms, seed: { value: seed } },
      vertexShader: sheetVertexShader,
      fragmentShader: `
        uniform vec3 robotColor;
        uniform vec3 personColor;
        uniform float strength;
        uniform float turn;
        uniform float seed;
        varying vec2 spot;

        float hash(float n) { return fract(sin(n * 12.9898 + seed) * 43758.5453); }

        float drawThread(float x) {
          float pixel = fwidth(x);
          float thread = 1.0 - smoothstep(0.0, 1.0, (abs(fract(x) - 0.5) - 0.02) / max(pixel, 0.001));
          // Too fine to draw one by one
          return mix(thread, 0.3, smoothstep(0.35, 0.9, pixel));
        }

        // A glint that runs along each thread at its own speed
        float drawGlint(float id) {
          float speed = floor(4.0 + 4.0 * hash(id + 7.0));
          float rush = fract(spot.x * (0.7 + 0.5 * hash(id)) + turn * speed + hash(id + 3.0));
          return smoothstep(0.45, 0.95, rush) * (1.0 - smoothstep(0.95, 1.0, rush));
        }

        void main() {
          float x = spot.y * 18.0;
          float id = floor(x);
          float body = 0.07 + drawThread(x) * (0.3 + 0.35 * hash(id + 11.0) + 0.5 * drawGlint(id));
          float ends = smoothstep(0.02, 0.2, spot.x) * smoothstep(0.02, 0.24, 1.0 - spot.x);
          float sides = smoothstep(0.0, 0.22, spot.y) * smoothstep(0.0, 0.22, 1.0 - spot.y);
          vec3 color = mix(robotColor, personColor, smoothstep(0.35, 0.95, spot.x));
          gl_FragColor = vec4(color, body * ends * (0.35 + 0.65 * sides) * strength);
          #include <colorspace_fragment>
        }`
    });
  }
}
