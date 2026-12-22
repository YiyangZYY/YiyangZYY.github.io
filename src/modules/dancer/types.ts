/** The joint under the pointer */
export interface HoveredJoint {
  name: string;
  degrees: number;
}

export interface DancerOptions {
  /** Folder of the models and the recorded dance, with a slash at its end */
  baseUrl: string;
  /** Show a still picture: for visitors who prefer reduced motion */
  isStill: boolean;
  onHover: (joint: HoveredJoint | null) => void;
}
