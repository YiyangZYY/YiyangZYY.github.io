/*
One solid of the robot, which can leave its body or fade to an outline.
*/

import {
  Box3,
  type BufferAttribute,
  type BufferGeometry,
  Color,
  EdgesGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  type MeshStandardMaterialParameters,
  Quaternion,
  Vector3
} from "three";
import { ACCENT_COLOR, type Palette } from "@/setting";
import { bakeGeometry } from "@/utils/bakeGeometry";
import { approach, clamp01, easeInOutQuart, smoothstep } from "@/utils/math";

type Finish = "shell" | "metal" | "accent";

const BLACK = new Color(0);

/** Bodies whose outer cover is dark although the model does not say so */
const DARK_BODIES = /elbow|wrist_pitch|shoulder_pitch|ankle_pitch|waist/;

/** Solids inside a body smaller than this, in metres, take the accent colour */
const SMALL_PART_RADIUS = 0.075;

/** Folds sharper than this, in radians, stay sharp; edges over this many degrees are outlined */
const CREASE_ANGLE = 0.6;
const OUTLINE_ANGLE = 34;

/** One solid of the robot, which leaves its body when the robot is taken apart */
export class RobotPart {
  /** Name of the body this part belongs to */
  public readonly bodyName: string;
  public readonly mesh: Mesh<BufferGeometry, MeshStandardMaterial>;
  public readonly holder = new Group();

  /** Centre in the frame of its body */
  public readonly centre: Vector3;

  private readonly radius: number;
  private readonly color: Color;
  private readonly fadedColor: Color;
  private readonly outlineMaterial: LineBasicMaterial;
  private outline: LineSegments | null = null;

  /** Way the part leaves the others of its body, and the axis it turns about */
  private readonly spread = new Vector3();
  private readonly spinAxis: Vector3;

  /** 0 in full colour, 1 as an outline only */
  private fade = 0;

  private readonly position = new Vector3();
  private readonly fromPivot = new Vector3();
  private readonly offset = new Vector3();
  private readonly spin = new Quaternion();
  private readonly toOrigin = new Matrix4();

  /**
   * @param source mesh of the model, named `body__geometry__order`
   * @param index number of this part, from which it gets its own way of turning
   * @param palette colours of the page
   */
  public constructor(source: Mesh, index: number, palette: Palette) {
    const name = source.name || source.parent!.name;
    const [bodyName, , order] = name.split("__");
    this.bodyName = bodyName;

    const geometry = bakeGeometry(source, CREASE_ANGLE);
    geometry.computeBoundingSphere();
    this.radius = geometry.boundingSphere!.radius;
    this.centre = new Box3()
      .setFromBufferAttribute(geometry.getAttribute("position") as BufferAttribute)
      .getCenter(new Vector3());

    const isBlack = (source.material as MeshStandardMaterial).name === "black";
    const finish = chooseFinish(name, isBlack, Number(order), this.radius);
    this.mesh = new Mesh(geometry, createMaterial(finish, palette));
    this.mesh.name = name;
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    this.holder.matrixAutoUpdate = false;
    this.holder.add(this.mesh);

    this.color = this.mesh.material.color.clone();
    this.fadedColor = new Color(palette.fadedPart);
    this.outlineMaterial = new LineBasicMaterial({ color: palette.outline, transparent: true, opacity: 0 });
    this.spinAxis = new Vector3(Math.sin(index * 2.4), Math.cos(index * 1.7), Math.sin(index * 0.9)).normalize();
  }

  public get isFading(): boolean {
    return this.fade % 1 !== 0;
  }

  /** Decides which way the part leaves, from the middle of all parts of its body */
  public spreadFrom(bodyCentre: Vector3): void {
    this.spread.copy(this.centre).sub(bodyCentre);
    const distance = this.spread.length();
    if (distance > 1e-4) this.spread.setLength(Math.min(0.3, 0.1 + distance * 1.6));
  }

  /**
   * Puts the part in its place
   * @param bodyMatrix place of its body
   * @param pivot the point the whole robot opens from
   * @param openness how far the robot has come apart, 0 to 1
   */
  public place(bodyMatrix: Matrix4, pivot: Vector3, openness: number): void {
    this.position.copy(this.centre).applyMatrix4(bodyMatrix);
    this.fromPivot.copy(this.position).sub(pivot);

    // Hands and feet leave first
    const headStart = 0.35 * clamp01(1 - this.fromPivot.length() / 0.9);
    const travel = easeInOutQuart(clamp01(openness * 1.35 - headStart));

    this.offset
      .copy(this.spread)
      .transformDirection(bodyMatrix)
      .multiplyScalar(this.spread.length() * travel);
    this.offset.addScaledVector(this.fromPivot, 0.62 * travel);
    // Large shells stay upright, small parts tumble
    this.spin.setFromAxisAngle(this.spinAxis, travel * 0.9 * (1 - smoothstep(0.03, 0.12, this.radius)));

    this.toOrigin.makeTranslation(-this.position.x, -this.position.y, -this.position.z);
    this.holder.matrix
      .makeRotationFromQuaternion(this.spin)
      .setPosition(this.position.add(this.offset))
      .multiply(this.toOrigin)
      .multiply(bodyMatrix);
    this.holder.matrixWorldNeedsUpdate = true;
  }

  /** Moves the part towards an outline (1) or its full colour (0) */
  public fadeTowards(target: number, step: number): void {
    if (this.fade === target) return;

    this.fade = approach(this.fade, target, step);
    const { material } = this.mesh;
    material.color.copy(this.color).lerp(BLACK, this.fade);
    material.emissive.copy(BLACK).lerp(this.fadedColor, this.fade);
    material.envMapIntensity = 1 - this.fade;

    this.outline ??= this.createOutline();
    this.outline.visible = this.fade > 0;
    this.outlineMaterial.opacity = this.fade;
  }

  private createOutline(): LineSegments {
    const outline = new LineSegments(new EdgesGeometry(this.mesh.geometry, OUTLINE_ANGLE), this.outlineMaterial);
    this.mesh.add(outline);
    return outline;
  }
}

/** Shells are white, what sits inside them is dark, and the small solids at the joints take the accent */
function chooseFinish(name: string, isBlack: boolean, order: number, radius: number): Finish {
  if (order > 0) return radius < SMALL_PART_RADIUS ? "accent" : "metal";
  return isBlack || DARK_BODIES.test(name) ? "metal" : "shell";
}

function createMaterial(finish: Finish, palette: Palette): MeshStandardMaterial {
  const parameters: Record<Finish, MeshStandardMaterialParameters> = {
    shell: { color: palette.shell, roughness: 0.55, metalness: 0 },
    metal: { color: palette.metal, roughness: 0.42, metalness: 0.4 },
    accent: { color: ACCENT_COLOR, roughness: 0.5, metalness: 0 }
  };
  return new MeshStandardMaterial(parameters[finish]);
}
