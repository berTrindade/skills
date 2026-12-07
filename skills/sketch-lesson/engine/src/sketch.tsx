/**
 * sketch-lesson kit: one pen on one sheet of paper. The camera, timing and checks are in stage.tsx.
 * Everything is drawn with <Ink>, which turns any path into a wobbly pen line that draws itself. Three colours only: ink, paper, orange
 * (plus its pale marker). Orange means "look here". Rules: ../../STYLE.md.
 */
import React, {createContext, useContext} from 'react';
import {getWaveformPortion, useAudioData} from '@remotion/media-utils';
import {interpolate, staticFile, useCurrentFrame} from 'remotion';
import script from 'lesson/lesson.json';
import comicMono from '../fonts/ComicMono-Bold.ttf';
import shantell from '../fonts/ShantellSans-var.ttf';
import {GAP_X, W} from './layout.mjs';
import {BASE, makeFilm, Scene, useInside, useNow, useReal, useReport} from './stage';
export {BASE, cues, ramp, through, useNow} from './stage';

export const C = {ink: '#22201e', paper: '#fffdf8', hot: '#ff7a4d', wash: '#ffd5c2'};
export const HAND = '"Shantell Sans"', MONO = '"Comic Mono"';
const unit = (v: number) => Math.min(1, Math.max(0, v));

/* ── the pen ── */
/** How much of the current drawing is on the paper, 0→1. */
const Pen = createContext(1);
const hash = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const noise = (x: number, seed: number) => { const i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f); return (hash(i + seed) * (1 - k) + hash(i + 1 + seed) * k) * 2 - 1; };
let probe: SVGPathElement | null = null;
const cache = new Map<string, [number, number][][]>();
/** Points every ~3.5 units along each stroke (a stroke starts at an absolute M). */
const strokes = (d: string) => {
  const old = cache.get(d); if (old) return old;
  probe ??= document.createElementNS('http://www.w3.org/2000/svg', 'path');
  const out = d.split(/(?=M)/).map((sub) => { probe!.setAttribute('d', sub); const len = probe!.getTotalLength(), n = Math.max(2, Math.ceil(len / 3.5));
    return Array.from({length: n + 1}, (_, i) => { const p = probe!.getPointAtLength(len * i / n); return [p.x, p.y] as [number, number]; }); });
  if (cache.size > 4000) cache.clear();
  cache.set(d, out); return out;
};
/** A pen line along any path. `fill` colours the shape (orange sits a little off the line, like a print). The wobble redraws 7 times a second. */
export const Ink: React.FC<{d: string; w?: number; stroke?: string; fill?: string; a?: number; dash?: string; p?: number}> = ({d, w = 3, stroke = C.ink, fill, a = 1.1, dash, p = 1}) => {
  const boil = Math.floor(useCurrentFrame() / 4) % 4, q = Math.min(useContext(Pen), p); if (q <= 0) return null;
  // the seed comes from the path's letters, not its numbers, so an arm that moves keeps the same wobble
  const seed = [...d.replace(/[^a-zA-Z]/g, '')].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 997, 7);
  const paths = strokes(d).map((pts, k) => 'M' + pts.map(([x, y], i) => { const s = i * 0.14, e = seed + k * 17;
    return `${(x + a * noise(s, e) + a * 0.35 * noise(s, e + 200 + boil * 9)).toFixed(2)} ${(y + a * noise(s, e + 60) + a * 0.35 * noise(s, e + 300 + boil * 9)).toFixed(2)}`; }).join('L'));
  return <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    {fill && q > 0.55 && paths.map((s, i) => <path key={i} d={s} fill={C.paper} />)}
    {fill && fill !== C.paper && q > 0.55 && paths.map((s, i) => <path key={i} d={s} fill={fill} transform={fill === C.ink ? undefined : 'translate(2.5 2)'} />)}
    {paths.map((s, i) => <path key={i} d={s} stroke={stroke} strokeWidth={w} pathLength={q < 1 ? 1 : undefined} strokeDasharray={q < 1 ? `${q} 2` : dash} />)}
  </g>;
};
/** Draws its children at `at` and takes them off the paper at `out`. Nothing pops or fades. */
export const Draw: React.FC<{at?: number; out?: number; d?: number; children: React.ReactNode}> = ({at = -9, out = 1e9, d = 0.45, children}) => {
  const t = useNow(), q = useContext(Pen), report = useReport(); if (out < at + d) report(`drawn at ${at.toFixed(1)} s`, `erased at ${out.toFixed(1)} s, before the pen is done`);
  if (t < at || t > out + 0.14) return null;
  return <Pen.Provider value={Math.min(q, unit((t - at) / d), 1 - unit((t - out) / 0.14))}>{children}</Pen.Provider>;
};
/** Filled details (eyes, dots) that appear once the outline around them exists. */
const Late: React.FC<{children: React.ReactNode}> = ({children}) => useContext(Pen) > 0.55 ? <>{children}</> : null;

