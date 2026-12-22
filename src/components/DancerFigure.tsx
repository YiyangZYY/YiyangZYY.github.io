/*
The canvas of the animation on the home page, with its two buttons.
*/

import { type RefObject, useCallback, useEffect, useRef, useState } from "react";
import type { DancerScene, HoveredJoint } from "@/modules/dancer";

type LoadState = "loading" | "ready" | "failed";

interface Dancer {
  state: LoadState;
  isPlaying: boolean;
  isApart: boolean;
  togglePlaying: () => void;
  toggleApart: () => void;
}

/**
 * Runs the scene of the home page on a canvas
 * @param canvas canvas to draw on
 * @param onHover called with the joint under the pointer; must stay the same function between renders
 */
function useDancer(canvas: RefObject<HTMLCanvasElement | null>, onHover: (joint: HoveredJoint | null) => void): Dancer {
  const scene = useRef<DancerScene | null>(null);
  const [isStill] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [state, setState] = useState<LoadState>("loading");
  const [isPlaying, setIsPlaying] = useState(!isStill);
  const [isApart, setIsApart] = useState(false);

  useEffect(() => {
    let isGone = false;

    async function start(): Promise<void> {
      // The 3D code is large, so it is loaded after the text of the page
      const { DancerScene } = await import("@/modules/dancer");
      if (isGone || !canvas.current) return;

      const loaded = await DancerScene.load(canvas.current, { baseUrl: "./dancer/", isStill, onHover });
      if (isGone) {
        loaded.dispose();
        return;
      }
      scene.current = loaded;
      setState("ready");
      // Lets a screenshot script choose the moment; left out of normal builds
      if (import.meta.env.MODE === "shots") Object.assign(window, { dancer: loaded });
    }

    start().catch((error: unknown) => {
      console.error(error);
      if (!isGone) setState("failed");
    });

    return () => {
      isGone = true;
      scene.current?.dispose();
      scene.current = null;
    };
  }, [canvas, isStill, onHover]);

  function togglePlaying(): void {
    scene.current?.setPlaying(!isPlaying);
    setIsPlaying(!isPlaying);
  }

  function toggleApart(): void {
    scene.current?.setApart(!isApart);
    setIsApart(!isApart);
  }

  return { state, isPlaying, isApart, togglePlaying, toggleApart };
}

const DESCRIPTION = [
  "A person wearing smart glasses and a watch dances, drawn as a cloud of points.",
  "Fine threads carry the movement to a humanoid robot, which repeats it a moment later.",
  "The robot kicks a ball that is only there; the person sees the ball as points,",
  "and feels the touch as a ripple up the same leg while the watch vibrates.",
  "At the top of a leap both come apart, then close again and land."
].join(" ");

/** `left_knee_link` becomes `Left knee` */
function toReadableName(bodyName: string): string {
  const words = bodyName.replace("_link", "").replace(/_/g, " ");
  return words[0].toUpperCase() + words.slice(1);
}

/** Two labels in one place, so that a button keeps its width while one fades into the other */
function SwitchingLabel({ labels, current }: { labels: [string, string]; current: 0 | 1 }) {
  return labels.map((label, i) => (
    <span key={label} aria-hidden={i !== current}>
      {label}
    </span>
  ));
}

/** The animation on the home page; it leaves no trace if it cannot run */
export function DancerFigure() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const readout = useRef<HTMLParagraphElement>(null);

  // Written directly, because it changes with every frame
  const showJoint = useCallback((joint: HoveredJoint | null): void => {
    const text = joint ? `${toReadableName(joint.name)}, ${joint.degrees}°` : "";
    if (readout.current && readout.current.textContent !== text) readout.current.textContent = text;
  }, []);

  const { state, isPlaying, isApart, togglePlaying, toggleApart } = useDancer(canvas, showJoint);
  if (state === "failed") return null;

  return (
    <figure className={`dancer ${state}`}>
      <canvas ref={canvas} role="img" aria-label={DESCRIPTION} />
      <p className="readout" ref={readout} aria-hidden="true" />
      <div className="controls">
        <button type="button" disabled={state !== "ready"} onClick={togglePlaying}>
          <SwitchingLabel labels={["Play", "Pause"]} current={isPlaying ? 1 : 0} />
        </button>
        <button type="button" disabled={state !== "ready"} onClick={toggleApart}>
          <SwitchingLabel labels={["Take it apart", "Put it together"]} current={isApart ? 1 : 0} />
        </button>
      </div>
    </figure>
  );
}
