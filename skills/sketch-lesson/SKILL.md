---
name: sketch-lesson
description: Explain how something works as a short play. Its parts become hand-drawn characters, a narrator tells what goes wrong between them, and the finished drawing is a page where you click any scene to watch it.
license: MIT
disable-model-invocation: true
argument-hint: "<topic, link, file or code>"
---

A sketch lesson is a small play about how something works, drawn by one pen on one sheet of paper. Make it in `~/Documents/sketch-lessons/<name>/`, never in the current repo. `sketch` below means `node <this skill's folder>/engine/sketch.mjs`. It needs Node 18+, ffmpeg and [uv](https://docs.astral.sh/uv/), and installs the rest the first time.

## 1. Cast it

Read what you were given. For a bare topic, read one or two primary sources first, and only say what they support. Then answer three questions, before writing any line of the play:

- **Who is in it?** Turn each real part into a person or a prop, 3 to 5 in all. A part that decides or moves things is a person: a service is a referee, a worker is a mail carrier. A part that only remembers is a prop: a table is a notebook.
- **What does each one want?** Pick wants that are reasonable alone and clash together.
- **What is the trouble?** One sentence: who does what, and who gets hurt. Use names and numbers. If nobody gets hurt, pick a narrower question.

Start `lesson.json` with the answers:

```json
{"title": "How a bid works", "sub": "drawn with one pen", "lang": "en",
 "trouble": "Ana and Ben both read $100 from one notebook, and the lower bid is written over the higher one.",
 "cast": [{"who": "a referee in a top hat", "is": "the bidding service", "wants": "one true price"}],
 "scenes": [{"name": "Sunday evening", "say": ["One sentence or two.", 0.7, "A number is a pause, in seconds."]}]}
```

## 2. Write the play

8 to 15 scenes of 8 to 25 seconds, 2 to 4 minutes in all (about 150 words a minute). Let the subject set the length.

- **Everyone gets what they want.** A normal day, so the viewer learns who is who.
- **The trouble.** Change one thing, and play it out step by step. Stay with the person it hurts. Say the technical name once the viewer has seen it happen.
- **The turn.** One of the cast changes how they work. Play the trouble again, same people, same numbers, and it comes out right.
- **What else it costs.** Only if the subject has a second trouble worth showing. Same cast.
- **Curtain call.** The cast comes back, and the narrator says what each one really is and the one thing it does.

Write for the ear: short sentences, plain words, one thought each. The narrator tells the story, and the characters only react.

## 3. Record

`sketch voice <dir>`, in the background. It uses the free Kokoro voice, or Drama 3 on a Mac that already has that model. Add `"voice": "af_heart"` (or any [Kokoro voice](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md)) to choose one. For another language set `lang` and a voice of that language. Record again after changing any line.

## 4. Draw

Read [STYLE.md](STYLE.md) and all of `example/how-a-bid-works/scenes.tsx`, then write `scenes.tsx` with the pieces in `engine/src/sketch.tsx`. `sketch look <dir> 12 31.5 ...` draws single moments. Use it early, at each scene's fullest second (the seconds are in `voice/timing.json`).

## 5. Check

`sketch check <dir>` draws the whole film small, one page per scene, in `review/`. Look at every page and ask the questions at the end of STYLE.md. Done when it exits 0 and every answer is good.

## 6. Film

`sketch film <dir>` makes `video.mp4`, `sheet.png` and `watch.html`. Open `watch.html`, and tell the user in a few lines what the play is about and who plays what.
