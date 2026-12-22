/*
Joint angles of a frame -> place of every body of the robot.
*/

import { Matrix4, Quaternion, Vector3 } from "three";
import { interpolateRows } from "@/utils/math";
import type { Dance } from "./types";

const UP = new Vector3(0, 0, 1);

/** The robot's bodies and joints, posed from the recorded dance */
export class RobotSkeleton {
  /** Where the robot is in its pose of the moment */
  public readonly rootPosition = new Vector3();

  /** The dance ends facing another way than it began: the angle between the two, and the same as a rotation */
  public readonly loopAngle: number;
  public readonly loopRotation: Quaternion;

  private readonly dance: Dance;
  private readonly lastFrame: number;

  /** Per body: place in its parent, joint axis, column in the table of joint angles, and place in the world */
  private readonly restMatrices: Matrix4[];
  private readonly jointAxes: (Vector3 | null)[];
  private readonly jointColumns: number[];
  private readonly bodyMatrices: Matrix4[];

  private readonly jointAngles: number[] = [];
  private readonly rootRotation = new Quaternion();
  private readonly firstRotation = new Quaternion();
  private readonly jointMatrix = new Matrix4();

  public constructor(dance: Dance) {
    this.dance = dance;
    this.lastFrame = dance.q.length - 1;
    this.restMatrices = dance.bodies.map(({ pos, rot }) =>
      // prettier-ignore
      new Matrix4().set(
        rot[0], rot[1], rot[2], pos[0],
        rot[3], rot[4], rot[5], pos[1],
        rot[6], rot[7], rot[8], pos[2],
        0, 0, 0, 1
      )
    );
    this.jointAxes = dance.bodies.map(({ axis }) => axis && new Vector3().fromArray(axis));
    this.bodyMatrices = dance.bodies.map(() => new Matrix4());

    let jointCount = 0;
    this.jointColumns = dance.bodies.map(({ axis }) => (axis ? jointCount++ : -1));

    this.loopAngle = this.measureLoopAngle();
    this.loopRotation = new Quaternion().setFromAxisAngle(UP, this.loopAngle);
  }

  public bodyIndex(name: string): number {
    return this.dance.bodies.findIndex(body => body.name === name);
  }

  public bodyName(body: number): string {
    return this.dance.bodies[body].name;
  }

  /** Place of a body in the pose of the moment */
  public bodyMatrix(body: number): Matrix4 {
    return this.bodyMatrices[body];
  }

  /** Angle of the joint that turns a body in radians, null if the body is fixed */
  public jointAngle(body: number): number | null {
    const column = this.jointColumns[body];
    return column < 0 ? null : this.jointAngles[column];
  }

  /**
   * Poses the robot
   * @param frame frame of the recording, with its fraction
   * @param blend how far the pose has blended back to the first frame, 0 to 1
   */
  public pose(frame: number, blend: number): void {
    const row = this.rowOf(frame);
    this.poseJoints(row, frame - row, blend);
    this.poseRoot(row, frame - row, blend);
    this.dance.bodies.forEach((_, body) => this.placeBody(body));
  }

  /** Reads where the robot is at a frame without posing it */
  public readRootPosition(frame: number, target: Vector3): Vector3 {
    const row = this.rowOf(frame);
    const read = (column: number): number => interpolateRows(this.dance.root, row, frame - row, column);
    return target.set(read(0), read(1), read(2));
  }

  private rowOf(frame: number): number {
    return Math.min(this.lastFrame - 1, Math.floor(frame));
  }

  private poseJoints(row: number, fraction: number, blend: number): void {
    const firstAngles = this.dance.q[0];
    firstAngles.forEach((firstAngle, column) => {
      const angle = interpolateRows(this.dance.q, row, fraction, column);
      this.jointAngles[column] = angle + (firstAngle - angle) * blend;
    });
  }

  private poseRoot(row: number, fraction: number, blend: number): void {
    const read = (column: number): number => interpolateRows(this.dance.quat, row, fraction, column);
    this.rootRotation.set(read(0), read(1), read(2), read(3)).normalize();
    this.readRootPosition(row + fraction, this.rootPosition);
    if (blend === 0) return;

    this.firstRotation.fromArray(this.dance.quat[0]).premultiply(this.loopRotation);
    this.rootRotation.slerp(this.firstRotation, blend);
    this.rootPosition.z += (this.dance.root[0][2] - this.rootPosition.z) * blend;
  }

  /** Parents come before their children, so theirs is already placed */
  private placeBody(body: number): void {
    const matrix = this.bodyMatrices[body];
    const { parent } = this.dance.bodies[body];
    if (parent < 0) {
      matrix.makeRotationFromQuaternion(this.rootRotation).setPosition(this.rootPosition);
      return;
    }

    matrix.multiplyMatrices(this.bodyMatrices[parent], this.restMatrices[body]);
    const axis = this.jointAxes[body];
    if (axis) matrix.multiply(this.jointMatrix.makeRotationAxis(axis, this.jointAngles[this.jointColumns[body]]));
  }

  private measureLoopAngle(): number {
    const angle = this.headingAt(this.lastFrame) - this.headingAt(0);
    return Math.atan2(Math.sin(angle), Math.cos(angle));
  }

  private headingAt(frame: number): number {
    const rotation = new Quaternion().fromArray(this.dance.quat[frame]);
    const forward = new Vector3(1, 0, 0).applyQuaternion(rotation);
    return Math.atan2(forward.y, forward.x);
  }
}
