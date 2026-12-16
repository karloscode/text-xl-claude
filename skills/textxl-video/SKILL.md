---
name: textxl-video
description: Turn a Text-xl script and its narration (WAV + timeline with word timings) into a finished YouTube video with HyperFrames (default) or Remotion. Use when the user wants to edit, assemble or render the video of a Text-xl script, add animated subtitles or B-roll on the narration, mix the soundtrack to YouTube loudness, check a render before publishing, or asks what to do with the .timeline.json / .srt files.
---

# textxl-video

From a Text-xl script and its narration to a rendered video. Text-xl writes the script and narrates
it; this skill is the bridge to the video tool. Default tool: **HyperFrames** (HTML + GSAP → MP4,
open source, Apache 2.0). Alternative: **Remotion**, when the user already uses it or asks for it:
then follow `references/remotion.md` instead of sections 3 and 4 and the HyperFrames commands of section 8 (the sound mix, the checklist of section 8 and `check-video.mjs` still apply).

Each tool has its own official skills: install them and follow them for anything about the tool
itself (animation, layout, fonts, rendering). This skill only covers what is specific to Text-xl.

Answer the user in their language. Nothing here uploads anything: you render a file, they publish.

## 1. Get the three inputs

| What | From the Text-xl MCP | Or from the user's narrations folder |
| --- | --- | --- |
| Script, chapters, channel DNA | `get_script` (with `include_text`), `get_channel` | the script text they paste |
| Audio | `get_narration` → `audio_url` (WAV, kept 7 days) | `<date> <title> - <voice>.wav` |
| Timeline | `get_narration` → `timeline_url` (JSON, kept 7 days) | same name, `.timeline.json` (and `.srt`) |
| Visual style | `get_channel` → `visual_style` (palette, fonts, captions, pacing, images, fixed elements, music, thumbnail) | the user's channel page in Text-xl, «Estilo visual» |
| Sound settings | `get_channel` → `video_sound` (`sfx`: whoosh, pop or none; `music`: true or false) | the channel page in Text-xl, under «Estilo visual» |

`visual_style` is for the edit only: never feed it into the script or ask Text-xl to rewrite the
script from it. If it is empty, propose one from the channel DNA (same headings: PALETA,
TIPOGRAFÍA, SUBTÍTULOS, RITMO, IMÁGENES, ESCENAS, ELEMENTOS FIJOS, MÚSICA, MINIATURA, in the channel
language; older channels may not have ESCENAS), use it for this video and tell the user they can save it in Text-xl (channel →
«Estilo visual», or «Generar estilo visual») so every video of the channel looks the same.

No narration yet? `request_narration`, then poll `get_narration` every 60 s; the user's Text-xl tab
(desktop, Chrome/Edge with WebGPU) generates it. For word-level subtitles the user ticks
**«Tiempos por palabra» / word timings** in Narrar before generating.

Download the WAV and the JSON into the video project (HyperFrames: `assets/`; Remotion: `public/`). Never guess timings:
if there is no timeline, ask for it instead of transcribing or estimating.

## 2. The timeline (`*.timeline.json`)

```jsonc
{
  "version": 1, "title": "…", "voice": "…", "language": "es",
  "duration": 612.48,            // seconds of the WAV
  "sampleRate": 44100,
  "blocks":   [{ "index": 0, "start": 0, "end": 74.2, "text": "…" }],          // measured
  "segments": [{ "index": 0, "start": 0.25, "end": 8.67, "text": "One sentence.",
                 "block": 0, "paragraph": 0, "exact": true }],                  // sentences
  "words":    [{ "text": "diciembre", "start": 0.375, "end": 0.84,
                 "confidence": 1, "segment": 0 }]                                // optional
}
```

- All times are seconds from the start of the WAV.
- `exact: true` means the sentence edges are measured (word alignment or a block edge);
  `false` means estimated from length inside its block (±1-2 s). Cut on `exact` sentences.
- `words` exists only if word timings were on. Without it you get sentences, which is enough for
  scene changes but not for word-by-word subtitles.