/* ── words ── */
let ctx: CanvasRenderingContext2D | null = null;
export const widthOf = (s: string, size: number, font = HAND) => { ctx ??= document.createElement('canvas').getContext('2d')!; ctx.font = `700 ${size}px ${font}`; return ctx.measureText(s).width; };
/** Handwriting, written letter by letter while its drawing is on the way. */
export const Txt: React.FC<{x: number; y: number; size: number; children: string; font?: string; fill?: string; anchor?: 'start' | 'middle'}> = ({x, y, size, children, font = HAND, fill = C.ink, anchor = 'middle'}) => {
  const n = Math.ceil(children.length * unit((useContext(Pen) - 0.15) / 0.85)); if (!n) return null;
  return <text x={anchor === 'middle' ? x - widthOf(children, size, font) / 2 : x} y={y} xmlSpace="preserve" style={{fontFamily: font, fontSize: size, fontWeight: 700, fill}}>{children.slice(0, n)}</text>;
};
/** Speech (or thought) balloon centred on x, top at y, tail ending at `to`. The outline and the tail are one line. */
export const Balloon: React.FC<{x: number; y: number; lines: string[]; to: [number, number]; at?: number; out?: number; think?: boolean; size?: number}> = (p) => <Draw at={p.at} out={p.out}><BalloonIn {...p} /></Draw>;
const BalloonIn: React.FC<React.ComponentProps<typeof Balloon>> = ({x, y, lines, to, think, size = 18}) => {
  const t = useNow(), lh = size * 1.22, w = Math.max(...lines.map((l) => widthOf(l, size))) + 28, h = lines.length * lh + 13, l = x - w / 2, b = y + h;
  useInside(lines[0], l, y, w, h);
  const side = !think && (to[0] < l ? -1 : to[0] > l + w ? 1 : 0), X = (v: number) => side === -1 ? 2 * x - v : v, R = l + w, r = side ? Math.min(14, h / 2 - 6) : Math.min(16, h / 2), my = y + h / 2, tb = Math.min(Math.max(to[0], l + 24), R - 24);
  const round = `L${X(R)} ${y + r} Q${X(R)} ${y} ${X(R - r)} ${y} L${X(l + r)} ${y} Q${X(l)} ${y} ${X(l)} ${y + r} L${X(l)} ${b - r} Q${X(l)} ${b} ${X(l + r)} ${b}`, end = `L${X(R - r)} ${b} Q${X(R)} ${b} ${X(R)} ${b - r}`;
  const d = side ? `M${X(R)} ${my + 6} L${to[0]} ${to[1]} L${X(R)} ${my - 6} ${round} ${end} Z` : think ? `M${R} ${b - r} ${round} ${end} Z` : `M${R} ${b - r} ${round} L${tb - 7} ${b} L${to[0]} ${to[1]} L${tb + 7} ${b} ${end} Z`;
  return <><Ink d={d} w={2.8} fill={C.paper} />
    {think && <Late>{[0.35, 0.8].map((f, i) => <circle key={i} cx={tb + (to[0] - tb) * f} cy={b + (to[1] - b) * f} r={4.5 - i * 1.8} fill={C.paper} stroke={C.ink} strokeWidth={2.4} />)}</Late>}
    {lines.map((s, i) => <Txt key={i} x={x} y={y + 6 + lh * (i + 0.8)} size={size}>{s}</Txt>)}</>;
};
/** Where we are: a heading over a swipe of marker, top left. */
export const Cap: React.FC<{text: string; at?: number; out?: number; x?: number; y?: number}> = (p) => <Draw at={p.at} out={p.out} d={0.6}><CapIn {...p} /></Draw>;
const CapIn: React.FC<React.ComponentProps<typeof Cap>> = ({text, x = 22, y = 12}) => {
  const w = widthOf(text, 26); useInside(text, x - 4, y, w + 8, 34);
  return <><Ink d={`M${x} ${y + 24} L${x + w + 2} ${y + 22}`} stroke={C.wash} w={14} /><Txt x={x} y={y + 26} size={26} anchor="start">{text}</Txt></>;
};
/** Says which real part a character or prop is. Paper behind it keeps it readable over a line. */
export const Tag: React.FC<{x: number; y?: number; text: string; at?: number; out?: number}> = ({x, y = 339, text, at, out}) => {
  const w = widthOf(text, 16) + 10;
  return <Draw at={at} out={out}><Late><rect x={x - w / 2} y={y - 9} width={w} height={19} fill={C.paper} /></Late><Txt x={x} y={y + 5.5} size={16}>{text}</Txt></Draw>;
};
/** The number or word that matters: big, underlined twice in orange. */
export const Shout: React.FC<{x: number; y: number; text: string; at?: number; out?: number; size?: number}> = (p) => <Draw at={p.at} out={p.out}><ShoutIn {...p} /></Draw>;
const ShoutIn: React.FC<React.ComponentProps<typeof Shout>> = ({x, y, text, size = 30}) => {
  const w = widthOf(text, size), u = y + size * 0.52; useInside(text, x - w / 2, y - size * 0.5, w, size * 1.2);
  return <><Ink d={`M${x - w / 2} ${u} Q${x} ${u - size * 0.14} ${x + w / 2} ${u - 1} M${x - w * 0.36} ${u + size * 0.17} Q${x} ${u + size * 0.06} ${x + w * 0.4} ${u + size * 0.14}`} stroke={C.hot} w={Math.max(3.5, size * 0.1)} /><Txt x={x} y={y + size * 0.34} size={size}>{text}</Txt></>;
};
/** A verdict: a word circled twice in orange. */
export const Ring: React.FC<{x: number; y: number; text: string; at: number; size?: number; rot?: number}> = (p) => <Draw at={p.at} d={0.55}><RingIn {...p} /></Draw>;
const RingIn: React.FC<React.ComponentProps<typeof Ring>> = ({x, y, text, size = 36, rot = -5}) => {
  const rx = widthOf(text, size) / 2 + size * 0.55, ry = size * 0.8;
  // just under two turns, each a little wider than the last
  const loop = Array.from({length: 45}, (_, i) => { const g = -2.3 + i / 44 * 11.6, k = 1 + i / 44 * 0.1; return `${i ? 'L' : 'M'}${(Math.cos(g) * rx * k).toFixed(1)} ${(Math.sin(g) * ry * k).toFixed(1)}`; }).join(' ');
  return <g transform={`translate(${x} ${y}) rotate(${rot})`}><Late><ellipse rx={rx} ry={ry} fill={C.paper} /></Late>
    <Ink d={loop} stroke={C.hot} w={3.6} /><Txt x={0} y={size * 0.34} size={size}>{text}</Txt></g>;
};

