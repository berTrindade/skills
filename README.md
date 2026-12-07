# Skills

Claude Code skills I made and use.

## [`sketch-lesson`](skills/sketch-lesson)

Turns a topic, a link, a PDF or some code into a narrated video of about 4 minutes. Characters act out the idea, and everything is drawn live by one pen.

[![Ana says "I'm winning!" while the notebook already shows Ben's lower bid, then the words "lost update" are drawn](docs/sketch-lesson.gif)](https://cdn.jsdelivr.net/gh/berTrindade/skills@main/docs/sketch-lesson.mp4)

**[Watch 30 seconds with sound](https://cdn.jsdelivr.net/gh/berTrindade/skills@main/docs/sketch-lesson.mp4).** Two people bid in the same millisecond, and the lower bid overwrites the higher one.

### Install

```sh
npx skills add berTrindade/skills
```

Or, in Claude Code, install it as a plugin:

```txt
/plugin marketplace add berTrindade/skills
/plugin install bernardo@bertrindade
```

Pick one. As a plugin, the command is `/bernardo:sketch-lesson`.

You need Node 18 or newer, ffmpeg, and either [uv](https://docs.astral.sh/uv/) or Python 3.10 to 3.12. The first time you use it, Claude runs a one-time setup that downloads the voice and the video tools.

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
