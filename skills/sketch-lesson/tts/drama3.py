"""Drama 3 narrator: Fish Audio Drama 3 (local, mlx-audio) copying the Kokoro am_michael voice, sped up.

usage: python drama3.py <lesson-dir> [ref.wav]   (voice.sh passes --voice as the 2nd argument)
reads <lesson-dir>/script.json, writes <lesson-dir>/voice.wav.

Without a reference clip Drama 3 invents a new voice on every take, so it always copies one:
tts/ref_am_michael.wav by default, or any ref.wav with its transcript in ref.txt next to it.
Each line is voiced on its own and checked: Whisper must hear >= 86% of its letters, with no silence
over 1.2 s inside it, or the line is retried (4 takes at most, best one kept).
Takes are cached by text in ~/.cache/video-lesson/drama3, so a rerun only voices new or edited lines.
Env: DRAMA3_TEMPO (default 1.25, pitch kept).
Only one Drama 3 runs at a time (it peaks near 26 GB): other runs wait on a lock in the cache folder.
"""
import difflib, hashlib, json, os, re, shutil, subprocess, sys, time
from pathlib import Path

if 'DRAMA3_CHILD' not in os.environ:  # voice.sh runs us in the skill's venv; Drama 3 needs mlx-audio on Python 3.12
    os.environ['DRAMA3_CHILD'] = '1'
    os.environ.setdefault('HF_HUB_OFFLINE', '1')  # models are already cached; online checks stall on this network
    os.execvp('uv', ['uv', 'run', '-q', '--python', '3.12', '--with', 'mlx-audio', '--with', 'soundfile',
                     '--with', 'mlx-whisper', 'python', __file__, *sys.argv[1:]])

import numpy as np, soundfile as sf, mlx.core as mx, mlx_whisper
from mlx_audio.tts.utils import load_model

MODEL, WHISPER = 'mlx-community/fish-audio-drama-3-4bit', 'mlx-community/whisper-base.en-mlx'
REF_TEXT = ("On café Wi-Fi, a stranger on the same network can sit in the middle, watching. "
            "But your blog has no logins and saves no cookies, so there's nothing to steal.")
MIN_MATCH, MAX_TRIES, MAX_GAP, PAUSE = 0.86, 4, 1.2, 0.3
TEMPO = float(os.environ.get('DRAMA3_TEMPO', '1.25'))
CACHE = Path.home() / '.cache/video-lesson/drama3'


def acquire(lock):
    while True:
        try:
            lock.mkdir(); (lock / 'pid').write_text(str(os.getpid())); return
        except FileExistsError:
            try: os.kill(int((lock / 'pid').read_text()), 0)
            except (ProcessLookupError, ValueError, FileNotFoundError): shutil.rmtree(lock, ignore_errors=True); continue  # holder died
            time.sleep(5)


def letters(s):
    s = s.lower().replace('’', "'").replace(' dot ', '')
    s = re.sub(r'\b(\w) (?=\w\b)', r'\1', s)  # "H S T S" and "HSTS" compare equal
    return re.sub(r'[^a-z0-9]', '', s)


def trim(a, sr, thr=0.01):
    idx = np.where(np.abs(a) > thr)[0]
    if len(idx) == 0: return a
    pad = int(0.08 * sr)
    return a[max(idx[0] - pad, 0):min(idx[-1] + pad, len(a))]


def longest_gap(a, sr, thr=0.01, win=0.02):
    n = int(win * sr); best = cur = 0
    for i in range(0, len(a) - n, n):
        cur = cur + 1 if np.abs(a[i:i + n]).max() < thr else 0; best = max(best, cur)
    return best * win


d = Path(sys.argv[1]).resolve()
ref = Path(sys.argv[2]).expanduser().resolve() if len(sys.argv) > 2 and sys.argv[2] else Path(__file__).resolve().parent / 'ref_am_michael.wav'
ref_text = REF_TEXT if ref.name == 'ref_am_michael.wav' else ref.with_suffix('.txt').read_text().strip()
spec = json.loads((d / 'script.json').read_text())
check = spec.get('lang', 'en') == 'en'  # shortcut: base.en only hears English; other languages rely on align.py's overall check
CACHE.mkdir(parents=True, exist_ok=True)

model, parts, sr, to_listen = None, [], None, []
LOCK = CACHE / 'voice.lock'
for i, line in enumerate(spec['lines']):
    text = line['text'].replace('’', "'")
    key = CACHE / (hashlib.sha1(f'{ref.name}|{text}'.encode()).hexdigest()[:16] + '.wav')
    if not key.exists():
        if model is None:
            print('waiting for the voice lock' if LOCK.exists() else 'voicing', flush=True); acquire(LOCK)
            model = load_model(MODEL)
        best = None
        for t in range(MAX_TRIES):
            mx.random.seed(1000 * i + t)
            a = np.concatenate([np.array(r.audio, dtype=np.float32).reshape(-1)
                                for r in model.generate(text=text, ref_audio=str(ref), ref_text=ref_text)])
            a = trim(a, model.sample_rate)
            take = CACHE / f'take-{os.getpid()}.wav'; sf.write(take, a, model.sample_rate)
            heard = mlx_whisper.transcribe(str(take), path_or_hf_repo=WHISPER)['text'] if check else text
            match = difflib.SequenceMatcher(None, letters(text), letters(heard)).ratio()
            gap = longest_gap(a, model.sample_rate)
            score = match - (0.5 if gap > MAX_GAP else 0)
            if best is None or score > best[0]: best = (score, a, match, gap, t + 1)
            if match >= MIN_MATCH and gap <= MAX_GAP: break
        sf.write(key, best[1], model.sample_rate)
        ok = best[2] >= MIN_MATCH and best[3] <= MAX_GAP
        if not ok: to_listen.append(line['id'])
        print(f"line {line['id']}: take {best[4]}, match {best[2]:.2f}, gap {best[3]:.1f}s {'ok' if ok else 'CHECK'}", flush=True)
    a, sr = sf.read(key, dtype='float32')
    parts += [a, np.zeros(int(PAUSE * sr), np.float32)]

if model is not None:
    shutil.rmtree(LOCK, ignore_errors=True); del model  # free the 26 GB before the next run takes the lock
    (CACHE / f'take-{os.getpid()}.wav').unlink(missing_ok=True)
raw = d / 'voice.raw.wav'
sf.write(raw, np.concatenate(parts), sr)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(raw), '-af', f'atempo={TEMPO}', '-ac', '1', str(d / 'voice.wav')], check=True)
raw.unlink()
secs = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(d / 'voice.wav')]))
if to_listen: print(f"listen to lines {to_listen}: no take passed the word check, the best one was kept")
print(f"ok: voice.wav {secs:.1f}s (drama3, {TEMPO}x, copying {ref.name})")
