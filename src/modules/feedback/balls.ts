/*
The kicked ball, twice: the real one by the robot, and the one of points that the person sees.
*/

import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  Mesh,
  MeshStandardMaterial,
  type Object3D,
  Points,
  ShaderMaterial,
  SphereGeometry,
  TorusGeometry,
  Vector3
} from "three";
import { ACCENT_COLOR, BALL_RADIUS } from "@/setting";
import { bell, smoothstep } from "@/utils/math";
import type { Kick } from "./types";

const FORWARD = new Vector3(0, 0, 1);

/** Seconds before the kick at which the ball begins to show and is there, and after it to fade and be gone */
const APPEARS = [-0.62, -0.3];
const FADES = [0.6, 1];

/** How quickly the ball loses speed, how strongly it falls, and how much of it a bounce returns */
const DRAG = 1.5;
const FALL = 1.6;
const BOUNCE = 0.45;

const SPIN_SPEED = 7;

/** The ball that is only there where the robot is */
export class KickedBall {
  public readonly mesh = new Group();

  private readonly kick: Kick;
  private readonly shell: Mesh;
  private readonly seams: Mesh[];

  public constructor(kick: Kick) {
    this.kick = kick;
    const shellMaterial = new MeshStandardMaterial({ color: ACCENT_COLOR, roughness: 0.42 });
    const seamMaterial = new MeshStandardMaterial({ color: "#f4f1ea", roughness: 0.5 });
    const seamGeometry = new TorusGeometry(BALL_RADIUS * 0.985, BALL_RADIUS * 0.055, 10, 64);

    this.shell = new Mesh(new SphereGeometry(BALL_RADIUS, 48, 32), shellMaterial);
    this.seams = [0, Math.PI / 2].map(angle => {
      const seam = new Mesh(seamGeometry, seamMaterial);
      seam.rotation.set(0.3, angle, 0);
      return seam;
    });
    for (const part of [this.shell, ...this.seams]) part.castShadow = true;
    this.mesh.add(this.shell, ...this.seams);
    this.mesh.quaternion.setFromUnitVectors(FORWARD, kick.ballVelocity.clone().normalize());
  }

  /**
   * Shows the ball at a moment of its flight
   * @param time seconds since the kick in the dance's own time, so the ball slows down with the dancers
   * @param presence 0 gone, 1 there
   * @returns how clearly the ball is there, 0 to 1
   */
  public update(time: number, presence: number): number {
    const visibility = smoothstep(APPEARS[0], APPEARS[1], time) * (1 - smoothstep(FADES[0], FADES[1], time)) * presence;
    this.mesh.visible = visibility > 0.01;
    this.move(time);
    this.squash(time, visibility);
    this.spin(Math.max(0, time));
    return visibility;
  }

  private move(time: number): void {
    const { position } = this.mesh;
    const flightTime = Math.max(0, time);
    position.copy(this.kick.ballPosition);
    // It hovers a little while it waits
    position.z += 0.02 * Math.sin(time * 5) * smoothstep(0, -0.2, time);
    position.addScaledVector(this.kick.ballVelocity, (1 - Math.exp(-DRAG * flightTime)) / DRAG);
    position.z -= FALL * flightTime * flightTime;
    if (position.z < BALL_RADIUS) position.z = BALL_RADIUS + (BALL_RADIUS - position.z) * BOUNCE;
  }

  /** Presses the ball flat for a moment along the way it leaves */
  private squash(time: number, size: number): void {
    const length = 1 - 0.2 * bell(time, 0.015, 0.035);
    const width = size / Math.sqrt(length);
    this.mesh.scale.set(width, width, size * length);
  }

  private spin(flightTime: number): void {
    this.shell.rotation.x = flightTime * SPIN_SPEED;
    for (const seam of this.seams) seam.rotation.x = flightTime * SPIN_SPEED + 0.3;
  }
}

const POINT_COUNT = 460;

/** Turn between two points of the spiral that spreads them evenly over the ball */
const GOLDEN_ANGLE = 2.39996;

/** The robot's ball as the person sees it: made of points, like the person */
export class GhostBall {
  public readonly mesh: Points<BufferGeometry, ShaderMaterial>;

  public constructor() {
    this.mesh = new Points(createSphereOfPoints(), createPointMaterial());
    this.mesh.frustumCulled = false;
  }

  /**
   * Shows the ball where the person sees the real one
   * @param ball the real ball
   * @param offset from the real ball to this one
   * @param pointSize size of a point one metre away, in pixels
   */
  public follow(ball: Object3D, offset: Vector3, pointSize: number): void {
    this.mesh.visible = ball.visible;
    this.mesh.position.copy(ball.position).add(offset);
    this.mesh.quaternion.copy(ball.quaternion);
    this.mesh.scale.copy(ball.scale);
    this.mesh.material.uniforms.pointSize.value = pointSize;
  }
}

function createSphereOfPoints(): BufferGeometry {
  const positions = new Float32Array(POINT_COUNT * 3);
  for (let i = 0; i < POINT_COUNT; i++) {
    const height = 1 - (2 * i + 1) / POINT_COUNT;
    const radius = Math.sqrt(1 - height * height);
    positions[i * 3] = Math.cos(i * GOLDEN_ANGLE) * radius;
    positions[i * 3 + 1] = Math.sin(i * GOLDEN_ANGLE) * radius;
    positions[i * 3 + 2] = height;
  }
  return new BufferGeometry().setAttribute("position", new BufferAttribute(positions, 3));
}

function createPointMaterial(): ShaderMaterial {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { pointSize: { value: 1 }, color: { value: new Color(ACCENT_COLOR) } },
    vertexShader: `
      uniform float pointSize;
      varying float edge;
      varying float facing;

      void main() {
        vec4 seen = modelViewMatrix * vec4(position * ${BALL_RADIUS.toFixed(3)}, 1.0);
        facing = dot(normalize(normalMatrix * position), normalize(-seen.xyz));
        edge = 1.0 - clamp(facing, 0.0, 1.0);
        gl_PointSize = pointSize / -seen.z * 1.05;
        gl_Position = projectionMatrix * seen;
      }`,
    fragmentShader: `
      uniform vec3 color;
      varying float edge;
      varying float facing;

      void main() {
        float radius = length(gl_PointCoord - 0.5);
        if (facing < 0.0 || radius > 0.5) discard;
        gl_FragColor = vec4(color, (0.6 + 0.4 * edge) * (1.0 - smoothstep(0.38, 0.5, radius)));
        #include <colorspace_fragment>
      }`
  });
}
