/** The clock, the cues and the camera. One sheet holds every scene (640×360 units each) and the camera moves from one to the next. Drawings live in sketch.tsx. */
import React, {createContext, useContext} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Easing, interpolate, staticFile, useCurrentFrame} from 'remotion';
import script from 'lesson/lesson.json';
import take from 'lesson/voice/timing.json';
import {AWAY, FPS, H, LEAVE, NEAR, sheet, W} from './layout.mjs';

export const BASE = 320;
const MOVE = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.6, 0, 0.15, 1)} as const;

/* ── time ── */
/** The second and the name of the scene being drawn. A scene's clock stops while the camera is elsewhere. */
export const Here = createContext<{t: number; name: string} | null>(null);
/** Seconds of film. */
export const useReal = () => useCurrentFrame() / FPS;
/** Seconds of film, as this scene sees them. Compare it with cues. */
export const useNow = () => { const r = useReal(); return useContext(Here)?.t ?? r; };
/** 0→1 over d seconds from `at`. */
export const ramp = (t: number, at: number, d = 0.5) => interpolate(t, [at, at + d], [0, 1], MOVE);
/** A value that passes through [second, value] stops. */
export const through = (t: number, stops: [number, number][]) => interpolate(t, stops.map((s) => s[0]), stops.map((s) => s[1]), MOVE);

/* ── cues ── */
const plain = (s: string) => ` ${s.toLowerCase().split(/\s+/).map((w) => w.replace(/[^\p{L}\p{N}]/gu, '')).join(' ')} `;
/** const on = cues('Two writes') → on('Ana was told') is the second that phrase is said in that scene. nth picks a repeat. */
export const cues = (name: string) => {
  const lines = take.scenes[script.scenes.findIndex((s) => s.name === name)]?.lines;
  if (!lines) throw new Error(`lesson.json has no recorded scene called "${name}"`);
  const said = plain(lines.map((l) => l.text).join(' ')), seconds = lines.flatMap((l) => l.words);
  return (phrase: string, nth = 1) => {
    let p = -1;
    for (let k = 0; k < nth; k++) { p = said.indexOf(plain(phrase), p + 1); if (p < 0) throw new Error(`"${phrase}" is not said in "${name}". The scene says:${said}`); }
    return seconds[said.slice(0, p + 1).split(' ').length - 2];
  };
};

/* ── what `sketch.mjs check` reports ── */
export const useReport = () => { const name = useContext(Here)?.name ?? 'title'; return (what: string, problem: string) => console.warn('SKETCH ' + JSON.stringify([name, what, problem])); };
/** Reports a box that leaves its scene. */
export const useInside = (what: string, x: number, y: number, w: number, h: number) => {
  const report = useReport(), over = Math.round(Math.max(6 - x, x + w - (W - 6), 6 - y, y + h - (H - 4)));
  if (over > 1) report(what, `${over} units outside its scene`);
};

/* ── the sheet and its camera ── */
type Card = React.FC<{x: number; y: number; from: number; floor?: boolean; children: React.ReactNode}>;
export type Scene = React.FC & {shake?: number};
export const makeFilm = (scenes: Scene[], Title: React.FC, Frame: Card, fonts: [string, string, string][], paper: string): React.FC => {
  const {w, h, far, at} = sheet(scenes.length), starts = take.scenes.map((s) => s.from), leave = take.scenes.at(-1)!.to + LEAVE;
  const near = (i: number) => { const [x, y] = at(i + 1); return [x + W / 2, y + H / 2, NEAR]; };
  return () => {
    const t = useReal(); if (!useFonts(fonts)) return null;
    // the move ends just before the first word, so the player can start a scene there without showing it
    let cam = near(0); starts.slice(1).forEach((s, i) => { const k = interpolate(t, [s - 0.75, s - 0.1], [0, 1], MOVE); cam = cam.map((c, j) => c + (near(i + 1)[j] - c) * k); });
    const away = interpolate(t, [leave, leave + AWAY - LEAVE], [0, 1], MOVE); cam = cam.map((c, j) => c + ([w / 2, h / 2, far][j] - c) * away);
    const now = starts.findLastIndex((s, i) => !i || t >= s - 0.3), push = 1 + 0.035 * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - starts[now] + 0.3) / ((starts[now + 1] ?? leave + 0.3) - starts[now]))));
    const hit = scenes[now].shake ?? 1e9, jolt = t >= hit && t < hit + 0.35 ? 6 * (1 - (t - hit) / 0.35) : 0, [cx, cy, z] = [cam[0], cam[1], cam[2] * push];
    const seen = (i: number) => { const [x, y] = at(i); return Math.abs(x + W / 2 - cx) < W / 2 + 84 + 970 / z && Math.abs(y + H / 2 - cy) < H / 2 + 550 / z; };
    return <AbsoluteFill style={{background: paper}}><Audio src={staticFile('voice.wav')} />
      {/* the 0.01° turn stops Chrome snapping text baselines to whole pixels, which makes text jump during the slow zoom */}
      <svg width={1920} height={1080} textRendering="geometricPrecision"><g transform={`translate(${960 + Math.sin(t * 90) * jolt} ${540 + Math.cos(t * 70) * jolt}) rotate(0.01) scale(${z}) translate(${-cx} ${-cy})`}>
        {seen(0) && <Frame x={0} y={0} from={leave + 1.1} floor={false}><Title /></Frame>}
        {scenes.map((S, i) => seen(i + 1) && <Here.Provider key={i} value={{name: script.scenes[i].name, t: Math.min(Math.max(t, starts[i] - 0.4), (starts[i + 1] ?? 1e6) - 0.3)}}><Frame x={at(i + 1)[0]} y={at(i + 1)[1]} from={starts[i]}><S /></Frame></Here.Provider>)}
      </g></svg></AbsoluteFill>;
  };
};
const useFonts = (fonts: [string, string, string][]) => {
  const [ok, set] = React.useState(false), [wait] = React.useState(() => delayRender('fonts'));
  React.useEffect(() => { Promise.all(fonts.map(([name, url, weight]) => new FontFace(name, `url(${url})`, {weight}).load().then((f) => document.fonts.add(f)))).then(() => { set(true); continueRender(wait); }); }, [wait]);
  return ok;
};
