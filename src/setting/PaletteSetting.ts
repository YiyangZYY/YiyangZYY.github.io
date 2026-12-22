/*
Colours and light levels of the animation, for the light and the dark page.
*/

/** Orange shared by the robot, the ball and everything the kick lights up */
export const ACCENT_COLOR = "#f2541b";

/** Colours and light levels that differ between the light and the dark page */
export interface Palette {
  environmentIntensity: number;
  groundLight: string;
  ambientIntensity: number;
  rimIntensity: number;
  shadowOpacity: number;
  floorDots: string;
  /** Robot */
  shell: string;
  metal: string;
  outline: string;
  fadedPart: string;
  /** Person */
  skin: string;
  glassesFrame: string;
  watchBand: string;
  watchFibre: string;
  watchCase: string;
  /** What runs between them */
  threadAtPerson: string;
  pulse: string;
}

const lightPalette: Palette = {
  environmentIntensity: 0.34,
  groundLight: "#b9b5ae",
  ambientIntensity: 0.5,
  rimIntensity: 0.8,
  shadowOpacity: 0.24,
  floorDots: "#7d838a",
  shell: "#e9e6e0",
  metal: "#34373b",
  outline: "#a3a29c",
  fadedPart: "#f1f1ee",
  skin: "#1d3a4d",
  glassesFrame: "#15181b",
  watchBand: "#191c20",
  watchFibre: "#2c3137",
  watchCase: "#2a2f35",
  threadAtPerson: "#2f6384",
  pulse: "#ef4508"
};

const darkPalette: Palette = {
  environmentIntensity: 0.55,
  groundLight: "#39424b",
  ambientIntensity: 0.6,
  rimIntensity: 2.6,
  shadowOpacity: 0.45,
  floorDots: "#7f8c97",
  shell: "#e6e4df",
  metal: "#474f58",
  outline: "#6b7a86",
  fadedPart: "#27313a",
  skin: "#a9c3d4",
  glassesFrame: "#e9ebec",
  watchBand: "#c9ced2",
  watchFibre: "#8b949c",
  watchCase: "#eef0f1",
  threadAtPerson: "#8fb4cc",
  pulse: "#ff7a3d"
};

export function getPalette(): Palette {
  return matchMedia("(prefers-color-scheme: dark)").matches ? darkPalette : lightPalette;
}
