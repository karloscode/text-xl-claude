#!/usr/bin/env node
// Final soundtrack for a Text-xl video: narration + optional music bed (ducked while the narrator
// speaks) + optional short sound effects on scene cuts, mastered to YouTube's loudness target
// (-14 LUFS integrated, -1.5 dBTP true peak) with a two-pass ffmpeg loudnorm.
//
//   node mix-audio.mjs <narration.wav> <out.wav> [--music bed.mp3] [--music-db -20]
//        [--cuts 12.4,20.1,…|--cuts-file plan.json] [--sfx whoosh|pop|none]
//        [--sfx-db -18] [--lufs -14] [--tp -1.5]
//
// The narration is never moved, cut or sped up: every time in the timeline still holds on the
// output, which is exactly as long as the narration. Needs ffmpeg on PATH.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : def; };
const [voice, out] = args.filter((a, i) => !a.startsWith('--') && !args[i - 1]?.startsWith('--'));
if (!voice || !out) {
  console.error('usage: node mix-audio.mjs <narration.wav> <out.wav> [--music bed.mp3] [--cuts 12.4,20.1] [--sfx whoosh|pop|none]');
  process.exit(1);
}
const music = opt('music');
const musicDb = Number(opt('music-db', '-20'));   // bed level before ducking
const sfxKind = opt('sfx', 'whoosh');
const sfxDb = Number(opt('sfx-db', '-18'));
const lufs = Number(opt('lufs', '-14'));
const tp = Number(opt('tp', '-1.5'));

function ff(argv, { capture = false } = {}) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostdin', '-y', ...argv], { encoding: 'utf8', maxBuffer: 64 << 20 });
  if (r.error) { console.error('ffmpeg not found on PATH'); process.exit(1); }
  if (r.status !== 0) { console.error(r.stderr.split('\n').slice(-15).join('\n')); process.exit(1); }
  return capture ? r.stderr : '';
}

// Cut times: a list, or the `from` column of a scene plan JSON ([12.4, …] or [{from: 12.4}, …]).
let cuts = [];
if (opt('cuts')) cuts = opt('cuts').split(',').map(Number);
if (opt('cuts-file')) {
  const plan = JSON.parse(fs.readFileSync(opt('cuts-file'), 'utf8'));
  cuts = (Array.isArray(plan) ? plan : plan.scenes ?? []).map((s) => (typeof s === 'number' ? s : s.from ?? s.start));
}
cuts = [...new Set(cuts.filter((c) => Number.isFinite(c) && c > 0.5).map((c) => Math.round(c * 1000) / 1000))].sort((a, b) => a - b);
if (sfxKind === 'none') cuts = [];

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'txl-mix-'));
const sfxPath = path.join(tmp, `sfx.wav`);
if (cuts.length) {
  // Royalty-free effects made here, nothing downloaded: a soft whoosh (filtered pink noise,
  // fades in and out, 0.45 s) or a short pop (decaying 520 Hz sine, 0.09 s).
  const src = sfxKind === 'pop'
    ? ['-f', 'lavfi', '-i', 'sine=frequency=520:sample_rate=48000:duration=0.09',
       '-af', 'afade=t=out:st=0.005:d=0.085:curve=exp,volume=0.8,aformat=channel_layouts=stereo']
    : ['-f', 'lavfi', '-i', 'anoisesrc=color=pink:sample_rate=48000:duration=0.45:amplitude=0.6',
       '-af', 'highpass=f=350,lowpass=f=3800,afade=t=in:d=0.3:curve=qsin,afade=t=out:st=0.3:d=0.15,aformat=channel_layouts=stereo'];
  ff([...src, sfxPath]);
}

// One filter graph: voice (48 kHz stereo) → optional music ducked by the voice → effects lead
// the cut slightly (a whoosh peaks on the cut, a pop lands on it) → mix, trimmed to the voice.
const inputs = ['-i', voice];
const chains = ['[0:a]aresample=48000,aformat=channel_layouts=stereo,asplit=2[v][vkey]'];
const mixIn = ['[v]'];
let n = 1;
if (music) {
  inputs.push('-stream_loop', '-1', '-i', music);
  chains.push(`[${n}:a]aresample=48000,aformat=channel_layouts=stereo,volume=${musicDb}dB[m]`);
  // The key is the voice levelled to -20 LUFS, so the bed drops by about 7-9 dB under any narration.
  const vlog = ff(['-i', voice, '-af', 'ebur128', '-f', 'null', '-'], { capture: true });
  const vI = Number(vlog.match(/I:\s+(-?[\d.]+) LUFS(?![\s\S]*I:\s+-?[\d.]+ LUFS)/)?.[1] ?? -20);
  chains.push(`[vkey]volume=${(-20 - vI).toFixed(2)}dB[key]`);
  chains.push(`[m][key]sidechaincompress=threshold=0.035:ratio=4:attack=20:release=400[mduck]`);
  mixIn.push('[mduck]');
  n++;
} else {
  chains.push('[vkey]anullsink');
}
if (cuts.length) {
  const lead = sfxKind === 'pop' ? 0 : 0.3;
  chains.push(`[${n}:a]volume=${sfxDb}dB,asplit=${cuts.length}${cuts.map((_, i) => `[s${i}]`).join('')}`);
  cuts.forEach((c, i) => {
    const ms = Math.max(0, Math.round((c - lead) * 1000));
    chains.push(`[s${i}]adelay=${ms}|${ms}[d${i}]`);
    mixIn.push(`[d${i}]`);
  });
  inputs.push('-i', sfxPath);
}
chains.push(`${mixIn.join('')}amix=inputs=${mixIn.length}:duration=first:normalize=0[mix]`);
const premix = path.join(tmp, 'premix.wav');
ff([...inputs, '-filter_complex', chains.join(';'), '-map', '[mix]', '-c:a', 'pcm_s24le', premix]);

// Two-pass loudnorm: measure, then apply with the measured values (linear when possible).
const target = `I=${lufs}:TP=${tp}:LRA=11`;
const log = ff(['-i', premix, '-af', `loudnorm=${target}:print_format=json`, '-f', 'null', '-'], { capture: true });
const m = JSON.parse(log.slice(log.lastIndexOf('{'), log.lastIndexOf('}') + 1));
const second = `loudnorm=${target}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`;
ff(['-i', premix, '-af', `${second},aresample=48000`, '-c:a', 'pcm_s16le', out]);

const check = ff(['-i', out, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { capture: true });
const I = check.match(/I:\s+(-?[\d.]+) LUFS(?![\s\S]*I:\s+-?[\d.]+ LUFS)/)?.[1];
const peak = check.match(/Peak:\s+(-?[\d.]+) dBFS(?![\s\S]*Peak:)/)?.[1];
fs.rmSync(tmp, { recursive: true, force: true });
console.log(JSON.stringify({ out, lufs: Number(I), true_peak_dbfs: Number(peak), music: Boolean(music), sfx: cuts.length ? { kind: sfxKind, count: cuts.length } : null }));
