/*
Canvas and camera. The camera draws both places, one over the other.
*/

import { NeutralToneMapping, PerspectiveCamera, VSMShadowMap, WebGLRenderer } from "three";
import { clamp01 } from "@/utils/math";
import type { Stage } from "./Stage";

type Dancer = "person" | "robot";

/** Canvas width in pixels up to which the two share it evenly, with nothing beside them */
const NARROW_WIDTH = 900;

/**
 * Room for the two on a wide page, as shares of the canvas height: from the person to the robot,
 * and from the robot to the right edge of the block. With the person's own arm (0.29) that makes
 * the 1.16 in index.css.
 */
const DANCER_GAP = 0.57;
const ROBOT_REACH = 0.3;

/** Size of the points of the person, as a share of the canvas height */
const POINT_SIZE = 0.0215;

const MAX_PIXEL_RATIO = 2;

/** The canvas, and the camera that looks at both dancers */
export class View {
  public readonly renderer: WebGLRenderer;
  public readonly camera = new PerspectiveCamera(20, 1, 0.1, 40);

  private readonly canvas: HTMLCanvasElement;
  private width = 1;
  private height = 1;
  /** Right edge of the block of text and dancers, in pixels from the left of the canvas */
  private blockRight = 1;
  private pixelRatio = Math.min(devicePixelRatio, MAX_PIXEL_RATIO);

  public constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    this.renderer.toneMapping = NeutralToneMapping;
    this.renderer.autoClear = false;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = VSMShadowMap;
  }

  /** Size of a point one metre away, in pixels */
  public get pointSize(): number {
    return this.height * this.pixelRatio * POINT_SIZE * (1 + 0.3 * this.narrowness);
  }

  /** How far apart the two stand, where 2 is the width of the picture */
  public get gap(): number {
    return 2 * (this.shareOf("robot") - this.shareOf("person"));
  }

  /** Whether the picture can still be drawn with fewer pixels */
  public get canReduceQuality(): boolean {
    return this.pixelRatio > 1;
  }

  /** Takes over the size the canvas has on the page */
  public fitToCanvas(): void {
    this.width = this.canvas.clientWidth;
    this.height = this.canvas.clientHeight;
    const block = this.canvas.closest("section") ?? this.canvas;
    this.blockRight = block.getBoundingClientRect().right - this.canvas.getBoundingClientRect().left;
    this.resizeRenderer();
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
  }

  public reduceQuality(): void {
    this.pixelRatio = 1;
    this.resizeRenderer();
  }

  /**
   * Moves the camera around the dancers
   * @param angle around them, in radians
   * @param openness how far they have come apart, 0 to 1; the camera steps back to show all of it
   */
  public orbit(angle: number, openness: number): void {
    const distance = 6.5 + 2.1 * openness + this.narrowness * 3.2;
    this.camera.position.set(Math.sin(angle) * distance, 1.15 + 0.35 * openness, Math.cos(angle) * distance);
    this.camera.lookAt(0, 0.79 - 0.06 * openness, 0);
    this.camera.updateMatrixWorld();
  }

  /** Shifts the picture so that the middle of the scene appears where one of the two stands */
  public aimAt(dancer: Dancer): void {
    const shift = (0.5 - this.shareOf(dancer)) * this.width;
    this.camera.setViewOffset(this.width, this.height, shift, 0, this.width, this.height);
  }

  public render(stage: Stage): void {
    this.renderer.clear();
    this.aimAt("person");
    this.renderer.render(stage.personScene, this.camera);
    this.renderer.clearDepth();
    this.aimAt("robot");
    this.renderer.render(stage.robotScene, this.camera);
  }

  public dispose(): void {
    this.renderer.dispose();
  }

  /** 0 for a wide canvas, 1 for a tall one */
  private get narrowness(): number {
    return clamp01((1.25 - this.width / this.height) / 0.5);
  }

  /** Where one of the two stands, as a share of the picture's width */
  private shareOf(dancer: Dancer): number {
    if (this.width <= NARROW_WIDTH) return dancer === "person" ? 0.27 : 0.73;
    const fromRight = dancer === "robot" ? ROBOT_REACH : ROBOT_REACH + DANCER_GAP;
    return (this.blockRight - fromRight * this.height) / this.width;
  }

  private resizeRenderer(): void {
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(this.width, this.height, false);
  }
}
