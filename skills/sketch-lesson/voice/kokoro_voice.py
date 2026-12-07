# /// script
# requires-python = ">=3.10,<3.13"
# dependencies = ["kokoro>=0.9.4", "soundfile", "numpy", "en_core_web_sm @ https://github.com/explosion/spacy-models/releases/download/en_core_web_sm-3.8.0/en_core_web_sm-3.8.0-py3-none-any.whl"]
# ///
"""The free local voice. uv run kokoro_voice.py <lesson-dir>

The voice comes from "voice" in lesson.json. Its first letter is its language: https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md
Kokoro reports word times in English only. In other languages the words are spread evenly over each line.
"""
import json, sys
from pathlib import Path

import numpy as np
from kokoro import KPipeline
from takes import RATE, record

voice = json.loads((Path(sys.argv[1]).expanduser() / "lesson.json").read_text()).get("voice", "am_michael")
pipe = KPipeline(lang_code=voice[0], repo_id="hexgrad/Kokoro-82M")


def speak(text):
    sound, chunks, start = [], [], 0.0
    for part in pipe(text, voice=voice):
        a = part.audio.numpy(); long = len(a) / RATE
        said = [(t.text, start + t.start_ts, start + t.end_ts) for t in part.tokens or [] if t.start_ts is not None and t.end_ts is not None]
        chunks += said or [(part.graphemes, start, start + long)]; sound.append(a); start += long
    return np.concatenate(sound), chunks


record(speak)
