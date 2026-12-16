#!/usr/bin/env node
// Last gate before handing a Text-xl video back: checks the rendered MP4 is what YouTube wants.
//
//   node check-video.mjs <video.mp4> [--timeline narration.timeline.json] [--size 1920x1080]
//
// Checks: H.264 + yuv420p, the expected size, AAC 48 kHz stereo, "fast start" (moov before mdat,
// so YouTube and browsers start playing before the whole file arrives), length equal to the
// narration (±0.5 s) and loudness at -14 LUFS (±1) with true peak at or under -1 dBTP.
// Prints one JSON line; exit code 1 when something fails. Needs ffmpeg and ffprobe on PATH.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : def; };
const [file] = args.filter((a, i) => !a.startsWith('--') && !args[i - 1]?.startsWith('--'));
if (!file) {
  console.error('usage: node check-video.mjs <video.mp4> [--timeline narration.timeline.json] [--size 1920x1080]');
  process.exit(1);
}
const run = (cmd, argv) => {
  const r = spawnSync(cmd, argv, { encoding: 'utf8', maxBuffer: 64 << 20 });
  if (r.error) { console.error(`${cmd} not found on PATH`); process.exit(1); }
  return r;
};

const probe = JSON.parse(run('ffprobe', ['-v', 'error', '-print_format', 'json', '-show_format', '-show_streams', file]).stdout || '{}');
const v = probe.streams?.find((s) => s.codec_type === 'video');
const a = probe.streams?.find((s) => s.codec_type === 'audio');
const issues = [];
const fail = (msg) => issues.push(msg);

if (!v) fail('no video stream');
else {
  if (v.codec_name !== 'h264') fail(`video codec ${v.codec_name}, expected h264`);
  if (v.pix_fmt !== 'yuv420p') fail(`pixel format ${v.pix_fmt}, expected yuv420p`);
  const size = opt('size');
  if (size && `${v.width}x${v.height}` !== size) fail(`size ${v.width}x${v.height}, expected ${size}`);
}
if (!a) fail('no audio stream');
else {
  if (a.codec_name !== 'aac') fail(`audio codec ${a.codec_name}, expected aac`);
  if (Number(a.sample_rate) !== 48000) fail(`audio ${a.sample_rate} Hz, expected 48000`);
  if (a.channels !== 2) fail(`audio has ${a.channels} channel(s), expected 2`);
}

// Fast start: walk the top-level MP4 boxes and see whether moov comes before mdat.
let faststart = null;
try {
  const fd = fs.openSync(file, 'r');
  const size = fs.fstatSync(fd).size;
  const head = Buffer.alloc(16);
  for (let pos = 0; pos + 8 <= size;) {
    fs.readSync(fd, head, 0, 16, pos);
    let len = head.readUInt32BE(0);
    const type = head.toString('latin1', 4, 8);
    if (len === 1) len = Number(head.readBigUInt64BE(8));
    if (type === 'moov') { faststart = true; break; }
    if (type === 'mdat') { faststart = false; break; }
    if (len < 8) break;
    pos += len;
  }
  fs.closeSync(fd);
} catch { /* not an MP4 we can read */ }
if (faststart === false) fail('moov after mdat: remux with  ffmpeg -i in.mp4 -c copy -movflags +faststart out.mp4');

const duration = Number(probe.format?.duration);
if (opt('timeline')) {
  const t = JSON.parse(fs.readFileSync(opt('timeline'), 'utf8'));
  if (Math.abs(duration - t.duration) > 0.5) fail(`length ${duration.toFixed(2)} s, narration is ${t.duration.toFixed(2)} s`);
}

let lufs = null;
let truePeak = null;
if (a) {
  const log = run('ffmpeg', ['-hide_banner', '-nostdin', '-i', file, '-map', '0:a:0', '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr;
  lufs = Number(log.match(/I:\s+(-?[\d.]+) LUFS(?![\s\S]*I:\s+-?[\d.]+ LUFS)/)?.[1]);
  truePeak = Number(log.match(/Peak:\s+(-?[\d.]+) dBFS(?![\s\S]*Peak:)/)?.[1]);
  if (!(Math.abs(lufs + 14) <= 1)) fail(`loudness ${lufs} LUFS, expected -14 ±1 (run scripts/mix-audio.mjs)`);
  if (!(truePeak <= -1)) fail(`true peak ${truePeak} dBTP, expected ≤ -1`);
}

console.log(JSON.stringify({
  file, passed: issues.length === 0, issues,
  video: v && { codec: v.codec_name, pix_fmt: v.pix_fmt, size: `${v.width}x${v.height}`, fps: v.r_frame_rate },
  audio: a && { codec: a.codec_name, sample_rate: Number(a.sample_rate), channels: a.channels },
  duration, faststart, lufs, true_peak_dbtp: truePeak,
}));
process.exit(issues.length ? 1 : 0);
