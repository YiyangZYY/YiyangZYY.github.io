/*
The animation on the home page. Start here.

A person dances, and a robot somewhere else repeats it a moment later. The robot
kicks a ball, which the person sees and feels. In mid-leap time slows and both
come apart, then close again before they land. Everything follows from one clock
and one recorded human dance (CMU motion capture, clip 05_08).

  person    the person, a cloud of points with smart glasses and a watch
  stream    person -> robot: the movement, as sheets of fine threads
  robot     the robot that repeats it
  feedback  robot -> person: the ball in sight, and the touch
  stage     light, floor, camera and pointer

Axes of both dancers: x forward, y left, z up, in metres. Times are in seconds.
*/

export type { HoveredJoint } from "./types";
export { DancerScene } from "./DancerScene";
