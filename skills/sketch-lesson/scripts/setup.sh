#!/usr/bin/env bash
# One-time setup: Python env for narration + alignment, Node deps for the Remotion engine. Needs node 18+, ffmpeg, and uv or python 3.10-3.12.
set -e
S="$(cd "$(dirname "$0")/.." && pwd)"; PY="${VIDEO_LESSON_VENV:-$HOME/.cache/video-lesson/venv}"
# Kokoro has no builds for the newest Pythons, so let uv fetch 3.12 when it is there
[ -x "$PY/bin/python" ] || uv venv -q --seed --python 3.12 "$PY" 2>/dev/null || python3 -m venv "$PY"
"$PY/bin/python" -m pip --version >/dev/null 2>&1 || "$PY/bin/python" -m ensurepip >/dev/null
"$PY/bin/python" -m pip install -q kokoro faster-whisper soundfile numpy
(cd "$S/engine" && npm install --silent)
echo "ok: python at $PY, engine deps installed"
