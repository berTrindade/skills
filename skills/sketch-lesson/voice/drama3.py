# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["mlx-audio", "mlx-whisper", "soundfile", "numpy"]
# ///
"""Fish Audio Drama 3, local, copying the Kokoro am_michael voice. uv run drama3.py <lesson-dir>

Needs a Mac with about 26 GB of free memory and the model already downloaded. English only.
Without a reference clip Drama 3 invents a new voice on every take, so it always copies voice/ref_am_michael.wav.
Whisper listens to every take. It must hear >= 86% of the letters, with no silence over 1.2 s, or the line is retried
(4 takes at most, best one kept). The same listen gives the word times.
Takes are kept by text in ~/.cache/video-lesson/drama3, so a rerun only voices new or edited lines. That folder also holds
the lock that stops two Drama 3 runs at once, and other skills on the machine share it.
Env: DRAMA3_TEMPO (default 1.25, pitch kept).
"""
import difflib, hashlib, json, os, re, shutil, subprocess, time
from pathlib import Path

os.environ.setdefault('HF_HUB_OFFLINE', '1')  # the models are already here, and online checks can stall
import numpy as np, soundfile as sf, mlx.core as mx, mlx_whisper
from mlx_audio.tts.utils import load_model
from takes import RATE, record

MODEL, WHISPER = 'mlx-community/fish-audio-drama-3-4bit', 'mlx-community/whisper-base.en-mlx'
REF_TEXT = ("On café Wi-Fi, a stranger on the same network can sit in the middle, watching. "
            "But your blog has no logins and saves no cookies, so there's nothing to steal.")
MIN_MATCH, MAX_TRIES, MAX_GAP = 0.86, 4, 1.2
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


def listen(wav):
    parts = mlx_whisper.transcribe(str(wav), path_or_hf_repo=WHISPER, word_timestamps=True)['segments']
    return [[w['word'], float(w['start']), float(w['end'])] for p in parts for w in p['words']]


def new_take(text, wav):
    """Voices the line until Whisper hears it right, and saves the best take and its word times."""
    global model
    if model is None:
        print('waiting for the voice lock' if LOCK.exists() else 'voicing', flush=True); acquire(LOCK); model = load_model(MODEL)
    best, tmp = None, CACHE / f'take-{os.getpid()}.wav'
    for n in range(MAX_TRIES):
        mx.random.seed(int(wav.stem[:6], 16) + n)
        a = trim(np.concatenate([np.array(r.audio, dtype=np.float32).reshape(-1) for r in model.generate(text=text, ref_audio=str(REF), ref_text=REF_TEXT)]), model.sample_rate)
        sf.write(tmp, a, model.sample_rate); heard = listen(tmp)
        match, gap = difflib.SequenceMatcher(None, letters(text), letters(' '.join(w for w, *_ in heard))).ratio(), longest_gap(a, model.sample_rate)
        good, score = match >= MIN_MATCH and gap <= MAX_GAP, match - (0.5 if gap > MAX_GAP else 0)
        if best is None or score > best[0]: best = (score, a, heard, good)
        if good: break
    tmp.unlink(); sf.write(wav, best[1], model.sample_rate); wav.with_suffix('.json').write_text(json.dumps(best[2]))
    print(f'{"ok" if best[3] else "LISTEN TO THIS ONE"}: {text}', flush=True)


def speak(text):
    text = text.replace('’', "'")
    wav = CACHE / (hashlib.sha1(f'{REF.name}|{text}'.encode()).hexdigest()[:16] + '.wav'); times = wav.with_suffix('.json')
    if not wav.exists(): new_take(text, wav)
    if not times.exists(): times.write_text(json.dumps(listen(wav)))  # a take made before word times were kept
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(wav), '-af', f'atempo={TEMPO}', '-ac', '1', '-ar', str(RATE), '-f', 'f32le', '-'], check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.float32), [(w, a / TEMPO, b / TEMPO) for w, a, b in json.loads(times.read_text())]


CACHE.mkdir(parents=True, exist_ok=True)
REF, LOCK, model = Path(__file__).resolve().parent / 'ref_am_michael.wav', CACHE / 'voice.lock', None
try: record(speak)
finally:
    if model is not None: shutil.rmtree(LOCK, ignore_errors=True)
