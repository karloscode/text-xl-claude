#!/usr/bin/env node
// Text-xl → HyperFrames: writes a project's index.html (narration) and compositions/captions.html
// (word-by-word captions) from a Text-xl narration timeline (*.timeline.json). Scenes go on top of it.
//
//   node timeline-to-hyperframes.mjs <timeline.json> <project-dir> [--audio assets/narration.wav]
//        [--words 4] [--size 1920x1080] [--fps 30]
//
// The WAV must already be at <project-dir>/<audio>. Times come from the timeline: nothing is
// estimated here. Without `words` (word timings off) each sentence is one caption.
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : def; };
const [timelinePath, projectDir] = args.filter((a, i) => !a.startsWith('--') && !args[i - 1]?.startsWith('--'));
if (!timelinePath || !projectDir) {
  console.error('usage: node timeline-to-hyperframes.mjs <timeline.json> <project-dir> [--audio assets/narration.wav] [--words 4] [--size 1920x1080]');
  process.exit(1);
}
const audio = opt('audio', 'assets/narration.wav');
const maxWords = Number(opt('words', '4'));
const [W, H] = opt('size', '1920x1080').split('x').map(Number);
const t = JSON.parse(fs.readFileSync(timelinePath, 'utf8'));
const duration = Math.round(t.duration * 1000) / 1000;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const r3 = (n) => Math.round(n * 1000) / 1000;

// Words (or sentences when there are no word timings), then groups of up to `maxWords`,
// breaking at a sentence change, a pause of 150 ms or more, or after , ; :
const words = t.words?.length
  ? t.words.map((w) => ({ text: w.text, start: w.start, end: w.end, seg: w.segment }))
  : t.segments.map((s) => ({ text: s.text, start: s.start, end: s.end, seg: s.index }));
const groups = [];
let cur = [];
for (const w of words) {
  const prev = cur[cur.length - 1];
  if (prev && (cur.length >= maxWords || w.seg !== prev.seg || w.start - prev.end >= 0.15 || /[,;:]$/.test(prev.text))) {
    groups.push(cur);
    cur = [];
  }
  cur.push(w);
}
if (cur.length) groups.push(cur);

const portrait = H > W;
// One caption on screen at a time: each opens just before its first word and is gone (fade
// included) before the next one opens, even when the narrator does not pause between them.
const opens = groups.map((g) => Math.max(0.1, g[0].start - 0.05));
const capsJson = JSON.stringify(groups.map((g, i) => {
  const end = g[g.length - 1].end;
  const hide = Math.min(end + 0.1, opens[i + 1] ?? Infinity, duration);
  const fade = Math.max(opens[i] + 0.12, Math.min(end, hide - 0.1));
  return { open: r3(opens[i]), fade: r3(Math.min(fade, hide)), hide: r3(hide), words: g.map((w) => [r3(w.start), r3(Math.min(w.end, hide))]) };
}));

// Root: background, narration and the captions scene. Scenes of the video go between them.
const indexHtml = `<!doctype html>
<html lang="${esc(t.language || 'en')}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${W}, height=${H}" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      /* The channel's palette and display face go here (from its DNA) */
      :root { --ground: #0b0f19; --ink: #ffffff; --accent: #facc15; --font-display: sans-serif; }
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; background: var(--ground); }
      #root { width: 100%; height: 100%; font-family: var(--font-display); }
      #bg { position: absolute; inset: 0; background: var(--ground); }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${duration}" data-width="${W}" data-height="${H}">
      <div id="bg" class="clip" data-start="0" data-duration="${duration}" data-track-index="0"></div>
      <audio id="narration" class="clip" src="${esc(audio)}" data-start="0" data-duration="${duration}" data-volume="1" data-track-index="1"></audio>
      <div id="captions" data-composition-id="captions" data-composition-src="compositions/captions.html" data-track-kind="captions"
           data-start="0" data-duration="${duration}" data-track-index="9" data-width="${W}" data-height="${H}"></div>
    </div>
    <script>
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`;

// Captions scene: one group visible at a time, the word being said in the accent colour.
const captionsHtml = `<template>
  <style>
    #root { position: absolute; inset: 0; }
    .cap { position: absolute; left: 0; right: 0; ${portrait ? 'bottom: 700px' : 'bottom: 110px'}; text-align: center;
           color: var(--ink, #fff); font-family: var(--font-display, sans-serif); font-size: ${portrait ? 64 : 76}px;
           font-weight: 800; line-height: 1.15; padding: 0 ${Math.round(W * 0.1)}px; overflow: visible;
           text-shadow: 0 4px 18px rgba(0,0,0,.55); opacity: 0; visibility: hidden; }
    .cap .w { display: inline-block; }
  </style>
  <div id="root" data-composition-id="captions" data-width="${W}" data-height="${H}">
${groups.map((g, gi) => `    <div class="cap" id="cap-${gi}">${g.map((w, wi) => `<span class="w" id="cap-${gi}-${wi}">${esc(w.text)}</span>`).join(' ')}</div>`).join('\n')}
  </div>
  <script>
    const CAPTIONS = ${capsJson};
    const tl = gsap.timeline({ paused: true });
    CAPTIONS.forEach((g, gi) => {
      const el = "#cap-" + gi;
      tl.set(el, { visibility: "visible" }, g.open);
      tl.fromTo(el, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.12, ease: "power2.out" }, g.open);
      g.words.forEach(([s, e], wi) => {
        const w = "#cap-" + gi + "-" + wi;
        tl.set(w, { color: "var(--accent, #facc15)" }, s);
        tl.set(w, { color: "var(--ink, #fff)" }, e);
      });
      if (g.hide > g.fade) tl.to(el, { opacity: 0, duration: g.hide - g.fade, ease: "power2.in" }, g.fade);
      tl.set(el, { opacity: 0, visibility: "hidden" }, g.hide);
    });
    window.__timelines["captions"] = tl;
  </script>
</template>
`;
fs.mkdirSync(path.join(projectDir, 'compositions'), { recursive: true });
fs.writeFileSync(path.join(projectDir, 'index.html'), indexHtml);
fs.writeFileSync(path.join(projectDir, 'compositions', 'captions.html'), captionsHtml);
console.log(`index.html: ${duration}s, ${words.length} ${t.words?.length ? 'words' : 'sentences'} in ${groups.length} captions`);
