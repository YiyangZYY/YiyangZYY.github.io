/*
Mouse and touch on the canvas.
*/

import { Vector2 } from "three";

/** Radians the scene turns for every pixel the pointer is dragged */
const TURN_PER_PIXEL = 0.008;

/** Follows the pointer over the canvas: dragging turns the scene, resting on it points at the robot */
export class PointerInput {
  /** How far the scene has been turned by hand, in radians */
  public turn = 0;

  /** Whether a mouse is over the canvas */
  public isOver = false;

  private readonly canvas: HTMLCanvasElement;
  private readonly onChange: () => void;
  private readonly listeners = new AbortController();
  private readonly position = new Vector2();
  private dragX: number | null = null;

  /**
   * @param canvas canvas to listen on
   * @param onChange called when there may be something new to draw
   */
  public constructor(canvas: HTMLCanvasElement, onChange: () => void) {
    this.canvas = canvas;
    this.onChange = onChange;

    const { signal } = this.listeners;
    canvas.addEventListener("pointerdown", event => this.startDrag(event), { signal });
    canvas.addEventListener("pointermove", event => this.move(event), { signal });
    canvas.addEventListener("pointerup", () => this.endDrag(), { signal });
    canvas.addEventListener("pointercancel", () => this.endDrag(), { signal });
    canvas.addEventListener("pointerleave", () => this.leave(), { signal });
  }

  /** Position in the picture from -1 to 1 on both axes, null while it points at nothing */
  public get target(): Vector2 | null {
    return this.isOver && this.dragX === null ? this.position : null;
  }

  public dispose(): void {
    this.listeners.abort();
  }

  private startDrag(event: PointerEvent): void {
    this.dragX = event.clientX;
    this.canvas.setPointerCapture(event.pointerId);
  }

  private move(event: PointerEvent): void {
    if (this.dragX !== null) {
      this.turn -= (event.clientX - this.dragX) * TURN_PER_PIXEL;
      this.dragX = event.clientX;
    }
    if (event.pointerType === "mouse") this.pointAt(event);
    this.onChange();
  }

  private pointAt(event: PointerEvent): void {
    const box = this.canvas.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    this.position.set(x * 2 - 1, 1 - y * 2);
    this.isOver = true;
  }

  private endDrag(): void {
    this.dragX = null;
  }

  private leave(): void {
    this.isOver = false;
    this.onChange();
  }
}