- `paragraph` follows the script's paragraphs: a new paragraph is the natural place for a new scene.

## 3. Set up HyperFrames

Needs Node 22+ and FFmpeg. In the folder where the video project goes:

```bash
export DO_NOT_TRACK=1 HYPERFRAMES_NO_TELEMETRY=1 HYPERFRAMES_NO_UPDATE_CHECK=1   # no telemetry
npx hyperframes init <project> --non-interactive   # project with its own AGENTS.md / CLAUDE.md
```

The project's `CLAUDE.md` lists the HyperFrames skills (`/hyperframes`, `/hyperframes-cli`,
`/hyperframes-registry`, `/media-use`): read `/hyperframes` before writing scenes. If they are not
installed, installing them is the user's step: tell them to run `npx hyperframes skills update`
(or `npx skills add heygen-com/hyperframes`) and open a new session. Some skills (`/style-sampling`, `/reverse-any-video`) need HyperFrames Pro;
nothing in this skill does.

Text-xl is for long-form YouTube videos: 1920×1080 at 30 fps.

## 4. Narration and subtitles from the timeline

Copy the WAV to `<project>/assets/narration.wav` (create `assets/` if `init` did not), then run
the script next to this file:

```bash
node <this skill>/scripts/timeline-to-hyperframes.mjs narration.timeline.json <project> \
     [--audio assets/narration.wav] [--words 4] [--size 1920x1080]
```

It writes:

- `index.html`: the root composition, as long as the WAV, with a background clip, the narration
  `<audio>` from 0 s (never cut or speed it: every time in the timeline depends on it) and the
  captions sub-composition on its own track.
- `compositions/captions.html`: the words grouped in 1-`--words` words per caption (breaking at a
  sentence change, a pause ≥ 0.15 s or after `, ; :`), each word lit in the accent colour while it
  is said. No `words` in the timeline? One caption per sentence.

Look and feel live in CSS variables at the top of `index.html` (`--ground`, `--ink`, `--accent`,
`--font-display`): set them from `visual_style` (PALETA: fondo → `--ground`, texto → `--ink`,
acento → `--accent`; TIPOGRAFÍA → `--font-display` and the caption font, loaded from Google Fonts),
and match the caption size, position and word highlight to its SUBTÍTULOS line. No visual style?
Use the one you proposed from the DNA (section 1). Re-running the script overwrites both files, so
put scenes in their own sub-compositions under `compositions/` and add their hosts to `index.html`
after generating. Then `npx hyperframes check` must say `ok: true`; with only the narration and
captions, `first_frame_empty` is expected.

## 5. Plan the scenes before writing code

Write the edit plan as a table first and show it to the user:

| # | from (s) | to (s) | what is said (first words) | ON SCREEN | source |
| --- | --- | --- | --- | --- | --- |

Rules for a narration (faceless) channel:

- One scene per sentence or two. A new image every 4-8 s (or the RITMO line of `visual_style`);
  never more than ~10 s static. Cut on sentence starts (`segments[].start`), never in the middle of a word.
- What is on screen illustrates THAT sentence: the place, person, object, date or number that is
  being said. Put a number on screen only if it is in the script.
- The first 15 seconds carry the title's promise: strongest image first, no logo intro, no
  "subscribe" card before the payoff.
- Chapters (`get_script` → `chapters[].starts_with`): find those words in `words`/`segments` and add
  a short title card at that time; also paste them in the description.
- Visual style from `visual_style` (`get_channel`): the kind of visuals in IMÁGENES picks the
  `source` column, ESCENAS says which scene archetype each kind of idea gets (facts and
  evidence, places, numbers…; use them, do not invent a new look per scene), ELEMENTOS FIJOS gives the chapter cards, quote cards, lower thirds and ending,
  MÚSICA the bed under the voice. Without it, from the DNA's voice and point of view. Same fonts
  and colours in every video of the channel.

## 6. Media you are allowed to use

YouTube demonetises "reused" and "inauthentic" content. Keep the video the channel's own:

