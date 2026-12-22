/*
The path of one hand through a round, smoothed.
*/

import { Vector3 } from "three";

const SAMPLE_COUNT = 240;

/** Seconds over which the track is smoothed */
const SMOOTHING_TIME = 0.2;

/**
 * The path of a hand through one round, with only its broad movement kept
 *
 * The end of the round runs on into its beginning, so there is no seam.
 */
export class HandTrack {
  private readonly period: number;
  private readonly samples: Vector3[];

  /**
   * @param readPosition where the hand is at a time of the round
   * @param period length of the round in seconds
   */
  public constructor(readPosition: (time: number) => Vector3, period: number) {
    this.period = period;
    const raw = Array.from({ length: SAMPLE_COUNT }, (_, i) => readPosition((i / SAMPLE_COUNT) * period));
    this.samples = raw.map((_, i) => this.averageAround(raw, i));
  }

  /** Position at any time; times outside the round wrap around */
  public read(time: number, target: Vector3): Vector3 {
    const turn = (((time / this.period) % 1) + 1) % 1;
    const position = turn * SAMPLE_COUNT;
    const index = Math.floor(position) % SAMPLE_COUNT;
    const next = (index + 1) % SAMPLE_COUNT;
    return target.copy(this.samples[index]).lerp(this.samples[next], position - Math.floor(position));
  }

  private averageAround(raw: Vector3[], index: number): Vector3 {
    const spread = (SMOOTHING_TIME / this.period) * SAMPLE_COUNT;
    const reach = Math.ceil(spread * 3);
    const sum = new Vector3();
    let totalWeight = 0;
    for (let step = -reach; step <= reach; step++) {
      const weight = Math.exp(-(step * step) / (2 * spread * spread));
      sum.addScaledVector(raw[(index + step + SAMPLE_COUNT) % SAMPLE_COUNT], weight);
      totalWeight += weight;
    }
    return sum.divideScalar(totalWeight);
  }
}
