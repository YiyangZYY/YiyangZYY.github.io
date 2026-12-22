/*
Tells which frame of the recorded dance to show at every moment.

One round goes like this:
  dance -> linger over the kick -> dance -> nearly stop in mid-leap, where both
  bodies come apart and close again -> dance -> blend back to the first frame
*/

import { KICK_FRAME, LOOP_BLEND } from "@/setting";
import { bell, clamp01, smoothstep } from "@/utils/math";

/** Seconds between two entries of the frame table */
const TABLE_STEP = 1 / 240;

/** Share of its speed the dance loses in mid-leap, and at the kick */
const LEAP_SLOWDOWN = 0.985;
const KICK_SLOWDOWN = 0.7;

/** Moments of the leap in seconds, before the time lost at the kick is added */
const LEAP_SLOW_TIMES = [2.3, 2.75, 6.75, 7.2];
const LEAP_OPEN_TIMES = [2.45, 3.7, 5.7, 6.95];

/** How far the camera swings to either side, in radians */
const CAMERA_SWING = 0.55;

/**
 * Tells which frame of the recording to show at every moment of one round
 *
 * The dance lingers over the kick, nearly stops in mid-leap while both bodies come apart,
 * and blends back to its first frame at the end.
 */
export class DanceClock {
  /** Length of one round in seconds */
  public readonly period: number;

  /** Seconds until the last frame of the recording */
  private readonly danceTime: number;

  /** Time slows, is slow, speeds up, is normal again */
  private readonly slowTimes: number[];

  /** The bodies begin to open, are open, begin to close, are closed */
  private readonly openTimes: number[];

  /** Frame of the recording at every multiple of TABLE_STEP */
  private readonly frames: number[];

  public constructor(lastFrame: number, fps: number) {
    const timeLostAtKick = this.measureTimeLostAtKick(fps);
    this.slowTimes = LEAP_SLOW_TIMES.map(time => time + timeLostAtKick);
    this.openTimes = LEAP_OPEN_TIMES.map(time => time + timeLostAtKick);
    this.frames = this.buildFrameTable(lastFrame, fps);
    this.danceTime = (this.frames.length - 1) * TABLE_STEP;
    this.period = this.danceTime + LOOP_BLEND;
  }

  /** Frame of the recording, with its fraction */
  public frameAt(time: number): number {
    const position = Math.min(this.frames.length - 1.001, time / TABLE_STEP);
    const index = Math.floor(position);
    return this.frames[index] + (this.frames[index + 1] - this.frames[index]) * (position - index);
  }

  /** First moment at which the dance has reached the frame */
  public timeOfFrame(frame: number): number {
    let time = 0;
    while (this.frameAt(time) < frame) time += TABLE_STEP;
    return time;
  }

  /** How far the pose has blended back to the first frame, 0 to 1 */
  public blendAt(time: number): number {
    return smoothstep(this.danceTime, this.period, time);
  }

  /** How far the bodies have come apart, 0 to 1 */
  public opennessAt(time: number): number {
    const [opening, open, closing, closed] = this.openTimes;
    return clamp01((time - opening) / (open - opening)) - clamp01((time - closing) / (closed - closing));
  }

  /**
   * Angle of the camera around the dancers, back where it began when the round ends
   * @param time seconds into the round
   * @param loopAngle how far the dancers have turned by the end of a round
   */
  public cameraAngleAt(time: number, loopAngle: number): number {
    const swingStart = this.openTimes[0];
    const swingEnd = this.openTimes[3];
    const swing = smoothstep(swingStart, swingEnd, time) - smoothstep(swingEnd, this.period, time);
    return -CAMERA_SWING + 2 * CAMERA_SWING * swing + loopAngle * (time / this.period);
  }

  private buildFrameTable(lastFrame: number, fps: number): number[] {
    const frames = [0];
    let frame = 0;
    while (frame < lastFrame) {
      const leapSpeed = 1 - LEAP_SLOWDOWN * this.slownessAt(frames.length * TABLE_STEP);
      frame = Math.min(lastFrame, frame + TABLE_STEP * fps * leapSpeed * this.kickSpeedAt(frame));
      frames.push(frame);
    }
    return frames;
  }

  private slownessAt(time: number): number {
    const [slowing, slow, quickening, normal] = this.slowTimes;
    return smoothstep(slowing, slow, time) - smoothstep(quickening, normal, time);
  }

  /** Share of its normal speed at which the dance passes this frame */
  private kickSpeedAt(frame: number): number {
    return 1 - KICK_SLOWDOWN * bell(frame, KICK_FRAME + 1.5, 3.4);
  }

  private measureTimeLostAtKick(fps: number): number {
    const step = 0.1;
    let lost = 0;
    for (let frame = 0; frame < 2 * KICK_FRAME; frame += step) {
      lost += (1 / this.kickSpeedAt(frame) - 1) * (step / fps);
    }
    return lost;
  }
}