/* ── people ── */
export type Look = {hair?: 'pony' | 'curls' | 'bob' | 'short' | 'none'; hat?: 'top' | 'cap' | 'guard'; top?: 'orange' | 'black' | 'stripes' | 'hatch' | 'dots' | 'strap' | 'plain'};
/** Two colours, so people are told apart by hair, hat and shirt pattern. */
export const CAST: Record<'ana' | 'ben' | 'referee' | 'carrier' | 'watchman' | 'team' | 'seller' | 'office' | 'guest', Look> = {
  ana: {hair: 'pony', top: 'orange'}, ben: {hair: 'curls', top: 'stripes'}, referee: {hat: 'top', top: 'black', hair: 'none'}, carrier: {hat: 'cap', top: 'strap', hair: 'none'}, watchman: {hat: 'guard', top: 'black', hair: 'none'},
  team: {hair: 'bob', top: 'dots'}, seller: {hair: 'short', top: 'hatch'}, office: {hair: 'bob', top: 'hatch'}, guest: {hair: 'short', top: 'plain'},
};
/** How open the narrator's mouth is at this frame, 0→1. */
const Voice = createContext(0);
const HEAD = 'M-20 -106 C-21 -121 -12 -129 1 -129 C14 -129 22 -120 21 -106 C20 -93 12 -87 0 -87 C-13 -87 -19 -94 -20 -106 Z', TORSO = 'M-17 -38 C-20 -62 -17 -85 0 -86 C17 -85 21 -62 18 -38 Z';
const FRINGE = 'M-20 -107 C-20 -124 -10 -133 2 -133 C15 -133 22 -123 21 -107 C13 -116 -8 -120 -20 -107 Z';
/** Person standing on `base`. armL/armR: 0 down, 1 raised. Breathes and blinks alone, looks toward the middle of the scene (or `gaze`: -1 left, 1 right), and inside `talk` windows the mouth follows the voice. */
export const Person: React.FC<{x: number; base?: number; s?: number; look: Look; mood?: 'happy' | 'sad' | 'wow'; armL?: number; armR?: number; hold?: boolean; talk?: [number, number][]; at?: number; out?: number; walk?: boolean; rot?: number; gaze?: number}> =
  ({x, base = BASE, s = 1.25, look, mood = 'happy', armL = 0, armR = 0, hold, talk = [], at, out, walk, rot = 0, gaze}) => {
    const r = useReal(), t = useNow(), v = useContext(Voice), seed = x * 0.37 % 5, up = Math.sin(r * 2.6 + seed) * 1.2 - (walk ? Math.abs(Math.sin(r * 9)) * 5 : 0), st = walk ? Math.sin(r * 9) * 12 : 0;
    const g = (gaze ?? (Math.abs(x - W / 2) < 50 ? 0 : Math.sign(W / 2 - x))) * 3.5, shut = (r + seed) % 3.4 < 0.13, open = talk.some(([a, b]) => t > a && t < b) ? v : 0, {hair = 'short', hat, top = 'plain'} = look;
    const arm = (d: number, p: number) => { const hx = hold ? d * 5 : d * (28 + 10 * p), hy = hold ? -58 : -(48 + 76 * p), path = `M${d * 15} -76 Q${hold ? d * 30 : (d * 15 + hx) / 2 + d * 8} ${hold ? -56 : (hy - 76) / 2 + 10 * p} ${hx} ${hy}`;
      return <>{hold && top === 'black' && <Ink d={path} w={7.5} a={0.6} stroke={C.paper} />}<Ink d={path} w={3.4} a={0.6} /><Late><circle cx={hx} cy={hy} r={3.6} fill={C.paper} stroke={C.ink} strokeWidth={2.4} /></Late></>; };
    return <Draw at={at} out={out} d={0.6}><g transform={`translate(${x} ${base}) rotate(${rot}) scale(${s})`}>
      <Ink d={`M-7 -40 L${-9 - st} -1 L${-16 - st} 0 M8 -40 L${10 + st} -1 L${17 + st} 0`} w={3.4} a={0.7} />
      <g transform={`translate(0 ${up})`}>
        {hair === 'pony' && <Ink d="M-17 -118 C-34 -116 -33 -101 -27 -90 C-24 -99 -22 -104 -16 -107 Z" fill={C.ink} w={2} />}
        {hair === 'bob' && <Ink d="M-25 -90 C-29 -120 -18 -135 1 -135 C21 -135 29 -120 25 -90 Z" fill={C.ink} w={2} />}
        {hair === 'curls' && <Ink d="M-20 -106 C-31 -112 -26 -124 -18 -122 C-20 -135 -6 -138 -2 -130 C4 -141 18 -136 16 -125 C28 -126 29 -112 21 -107" fill={C.paper} w={2.8} />}
        <Ink d={TORSO} fill={top === 'orange' ? C.hot : top === 'black' ? C.ink : C.paper} />
        {top === 'stripes' && <Ink d="M-17 -72 Q0 -67 17 -72 M-18 -59 Q0 -54 19 -59 M-17 -46 Q0 -41 18 -46" stroke={C.hot} w={5} a={0.6} />}
        {top === 'hatch' && <Ink d="M-15 -52 L2 -80 M-11 -43 L11 -78 M0 -42 L17 -68 M10 -41 L18 -54" w={1.8} a={0.5} />}
        {top === 'dots' && <Late>{[[-9, -72], [5, -75], [-2, -61], [11, -62], [-11, -50], [4, -48]].map(([cx, cy]) => <circle key={cx} cx={cx} cy={cy} r={2.6} fill={C.hot} />)}</Late>}
        {top === 'strap' && <Ink d="M-13 -80 L14 -52 M6 -54 L26 -54 L25 -38 L7 -38 Z" fill={C.hot} w={2.6} a={0.5} />}
        {hat === 'top' && <Late><path d="M-7 -82 L0 -78 L7 -82 L7 -74 L0 -78 L-7 -74 Z" fill={C.paper} /></Late>}
        {arm(-1, armL)}{arm(1, armR)}
        <Ink d={HEAD} fill={C.paper} />
        {(hair === 'short' || hair === 'bob') && <Ink d={FRINGE} fill={C.ink} w={2} />}
        {hair === 'pony' && <Ink d="M-20 -105 C-12 -109 -3 -114 2 -123 C7 -114 14 -109 21 -107 C24 -124 14 -134 0 -133 C-15 -133 -23 -122 -20 -105 Z" fill={C.ink} w={2} />}
        {hat === 'top' && <Ink d="M-15 -121 L-14 -139 L15 -140 L16 -121 Z M-26 -120 L27 -121" fill={C.ink} w={4} a={0.6} />}
        {hat === 'cap' && <Ink d="M-21 -112 C-20 -133 20 -134 21 -113 Z M14 -113 L34 -112" fill={C.hot} w={3.2} a={0.6} />}
        {hat === 'guard' && <><Ink d="M-19 -116 L-22 -134 L22 -135 L19 -116 Z M-21 -116 L21 -116" fill={C.paper} w={3.2} a={0.6} /><Late><circle cy={-126} r={3.4} fill={C.hot} /></Late></>}
        <Late><g transform={`translate(${g} 0)`} fill={C.ink}>
          {[-7, 7].map((e) => <ellipse key={e} cx={e} cy={-106} rx={2.5} ry={shut ? 0.5 : mood === 'wow' ? 3.4 : 2.6} />)}
          {open > 0.12 ? <ellipse cy={-96.5} rx={4.6 - open} ry={1 + open * 4.6} /> : mood === 'wow' ? <ellipse cy={-96.5} rx={3.4} ry={4.2} /> : <path d={mood === 'sad' ? 'M-6 -94 q6 -6 12 0' : 'M-7 -99 q7 7 14 0'} fill="none" stroke={C.ink} strokeWidth={2.4} strokeLinecap="round" />}
          {mood === 'sad' && <path d="M-11 -111 l7 -3 M11 -111 l-7 -3" stroke={C.ink} strokeWidth={2} strokeLinecap="round" />}
        </g></Late>
      </g></g></Draw>;
  };

