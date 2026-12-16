<div align="center">

**EN** · [ES](README.es.md)

# Text-xl for Claude

**Your faceless YouTube channel, from idea to finished MP4, without leaving Claude.**

Scripts written to hold viewers to the end · narration in 13 languages · a rendered video with
word-by-word subtitles, built on your own machine.

[Get a Text-xl account](https://text-xl.com/?utm_source=github&utm_medium=readme&utm_campaign=claude-plugin) ·
[Install](#install) · [What you can ask](#what-you-can-ask-claude) · [How it works](#how-it-works) · [FAQ](#faq)

<img src="assets/example-frames.jpg" width="100%" alt="Six frames of a video made end to end with Text-xl and this plugin: title, chapter card, quote cards and ending, with word-by-word subtitles" />

<sub>Frames from a 5-minute video made end to end with this plugin: script, narration and edit.
Palette, fonts and subtitles come from the channel's own visual style.</sub>

</div>

---

## Why this exists

Asking a chatbot for "a YouTube script" gets you a generic essay: a slow intro, filler in the
middle, a hook the video never pays off. Then you still need a voice, subtitles and an edit, in
three more tools.

Text-xl is a **harness built only for YouTube scripts**, and this plugin plugs it into Claude:

| | Plain chatbot prompt | Text-xl + this plugin |
| --- | --- | --- |
| Who writes | One model, one pass | A director (Claude Opus 5.5) plans; a writer model picked for the topic and style writes; editors and proofreaders go over it |
| Your channel's voice | Re-explained in every prompt | **Channel DNA**: tone, point of view, words it never uses, what it will never claim, saved once |
| Retention | Hope | Checked: hook and title promise, drop-off points, originality ("could anyone have made this?"), reused-content risk |
| Packaging | You write it | Titles with different formulas for A/B tests, thumbnail text, description, tags and chapters |
| Voice | Another subscription | Narration in 13 languages, female and male voice each, voice cloning, unlimited, generated in your browser |
| Video | Another tool, manual subtitles | Rendered here with word-by-word subtitles timed to the real audio, sound mixed to YouTube's -14 LUFS |

## What you can ask Claude

> *"Find me a niche around stoicism with room for a small channel."*
>
> *"Write the next video for my history channel: how the Library of Alexandria really ended. 10 minutes."*
>
> *"The quality score came back 71. Fix the weak parts and keep my channel's voice."*
>
> *"Narrate it with my cloned voice, then make the video in the channel's visual style."*
>
> *"Give me three titles to A/B test and the thumbnail text for this one."*

## What's inside

**1. Text-xl connector (MCP)** — your Text-xl account inside Claude:

- `list_channels`, `get_channel`, `import_channels`: your channels with their DNA and visual style.
- `plan_script`, `submit_script`: Text-xl's director plans, Claude writes following the plan and
  the DNA, Text-xl reviews it.
- `create_script`: or let Text-xl write the whole script itself.
- `review_script`, `fix_script`: quality score and targeted fixes.
- `generate_titles`: titles with different formulas, ready for A/B testing.
- `search_niches`: niche radar on the official YouTube API (outlier videos against each channel's median).
- `request_narration`, `get_narration`, `list_voices`: narration, WAV plus a timeline with
  sentence and word timings.

**2. `textxl-video` skill** — from script and narration to a finished MP4:

- Builds a [HyperFrames](https://github.com/heygen-com/hyperframes) project (open source,
  HTML + GSAP) or a [Remotion](https://www.remotion.dev) one if you already use it.
- Word-by-word subtitles from the measured timings: nothing estimated, nothing transcribed again.
- Plans the scenes with you first (one table, what is said and what is on screen), in your
  channel's palette, fonts and pacing.
- Mixes the soundtrack: narration, optional music bed that ducks under the voice, short scene-cut
  effects generated on the spot, mastered to **-14 LUFS / -1.5 dBTP**.
- Quality gate before delivery: text out of frame or overlapping, captions over the subject, blank frames, then a final check of codec, size, length and loudness.
- Rules to keep the channel monetisable: licensed or own media only, a `credits.md`, and a reminder
  to tick YouTube's synthetic-content disclosure when it applies.

Rendering happens on your computer. Nothing is uploaded to YouTube: you publish it.

## Install

In Claude Code:

```
/plugin marketplace add karloscode/text-xl-claude
/plugin install text-xl@text-xl
```

The first time you use a Text-xl tool, Claude asks you to sign in to Text-xl.

On claude.ai you can add only the connector: [claude.ai/customize/connectors](https://claude.ai/customize/connectors)
→ Add custom connector → `https://text-xl-project.uc.r.appspot.com/api/mcp`.

**For the video skill:** Node 22+ and FFmpeg. HyperFrames downloads its own headless Chrome on
the first render.

## How it works

```
 niche radar ──▶ plan (director) ──▶ script (writer + editors) ──▶ review & fix
                                                                      │
   MP4 ◀── render ◀── quality gate ◀── sound mix ◀── scenes ◀── narration + word timeline
```

1. **Channel.** Import or create it in Text-xl; generate its DNA and visual style once.
2. **Script.** Ask Claude for the video. Text-xl plans, writes, reviews; you see the score.
3. **Narration.** In Text-xl (desktop Chrome or Edge), narrate with **Word timings** ticked.
4. **Video.** Ask Claude: *"Make the video of my last Text-xl script."* The skill downloads the
   WAV and the timeline, agrees the scenes with you, mixes, checks and renders.

Manual use of the scripts:

```bash
npx hyperframes init my-video --non-interactive
mkdir -p my-video/assets && cp narration.wav my-video/assets/
node skills/textxl-video/scripts/mix-audio.mjs my-video/assets/narration.wav my-video/assets/mix.wav --cuts 12.4,31.0
node skills/textxl-video/scripts/timeline-to-hyperframes.mjs narration.timeline.json my-video --audio assets/mix.wav
cd my-video && npx hyperframes check && npx hyperframes render -o out/video.mp4
node ../skills/textxl-video/scripts/check-video.mjs out/video.mp4 --timeline ../narration.timeline.json
```

## FAQ

**Do I need a Text-xl account?** For the connector, yes: scripts, reviews and narration run on
your Text-xl plan. [See the plans](https://text-xl.com/?utm_source=github&utm_medium=readme&utm_campaign=claude-plugin).
The plugin itself, the skill and its scripts are free and MIT-licensed.

**Does the video cost anything to render?** No API bill: HyperFrames and Remotion render on your
machine. Music and images are yours, licensed or generated by you.

**Which languages?** Scripts in your channel's language; narration in 13 languages with a female
and a male voice each, plus your cloned voice.

**What kind of videos?** Long-form YouTube: 1920×1080, from a few minutes to well over ten,
with chapters, the kind of video that builds watch hours.

**Will YouTube see it as "reused" or "inauthentic" content?** The scripts are checked for
originality and point of view, and the skill only uses media you can show a licence for. Keep the
`credits.md` it writes.

## License

MIT. HyperFrames (Apache 2.0) and Remotion (its own license; companies above a small size need a
company license) are installed separately by you.
