/*
What the person wears: smart glasses whose lens lights up while the ball is in
sight, and a watch that vibrates when the kick is felt.

The parts of public/dancer/gear.glb are already in place on the body at rest,
so each item only has to follow one segment of the body.
*/

import {
  BufferAttribute,
  type BufferGeometry,
  DoubleSide,
  Group,
  type Material,
  Mesh,
  MeshStandardMaterial,
  type Object3D,
  ShaderMaterial,
  Vector3
} from "three";
import { ACCENT_COLOR, type Palette } from "@/setting";
import { bakeGeometry } from "@/utils/bakeGeometry";
import { findMeshes } from "@/utils/findMeshes";

/** Folds sharper than this, in radians, stay sharp */
const CREASE_ANGLE = 0.7;

/**
 * Something the person wears, made of the parts of public/dancer/gear.glb whose names begin alike
 *
 * The parts are already in place on the body at rest, so the item only follows a segment of the body.
 */
export class WornItem {
  /** Segment of the body the item is fixed to */
  public readonly segment: number;
  public readonly holder = new Group();

  /** Moves and shakes inside the holder */
  protected readonly parts = new Group();

  /**
   * @param gear the model that holds everything the person wears
   * @param segment segment of the body the item is fixed to
   * @param materials material for each part, by its name in the model
   */
  public constructor(gear: Object3D, segment: number, materials: Record<string, Material>) {
    this.segment = segment;
    this.holder.matrixAutoUpdate = false;
    this.holder.add(this.parts);

    gear.updateMatrixWorld(true);
    for (const part of findMeshes(gear)) {
      if (!(part.name in materials)) continue;
      const mesh = new Mesh(bakeGeometry(part, CREASE_ANGLE), materials[part.name]);
      mesh.name = part.name;
      this.parts.add(mesh);
    }
  }

  protected findPart(name: string): Mesh {
    return this.parts.getObjectByName(name) as Mesh;
  }
}

function createSolidMaterial(color: string, roughness: number, metalness: number): MeshStandardMaterial {
  return new MeshStandardMaterial({ color, roughness, metalness });
}

function createLensMaterial(color: string, glow: string): MeshStandardMaterial {
  const material = createSolidMaterial(color, 0.12, 0.85);
  material.emissive.set(glow);
  material.emissiveIntensity = 0;
  material.side = DoubleSide;
  return material;
}

const HEAD = 6;

/** Glasses whose lens lights up while the person sees the robot's ball */
export class SmartGlasses extends WornItem {
  private readonly lens: MeshStandardMaterial;

  public constructor(gear: Object3D, palette: Palette) {
    const lens = createLensMaterial("#ff5a1f", "#ff4a10");
    super(gear, HEAD, {
      glasses_frame: createSolidMaterial(palette.glassesFrame, 0.35, 0.2),
      glasses_lens: lens
    });
    this.lens = lens;
  }

  /** @param brightness 0 to 1 */
  public light(brightness: number): void {
    this.lens.emissiveIntensity = 0.9 * brightness;
  }
}

const FOREARM = 9;

/** The way the watch lies on the arm: along the forearm, and out of its glass */
const ALONG_ARM = new Vector3(0.7178, 0.5225, -0.4601);
const OUT_OF_GLASS = new Vector3(0.0688, 0.6044, 0.7937);

/** How far the watch shakes, in metres, and how fast */
const SHAKE_DISTANCE = 0.0035;
const SHAKE_SPEED = 140;

/** Watch with a lit display that vibrates when a touch arrives */
export class SmartWatch extends WornItem {
  private readonly glass: Mesh;
  private readonly display: ShaderMaterial;

  public constructor(gear: Object3D, palette: Palette) {
    const display = createDisplayMaterial();
    super(gear, FOREARM, {
      watch_band: createSolidMaterial(palette.watchBand, 0.7, 0),
      watch_fibre: createSolidMaterial(palette.watchFibre, 0.5, 0.2),
      watch_case: createSolidMaterial(palette.watchCase, 0.35, 0.4),
      watch_metal: createSolidMaterial("#c3c8cd", 0.25, 0.9),
      watch_accent: createSolidMaterial(ACCENT_COLOR, 0.4, 0.1),
      watch_glass: display
    });
    this.display = display;
    this.glass = this.findPart("watch_glass");
    layUvOverGlass(this.glass.geometry);
  }