/* ── props ── */
const rect = (x: number, y: number, w: number, h: number) => `M${x} ${y} L${x + w} ${y} L${x + w} ${y + h} L${x} ${y + h} Z`;
const circle = (x: number, y: number, r: number) => `M${x} ${y - r} A${r} ${r} 0 1 1 ${x - 0.5} ${y - r}`;
export const Pencil: React.FC<{x: number; y: number}> = ({x, y}) => <path d={`M${x} ${y} l4 -11 l17 -21 l7 6 l-17 21 z M${x + 4} ${y - 11} l7 6`} fill={C.paper} stroke={C.ink} strokeWidth={2.2} strokeLinejoin="round" />;
type Row = {text: string; at?: number; strike?: number; ok?: number; hot?: [number, number]};
/** A page of notes: a table, a record, a rule written in code. A row is written at `at`, struck out at `strike`, ticked at `ok`, marked from hot[0] to hot[1]. */
export const Book: React.FC<{x: number; y: number; w: number; title: string; rows: Row[]; size?: number; at?: number; out?: number}> = (p) => <Draw at={p.at} out={p.out} d={0.6}><BookIn {...p} /></Draw>;
const BookIn: React.FC<React.ComponentProps<typeof Book>> = ({x, y, w, title, rows, size = 18}) => {
  const t = useNow(), lh = size * 1.45, h = 36 + rows.length * lh, on = useContext(Pen), report = useReport();
  const wide = Math.max(widthOf(title, 17), ...rows.map((r) => widthOf(r.text, size, MONO) + (r.ok !== undefined ? size * 1.3 : 0))) + 24; useInside(title, x, y, Math.max(w, wide), h);
  if (wide > w + 1) report(title, `needs w={${Math.ceil(wide)}}, has ${w}`);
  return <><Ink d={rect(x, y, w, h)} fill={C.paper} /><Ink d={`M${x + 3} ${y + 27} L${x + w - 3} ${y + 27}`} w={2} /><Txt x={x + w / 2} y={y + 20} size={17}>{title}</Txt>
    {rows.map((r, i) => { const ry = y + 30 + lh * i, p = Math.min(on, unit((t - (r.at ?? -9)) / 0.5)), tw = widthOf(r.text, size, MONO); if (p <= 0) return null;
      return <g key={i}>{r.hot && t < r.hot[1] && <Ink d={`M${x + 5 + lh * 0.39} ${ry + lh * 0.52} L${x + w - 5 - lh * 0.39} ${ry + lh * 0.5}`} stroke={C.wash} w={lh * 0.78} p={unit((t - r.hot[0]) / 0.3)} />}
        <Pen.Provider value={p}><Txt x={x + 12} y={ry + lh * 0.72} size={size} font={MONO} anchor="start">{r.text}</Txt></Pen.Provider>
        {r.at !== undefined && p > 0 && p < 1 && on === 1 && <Pencil x={x + 14 + tw * p} y={ry + lh * 0.72} />}
        {r.strike !== undefined && <Ink d={`M${x + 7} ${ry + lh * 0.56} L${x + 17 + tw} ${ry + lh * 0.46}`} w={3.6} p={unit((t - r.strike) / 0.2)} />}
        {r.ok !== undefined && <Ink d={`M${x + w - size * 1.45} ${ry + lh * 0.5} l${size * 0.3} ${size * 0.35} l${size * 0.55} ${-size * 0.75}`} stroke={C.hot} w={5} a={0.6} p={unit((t - r.ok) / 0.25)} />}</g>; })}</>;
};
/** Someone's open page. `steps` = [[time, text], ...]; a change is marked for half a second. */
export const Screen: React.FC<{x: number; y: number; steps: [number, string][]; w?: number; at?: number; title?: string}> = ({x, y, steps, w = 110, at, title = 'the lot'}) => {
  const t = useNow(), i = steps.reduce((a, s, k) => t >= s[0] ? k : a, 0), hot = i > 0 && t < steps[i][0] + 0.6, c = x + w / 2;
  return <Draw at={at}><Ink d={`M${c - 12} ${y + 76} L${c - 14} ${y + 88} M${c + 12} ${y + 76} L${c + 14} ${y + 88} M${c - 24} ${y + 88} L${c + 24} ${y + 88}`} /><Ink d={rect(x, y, w, 76)} fill={hot ? C.wash : C.paper} /><Ink d={`M${x + 3} ${y + 25} L${x + w - 3} ${y + 25}`} w={2} />
    <Txt x={c} y={y + 18} size={15}>{title}</Txt><Txt x={c} y={y + 58} size={26} font={MONO}>{steps[i][1]}</Txt></Draw>;
};
/** The hands follow the `time` text; the orange hand just sweeps. */
export const ClockFace: React.FC<{x: number; y: number; r: number; time: string; at?: number; hot?: boolean}> = ({x, y, r, time, at, hot}) => {
  const now = useReal(), [h, m] = (time.match(/\d+/g) ?? ['12', '0']).map(Number);
  const hand = (deg: number, len: number, w: number, c = C.ink) => <g transform={`translate(${x} ${y}) rotate(${deg})`}><Ink d={`M0 0 L0 ${-r * len}`} w={w} a={0.5} stroke={c} /></g>;
  return <Draw at={at}><g transform={`rotate(${hot ? Math.sin(now * 30) * 4 : 0} ${x} ${y})`}><Ink d={circle(x, y, r)} w={3.4} fill={hot ? C.wash : C.paper} />
    {[0, 90, 180, 270].map((a) => <g key={a} transform={`translate(${x} ${y}) rotate(${a})`}><Ink d={`M0 ${-r * 0.76} L0 ${-r * 0.88}`} a={0.4} /></g>)}
    {hand(h % 12 * 30 + m / 2, 0.45, 5)}{hand(m * 6, 0.66, 3.6)}{hand(now * 60, 0.7, 2.6, C.hot)}</g><Txt x={x} y={y + r + 28} size={23} font={MONO}>{time}</Txt></Draw>;
};
export const Envelope: React.FC<{x: number; y: number; at?: number; out?: number; hot?: boolean}> = ({x, y, at, out, hot}) => (
  <Draw at={at} out={out} d={0.3}><Ink d={rect(x - 20, y - 13, 40, 26)} fill={hot ? C.hot : C.paper} a={0.7} /><Ink d={`M${x - 19} ${y - 12} L${x} ${y + 3} L${x + 19} ${y - 12}`} w={2.6} a={0.6} /></Draw>);
