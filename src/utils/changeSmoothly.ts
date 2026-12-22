import { flushSync } from "react-dom";

let latest: ViewTransition | null = null;

/**
 * Makes a change on the page and lets the browser fade from the old state to the new one
 *
 * While it runs, <html> has the class `name`; index.css says there which parts move.
 * Without support, or for visitors who prefer reduced motion, the change is instant.
 */
export function changeSmoothly(name: string, change: () => void): void {
  const canAnimate = "startViewTransition" in document && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!canAnimate) {
    change();
    return;
  }

  const { classList } = document.documentElement;
  classList.add(name);
  const transition = document.startViewTransition(() => flushSync(change));
  latest = transition;
  void transition.finished.finally(() => {
    // A quick second click replaces the first change and still needs the class
    if (latest === transition) classList.remove(name);
  });
}
