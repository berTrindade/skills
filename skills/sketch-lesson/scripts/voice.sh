#!/usr/bin/env bash
# usage: voice.sh <lesson-dir> [--tts drama3|kokoro|elevenlabs] [--voice <name>]  → voice.wav, then audio.mp3 + words.json + anchors.json
set -e
S="$(cd "$(dirname "$0")/.." && pwd)"; PY="${VIDEO_LESSON_VENV:-$HOME/.cache/video-lesson/venv}/bin/python"
dir="$1"; shift; tts="${VIDEO_LESSON_TTS:-}"; voice=""
while [ $# -gt 0 ]; do case "$1" in --tts) tts="$2"; shift 2;; --voice) voice="$2"; shift 2;; *) shift;; esac; done
# Drama 3 needs a Mac with ~26 GB free and its model already downloaded; everyone else gets Kokoro
[ -n "$tts" ] || { [ -d "${HF_HOME:-$HOME/.cache/huggingface}/hub/models--mlx-community--fish-audio-drama-3-4bit" ] && tts=drama3 || tts=kokoro; }
[ -f "$S/tts/$tts.py" ] || { echo "no narrator tts/$tts.py"; exit 1; }
"$PY" -I "$S/tts/$tts.py" "$dir" "$voice"
"$PY" -I "$S/scripts/align.py" "$dir"
