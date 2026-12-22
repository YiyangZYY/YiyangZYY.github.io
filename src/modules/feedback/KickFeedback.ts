/*
Runs everything that follows from the kick, in the right order.
*/

import { Group, Vector3 } from "three";
import { BALL_RADIUS, FEEDBACK_DELAY, type Palette } from "@/setting";
import { PulseThread } from "./PulseThread";
import { RippleRing } from "./RippleRing";
import { GhostBall, KickedBall } from "./balls";
import type { FeedbackMoment, Kick } from "./types";

/** Seconds between the two rings around the watch */
const WATCH_RING_INTERVAL = 0.14;

/**
 * What comes back when the robot kicks its ball
 *
 * The person sees the same ball as points. The touch runs back along a bright thread
 * and arrives at the same foot, while the watch vibrates.
 */
export class KickFeedback {
  /** Where the robot is, in the robot's axes */
  public readonly robotSide = new Group();
  /** Where the person is, in the person's axes */
  public readonly personSide = new Group();
  public readonly thread: PulseThread;

  private readonly kick: Kick;
  private readonly ball: KickedBall;
  private readonly ghostBall = new GhostBall();
  private readonly contactRing = new RippleRing({ duration: 0.45, startRadius: 0.05, endRadius: 0.2 });
  private readonly watchRings = [0, 1].map(() => new RippleRing({ duration: 0.5, startRadius: 0.03, endRadius: 0.1 }));

  /** Where the foot meets the ball, in the robot's axes */
  private readonly contactPoint: Vector3;

  private readonly ghostOffset = new Vector3();
  private readonly threadStart = new Vector3();
  private readonly threadEnd = new Vector3();

  public constructor(kick: Kick, palette: Palette) {
    this.kick = kick;
    this.ball = new KickedBall(kick);
    this.thread = new PulseThread(palette);
    this.contactPoint = kick.ballPosition
      .clone()
      .addScaledVector(kick.ballVelocity, -BALL_RADIUS / kick.ballVelocity.length());
    this.contactRing.mesh.position.copy(this.contactPoint);

    this.robotSide.add(this.ball.mesh, this.contactRing.mesh);
    this.personSide.add(this.ghostBall.mesh, ...this.watchRings.map(ring => ring.mesh));
  }

  /** Seconds since the person began to feel the kick, negative before that */
  public touchAgeAt(time: number): number {
    return time - this.kick.time - FEEDBACK_DELAY;
  }

  /** @returns how clearly the person sees the ball, 0 to 1 */
  public update(moment: FeedbackMoment): number {
    const visibility = this.ball.update(moment.danceTimeSinceKick, moment.wholeness);
    this.ghostOffset.copy(this.kick.personOffset);
    this.ghostOffset.x -= moment.robotPosition.x;
    this.ghostOffset.y -= moment.robotPosition.y;
    this.ghostBall.follow(this.ball.mesh, this.ghostOffset, moment.pointSize);

    if (moment.wholeness > 0.5) {
      this.updateRings(moment);
      this.updateThread(moment);
    } else {
      this.hideTouch();
    }
    return visibility;
  }

  private updateRings({ time, watchPosition, camera }: FeedbackMoment): void {
    this.contactRing.update(time - this.kick.time, camera);
    this.watchRings.forEach((ring, i) => {
      ring.mesh.position.copy(watchPosition);
      ring.update(this.touchAgeAt(time) - i * WATCH_RING_INTERVAL, camera);
    });
  }

  private updateThread({ time, robotPosition, personToes, gap }: FeedbackMoment): void {
    // From the dancers' axes (forward, left, up) to the picture's (right, up, near)
    const { x, y, z } = this.contactPoint;
    this.threadStart.set(x - robotPosition.x, z, robotPosition.y - y);
    this.threadEnd.set(personToes.x, personToes.z, -personToes.y);
    this.thread.update((time - this.kick.time) / FEEDBACK_DELAY, this.threadStart, this.threadEnd, gap);
  }

  private hideTouch(): void {
    this.contactRing.hide();
    for (const ring of this.watchRings) ring.hide();
    this.thread.hide();
  }
}
