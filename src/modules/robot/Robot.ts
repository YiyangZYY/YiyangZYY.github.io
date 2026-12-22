/*
All parts of the robot on its skeleton.
*/

import { Group, type Object3D, type Raycaster, Vector3 } from "three";
import type { Palette } from "@/setting";
import { findMeshes } from "@/utils/findMeshes";
import { RobotPart } from "./RobotPart";
import { RobotSkeleton } from "./RobotSkeleton";
import type { Dance } from "./types";

/** Body the robot opens from when it is taken apart */
const PIVOT_BODY = "waist_yaw_link";
const RIGHT_FOOT_BODY = "right_ankle_roll_link";

/** Tip of the right foot in the frame of that body */
const TOES = new Vector3(0.135, 0, -0.015);

/** Middle of a hand in the frame of its wrist */
const HAND = new Vector3(0.1, 0, 0);

/** The robot that repeats the dance */
export class Robot {
  /** The robot's own axes: x forward, y left, z up */
  public readonly group = new Group();
  public readonly skeleton: RobotSkeleton;

  private readonly parts: RobotPart[];
  /** Body of each part */
  private readonly partBodies: number[];
  private readonly pivotBody: number;
  private readonly footBody: number;
  private readonly pivot = new Vector3();

  public constructor(model: Object3D, dance: Dance, palette: Palette) {
    this.skeleton = new RobotSkeleton(dance);
    this.pivotBody = this.skeleton.bodyIndex(PIVOT_BODY);
    this.footBody = this.skeleton.bodyIndex(RIGHT_FOOT_BODY);
    this.group.rotation.x = -Math.PI / 2;

    model.updateMatrixWorld(true);
    this.parts = findMeshes(model).map((mesh, i) => new RobotPart(mesh, i, palette));
    this.group.add(...this.parts.map(part => part.holder));
    this.partBodies = this.parts.map(part => this.skeleton.bodyIndex(part.bodyName));
    this.spreadParts();
  }

  public get isFading(): boolean {
    return this.parts.some(part => part.isFading);
  }

  /** Shows the pose of the skeleton, come apart by `openness` (0 to 1) */
  public update(openness: number): void {
    const { rootPosition } = this.skeleton;
    this.pivot.setFromMatrixPosition(this.skeleton.bodyMatrix(this.pivotBody));
    this.parts.forEach((part, i) => part.place(this.skeleton.bodyMatrix(this.partBodies[i]), this.pivot, openness));
    // The camera travels with the dancer; the floor rolls instead
    this.group.position.set(-rootPosition.x, 0, rootPosition.y);
  }

  /** Fades every part to an outline except those of one body; null brings all of them back */
  public highlight(body: number | null, step: number): void {
    this.parts.forEach((part, i) => {
      const isFaded = body !== null && this.partBodies[i] !== body;
      part.fadeTowards(isFaded ? 1 : 0, step);
    });
  }

  /** Body that the ray meets first, null if it misses the robot */
  public pickBody(raycaster: Raycaster): number | null {
    const [hit] = raycaster.intersectObjects(
      this.parts.map(part => part.mesh),
      false
    );
    if (!hit) return null;
    return this.partBodies[this.parts.findIndex(part => part.mesh === hit.object)];
  }

  /** Tip of the right foot in the pose of the moment */
  public readToes(target: Vector3): Vector3 {
    return target.copy(TOES).applyMatrix4(this.skeleton.bodyMatrix(this.footBody));
  }

  /** Middle of a hand in the pose of the moment */
  public readHand(side: "left" | "right", target: Vector3): Vector3 {
    const wrist = this.skeleton.bodyIndex(`${side}_wrist_yaw_link`);
    return target.copy(HAND).applyMatrix4(this.skeleton.bodyMatrix(wrist));
  }

  private spreadParts(): void {
    this.parts.forEach((part, i) => {
      const siblings = this.parts.filter((_, j) => this.partBodies[j] === this.partBodies[i]);
      const bodyCentre = new Vector3();
      for (const sibling of siblings) bodyCentre.add(sibling.centre);
      part.spreadFrom(bodyCentre.divideScalar(siblings.length));
    });
  }
}
