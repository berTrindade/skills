---
name: sketch-lesson
description: Explain any concept or source as a narrated ink sketch with characters, drawn live by one pen, ~4 min of video.
license: MIT
disable-model-invocation: true
argument-hint: "<concept, link, file or existing lesson folder> [--tts kokoro] [--voice <voice>]"
---

A **sketch lesson** is one sheet of paper drawn scene by scene: characters act out one concept, word by word with one narrator, with mouths that follow the voice, and the video ends on the whole sheet. The **source** can be a topic, a link, a PDF, code or notes. An existing lesson folder that already has `audio.mp3` can be redrawn: copy its `script.json`, `audio.mp3`, `words.json`, `anchors.json` and `page.json` to a new folder and start at step 3.

Write to `~/Documents/video-lessons/lessons/<slug>/`, never into the current repo. Scripts are in this skill's `scripts/`. If `engine/node_modules` is missing, run `scripts/setup.sh` once.

## Steps

1. **Script** → `script.json`. Read the source. A bare topic means research first: 1-3 primary sources, every claim traced to one. One concept per video. Write for the ear:
   ```json
   {"title": "...", "sub": "...", "lang": "en", "lines": [{"id": "a1", "text": "One short sentence.", "concept": true}]}
   ```
   - Real scenario → what breaks → a concrete example step by step → why → only then the name → the fix, replayed on the same scenario. End on a one-line summary.
   - One sentence per line. `"concept": true` adds a 1.2 s pause after the line. ~3,200 characters is about 4 min.
   - First letter of `id` = scene. Start a new letter where the picture changes.
   - Drama 3 speaks and is checked in English only. For another language set `lang` and use `--tts kokoro`.

2. **Voice** → `scripts/voice.sh <lesson-dir>`, in the background. It uses Drama 3 when that model is already on the machine, one job at a time, so it may queue. Otherwise it uses Kokoro. Done when it prints `ok`. Spoken numbers are often not matched ("a hundred and twenty" is heard as 120) and get estimated times, so never hang a cue on one.

3. **Cast and scenes.** Before drawing, list who plays each real part (a service is a referee, a database is a notebook, a queue worker is a mail carrier) and split the script into 12-16 scenes of 8-25 s, with a person in every one. Keep the same actor for the same part all video.

4. **Scene** → `scenes.tsx`. Read [`STYLE.md`](STYLE.md) and all of `example/how-a-bid-works/scenes.tsx`, then write yours with the pieces in `engine/src/sketch.tsx`. Check layout early with `scripts/stills.sh <lesson-dir> <seconds...>`: one frame at each scene's fullest moment, plus the last second.

5. **Review** → `scripts/review.sh <lesson-dir>` in the background. Done when it exits 0 **and** every strip has been read against the STYLE.md checklist.

6. **Render** → `scripts/render.sh <lesson-dir>` → `video.mp4` + `poster.jpg`.

7. **Present** → write `page.json` (format at the top of `scripts/page.py`), run `python3 scripts/page.py <lesson-dir>`, open `video.html`. Reply with what the video covers, in a few lines.