/** Envelope thrown in an arc from a to b, leaving at `at`; b swallows it. */
export const Throw: React.FC<{a: [number, number]; b: [number, number]; at: number; d?: number}> = ({a, b, at, d = 0.55}) => {
  const p = (useNow() - at) / d; if (p < 0 || p > 1) return null;
  return <g transform={`translate(${a[0] + (b[0] - a[0]) * p} ${a[1] + (b[1] - a[1]) * p - Math.sin(p * Math.PI) * 50}) rotate(${p * 360}) scale(0.8)`}><Envelope x={0} y={0} /></g>;
};
export const Mailbox: React.FC<{x: number; y: number; name: string; hits?: number[]}> = ({x, y, name, hits = []}) => {
  const t = useNow(), hot = hits.some((h) => t > h && t < h + 0.5);
  return <g><Ink d={`M${x - 4} ${y + 44} L${x - 4} ${BASE} M${x + 4} ${y + 44} L${x + 4} ${BASE}`} a={0.7} /><g transform={`translate(0 ${hot ? -4 : 0})`}><Ink d={`M${x - 32} ${y + 44} L${x - 32} ${y + 20} C${x - 32} ${y - 6} ${x + 32} ${y - 6} ${x + 32} ${y + 20} L${x + 32} ${y + 44} Z`} fill={hot ? C.hot : C.paper} /><Ink d={`M${x - 18} ${y + 20} L${x + 18} ${y + 20}`} w={4.5} a={0.5} /></g><Tag x={x} text={name} /></g>;
};
export const Megaphone: React.FC<{x: number; y: number; on?: [number, number][]}> = ({x, y, on = []}) => {
  const t = useNow(), r = useReal(), live = on.some(([a, b]) => t > a && t < b);
  return <g transform={`translate(${x} ${y}) rotate(${live ? Math.sin(r * 40) * 3 : 0}) scale(1.7)`}><Ink d="M0 -6 L40 -26 L40 26 L0 6 Z" fill={C.hot} w={2} a={0.7} /><Ink d="M0 -8 L-15 -8 L-15 8 L0 8 Z M-8 8 L-5 22 L3 22 L2 8" fill={C.paper} w={2} a={0.6} />
    {live && [0, 1, 2].filter((i) => r * 6 % 4 > i).map((i) => <Ink key={i} d={`M${50 + i * 11} ${-14 - i * 5} q9 ${14 + i * 5} 0 ${28 + i * 10}`} w={2} a={0.6} />)}</g>;
};
export const Trophy: React.FC<{x: number; y: number; at?: number}> = ({x, y, at}) => (
  <Draw at={at} d={0.35}><g transform={`translate(${x} ${y})`}><Ink d="M-14 -16 C-30 -16 -26 2 -10 0 M14 -16 C30 -16 26 2 10 0" w={2.6} a={0.5} /><Ink d="M-14 -20 L14 -20 C14 6 6 8 0 8 C-6 8 -14 6 -14 -20 Z" fill={C.hot} a={0.6} /><Ink d="M0 8 L0 17 M-11 18 L11 18" w={4} a={0.5} /></g></Draw>);
