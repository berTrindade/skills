/** The camera, the clock and the checks. One sheet holds every scene (640×360 units each) and the camera moves from one to the next. Drawings live in sketch.tsx. */
import React, {createContext, useContext} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Easing, interpolate, staticFile, useCurrentFrame} from 'remotion';

export const FPS = 30, PW = 640, PH = 360, BASE = 320;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const, MOVE = Easing.bezier(0.6, 0, 0.15, 1);

/* ── time ── */
export const Clock0 = createContext<number | null>(null);
export const useReal = () => useCurrentFrame() / FPS;
/** Seconds of narration, held at the scene's own start/end while the camera is elsewhere. */
export const useT = () => { const r = useReal(); return useContext(Clock0) ?? r; };
/** 0→1 from `at`, d seconds. */
export const ramp = (t: number, at: number, d = 0.5) => interpolate(t, [at, at + d], [0, 1], {...clamp, easing: MOVE});
/** Keyframes [[time, value], ...]. */
export const kf = (t: number, f: [number, number][]) => f.length === 1 ? f[0][1] : interpolate(t, f.map((x) => x[0]), f.map((x) => x[1]), {...clamp, easing: MOVE});
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
/** at('phrase', after) → second the phrase is said. Throws if it isn't in the audio. */
export const makeAt = (words: {w: string; t: number}[]) => (phrase: string, after = 0): number => {
  const ps = phrase.split(/\s+/).map(norm).filter(Boolean);
  for (let i = 0; i < words.length; i++) if (words[i].t >= after && ps.every((p, j) => words[i + j] && norm(words[i + j].w) === p)) return words[i].t;
  throw new Error(`phrase not found in the audio: "${phrase}"`);
};

/* ── the self-check review.sh reads ── */
export const Width = createContext(PW);
export const useInside = (name: string, t: number, x: number, y: number, w: number, h: number) => {
  const pw = useContext(Width), over = Math.max(6 - x, x + w - (pw - 6), 6 - y, y + h - (PH - 4));
  if (over > 1) console.warn(`OVERFLOW t=${t.toFixed(2)} box=${name.replace(/\s+/g, '_')} over=${Math.round(over)}px`);
};

/* ── the sheet and its camera ── */
/** from = second its first word is said. col/row = slot on the sheet. cols = how many slots wide. shake = impact times. skip = on the sheet, but the camera never stops there. */
export type PanelDef = {from: number; col: number; row: number; cols?: number; skip?: boolean; floor?: boolean; shake?: number[]; C: React.FC};
type FrameProps = {x: number; y: number; w: number; t: number; from: number; floor?: boolean; children: React.ReactNode};
export type Skin = {gapX: number; gapY: number; bg: string; Frame: React.FC<FrameProps>; faces: string[][]; amp: number};
export const makeStage = (audio: string, panels: PanelDef[], end: number, zoomOut: number, {gapX, gapY, bg, Frame, faces, amp: hard}: Skin) => {
  const box = (p: PanelDef) => { const w = (p.cols ?? 1) * (PW + gapX) - gapX; return {x: p.col * (PW + gapX), y: p.row * (PH + gapY), w}; }, stops = panels.filter((p) => !p.skip);
  const pageW = Math.max(...panels.map((p) => box(p).x + box(p).w)), pageH = Math.max(...panels.map((p) => box(p).y + PH));
  const view = (p: PanelDef) => { const b = box(p); return [b.x + b.w / 2, b.y + PH / 2, Math.min(1728 / b.w, 972 / PH)]; };
  const Stage: React.FC = () => {
    const t = useReal(), ready = useFonts(faces); if (!ready) return null;
    let cam = view(stops[0]);
    stops.slice(1).forEach((p) => { const k = interpolate(t, [p.from - 0.5, p.from + 0.15], [0, 1], {...clamp, easing: MOVE}), v = view(p); cam = cam.map((c, i) => c + (v[i] - c) * k); });
    const cur = stops.reduce((a, p, i) => t >= p.from - 0.18 ? i : a, 0), to = stops[cur + 1]?.from ?? zoomOut;
    const push = 1 + 0.035 * Math.sin(Math.PI * interpolate(t, [stops[cur].from - 0.18, to - 0.18], [0, 1], clamp));
    const z = interpolate(t, [zoomOut, zoomOut + 1.1], [0, 1], {...clamp, easing: MOVE}), full = [pageW / 2, pageH / 2, Math.min(1800 / pageW, 1010 / pageH)];
    cam = cam.map((c, i) => c + (full[i] - c) * z);
    const hit = stops[cur].shake?.find((s) => t >= s && t < s + 0.35), amp = hit === undefined ? 0 : hard * (1 - (t - hit) / 0.35);
    const [cx, cy, sc] = [cam[0], cam[1], cam[2] * push];
    return <AbsoluteFill style={{background: bg}}><Audio src={staticFile(audio)} />
      {/* the 0.01° turn stops Chrome snapping text baselines to whole pixels, which makes text jump during the slow zoom */}
      <svg width={1920} height={1080} textRendering="geometricPrecision">
        <g transform={`translate(${960 + Math.sin(t * 90) * amp} ${540 + Math.cos(t * 70) * amp}) rotate(0.01) scale(${sc}) translate(${-cx} ${-cy})`}>
          {panels.map((p, i) => { const b = box(p); if (Math.abs(b.x + b.w / 2 - cx) > b.w / 2 + gapX + 970 / sc || Math.abs(b.y + PH / 2 - cy) > PH / 2 + 550 / sc) return null;
            return <Frame key={i} from={p.from} x={b.x} y={b.y} w={b.w} floor={p.floor} t={Math.min(Math.max(t, p.from - 0.4), (panels[i + 1]?.from ?? end + 9) - 0.2)}><p.C /></Frame>; })}
        </g></svg></AbsoluteFill>;
  };
  return Stage;
};
export const useFonts = (faces: string[][]) => {
  const [ready, set] = React.useState(false); const [h] = React.useState(() => delayRender('fonts'));
  React.useEffect(() => { Promise.all(faces.map(([f, u, weight]) => new FontFace(f, `url(${staticFile(u)})`, {weight}).load().then((x) => document.fonts.add(x)))).then(() => { set(true); continueRender(h); }); }, [h]);
  return ready;
};
