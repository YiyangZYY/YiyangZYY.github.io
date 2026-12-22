/*
The body as a cloud of points.

The points follow the segments of the body in the vertex shader. The same shader
lets them drift apart in mid-leap, and spreads a touch over the skin.
*/

import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  type IUniform,
  Matrix4,
  Points,
  Quaternion,
  ShaderMaterial,
  Vector3
} from "three";
import { ACCENT_COLOR, type Palette } from "@/setting";
import { type PersonData, SEGMENTS_PER_POINT } from "./parsePersonData";

/** Segment the points drift away from when the person comes apart */
const CHEST = 2;

interface BodyUniforms extends Record<string, IUniform> {
  segments: IUniform<Matrix4[]>;
  centre: IUniform<Vector3>;
  /** Size of a point one metre away, in pixels */
  pointSize: IUniform<number>;
  /** How far the points have drifted apart, 0 to 1 */
  openness: IUniform<number>;
  /** Where a touch is felt on the body at rest, and for how many seconds; negative while there is none */
  touchPoint: IUniform<Vector3>;
  touchAge: IUniform<number>;
  skinColor: IUniform<Color>;
  touchColor: IUniform<Color>;
}

/** The person's body, drawn as points that follow the recorded dance */
export class PersonBody {
  public readonly group = new Group();

  private readonly data: PersonData;
  private readonly uniforms: BodyUniforms;

  private readonly position = new Vector3();
  private readonly nextPosition = new Vector3();
  private readonly pivot = new Vector3();
  private readonly rotation = new Quaternion();
  private readonly nextRotation = new Quaternion();
  private readonly toOrigin = new Matrix4();

  public constructor(data: PersonData, palette: Palette) {
    this.data = data;
    this.uniforms = {
      segments: { value: Array.from({ length: data.segmentCount }, () => new Matrix4()) },
      centre: { value: new Vector3() },
      pointSize: { value: 1 },
      openness: { value: 0 },
      touchPoint: { value: new Vector3() },
      touchAge: { value: -1 },
      skinColor: { value: new Color(palette.skin) },
      touchColor: { value: new Color(ACCENT_COLOR) }
    };

    const geometry = this.createGeometry();
    // First a hidden solid body, so an arm in front hides the points behind it
    this.addPoints(geometry, this.createHiddenMaterial(), -2);
    this.addPoints(geometry, this.createSkinMaterial(), -1);
  }

  /** Middle of the chest in the pose of the moment */
  public get centre(): Vector3 {
    return this.uniforms.centre.value;
  }

  /** Movement of a segment from the body at rest to the pose of the moment */
  public segmentMatrix(segment: number): Matrix4 {
    return this.uniforms.segments.value[segment];
  }

  /** The point a segment turns about on the body at rest */
  public readPivot(segment: number, target: Vector3): Vector3 {
    return target.fromArray(this.data.pivots, segment * 3);
  }

  public setPointSize(pixels: number): void {
    this.uniforms.pointSize.value = pixels;
  }

  public setOpenness(openness: number): void {
    this.uniforms.openness.value = openness;
  }

  public setTouchPoint(point: Vector3): void {
    this.uniforms.touchPoint.value.copy(point);
  }

  /** Seconds since the touch was felt, negative before that */
  public setTouchAge(seconds: number): void {
    this.uniforms.touchAge.value = seconds;
  }

  /**
   * Poses the body
   * @param frame frame of the recording, with its fraction
   * @param blend how far the pose has blended back to the first frame, 0 to 1
   * @param loopRotation how the dancer has turned by the end of a round
   */
  public pose(frame: number, blend: number, loopRotation: Quaternion): void {
    const row = Math.min(this.data.frameCount - 2, Math.floor(frame));
    for (let segment = 0; segment < this.data.segmentCount; segment++) {
      this.readSegment(segment, row, frame - row);
      if (blend) this.blendToFirstFrame(segment, blend, loopRotation);

      this.toOrigin.makeTranslation(this.readPivot(segment, this.pivot).negate());
      this.segmentMatrix(segment)
        .makeRotationFromQuaternion(this.rotation)
        .setPosition(this.position)
        .multiply(this.toOrigin);
    }
    this.readPivot(CHEST, this.centre).applyMatrix4(this.segmentMatrix(CHEST));
  }

  private readSegment(segment: number, row: number, fraction: number): void {
    const { segmentCount, segmentPositions, segmentRotations } = this.data;
    const current = row * segmentCount + segment;
    const next = current + segmentCount;

    this.nextPosition.fromArray(segmentPositions, next * 3);
    this.position.fromArray(segmentPositions, current * 3).lerp(this.nextPosition, fraction);
    this.nextRotation.fromArray(segmentRotations, next * 4);
    this.rotation.fromArray(segmentRotations, current * 4).slerp(this.nextRotation, fraction);
  }

  private blendToFirstFrame(segment: number, blend: number, loopRotation: Quaternion): void {
    this.nextPosition.fromArray(this.data.segmentPositions, segment * 3).applyQuaternion(loopRotation);
    this.position.lerp(this.nextPosition, blend);
    this.nextRotation.fromArray(this.data.segmentRotations, segment * 4).premultiply(loopRotation);
    this.rotation.slerp(this.nextRotation, blend);
  }

  private addPoints(geometry: BufferGeometry, material: ShaderMaterial, renderOrder: number): void {
    const points = new Points(geometry, material);
    points.renderOrder = renderOrder;
    points.frustumCulled = false;
    this.group.add(points);
  }