export const Cross: React.FC<{x: number; y: number; r?: number; at: number}> = ({x, y, r = 24, at}) => <Draw at={at} d={0.3}><Ink d={`M${x - r} ${y - r} L${x + r} ${y + r} M${x + r} ${y - r} L${x - r} ${y + r}`} stroke={C.hot} w={7} /></Draw>;

/* ── the sheet ── */
/** A scene has no border: it draws itself as the camera arrives, standing on a ground line that runs on into the next scene. */
const Frame: Parameters<typeof makeFilm>[2] = ({x, y, from, floor = true, children}) => {
  const q = unit((useReal() - from + 0.6) / 0.7); if (!q) return null;
  return <g transform={`translate(${x} ${y})`}><Pen.Provider value={q}>{floor && <Ink d={`M${-GAP_X / 2} ${BASE + 3} L${W + GAP_X / 2} ${BASE + 3}`} w={2.6} a={1.4} />}{children}</Pen.Provider></g>;
};
/** The title in n lines of about the same length. */
const split = (n: number) => {
  const lines = ['']; let left = script.title.length;
  script.title.split(' ').forEach((w) => { const k = lines.length - 1; if (lines[k] && lines.length < n && lines[k].length + w.length / 2 > left / (n - k)) { left -= lines[k].length; lines.push(w); } else lines[k] += (lines[k] && ' ') + w; });
  return lines;
};
/** The title card, as large as it fits. */
const Title: React.FC = () => {
  const [size, lines] = [1, 2, 3].map(split).map((l) => [Math.min(96, 250 / l.length, 560 / Math.max(...l.map((s) => widthOf(s, 1)))), l] as const).reduce((a, b) => b[0] > a[0] + 1 ? b : a);
  const top = 165 - lines.length * size * 0.52, end = top + lines.length * size * 1.04, w = widthOf(lines.at(-1)!, size);
  return <>{lines.map((l, i) => <Txt key={i} x={34} y={top + size * (0.8 + i * 1.04)} size={size} anchor="start">{l}</Txt>)}<Ink d={`M36 ${end + 8} Q${34 + w / 2} ${end - 2} ${34 + w} ${end + 6}`} stroke={C.hot} w={7} /><Txt x={36} y={end + 46} size={26} anchor="start">{script.sub}</Txt></>;
};
/** The whole lesson: one drawing for every scene in lesson.json, under the same name. `Drawing.shake = second` jolts the camera. */
export const film = (drawings: Record<string, Scene>): React.FC => {
  const names = script.scenes.map((s) => s.name), off = [...names.filter((n) => !drawings[n]), ...Object.keys(drawings).filter((n) => !names.includes(n))];
  if (off.length) throw new Error(`lesson.json and film() don't agree on: ${off.join(', ')}`);
  const Film = makeFilm(names.map((n) => drawings[n]), Title, Frame, [['Shantell Sans', shantell, '300 800'], ['Comic Mono', comicMono, '700']], C.paper);
  return () => { const data = useAudioData(staticFile('voice.wav')), t = useReal(); if (!data) return null;
    // loudness of the 80 ms around this frame; normal speech in these narrations sits between 0.02 and 0.3
    const loud = t > data.durationInSeconds - 0.2 ? 0 : getWaveformPortion({audioData: data, startTimeInSeconds: Math.max(0, t - 0.04), durationInSeconds: 0.08, numberOfSamples: 1, outputRange: 'zero-to-one', normalize: false})[0].amplitude;
    return <Voice.Provider value={interpolate(loud, [0.02, 0.16], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}><Film /></Voice.Provider>; };
};
