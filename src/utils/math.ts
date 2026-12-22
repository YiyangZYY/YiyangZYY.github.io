/*
The little maths that the animation needs.
*/

export function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

/** 0 at `start`, 1 at `end`, with a soft beginning and end; `start` may be the larger of the two */
export function smoothstep(start: number, end: number, value: number): number {
  const progress = clamp01((value - start) / (end - start));
  return progress * progress * (3 - 2 * progress);
}

export function easeInOutQuart(progress: number): number {
  return progress < 0.5 ? 8 * progress ** 4 : 1 - (-2 * progress + 2) ** 4 / 2;
}

/** Moves `current` towards `target` by at most `step` */
export function approach(current: number, target: number, step: number): number {
  return target > current ? Math.min(target, current + step) : Math.max(target, current - step);
}

/** A bell curve that is 1 at `centre` */
export function bell(value: number, centre: number, width: number): number {
  return Math.exp(-(((value - centre) / width) ** 2));
}

/**
 * Reads one column of a table between two rows, on a Catmull-Rom curve so that the motion has no corners
 * @param rows the table, one row per frame
 * @param row the row before the wanted place
 * @param fraction how far on towards the next row, 0 to 1
 * @param column the column to read
 */
export function interpolateRows(rows: number[][], row: number, fraction: number, column: number): number {
  const before = rows[Math.max(0, row - 1)][column];
  const start = rows[row][column];
  const end = rows[row + 1][column];
  const after = rows[Math.min(rows.length - 1, row + 2)][column];

  const cubic = 3 * (start - end) + after - before;
  const quadratic = 2 * before - 5 * start + 4 * end - after + fraction * cubic;
  return start + 0.5 * fraction * (end - before + fraction * quadratic);
}
