# textxl-video with Remotion (alternative path)

Use this path when the user already works in Remotion or asks for it. Inputs, timeline format,
scene plan and media rules are the same as in SKILL.md.

## Set up

```bash
npx create-video@latest --skills     # new project, Remotion's skills included
# or, in an existing project:
npx remotion skills add
npm i @remotion/captions
```

Use `/remotion-best-practices` (and `/remotion-captions`, `/remotion-render`) for the how. Before a
company uses it commercially, check `/remotion-license`: Remotion is free for individuals and very
small companies, larger ones need a company license.

Defaults: 1920×1080 at 30 fps for long videos, 1080×1920 for Shorts. Composition length:
`Math.ceil(timeline.duration * fps)`. Put the WAV in one `<Audio>` at frame 0 and never cut or speed
it: every time in the timeline depends on it.

## Subtitles from the words

```ts
import { Caption, createTikTokStyleCaptions } from '@remotion/captions';

export function toCaptions(t: Timeline): Caption[] {
  return (t.words ?? []).map((w, i) => ({
    // Remotion's captions keep the leading space: it is how words join into pages
    text: (i === 0 ? '' : ' ') + w.text,
    startMs: Math.round(w.start * 1000),
    endMs: Math.round(w.end * 1000),
    timestampMs: Math.round(((w.start + w.end) / 2) * 1000),
    confidence: w.confidence,
  }));
}

const { pages } = createTikTokStyleCaptions({
  captions: toCaptions(timeline),
  combineTokensWithinMilliseconds: 1200, // ~3-6 words per page; lower for Shorts
});
```

Each page goes in a `<Sequence from={Math.round(page.startMs / 1000 * fps)}>`; highlight the token
whose `fromMs..toMs` contains the current time. No `words`? Use `parseSrt` from
`@remotion/captions` on the `.srt`, one sentence per subtitle.

## Render

Mix the soundtrack first (SKILL.md section 7) and use `public/mix.wav` in the `<Audio>`.

```bash
npx remotion render <CompositionId> out/video.mp4 --codec=h264 --pixel-format=yuv420p --audio-codec=aac
node <skill>/scripts/check-video.mjs out/video.mp4 --timeline public/narration.timeline.json --size 1920x1080
```

Before the full render, take a still at the start + 0.3 s and the middle of every scene with
`npx remotion still --frame=<n>` and go through the checklist of SKILL.md section 8 (text out of
frame or overlapping, captions over the subject, fonts, first 3-4 seconds). If Remotion cannot download its headless browser (`remotion.media` blocked), pass
`--browser-executable=<path to Chrome>`.

A minimal working composition (narration + word-by-word subtitles) is in `../template/` (next to SKILL.md):
copy `Root.tsx`, `Video.tsx` and `index.ts` into `src/`, the WAV and timeline into `public/`
as `narration.wav` and `narration.timeline.json`, and build the scenes on top.
