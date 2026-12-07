# Sketch style

Colours and fonts live only in `engine/src/sketch.tsx` (`C`, `HAND`, `MONO`). `player.html` repeats them at the top.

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
- The voice leads. Above each drawing, `on = cues('Scene name')` finds the scene and `on('a phrase')` is the second it is said. Look cues up there, never inside the drawing. Nothing appears before its words.
- Numbers are the least exact cue. Use the words just before them.
- Things are drawn and erased by the pen. Nothing pops, slides in or fades.
- Every 2-4 seconds somebody does something: an arm, a balloon, a row being written. Breathing, blinking and the wobble don't count.
- `talk` windows open the mouth, and the voice moves it. Give one to whoever the narrator is speaking for, never to two people at once.
- The camera moves in the second of silence between scenes. A scene's first drawing can start with its first word.

## Layout (640×360 units per scene)
- Caption at the top left. People stand on `BASE` (320), name tags at y 336. At scale 1.25 a head's top is y 155 and a raised hand is 46 to the side at y 160.
- Balloons go between y 60 and y 150, with the tail ending just above the speaker's head.
- Balloons and rings never cover a face, a hand, or a number the viewer still needs.
- A fallen person needs lifting: `base={320 - 24 * down}`.
- The sheet lays itself out, with the title card first.

## Ask every page of `sketch check`
1. Does anything show up before the narrator gets to it?
2. Does a balloon, ring or prop cover a face, a hand or a number the viewer needs?
3. Does every tail point at the person speaking?
4. Do the numbers on every prop match the story at that second?
5. Does anyone stand around for more than 4 seconds, or is the paper empty for more than 1?
6. Does everyone have a name tag in every scene?
7. Is orange only on what matters right now?
8. Last page: can you follow the whole story from the sheet alone? It is also the player, so each scene should look like a place to click.
