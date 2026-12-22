/*
Light and floor of the two places.
*/

import {
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShaderMaterial,
  ShadowMaterial,
  type Texture,
  Vector2,
  type Vector3,
  type WebGLRenderer
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import type { Palette } from "@/setting";

/** Dots on the floor that roll under a dancer, so the travel of the real dance stays visible */
class DotFloor {
  public readonly mesh: Mesh;

  /** How far the dots have rolled; the shader reads it */
  private readonly shift = new Vector2();

  /**
   * @param color colour of the dots
   * @param radius metres from the dancer at which the dots have faded out
   */
  public constructor(color: string, radius: number) {
    this.mesh = new Mesh(new PlaneGeometry(9, 9), createDotMaterial(color, radius, this.shift));
    this.mesh.rotation.x = -Math.PI / 2;
    this.mesh.position.y = 0.001;
  }

  /** @param dancerPosition where the dancer has travelled to */
  public rollTo(dancerPosition: Vector3): void {
    this.shift.set(dancerPosition.x, dancerPosition.y);
  }
}

function createDotMaterial(color: string, radius: number, shift: Vector2): ShaderMaterial {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { shift: { value: shift }, radius: { value: radius }, color: { value: new Color(color) } },
    vertexShader: `
      varying vec2 place;

      void main() {
        place = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform vec2 shift;
      uniform vec3 color;
      uniform float radius;
      varying vec2 place;

      void main() {
        vec2 cell = fract((place + shift) / 0.25) - 0.5;
        float pixel = fwidth(place.x) + fwidth(place.y);
        float dot = 1.0 - smoothstep(0.006, 0.006 + pixel, length(cell) * 0.25);
        gl_FragColor = vec4(color, dot * 0.75 * (1.0 - smoothstep(0.3, radius, length(place))));
        #include <colorspace_fragment>
      }`
  });
}

const SKY_COLOR = "#ffffff";
const SHADOW_MAP_SIZE = 2048;
const REDUCED_SHADOW_MAP_SIZE = 1024;

/**
 * The two places of the scene with their light and floor
 *
 * The robot and the person stand in scenes of their own, which are drawn one over the other.
 */
export class Stage {
  public readonly robotScene = new Scene();
  public readonly personScene = new Scene();
  public readonly robotFloor: DotFloor;
  public readonly personFloor: DotFloor;

  /** Where the person stands, in the dancers' axes: x forward, y left, z up */
  public readonly personSide = new Group();

  private readonly sun = createSun();

  public constructor(renderer: WebGLRenderer, palette: Palette) {
    this.robotFloor = new DotFloor(palette.floorDots, 1.35);
    this.personFloor = new DotFloor(palette.floorDots, 0.6);

    const environment = createEnvironment(renderer);
    for (const scene of [this.robotScene, this.personScene]) {
      scene.environment = environment;
      scene.environmentIntensity = palette.environmentIntensity;
    }

    const rim = new DirectionalLight("#dce9ff", palette.rimIntensity);
    rim.position.set(2.5, 2, -3);
    this.robotScene.add(
      new HemisphereLight(SKY_COLOR, palette.groundLight, palette.ambientIntensity),
      this.sun,
      this.sun.target,
      rim,
      createShadowCatcher(palette.shadowOpacity),
      this.robotFloor.mesh
    );
    this.personSide.rotation.x = -Math.PI / 2;
    this.personScene.add(
      this.sun.clone(),
      new HemisphereLight(SKY_COLOR, "#b9b5ae", 0.6),
      this.personFloor.mesh,
      this.personSide
    );
  }

  /** Makes the shadow cheaper to draw, for slow machines */
  public reduceShadowQuality(): void {
    const { shadow } = this.sun;
    shadow.mapSize.set(REDUCED_SHADOW_MAP_SIZE, REDUCED_SHADOW_MAP_SIZE);
    shadow.map?.dispose();
    shadow.map = null;
  }
}

function createEnvironment(renderer: WebGLRenderer): Texture {
  return new PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.03).texture;
}

function createSun(): DirectionalLight {
  const sun = new DirectionalLight("#fff6ea", 2.1);
  sun.position.set(-3.2, 3.6, 1.7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(SHADOW_MAP_SIZE, SHADOW_MAP_SIZE);
  sun.shadow.radius = 5;
  sun.shadow.blurSamples = 16;
  sun.shadow.bias = -0.0003;
  sun.shadow.normalBias = 0.012;
  Object.assign(sun.shadow.camera, { left: -2.2, right: 2.2, top: 2.4, bottom: -2.4, near: 0.5, far: 11 });
  return sun;
}

/** An invisible floor that only shows the shadow */
function createShadowCatcher(opacity: number): Mesh {
  const floor = new Mesh(new PlaneGeometry(14, 14), new ShadowMaterial({ opacity }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  return floor;
}
