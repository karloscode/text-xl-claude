# Text-xl for Claude

Plugin for Claude Code with two pieces:

- **Text-xl connector (MCP):** write, review and narrate YouTube scripts with your
  [Text-xl](https://text-xl.com) account from Claude: channels and their DNA, scripts planned by
  Text-xl's director, quality review, titles, niche radar and narration with word timings.
- **`textxl-video` skill:** turns a Text-xl script and its narration (WAV + `.timeline.json`)
  into a finished video with word-by-word subtitles. Uses
  [HyperFrames](https://github.com/heygen-com/hyperframes) by default and
  [Remotion](https://www.remotion.dev) as an alternative.

## Install

```
/plugin marketplace add karloscode/text-xl-claude
/plugin install text-xl@text-xl
```

The first time you use a Text-xl tool, Claude asks you to sign in to Text-xl.
On claude.ai you can add the connector instead at
[claude.ai/customize/connectors](https://claude.ai/customize/connectors) → Add custom connector →
`https://text-xl-project.uc.r.appspot.com/api/mcp`.

## From narration to video

1. In Text-xl, narrate the script with **Word timings** ticked (desktop Chrome/Edge with WebGPU).
2. Ask Claude: *"Make the video of my last Text-xl script"*.
3. The skill downloads the WAV and the timeline, builds the project, plans the scenes with you and
   renders the MP4. Nothing is uploaded to YouTube: you publish it.

Manual use of the converter:

```bash
npx hyperframes init my-video --non-interactive
mkdir -p my-video/assets && cp narration.wav my-video/assets/
node skills/textxl-video/scripts/timeline-to-hyperframes.mjs narration.timeline.json my-video
cd my-video && npx hyperframes check && npx hyperframes render -o out/video.mp4
```

---

# Text-xl para Claude (ES)

Plugin de Claude Code con el conector MCP de Text-xl (guiones, revisión, títulos, radar de nichos y
narración con tiempos por palabra) y la skill `textxl-video`, que convierte guion + narración +
línea de tiempo en un vídeo con subtítulos palabra a palabra (HyperFrames por defecto, Remotion
como alternativa). Instalación: los dos comandos `/plugin` de arriba.

## License

MIT
