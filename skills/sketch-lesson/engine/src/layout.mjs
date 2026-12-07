/** Where everything sits, in drawing units. The film and the player page both use it. */
export const FPS = 30, W = 640, H = 360, GAP_X = 84, GAP_Y = 60;
/** How many video pixels one unit takes while the camera is on a scene. */
export const NEAR = 2.7;
/** Seconds after the last word: the camera leaves, the whole sheet is in view, the film ends. */
export const LEAVE = 0.5, AWAY = 1.6, HOLD = 4.4;
/** The sheet for n scenes: the title card first, then the scenes in reading order. far = pixels per unit when all of it is in view. */
export const sheet = (n) => {
  const cols = Math.ceil(Math.sqrt(n + 1)), rows = Math.ceil((n + 1) / cols), w = cols * (W + GAP_X) - GAP_X, h = rows * (H + GAP_Y) - GAP_Y;
  return {w, h, far: Math.min(1800 / w, 1010 / h), at: (i) => [i % cols * (W + GAP_X), Math.floor(i / cols) * (H + GAP_Y)]};
};