  /** @param seconds time of the round, which moves what the display shows */
  public showTime(seconds: number): void {
    this.display.uniforms.time.value = seconds;
  }

  /** @param touchAge seconds since the touch was felt, negative before that */
  public vibrate(touchAge: number): void {
    const strength = touchAge > 0 ? Math.exp(-3.5 * touchAge) : 0;
    this.display.uniforms.vibration.value = strength;
    this.parts.position.setScalar(SHAKE_DISTANCE * strength * Math.sin(touchAge * SHAKE_SPEED));
  }

  /** Middle of the glass in the person's axes */
  public readPosition(target: Vector3): Vector3 {
    return this.glass.geometry.boundingBox!.getCenter(target).applyMatrix4(this.holder.matrix);
  }
}

/** Lays uv over the round glass: x along the forearm, y across it */
function layUvOverGlass(geometry: BufferGeometry): void {
  geometry.computeBoundingBox();
  const centre = geometry.boundingBox!.getCenter(new Vector3());
  const acrossArm = new Vector3().crossVectors(OUT_OF_GLASS, ALONG_ARM);
  const positions = geometry.getAttribute("position");
  const point = new Vector3();

  let radius = 0;
  for (let i = 0; i < positions.count; i++) {
    radius = Math.max(radius, point.fromBufferAttribute(positions, i).distanceTo(centre));
  }

  const uv = new Float32Array(positions.count * 2);
  for (let i = 0; i < positions.count; i++) {
    point.fromBufferAttribute(positions, i).sub(centre);
    uv[i * 2] = 0.5 + point.dot(ALONG_ARM) / radius / 2;
    uv[i * 2 + 1] = 0.5 + point.dot(acrossArm) / radius / 2;
  }
  geometry.setAttribute("uv", new BufferAttribute(uv, 2));
}

/** Dark glass over a ring that fills and empties and a pulse line; all of it lights up while the watch vibrates */
function createDisplayMaterial(): ShaderMaterial {
  return new ShaderMaterial({
    side: DoubleSide,
    uniforms: { time: { value: 0 }, vibration: { value: 0 } },
    vertexShader: `
      varying vec2 spot;
      varying float rim;

      void main() {
        spot = uv;
        vec4 seen = modelViewMatrix * vec4(position, 1.0);
        rim = pow(1.0 - abs(dot(normalize(normalMatrix * normal), normalize(seen.xyz))), 2.0);
        gl_Position = projectionMatrix * seen;
      }`,
    fragmentShader: `
      uniform float time;
      uniform float vibration;
      varying vec2 spot;
      varying float rim;

      float line(float offset, float width) { return 1.0 - smoothstep(width * 0.6, width, abs(offset)); }

      float ring(vec2 fromCentre) {
        float turn = fract(atan(fromCentre.x, fromCentre.y) / 6.2832 + 1.0);
        float filled = 0.2 + 0.75 * (0.5 - 0.5 * cos(time * 1.3));
        return line(length(fromCentre) - 0.36, 0.08) * (turn < filled ? 1.0 : 0.22);
      }

      float pulseLine(vec2 fromCentre) {
        float x = fract(spot.x * 1.6 - time * 0.8);
        float beat = 0.16 * exp(-pow((x - 0.45) / 0.05, 2.0)) - 0.1 * exp(-pow((x - 0.57) / 0.05, 2.0));
        return line(fromCentre.y - beat, 0.045) * (1.0 - smoothstep(0.2, 0.25, abs(fromCentre.x)));
      }

      void main() {
        vec2 fromCentre = spot - 0.5;
        float lit = clamp(max(max(ring(fromCentre), pulseLine(fromCentre)), vibration), 0.0, 1.0);
        float sheen = clamp(rim + 0.35 * smoothstep(0.55, 1.0, spot.y), 0.0, 1.0);
        vec3 glass = mix(vec3(0.006, 0.009, 0.014), vec3(0.16, 0.27, 0.36), sheen);
        vec3 glow = vec3(0.25, 0.12, 0.05) * smoothstep(0.8, 1.0, lit);
        gl_FragColor = vec4(mix(glass, vec3(1.0, 0.13, 0.015), lit) + glow, 1.0);
        #include <colorspace_fragment>
      }`
  });
}
