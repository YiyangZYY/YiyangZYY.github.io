/** One rigid body of the robot, placed relative to its parent */
interface RobotBody {
  name: string;
  /** Index of the parent body, -1 for the root */
  parent: number;
  pos: number[];
  /** 3 x 3 rotation, row by row */
  rot: number[];
  /** Axis of the joint that turns this body, null if it is fixed */
  axis: number[] | null;
}

/** Contents of public/dancer/motion.json */
export interface Dance {
  fps: number;
  bodies: RobotBody[];
  /** Joint angles, one row per frame */
  q: number[][];
  /** Position of the root, one row per frame */
  root: number[][];
  /** Rotation of the root, one row per frame */
  quat: number[][];
}
