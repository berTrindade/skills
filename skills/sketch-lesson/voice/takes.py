"""Joins a narrator's takes into voice/voice.wav, and writes down when every word starts in voice/timing.json.

A narrator is a function: speak(text) -> (sound, chunks). The sound is 24 kHz mono. The chunks are [(text, start, end), ...]:
what it said and when, as the voice itself reports it.
"""
import json, re, sys
from difflib import SequenceMatcher
from pathlib import Path
import numpy as np, soundfile as sf

RATE = 24000
OPEN, LINE, SCENE = 0.6, 0.35, 1.0  # silence before the first word, between lines, and between scenes (the camera moves then)
letters = lambda s: re.sub(r"[\W_]", "", s.lower())


def starts(text, chunks):
    """When each word of `text` starts. What the voice reports can be spelled differently ("120" for "a hundred and twenty"),
    so the letters both have in common hold the two together, and the rest is spread out between them."""
    script, heard = letters(text), "".join(letters(c[0]) for c in chunks)
    clock = [a + (b - a) * k / n for said, a, b in chunks for n in [len(letters(said))] for k in range(n)] + [chunks[-1][2]]
    same = [m for m in SequenceMatcher(None, script, heard, autojunk=False).get_matching_blocks() if m.size > 2]
    here, there = [0, *(x for m in same for x in (m.a, m.a + m.size)), len(script)], [0, *(x for m in same for x in (m.b, m.b + m.size)), len(heard)]
    firsts = np.cumsum([0] + [len(letters(w)) for w in text.split()])[:-1]
    return [clock[round(p)] for p in np.interp(firsts, here, there)]


def record(speak):
    here = Path(sys.argv[1]).expanduser().resolve(); script = json.loads((here / "lesson.json").read_text())
    tape, now, scenes = [], 0.0, []
    def add(sound):
        nonlocal now; tape.append(sound); now += len(sound) / RATE
    quiet = lambda s: add(np.zeros(int(s * RATE), np.float32))
    quiet(OPEN)
    for scene in script["scenes"]:
        if scenes: quiet(SCENE - LINE)
        lines = []
        for text in scene["say"]:
            if not isinstance(text, str): quiet(text); continue  # a number is a pause, in seconds
            sound, chunks = speak(text)
            loud = np.flatnonzero(np.abs(sound) > 0.01); cut = max(0, loud[0] - RATE // 20)
            sound = sound[cut:loud[-1] + RATE // 10]; at = now - cut / RATE
            lines.append({"text": text, "from": round(now, 2), "to": round(now + len(sound) / RATE, 2), "words": [round(max(now, at + t), 2) for t in starts(text, chunks)]})
            add(sound); quiet(LINE)
        scenes.append({"from": lines[0]["from"], "to": lines[-1]["to"], "lines": lines})
    out = here / "voice"; out.mkdir(exist_ok=True)
    sf.write(out / "voice.wav", np.concatenate(tape), RATE)
    (out / "timing.json").write_text(json.dumps({"scenes": scenes}, ensure_ascii=False, indent=1))
    print(f"ok: {now:.0f} s in {len(scenes)} scenes")


if __name__ == "__main__":  # self-check
    assert starts("It costs $120 now.", [("It", 0, 1), ("costs", 1, 2), ("$120", 2, 3), ("now", 3, 4), (".", 4, 4)]) == [0, 1, 2, 3]
    assert starts("one two", [("one two", 0, 6)]) == [0, 3]
    ben = starts("Ana bids a hundred and twenty. Ben bids ten.", [("Ana", 0, 1), ("bids", 1, 2), ("$120.", 2, 4), ("Ben", 4, 5), ("bids", 5, 6), ("$10.", 6, 7)])
    assert ben[:2] + ben[6:8] == [0, 1, 4, 5], ben
    print("ok")
