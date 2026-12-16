<div align="center">

**EN** · [ES](README.es.md)

# Text-xl for Claude

### Your faceless YouTube channel, from niche to finished MP4, without leaving Claude.

An AI team plans, writes, edits and checks every script so viewers stay to the end.
Then it narrates it in your voice and Claude edits the video.

**6 specialised agents · quality score out of 50 · 7 YouTube policies checked · 13 languages · unlimited voices and voice cloning · from US$14.95/month**

[**Start with Text-xl →**](https://text-xl.com/en/?utm_source=github&utm_medium=readme&utm_campaign=claude-plugin) ·
[Install the plugin](#install) · [What you can ask](#what-you-can-ask-claude) · [Plans](#plans) · [FAQ](#faq)

<img src="assets/hero-en.jpg" width="100%" alt="Text-xl for Claude: from niche radar to script, narration in your voice and the finished video" />

</div>

---

## One prompt is not enough. That's why this is a harness.

Ask a chatbot for "a YouTube script" and you get a generic essay: a slow intro, filler in the
middle, a hook the video never pays off. Text-xl is not a model. It is a **team of specialised
agents** that works on every script with your channel's DNA, with one goal: **keeping the viewer
watching to the end.**

| | Agent | What it does |
| --- | --- | --- |
| 01 | **Director** · Claude Opus 5.5 | Designs the structure: the hook, the open questions and where they close, the climax and the ending. |
| 02 | **Writer** · the one you pick | Writes in parts following the director's plan: economical, literary or XL Noir. |
| 03 | **Editor** | Rereads the whole script: removes repetition, stitches the parts, closes the questions, polishes the pacing. |
| 04 | **Quality** · score /50 | Five criteria, a hook check and the exact sentences where viewers would leave. |
| 05 | **Policies** · strike risk | Seven YouTube policies, each finding with the sentence worth changing. |
| 06 | **FIX** · when you ask | Applies only the improvements you pick, without rewriting the script. |

## 🧬 Your channel's voice, in every script

**Channel DNA**: voice, point of view, audience, pacing, hooks, words it never uses and what it
will never claim. Create it with five questions, from your titles or one of your scripts, or from
a reference channel: it copies the style and the formula, **never its texts**. Every agent reads it.

**Visual style**: palette, fonts, subtitles, pacing, kinds of scenes, music and thumbnail. Kept
apart from the DNA, so the writers never see it and every video of the channel looks the same.

**XL Noir**: the writer for mature channels. True crime, horror, war or dark humour, told with grit
and without the AI softening it, within YouTube's rules. The strike check is always on.

## 📡 See what works before you write

<img src="assets/app/radar-canales-en.webp" width="100%" alt="Text-xl niche radar: channels in a niche with monthly views, best outlier and estimated earnings" />

The **niche radar** searches a topic or a channel with the official YouTube API:

- **Videos that stand out**: each one compared with its channel's average. A ×9.4 has more than 9 times its usual views.
- **Recurring topics**: what works in two or more channels of the niche, one click to use it as an idea.
- **Estimated earnings**: a rough $/month range from views, topic and country.
- **What the audience says**: questions, requested videos and complaints from the comments.
- **Create your channel inspired by another**: it analyses the style and builds your DNA from it.

## ✅ Every script checked four ways

<img src="assets/app/guion-en.webp" width="100%" alt="Script in Text-xl with the risky sentence highlighted and the four checks: quality, strikes, language and TTS reading" />

| Quality · /50 | Strike risk · 7 policies | Wrong language | TTS reading |
| --- | --- | --- | --- |
| Five criteria from 0 to 10, green from 40, plus hook and title promise, drop-off points and originality. | Each finding quotes the sentence, the policy and a suggestion. | Warns you if the script is not in the requested language. | Emojis, symbols or Markdown the voice would misread. |

Click a warning and the script scrolls to the highlighted sentence.

## 🩹 Fix only what you tick

<img src="assets/app/fix-en.webp" width="100%" alt="Text-xl FIX dialog with selectable strike findings" />

**FIX** patches the script in place and costs less than generating it again: quality improvements,
strike findings one by one, TTS reading problems, length, or your own instruction
("shorten the intro"). Tick strikes and the policy check runs again.

## 🎙️ Unlimited voices, your own included

<img src="assets/app/narracion-clonar-en.webp" width="100%" alt="Cloning a voice in the Text-xl narration panel" />

- **Voice cloning**: a clean 5 to 10 second clip and your narrator voice is saved. The clip never leaves your browser.
- **Unlimited**: the voice is generated on your own graphics card, not on our servers. No per-minute bill.
- **13 languages**, female and male voice each: Spanish, English, French, German, Italian, Portuguese, Russian, Polish, Japanese, Korean, Croatian, Hindi and Turkish.
- **In the background**: narrations of over 30 minutes queue while you keep working.
- **Word timings**: a timeline of every sentence and word, ready for subtitles and editing.

## 📦 Ready to upload

- **Titles**: 8 to 12 the script can back up, 3 with different formulas for YouTube's A/B test, plus the thumbnail text that goes with each.
- **Description, tags and hashtags**: an SEO description whose first two lines work as the search snippet.
- **Chapters**: with real timestamps from the narration.
- **Audio**: the narration as WAV, or the text split into segments for another voice tool.

## 📊 All your channels on one screen

<img src="assets/app/panel-en.webp" width="100%" alt="Text-xl dashboard: which channel is due today, views, estimated revenue and monthly quality" />

What's due today, videos, views, estimated revenue, average score and strike risk per channel.
Unlimited channels on every plan. Each channel is a project: language, length, DNA and ideas set
once, so you generate from the channel, not from scratch.

---

## 🤖 …and now all of it inside Claude

This plugin brings Text-xl into Claude Code (and the connector into claude.ai).

**Text-xl connector (MCP)**

| Tool | What it does |
| --- | --- |
| `search_niches` | Niche radar: outliers, recurring topics, channels. |
| `list_channels` · `get_channel` · `import_channels` | Your channels with their DNA and visual style. |
| `plan_script` · `submit_script` | The director plans, Claude writes following the plan and the DNA, Text-xl reviews. |
| `create_script` | Or Text-xl writes the whole script itself. |
| `review_script` · `fix_script` | Quality score, strike check and targeted fixes. |
| `generate_titles` | Titles with different formulas for A/B tests. |
| `request_narration` · `get_narration` · `list_voices` | Narration in your voice, WAV plus word timeline. |

**`textxl-video` skill**: from script and narration to a finished MP4, rendered on your machine.

<img src="assets/example-frames.jpg" width="100%" alt="Six frames of a video made end to end with Text-xl and this plugin: title, chapter card, quote cards and ending, with word-by-word subtitles" />

<sub>A 5-minute video made end to end with this plugin: script, narration and edit, in the channel's own visual style.</sub>

- Builds a [HyperFrames](https://github.com/heygen-com/hyperframes) project (or [Remotion](https://www.remotion.dev) if you use it).
- Word-by-word subtitles from the measured timings: nothing estimated, nothing transcribed again.
- Agrees the scene plan with you first, in your channel's palette, fonts, scene types and pacing.
- Mixes the soundtrack: narration, a music bed that ducks under the voice and scene-cut effects, mastered to YouTube's **-14 LUFS**.
- Quality gate before delivery: text out of frame or overlapping, captions over the subject, blank frames, then codec, length and loudness.
- Keeps the channel monetisable: licensed or own media only, a `credits.md`, and a reminder of YouTube's synthetic-content disclosure.

### What you can ask Claude

> *"Find me a niche around maritime mysteries where a small channel still has room."*
>
> *"Write the next video for my history channel: how the Library of Alexandria really ended. 10 minutes."*
>
> *"The quality score came back 71. Fix the weak parts and keep my channel's voice."*
>
> *"Give me three titles to A/B test and the thumbnail text for this one."*
>
> *"Narrate it with my cloned voice, then make the video in the channel's visual style."*

## Install

In Claude Code:

```
/plugin marketplace add karloscode/text-xl-claude
/plugin install text-xl@text-xl
```

The first time you use a Text-xl tool, Claude asks you to sign in to Text-xl.

On claude.ai, add only the connector: [claude.ai/customize/connectors](https://claude.ai/customize/connectors)
→ Add custom connector → `https://text-xl-project.uc.r.appspot.com/api/mcp`.

**For the video skill:** Node 22+ and FFmpeg. HyperFrames downloads its own headless Chrome on the first render.

## How it works

```
 niche radar ──▶ plan (director) ──▶ script (writer + editor) ──▶ quality & strike checks ──▶ FIX
                                                                                              │
   MP4 ◀── render ◀── quality gate ◀── sound mix ◀── scenes ◀── narration + word timeline ◀──┘
```

1. **Channel.** Import or create it in Text-xl; generate its DNA and visual style once.
2. **Script.** Ask Claude for the video. Text-xl plans, writes, reviews; you see the score.
3. **Narration.** In Text-xl (desktop Chrome or Edge), narrate with **Word timings** ticked.
4. **Video.** Ask Claude: *"Make the video of my last Text-xl script."*

## Plans

Monthly, paid with Stripe, unlimited channels on every plan.

| Standard · US$14.95 | Premium · US$26.95 | Ultra · US$60 |
| --- | --- | --- |
| 2,000 tokens/month · for 1–2 channels | 4,000 tokens/month · for 2+ channels | 15,000 tokens/month · for several channels |

[See what each plan includes →](https://text-xl.com/en/?utm_source=github&utm_medium=readme&utm_campaign=claude-plugin#planes)

The plugin, the skill and its scripts are free and MIT-licensed.

## FAQ

**Which models?** Claude Opus 5.5 directs every script. You pick the writer for each generation,
by quality and cost, and XL Noir for mature channels.

**Zero strikes guaranteed?** No serious tool can promise that. Text-xl writes with YouTube's rules
inside and flags the risk, sentence by sentence.

**Does narration cost extra?** No. Voices are generated on your own device, in the browser. The
first time it downloads about 920 MB.

**Does the video cost anything to render?** No API bill: HyperFrames and Remotion render on your machine.

**Will YouTube see it as "reused" or "inauthentic" content?** Scripts are checked for originality
and point of view, and the skill only uses media you can show a licence for.

**What kind of videos?** Long-form YouTube, from a few minutes to over an hour, with chapters:
the videos that build watch hours.

## License

MIT. HyperFrames (Apache 2.0) and Remotion (its own license; companies above a small size need a
company license) are installed separately by you.
