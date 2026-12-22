/*
Puts the dancers together and runs them. For every picture:

  time -> frame of the dance (DanceClock)
       -> pose of the robot and, a moment ahead, of the person
       -> ball and touch that come back, threads between them
       -> two renders, one over the other (View)
*/

import { Raycaster, Vector3 } from "three";
import { type Kick, KickFeedback } from "@/modules/feedback";
import { Person } from "@/modules/person";
import { Robot } from "@/modules/robot";
import { PointerInput, Stage, View } from "@/modules/stage";
import { HandTrack, ThreadStream } from "@/modules/stream";
import { BALL_RADIUS, FEEDBACK_DELAY, getPalette, KICK_FRAME, ROBOT_DELAY } from "@/setting";
import { approach, clamp01, easeInOutQuart, smoothstep } from "@/utils/math";
import { DanceClock } from "./DanceClock";
import { type DancerAssets, loadAssets } from "./loadAssets";
import type { DancerOptions, HoveredJoint } from "./types";

const UP = new Vector3(0, 1, 0);

/** Speed of the ball after the kick across the picture and upwards, in metres per second */
const BALL_SPEED_ACROSS = 1.5;
const BALL_SPEED_UP = 1.05;

/** Seconds it takes to come apart by hand, and to fade the robot to an outline */
const TAKE_APART_TIME = 1.3;
const FADE_TIME = 0.25;

/** Seconds in which the dance slows to a stop, or gets going again */
const PAUSE_TIME = 0.5;

/** Pace of the dance while the pointer rests on the robot, about a quarter of the speed */
const HOVER_PACE = 0.33;

/** A frame longer than this, in milliseconds, is slow; so many slow ones in a row lower the quality */
const SLOW_FRAME = 30;
const MAX_SLOW_FRAMES = 45;

/** Longest step the animation takes at once, in seconds */
const MAX_STEP = 0.05;

export class DancerScene {
  /** Length of one round in seconds */
  public readonly period: number;

  private readonly options: DancerOptions;
  private readonly view: View;
  private readonly stage: Stage;
  private readonly clock: DanceClock;
  private readonly person: Person;
  private readonly robot: Robot;
  private readonly kick: Kick;
  private readonly stream: ThreadStream;
  private readonly feedback: KickFeedback;
  private readonly fps: number;

  private readonly pointer: PointerInput;
  private readonly raycaster = new Raycaster();
  private readonly resizeObserver: ResizeObserver;
  private readonly visibilityObserver: IntersectionObserver;
  private readonly wake = (): void => this.requestDraw();

  /** Seconds into the round */
  private time: number;
  private isPlaying: boolean;
  /** Speed of the dance now, 0 to 1; it follows `isPlaying` softly */
  private pace: number;
  private isOnScreen = true;

  /** How far the two are held apart, 0 to 1: by hand, and at the start, when they first come together */
  private heldOpenness: number;
  private heldOpennessTarget = 0;

  /** Turn by hand that is shown; it follows the pointer softly */
  private turn = 0;
  private hoveredBody: number | null = null;

  private animationFrame = 0;
  private lastDrawTime: number | null = null;
  private slowFrames = 0;

  private readonly personPosition = new Vector3();
  private readonly personToes = new Vector3();
  private readonly watchPosition = new Vector3();

