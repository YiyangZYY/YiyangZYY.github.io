/*
A strip of cells between the two dancers, and the shader that stretches it.

It is shaped in the picture's own axes (right, up, near) around the robot. The
vertex shader then moves the far end over to where the person stands.
*/

import { BufferAttribute, BufferGeometry } from "three";

/**
 * A strip of small cells between the robot and the person, shaped anew every frame
 *
 * uv.x runs from the robot (0) to the person (1), uv.y across the strip.
 */
export class SheetGeometry extends BufferGeometry {
  private readonly length: number;
  private readonly width: number;

  /**
   * @param length number of cells along the strip
   * @param width number of cells across it
   */
  public constructor(length: number, width: number) {
    super();
    this.length = length;
    this.width = width;
    this.setAttribute("position", new BufferAttribute(new Float32Array((length + 1) * (width + 1) * 3), 3));
    this.setAttribute("uv", new BufferAttribute(this.createUv(), 2));
    this.setIndex(this.createFaces());
  }

  /**
   * Moves every corner
   * @param place writes the position of a corner, given `along` (0 to 1) and `across` (-1 to 1)
   */
  public shape(place: (along: number, across: number, target: Float32Array, offset: number) => void): void {
    const positions = this.getAttribute("position");
    let offset = 0;
    for (let i = 0; i <= this.length; i++) {
      for (let j = 0; j <= this.width; j++) {
        place(i / this.length, (j / this.width) * 2 - 1, positions.array as Float32Array, offset);
        offset += 3;
      }
    }
    positions.needsUpdate = true;
  }

  private createUv(): Float32Array {
    const uv: number[] = [];
    for (let i = 0; i <= this.length; i++) {
      for (let j = 0; j <= this.width; j++) uv.push(i / this.length, j / this.width);
    }
    return new Float32Array(uv);
  }

  private createFaces(): number[] {
    const faces: number[] = [];
    const rowSize = this.width + 1;
    for (let i = 0; i < this.length; i++) {
      for (let j = 0; j < this.width; j++) {
        const corner = i * rowSize + j;
        faces.push(corner, corner + 1, corner + rowSize);
        faces.push(corner + 1, corner + rowSize + 1, corner + rowSize);
      }
    }
    return faces;
  }
}

/** Vertex shader for a sheet: `gap` moves its far end over to where the person stands in the picture */
export const sheetVertexShader = `
  uniform float gap;
  varying vec2 spot;

  void main() {
    spot = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_Position.x -= gap * smoothstep(0.0, 1.0, uv.x) * gl_Position.w;
  }`;