- Images and clips: the user's own, licensed stock, public domain (say where from), or generated.
  Never clips from other creators, films or TV unless the user owns the rights.
- Realistic generated images of real people, places or events: tell the user to tick YouTube's
  "altered or synthetic content" disclosure.
- Music: royalty-free with a licence the user can show. `scripts/mix-audio.mjs` sets its level
  and ducks it under the voice (section 7).
- Keep a `credits.md` with every source; it goes in the description if the licence asks for it.

If media is missing for a scene, write the scene with a placeholder and list it; do not invent a
source.

## 7. Sound: mix to YouTube's loudness

Once the scene table is agreed, build the soundtrack before rendering:

```bash
node <this skill>/scripts/mix-audio.mjs assets/narration.wav assets/mix.wav \
     [--music assets/music.mp3] [--cuts 12.4,20.1,…|--cuts-file scenes.json] [--sfx whoosh|pop|none]
```

- Output: 48 kHz stereo WAV at **-14 LUFS, -1.5 dBTP** (what YouTube normalises to: quieter
  videos sound weak next to others, louder ones get turned down), exactly as long as the narration.
  The voice is never moved or cut, so every timeline time still holds.
- `--music`: the bed loops to the end at -20 dB and drops about 7-9 dB while the narrator speaks.
  Follow the MÚSICA line of `visual_style`; no licensed track, no music.
- `--cuts`: scene starts from the table (`from` column; `--cuts-file` takes `[12.4, …]` or
  `[{ "from": 12.4 }, …]`). Each gets a short effect made on the spot, nothing downloaded:
  `whoosh` (soft, peaks on the cut; default) or `pop` (lands on it). Use them on real scene changes
  and chapter cards, not on every caption; `--sfx none` for calm channels (meditation, sleep, ASMR).
- Channel sound settings: when `get_channel` returns `video_sound` (`{ sfx, music }`), they win.
  Pass `--sfx <sfx>` as given (`whoosh`, `pop` or `none`). Use `--music` only when `music` is
  `true` and the user has a licensed track; when it is `false`, no music, even if the MÚSICA line of
  `visual_style` asks for some. Without `video_sound`, follow the rules above.

Then point the `<audio>` of `index.html` at `assets/mix.wav` instead of `narration.wav` (re-running
`timeline-to-hyperframes.mjs` with `--audio assets/mix.wav` does the same). With Remotion, use
`mix.wav` in the `<Audio>`.

## 8. Quality gate, render and hand back

Never render the final MP4 straight away. Up to **3 rounds** of: check → look → fix.

```bash
npx hyperframes check --at-transitions            # layout, text out of frame, overlaps, contrast, dead stretches
npx hyperframes snapshot --review                 # each scene at start and middle + every cut, also at phone width
```

Look at every still yourself, not only the JSON. Fix before rendering:

- Text cut by the frame edge or outside the safe area (5 % margin: x 96–1824, y 72–988) or one label over another.
- A caption hiding the subject of the image, or a scene that does not match what is said then.
- Fonts that fell back to a default (check the channel fonts actually loaded), blank or frozen
  frames, a scene still on screen more than ~10 s (RITMO).
- The first 3-4 seconds: is the strongest image there? A title card or logo is a fail.

```bash
npx hyperframes render -o out/draft.mp4 --quality draft      # quick look first
npx hyperframes render -o out/video.mp4 --quality delivery
node <this skill>/scripts/check-video.mjs out/video.mp4 --timeline assets/narration.timeline.json --size 1920x1080
```

`check-video.mjs` must say `"passed": true`: H.264 + yuv420p, AAC 48 kHz stereo, fast start,
same length as the narration, -14 LUFS ±1 and true peak ≤ -1 dBTP. Each failure says how to fix it.

HyperFrames downloads its own headless Chrome on first render. A 10-minute video takes minutes.

Hand back: the MP4 path, the scene table, `credits.md`, the chapters for the description,
and the list of placeholders still to fill. Last line, always: **ready to upload, or change it?**
