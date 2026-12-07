# Skills

Claude Code skills I made and use.

## [`sketch-lesson`](skills/sketch-lesson)

Turns a topic, a link, a PDF or some code into a narrated video of about 4 minutes. Characters act out the idea, and everything is drawn live by one pen.

![A mail carrier falls over, then gets up and finds the letter still in the outbox](docs/sketch-lesson.gif)

This clip explains a transactional outbox: the job crashes, and the message is still there when it gets up.

### Install

```sh
npx skills add berTrindade/skills
```

Then run the setup once, from wherever the skill was installed:

```sh
~/.claude/skills/sketch-lesson/scripts/setup.sh
```

You need Node 18 or newer, ffmpeg, and either [uv](https://docs.astral.sh/uv/) or Python 3.10 to 3.12.

### Use

```txt
/sketch-lesson what is a race condition
/sketch-lesson https://example.com/an-article
```

Claude writes the script, records the voice, draws the scenes, checks them and renders the video. Everything goes to `~/Documents/video-lessons/lessons/<name>/`. Open `video.html` there for the player, with chapters and a short quiz.

The voice is [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M), which is free and runs on your machine. `--tts elevenlabs` uses your own ElevenLabs key instead.

### Credits

Built on [`video-lesson`](https://github.com/YudiG12/ganeko-skills/tree/main/skills/beta/video-lesson) by [Yudi Ganeko](https://github.com/YudiG12): the voice, the word timing, the checks and the player come from there. The drawing is new.

Videos render with [Remotion](https://www.remotion.dev/license), which is free for individuals and companies of up to 3 people. Shantell Sans is under the SIL Open Font License and Comic Mono is under MIT.

[MIT license](LICENSE).
