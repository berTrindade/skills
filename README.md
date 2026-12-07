# Skills

Claude Code skills I made and use.

## [`sketch-lesson`](skills/sketch-lesson)

Learn how something works from a cast of hand-drawn characters. A database is a notebook, a service is a referee in a top hat, and the story is what goes wrong between them. You get a narrated film of 2 to 4 minutes, drawn live by one pen.

The finished drawing is also the player: click any scene to watch it.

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

You need Node 18 or newer, ffmpeg and [uv](https://docs.astral.sh/uv/). The first run downloads the voice and the video tools.

### Use

```txt
/sketch-lesson what is a race condition
/sketch-lesson https://example.com/an-article
```

It works from a topic, a link, a PDF or code. Claude picks the cast, writes the play, records the voice, draws the scenes, checks them and films it. Everything goes to `~/Documents/sketch-lessons/<name>/`. Open `watch.html` there.

The voice is [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M), which is free and runs on your machine.

### Credits

The first version was built on [`video-lesson`](https://github.com/YudiG12/ganeko-skills/tree/main/skills/beta/video-lesson) by [Yudi Ganeko](https://github.com/YudiG12). It has since been rewritten.

Videos render with [Remotion](https://www.remotion.dev/license), which is free for individuals and companies of up to 3 people. Shantell Sans is under the SIL Open Font License and Comic Mono is under MIT.

[MIT license](LICENSE).