  private createGeometry(): BufferGeometry {
    const { positions, normals, owners, weights } = this.data;
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(positions, 3));
    geometry.setAttribute("normal", new BufferAttribute(normals, 3));
    geometry.setAttribute("ownersA", this.takeThree(owners, 0, 1));
    geometry.setAttribute("ownersB", this.takeThree(owners, 3, 1));
    geometry.setAttribute("weightsA", this.takeThree(weights, 0, 255));
    geometry.setAttribute("weightsB", this.takeThree(weights, 3, 255));
    return geometry;
  }

  /** Three of the six values every point has, from `start` on, divided by `scale` */
  private takeThree(values: Uint8Array, start: number, scale: number): BufferAttribute {
    const taken = new Float32Array(this.data.pointCount * 3);
    for (let point = 0; point < this.data.pointCount; point++) {
      for (let k = 0; k < 3; k++) {
        taken[point * 3 + k] = values[point * SEGMENTS_PER_POINT + start + k] / scale;
      }
    }
    return new BufferAttribute(taken, 3);
  }

  /** Large points pushed back a little that only fill the depth buffer */
  private createHiddenMaterial(): ShaderMaterial {
    return new ShaderMaterial({
      uniforms: this.uniforms,
      colorWrite: false,
      vertexShader: this.createVertexShader("3.0", "0.022"),
      fragmentShader: `
        uniform float openness;
        varying float facing;

        void main() {
          if (openness > 0.02 || facing < 0.0) discard;
          if (length(gl_PointCoord - 0.5) > 0.5) discard;
          gl_FragColor = vec4(0.0);
        }`
    });
  }

  private createSkinMaterial(): ShaderMaterial {
    return new ShaderMaterial({
      uniforms: this.uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: this.createVertexShader("(1.0 + 0.35 * edge + 0.5 * touch)", "0.0"),
      fragmentShader: `
        uniform vec3 skinColor;
        uniform vec3 touchColor;
        varying float edge;
        varying float facing;
        varying float touch;

        void main() {
          float radius = length(gl_PointCoord - 0.5);
          if (facing < 0.0 || radius > 0.5) discard;

          vec3 color = mix(skinColor, touchColor, smoothstep(0.08, 0.5, touch));
          float alpha = mix(0.5 + 0.5 * edge, 1.0, touch) * (1.0 - smoothstep(0.38, 0.5, radius));
          gl_FragColor = vec4(color, alpha);
          #include <colorspace_fragment>
        }`
    });
  }

  /**
   * @param sizeFactor GLSL that scales a point
   * @param setBack GLSL for how many metres a point is moved away from the camera
   */
  private createVertexShader(sizeFactor: string, setBack: string): string {
    return `
      uniform mat4 segments[${this.data.segmentCount}];
      uniform vec3 centre;
      uniform float pointSize;
      uniform float openness;
      uniform vec3 touchPoint;
      uniform float touchAge;
      attribute vec3 ownersA;
      attribute vec3 ownersB;
      attribute vec3 weightsA;
      attribute vec3 weightsB;
      varying float edge;
      varying float facing;
      varying float touch;

      float hash(float n) { return fract(sin(n) * 43758.5453); }

      mat4 blendSegments() {
        mat4 blended = segments[int(ownersA.x)] * weightsA.x
          + segments[int(ownersA.y)] * weightsA.y
          + segments[int(ownersA.z)] * weightsA.z
          + segments[int(ownersB.x)] * weightsB.x
          + segments[int(ownersB.y)] * weightsB.y
          + segments[int(ownersB.z)] * weightsB.z;
        return blended / blended[3][3];
      }

      // Two waves that spread over the skin from where the touch was felt, measured on the body at rest
      float feelTouch() {
        float reach = distance(position, touchPoint);
        float sameSide = smoothstep(-0.01, 0.03, position.y * sign(touchPoint.y)) * step(0.0, touchAge);
        float first = exp(-pow((reach - 1.05 * touchAge) / 0.06, 2.0));
        float second = 0.6 * exp(-pow((reach - 1.05 * (touchAge - 0.2)) / 0.05, 2.0)) * step(0.2, touchAge);
        float waves = (first + second) * exp(-1.3 * reach) * (1.0 - smoothstep(0.65, 1.05, touchAge));
        float glow = exp(-reach * reach / 0.009) * exp(-2.6 * touchAge);
        return sameSide * clamp(waves + glow, 0.0, 1.0);
      }

      void main() {
        mat4 segment = blendSegments();
        vec4 place = segment * vec4(position, 1.0);
        vec3 outward = normalize(mat3(segment) * normal);

        float id = float(gl_VertexID);
        vec3 stray = vec3(hash(id), hash(id + 17.3), hash(id + 41.7)) - 0.5;
        vec3 drift = (place.xyz - centre) * (0.06 + 0.2 * hash(id + 5.1));
        place.xyz += openness * (drift + outward * 0.12 * hash(id + 9.9) + stray * 0.11);

        touch = feelTouch();
        place.xyz += touch * (outward * 0.02 + stray * 0.006);

        vec4 seen = modelViewMatrix * place;
        facing = dot(normalize(normalMatrix * outward), normalize(-seen.xyz)) + openness;
        edge = 1.0 - clamp(facing, 0.0, 1.0);
        gl_PointSize = pointSize / -seen.z * ${sizeFactor};
        seen.z -= ${setBack};
        gl_Position = projectionMatrix * seen;
      }`;
  }
}