  private constructor(canvas: HTMLCanvasElement, assets: DancerAssets, options: DancerOptions) {
    const palette = getPalette();
    this.options = options;
    this.fps = assets.dance.fps;
    this.view = new View(canvas);
    this.stage = new Stage(this.view.renderer, palette);
    this.clock = new DanceClock(assets.dance.q.length - 1, this.fps);
    this.period = this.clock.period;

    this.person = new Person(assets.person, assets.gearModel, palette);
    this.robot = new Robot(assets.robotModel, assets.dance, palette);
    this.stream = new ThreadStream(this.recordHandTracks(), this.period, palette);
    this.kick = this.findKick();
    this.feedback = new KickFeedback(this.kick, palette);
    this.fillStage();

    this.isPlaying = !options.isStill;
    this.pace = this.isPlaying ? 1 : 0;
    this.heldOpenness = options.isStill ? 0 : 1;
    // The still picture shows the moment just after the kick has been felt
    this.time = options.isStill ? this.kick.time + FEEDBACK_DELAY + 0.12 : 0;

    this.pointer = new PointerInput(canvas, this.wake);
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas);
    this.visibilityObserver = new IntersectionObserver(([entry]) => this.setOnScreen(entry.isIntersecting));
    this.visibilityObserver.observe(canvas);
    document.addEventListener("visibilitychange", this.wake);
  }

  public static async load(canvas: HTMLCanvasElement, options: DancerOptions): Promise<DancerScene> {
    return new DancerScene(canvas, await loadAssets(options.baseUrl), options);
  }

  public setPlaying(isPlaying: boolean): void {
    this.isPlaying = isPlaying;
    this.requestDraw();
  }

  public setApart(isApart: boolean): void {
    this.heldOpennessTarget = isApart ? 1 : 0;
    this.requestDraw();
  }

  /** Stops at a moment of the round and shows it at once */
  public seek(time: number): void {
    this.isPlaying = false;
    this.pace = 0;
    this.heldOpenness = this.heldOpennessTarget;
    this.time = time;
    this.render(0);
  }

  public dispose(): void {
    cancelAnimationFrame(this.animationFrame);
    this.resizeObserver.disconnect();
    this.visibilityObserver.disconnect();
    this.pointer.dispose();
    document.removeEventListener("visibilitychange", this.wake);
    this.view.dispose();
  }

  // Setting up

  private fillStage(): void {
    this.stage.personSide.add(this.person.group, this.feedback.personSide);
    this.robot.group.add(this.feedback.robotSide);
    this.stage.robotScene.add(this.robot.group, this.stream.group, this.feedback.thread.mesh);
  }

  /** Follows both hands through a whole round, as the camera sees them */
  private recordHandTracks(): HandTrack[] {
    const { skeleton } = this.robot;
    const readHand = (side: "left" | "right", time: number): Vector3 => {
      skeleton.pose(this.clock.frameAt(time), this.clock.blendAt(time));
      const { x, y, z } = this.robot.readHand(side, new Vector3());
      const root = skeleton.rootPosition;
      return new Vector3(x - root.x, z, root.y - y).applyAxisAngle(UP, -this.cameraAngleAt(time));
    };
    return [
      new HandTrack(time => readHand("left", time), this.period),
      new HandTrack(time => readHand("right", time), this.period)
    ];
  }

  /** Reads off the dance itself where the right foot meets the ball */
  private findKick(): Kick {
    const { skeleton } = this.robot;
    const time = this.clock.timeOfFrame(KICK_FRAME);
    skeleton.pose(KICK_FRAME, 0);
    this.person.pose(this.clock.frameAt(time + ROBOT_DELAY), 0, skeleton.loopRotation);

    // The ball leaves across the picture, where it can be followed
    const cameraAngle = this.cameraAngleAt(time);
    const ballVelocity = new Vector3(
      Math.cos(cameraAngle) * BALL_SPEED_ACROSS,
      Math.sin(cameraAngle) * BALL_SPEED_ACROSS,
      BALL_SPEED_UP
    );
    const toes = this.robot.readToes(new Vector3());
    const floorPosition = skeleton.rootPosition.clone().setZ(0);
    return {
      frame: KICK_FRAME,
      time,
      ballVelocity,
      ballPosition: toes.clone().addScaledVector(ballVelocity, BALL_RADIUS / ballVelocity.length()),
      personOffset: this.person.readToes(new Vector3()).add(floorPosition).sub(toes)
    };
  }

  private cameraAngleAt(time: number): number {
    return this.clock.cameraAngleAt(time, this.robot.skeleton.loopAngle);
  }

  // Showing one moment

  private render(elapsed: number): void {
    const openness = Math.max(this.clock.opennessAt(this.time), this.heldOpenness);
    this.updateRobot(openness);
    this.view.orbit(this.cameraAngleAt(this.time) + this.turn, easeInOutQuart(clamp01(openness)));
    this.updatePerson();
    this.updateFeedback(openness);
    this.updateStream(openness);
    this.updateHover(elapsed);
    this.view.render(this.stage);
  }

  private updateRobot(openness: number): void {
    const { skeleton } = this.robot;
    skeleton.pose(this.clock.frameAt(this.time), this.clock.blendAt(this.time));
    this.robot.update(openness);
    this.stage.robotFloor.rollTo(skeleton.rootPosition);
  }

  private updatePerson(): void {
    const { skeleton } = this.robot;
    const time = (this.time + ROBOT_DELAY) % this.period;
    const frame = this.clock.frameAt(time);
    const openness = Math.max(this.clock.opennessAt(time), this.heldOpenness);

    this.person.pose(frame, this.clock.blendAt(time), skeleton.loopRotation);
    this.person.update(easeInOutQuart(clamp01(openness)), this.view.pointSize, this.time);
    // The person starts the next round first, facing where the robot's round is about to end
    const hasStartedNextRound = this.time + ROBOT_DELAY >= this.period;
    this.person.group.rotation.z = hasStartedNextRound ? skeleton.loopAngle : 0;
    this.stage.personFloor.rollTo(skeleton.readRootPosition(frame, this.personPosition));
  }

  private updateFeedback(openness: number): void {
    const wholeness = 1 - smoothstep(0, 0.4, Math.max(this.heldOpenness, easeInOutQuart(clamp01(openness))));
    const ballVisibility = this.feedback.update({
      time: this.time,
      danceTimeSinceKick: (this.clock.frameAt(this.time) - this.kick.frame) / this.fps,
      wholeness,
      robotPosition: this.robot.skeleton.rootPosition,
      personToes: this.person.readToes(this.personToes),
      watchPosition: this.person.readWatchPosition(this.watchPosition),
      pointSize: this.view.pointSize,
      gap: this.view.gap,
      camera: this.view.camera
    });
    this.person.feel(wholeness > 0.5 ? this.feedback.touchAgeAt(this.time) : -1, ballVisibility);
  }

  private updateStream(openness: number): void {
    const wholeness = 1 - smoothstep(0, 0.5, easeInOutQuart(clamp01(openness)));
    const strength = this.hoveredBody === null ? 1 : 0.2;
    this.stream.group.rotation.y = this.cameraAngleAt(this.time) + this.turn;
    this.stream.update(this.time, wholeness * strength, this.view.gap);
  }

  /** Finds the joint under the pointer and fades the rest of the robot */
  private updateHover(elapsed: number): void {
    this.view.aimAt("robot");
    this.stage.robotScene.updateMatrixWorld(true);
    this.hoveredBody = this.findHoveredBody();
    this.options.onHover(this.describeJoint(this.hoveredBody));
    this.robot.highlight(this.hoveredBody, this.options.isStill ? 1 : elapsed / FADE_TIME);
  }

  private findHoveredBody(): number | null {
    const { target } = this.pointer;
    if (!target) return null;
    this.raycaster.setFromCamera(target, this.view.camera);
    return this.robot.pickBody(this.raycaster);
  }

  private describeJoint(body: number | null): HoveredJoint | null {
    if (body === null) return null;
    const angle = this.robot.skeleton.jointAngle(body);
    if (angle === null) return null;
    return { name: this.robot.skeleton.bodyName(body), degrees: Math.round((angle * 180) / Math.PI) };
  }

  // Running

  private requestDraw(): void {
    this.animationFrame ||= requestAnimationFrame(now => this.draw(now));
  }

  private draw(now: number): void {
    const frameTime = this.lastDrawTime === null ? 0 : now - this.lastDrawTime;
    const elapsed = Math.min(MAX_STEP, frameTime / 1000);
    this.lastDrawTime = now;
    this.watchSpeed(frameTime);
    this.advance(elapsed);
    this.render(elapsed);

    this.animationFrame = 0;
    if (this.isMoving() && this.isOnScreen && !document.hidden) this.requestDraw();
    else this.lastDrawTime = null;
  }

  private advance(elapsed: number): void {
    const { isStill } = this.options;
    this.pace = approach(this.pace, this.paceTarget, elapsed / PAUSE_TIME);
    this.time = (this.time + elapsed * smoothstep(0, 1, this.pace) * (1 - this.heldOpenness)) % this.period;
    this.heldOpenness = approach(this.heldOpenness, this.heldOpennessTarget, isStill ? 1 : elapsed / TAKE_APART_TIME);
    this.turn += (this.pointer.turn - this.turn) * (isStill ? 1 : 1 - Math.exp(-elapsed * 7));
  }

  private get paceTarget(): number {
    if (!this.isPlaying) return 0;
    return this.hoveredBody === null ? 1 : HOVER_PACE;
  }

  /** Whether the next picture would differ from this one */
  private isMoving(): boolean {
    const isDancing = this.isPlaying && this.heldOpennessTarget === 0;
    const isOpening = this.heldOpenness !== this.heldOpennessTarget;
    const isTurning = Math.abs(this.pointer.turn - this.turn) > 5e-4;
    return isDancing || this.pace > 0 || isOpening || isTurning || this.pointer.isOver || this.robot.isFading;
  }

  /** Gives a slow machine fewer pixels and a smaller shadow, once */
  private watchSpeed(frameTime: number): void {
    this.slowFrames = frameTime > SLOW_FRAME ? this.slowFrames + 1 : Math.max(0, this.slowFrames - 1);
    if (this.slowFrames < MAX_SLOW_FRAMES || !this.view.canReduceQuality) return;
    this.view.reduceQuality();
    this.stage.reduceShadowQuality();
  }

  private resize(): void {
    this.view.fitToCanvas();
    this.requestDraw();
  }

  private setOnScreen(isOnScreen: boolean): void {
    this.isOnScreen = isOnScreen;
    if (isOnScreen) this.requestDraw();
  }
}
