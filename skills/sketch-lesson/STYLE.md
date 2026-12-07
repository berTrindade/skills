# Sketch style

Colours and fonts live only in `engine/src/sketch.tsx` (`C`, `HAND`, `MONO`). The player page repeats them at the end of `template/video.html`.

## Look
- One pen on off-white paper. Ink, paper, and one orange. No other colour, no shadow, no gradient.
- Orange means "look here": the row that changed, the verdict, the message. If everything is orange, nothing is.
- Every line goes through `<Ink d="...">`, which makes it wobble and redraws it about 7 times a second. Never use a bare `<rect>` or `<line>` for something the viewer should see as drawn.
- No frames around scenes. People stand on a ground line that runs into the next scene.
- Two colours can't tell people apart by skin or shirt colour, so use hair, hat and shirt pattern (`CAST`).
- Shantell Sans for words, Comic Mono for data.

## Story
- A person in every scene. Props and screens never talk.
- Every real part is a character or a prop, with a `Tag` naming the real part. Same actor, same clothes, all video.
- Show the failure with people (a trophy taken back), not with an error message.
- Balloons are short, in character, and never repeat the narrator's sentence. At most 2 lines of ~18 letters.
- `Cap` = where we are, 2-5 words. `Shout` = the number or word that matters, underlined. `Ring` = a verdict, circled. At most one shout and one ring being drawn at once.
- Replay the fix in the same staging as the failure, so the difference is the only thing that moved.

## Time
- Every cue comes from speech: `at('phrase')`, or a line's anchor `a.b1`. Nothing appears before its word.
- Things are drawn and erased by the pen. Nothing pops, slides in or fades.
- Every 2-4 seconds something acts: an arm, a balloon, a row being written. The wobble, breathing and blinking run alone, but they don't count as action.
- `talk` windows open the mouth, and the voice moves it. Give one to whoever the narrator is speaking for, never to two people at once.

## Layout (640×360 units per scene)
- Caption at the top left. People stand on `BASE` (320), name tags at y 336. At scale 1.25 a head's top is y 155 and a raised hand is 46 to the side at y 160.
- Balloons go between y 60 and y 150, with the tail ending just above the speaker's head.
- Balloons and rings never cover a face, a hand, or a number the viewer still needs.
- A fallen person needs lifting: `base={320 - 24 * down}`.
- If the last row of the sheet has a free slot, put the `Title` there with `skip: true`, so it only shows in the zoom-out.

## Checklist (every strip, before render)
1. Anything visible before its word?
2. A balloon, ring or prop covering a face, a hand or a live number?
3. A tail pointing at the wrong speaker?
4. Do the numbers on every prop agree with the narration at that second?
5. A stretch over ~4 s where nobody acts, or an empty scene waiting for the pen for over 1 s?
6. A character or prop without a name tag the first time it appears in a scene?
7. Is orange only on what matters right now?
8. Does the last frame, the whole sheet, read in order on its own?
