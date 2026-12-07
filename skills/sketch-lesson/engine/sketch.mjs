#!/usr/bin/env node
/** node sketch.mjs <command> <lesson-dir>
 *    voice                records lesson.json → voice/
 *    look <second> ...    draws those frames → review/look.jpg
 *    check                draws the whole film small, one page per scene → review/*.jpg. Exits 1 if it finds a problem
 *    film                 video.mp4, sheet.png and watch.html, the player */
import {execFileSync} from 'node:child_process';
import {existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {createServer} from 'node:net';
import {homedir, tmpdir} from 'node:os';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {FPS, H, NEAR, sheet, W} from './src/layout.mjs';

const engine = dirname(fileURLToPath(import.meta.url)), [cmd, dir, ...rest] = process.argv.slice(2), lesson = resolve(dir ?? '.');
if (!['voice', 'look', 'check', 'film'].includes(cmd) || !existsSync(join(lesson, 'lesson.json'))) { console.error(readFileSync(fileURLToPath(import.meta.url), 'utf8').match(/\/\*\*(.*?)\*\//s)[1], '\n<lesson-dir> needs a lesson.json'); process.exit(2); }
const run = (bin, ...args) => execFileSync(bin, args, {stdio: 'inherit'}), json = (f) => JSON.parse(readFileSync(join(lesson, f), 'utf8')), script = json('lesson.json');

if (cmd === 'voice') {
  // Drama 3 sounds better, but only a big Mac that already has the model can run it, and only in English
  const drama = !script.voice && (script.lang ?? 'en') === 'en' && existsSync(join(process.env.HF_HOME ?? join(homedir(), '.cache/huggingface'), 'hub/models--mlx-community--fish-audio-drama-3-4bit'));
  run('uv', 'run', '-q', join(engine, '../voice', drama ? 'drama3.py' : 'kokoro_voice.py'), lesson); process.exit();
}

process.chdir(engine); // Remotion keeps its browser in the current folder's node_modules
if (!existsSync(join(engine, 'node_modules'))) run('npm', 'ci', '--silent', '--no-audit', '--no-fund');
const tmp = mkdtempSync(join(tmpdir(), 'sketch-')), review = join(lesson, 'review'); process.on('exit', () => rmSync(tmp, {recursive: true, force: true}));
process.on('uncaughtException', (e) => { console.error(`${e.message}${e.frame ? ` (at ${(e.frame / FPS).toFixed(1)} s)` : ''}`); process.exit(1); });
const take = json('voice/timing.json').scenes, modules = join(engine, 'node_modules');
if (JSON.stringify(take.map((s) => s.lines.map((l) => l.text))) !== JSON.stringify(script.scenes.map((s) => s.say.filter((l) => typeof l === 'string')))) { console.error('lesson.json changed after the recording. Run `voice` again.'); process.exit(1); }

if (cmd !== 'film') {
  writeFileSync(join(tmp, 'tsconfig.json'), JSON.stringify({files: [join(lesson, 'scenes.tsx'), join(engine, 'src/lesson.d.ts')], compilerOptions: {noEmit: true, jsx: 'react-jsx', target: 'ES2023', module: 'ESNext', moduleResolution: 'bundler', allowJs: true, skipLibCheck: true, strictNullChecks: true, types: [],
    paths: {sketch: [join(engine, 'src/sketch.tsx')], '*': [join(modules, '@types/*'), join(modules, '*')]}}}));
  try { run(process.execPath, join(modules, 'typescript/bin/tsc'), '-p', tmp); } catch { process.exit(1); }
}

const {bundle} = await import('@remotion/bundler'), {renderFrames, renderMedia, renderStill, selectComposition} = await import('@remotion/renderer');
const serveUrl = await bundle({entryPoint: join(engine, 'src/index.tsx'), outDir: join(tmp, 'site'), publicDir: join(lesson, 'voice'), webpackOverride: (c) => ({...c, resolve: {...c.resolve, modules: [modules, 'node_modules'], alias: {...c.resolve.alias, lesson, sketch$: join(engine, 'src/sketch.tsx')}}})});
// Remotion's own choice is 3000, where a dev server often answers first
const port = await new Promise((ok) => { const s = createServer().listen(0, () => { const {port} = s.address(); s.close(() => ok(port)); }); });
const found = new Map(), onBrowserLog = ({text}) => { if (text.startsWith('SKETCH ')) { const [scene, what, problem] = JSON.parse(text.slice(7)); found.set(scene + what, `  ${scene}: "${what}" ${problem}`); } };
const composition = await selectComposition({serveUrl, id: 'film', port}), all = {serveUrl, composition, port, onBrowserLog, inputProps: {}}, last = composition.durationInFrames - 1;
const tile = (cols, n, from, to) => run('ffmpeg', '-v', 'error', '-y', '-start_number', '0', '-i', from, '-vf', `tile=${cols}x${Math.ceil(n / cols)}:padding=6`, '-frames:v', '1', '-update', '1', to);
const problems = () => { if (found.size) console.log(`problems:\n${[...found.values()].join('\n')}`); return found.size; };

if (cmd === 'look') {
  mkdirSync(review, {recursive: true});
  for (const [i, s] of rest.entries()) await renderStill({...all, frame: Math.min(last, Math.round(s * FPS)), scale: 0.5, imageFormat: 'jpeg', output: join(tmp, `${i}.jpg`)});
  tile(2, rest.length, join(tmp, '%d.jpg'), join(review, 'look.jpg')); problems(); console.log(join(review, 'look.jpg'));
}

if (cmd === 'check') {
  rmSync(review, {recursive: true, force: true}); mkdirSync(review, {recursive: true});
  const STEP = 18, pages = [...take.map((s, i) => [script.scenes[i].name, s.from - 0.1, take[i + 1] ? take[i + 1].from - 0.75 : s.to]), ['the whole sheet', take.at(-1).to, 1e9]].map(([name, from, to]) => ({name, from, to, n: 0}));
  for (const [i, p] of pages.entries()) mkdirSync(join(tmp, `${i}`));
  const shots = []; await renderFrames({...all, everyNthFrame: STEP, scale: 0.17, imageFormat: 'jpeg', muted: true, outputDir: null, onStart: () => {}, onFrameUpdate: () => {}, onFrameBuffer: (buf, frame) => shots.push([frame, buf])});
  for (const [frame, buf] of shots.sort((a, b) => a[0] - b[0])) { const i = pages.findIndex((p) => frame / FPS >= p.from && frame / FPS < p.to); if (i >= 0) writeFileSync(join(tmp, `${i}`, `${pages[i].n++}.jpg`), buf); }
  for (const [i, p] of pages.entries()) if (p.n) tile(6, p.n, join(tmp, `${i}`, '%d.jpg'), join(review, `${String(i + 1).padStart(2, '0')}.jpg`));
  console.log(`${review}/01.jpg to ${pages.length}.jpg: one page per scene, a frame every ${STEP / FPS} s`);
  if (problems()) process.exit(1); console.log('ok: nothing outside its scene, nothing erased too early');
}

if (cmd === 'film') {
  await renderMedia({...all, codec: 'h264', outputLocation: join(tmp, 'film.mp4')});
  // the voices come out quiet: bring the sound to the usual web level here, because the mouths are tuned to the raw voice
  run('ffmpeg', '-v', 'error', '-y', '-i', join(tmp, 'film.mp4'), '-c:v', 'copy', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '48000', '-b:a', '192k', '-movflags', '+faststart', join(lesson, 'video.mp4'));
  await renderStill({...all, frame: last, scale: 2, imageFormat: 'png', output: join(lesson, 'sheet.png')});
  const {w, h, far, at} = sheet(take.length), pct = (v, of) => +(v / of * 100).toFixed(3);
  const data = {zoom: NEAR / far, scenes: take.map((s, i) => { const [x, y] = at(i + 1); return {name: script.scenes[i].name, from: s.from - 0.1, x: pct(960 + (x - w / 2) * far, 1920), y: pct(540 + (y - h / 2) * far, 1080), w: pct(W * far, 1920), h: pct(H * far, 1080)}; }), lines: take.flatMap((s) => s.lines.map(({text, from, to}) => [from, to, text]))};
  const html = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const fill = {TITLE: html(script.title), LANG: html(script.lang ?? 'en'), DATA: JSON.stringify(data).replace(/</g, '\\u003c')};
  writeFileSync(join(lesson, 'watch.html'), readFileSync(join(engine, '../player.html'), 'utf8').replace(/\{\{(\w+)\}\}/g, (_, k) => fill[k]));
  console.log(`ok: ${join(lesson, 'watch.html')} (${Math.round(composition.durationInFrames / FPS)} s)`);
}
process.exit();
