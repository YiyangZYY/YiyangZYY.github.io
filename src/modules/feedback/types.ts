import type { Camera, Vector3 } from "three";

/** The moment the robot kicks the ball, in the robot's axes (x forward, y left, z up) */
export interface Kick {
  frame: number;
  time: number;
  /** Centre of the ball when it is kicked */
  ballPosition: Vector3;
  /** Metres per second */
  ballVelocity: Vector3;
  /** From the robot's ball to where the person, whose limbs differ a little, sees it */
  personOffset: Vector3;
}

/** What the feedback has to know about the moment that is shown */
export interface FeedbackMoment {
  /** Seconds into the round */
  time: number;
  /** Seconds since the kick in the dance's own time, which slows down with the dancers */
  danceTimeSinceKick: number;
  /** 1 while both bodies are whole, 0 while they are apart */
  wholeness: number;
  robotPosition: Vector3;
  personToes: Vector3;
  watchPosition: Vector3;
  /** Size of a point one metre away, in pixels */
  pointSize: number;
  /** How far apart the two stand, where 2 is the width of the picture */
  gap: number;
  camera: Camera;
}
