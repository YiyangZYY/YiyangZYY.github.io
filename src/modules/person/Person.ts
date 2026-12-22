/*
The body with its glasses and watch.
*/

import { Group, Matrix4, type Object3D, type Quaternion, Vector3 } from "three";
import type { Palette } from "@/setting";
import { PersonBody } from "./PersonBody";
import { SmartGlasses, SmartWatch, type WornItem } from "./gear";
import type { PersonData } from "./parsePersonData";

const RIGHT_FOOT = 21;

/** From the ankle to the toes on the body at rest */
const ANKLE_TO_TOES = new Vector3(0.09, 0, -0.03);

/** The person whose dance the robot repeats, with smart glasses and a watch */
export class Person {
  /** Stands in the same axes as the robot: x forward, y left, z up */
  public readonly group = new Group();

  private readonly body: PersonBody;
  private readonly glasses: SmartGlasses;
  private readonly watch: SmartWatch;

  /** Tip of the right foot on the body at rest, where the kick is felt */
  private readonly toes: Vector3;

  private readonly offset = new Vector3();
  private readonly offsetMatrix = new Matrix4();

  public constructor(data: PersonData, gear: Object3D, palette: Palette) {
    this.body = new PersonBody(data, palette);
    this.glasses = new SmartGlasses(gear, palette);
    this.watch = new SmartWatch(gear, palette);
    this.group.add(this.body.group, this.glasses.holder, this.watch.holder);

    this.toes = this.body.readPivot(RIGHT_FOOT, new Vector3()).add(ANKLE_TO_TOES);
    this.body.setTouchPoint(this.toes);
  }

  /**
   * Poses the person; the values mean the same as for the robot's skeleton
   * @param frame frame of the recording, with its fraction
   * @param blend how far the pose has blended back to the first frame, 0 to 1
   * @param loopRotation how the dancer has turned by the end of a round
   */
  public pose(frame: number, blend: number, loopRotation: Quaternion): void {
    this.body.pose(frame, blend, loopRotation);
  }

  /**
   * Shows the pose of the moment
   * @param openness how far the person has come apart, 0 to 1
   * @param pointSize size of a point one metre away, in pixels
   * @param time seconds into the round
   */
  public update(openness: number, pointSize: number, time: number): void {
    this.body.setOpenness(openness);
    this.body.setPointSize(pointSize);
    this.watch.showTime(time);
    this.carry(this.glasses, openness);
    this.carry(this.watch, openness);
  }

  /**
   * Lets the person see and feel what happens to the robot
   * @param touchAge seconds since the touch was felt, negative before that
   * @param ballVisibility how clearly the person sees the robot's ball, 0 to 1
   */
  public feel(touchAge: number, ballVisibility: number): void {
    this.body.setTouchAge(touchAge);
    this.watch.vibrate(touchAge);
    this.glasses.light(ballVisibility);
  }

  /** Tip of the right foot in the pose of the moment */
  public readToes(target: Vector3): Vector3 {
    return target.copy(this.toes).applyMatrix4(this.body.segmentMatrix(RIGHT_FOOT));
  }

  public readWatchPosition(target: Vector3): Vector3 {
    return this.watch.readPosition(target);
  }

  /** Moves an item with its segment, and away from the chest when the person comes apart */
  private carry(item: WornItem, openness: number): void {
    const { matrix } = item.holder;
    matrix.copy(this.body.segmentMatrix(item.segment));
    this.body.readPivot(item.segment, this.offset).applyMatrix4(matrix).sub(this.body.centre);
    this.offset.multiplyScalar(openness * 0.3);
    matrix.premultiply(this.offsetMatrix.makeTranslation(this.offset));
    item.holder.matrixWorldNeedsUpdate = true;
  }
}
