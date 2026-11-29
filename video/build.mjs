// video/build.mjs — Cuts each captured scene to its voiceover length and assembles the final film.
// Outputs (in video/out/):
//   fieldnotes-promo.mp4          1920×1080 landscape (YouTube, website, marketplaces)
//   fieldnotes-promo-vertical.mp4 1080×1920 (Reels, TikTok, Shorts), blurred-fill framing
//   fieldnotes-promo.srt          subtitles timed to the voiceover
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { scenes } from './script.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const FRAMES = path.join(here, 'frames');
const AUDIO = path.join(here, 'audio');
const OUT = path.join(here, 'out');
const WORK = path.join(OUT, 'work');
fs.mkdirSync(WORK, { recursive: true });

const FPS = 30;
const LEAD_IN = 0.15; // breath before each line
const TAIL = 0.4; // breath after each line
const ff = (args) => execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...args], { stdio: 'inherit' });
const probe = (file) =>
  Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString().trim());
const posix = (p) => p.replace(/\\/g, '/');

const timeline = [];
let cursor = 0;

scenes.forEach((s, i) => {
  const voice = path.join(AUDIO, `${s.id}.mp3`);
  const hasVoice = fs.existsSync(voice);
  const voiceLen = hasVoice ? probe(voice) : 0;
  const isLast = i === scenes.length - 1;
  const dur = hasVoice ? LEAD_IN + voiceLen + TAIL + (isLast ? 1.4 : 0) : s.fallbackSeconds;

  // ── Video: frame list with real timestamps → constant 30 fps segment of exactly `dur` seconds
  const idx = JSON.parse(fs.readFileSync(path.join(FRAMES, s.id, 'index.json'), 'utf8'));
  const start = idx.mark;
  const end = start + dur;
  const frames = idx.frames;
  let first = frames.findIndex((f) => f.t >= start);
  if (first < 0) first = frames.length - 1;
  if (first > 0 && frames[first].t > start) first -= 1; // hold the frame that was on screen at the mark
  const lines = [];
  for (let k = first; k < frames.length; k++) {
    const f = frames[k];
    const from = Math.max(f.t, start);
    if (from >= end) break;
    const to = Math.min(frames[k + 1]?.t ?? end, end);
    if (to <= from) continue;
    lines.push(`file '${posix(path.join(FRAMES, s.id, f.file))}'`, `duration ${(to - from).toFixed(4)}`);
  }
  const lastFile = lines.filter((l) => l.startsWith('file')).pop();
  lines.push(lastFile); // concat demuxer ignores the final duration unless the last file is repeated
  const list = path.join(WORK, `${s.id}.txt`);
  fs.writeFileSync(list, lines.join('\n'));
  const seg = path.join(WORK, `${s.id}.mp4`);
  ff([
    '-f', 'concat', '-safe', '0', '-i', list,
    '-vf', `fps=${FPS},scale=1920:1080:flags=lanczos,format=yuv420p`,
    '-t', dur.toFixed(3), '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', seg,
  ]);

  // ── Audio: voice padded to the scene length (or silence)
  const wav = path.join(WORK, `${s.id}.wav`);
  if (hasVoice) {
    ff(['-i', voice, '-af', `adelay=${Math.round(LEAD_IN * 1000)}:all=1,apad,aresample=48000`, '-ac', '2', '-t', dur.toFixed(3), wav]);
  } else {
    ff(['-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-t', dur.toFixed(3), wav]);
  }

  timeline.push({ id: s.id, start: cursor, voiceStart: cursor + LEAD_IN, voiceEnd: cursor + LEAD_IN + voiceLen, dur, vo: s.vo, hasVoice });
  cursor += dur;
  console.log(`✂  ${s.id.padEnd(12)} ${dur.toFixed(2)}s ${hasVoice ? '' : '(no voice: fallback timing)'}`);
});

// ── Concatenate
const vList = path.join(WORK, 'video.txt');
const aList = path.join(WORK, 'audio.txt');
fs.writeFileSync(vList, timeline.map((t) => `file '${posix(path.join(WORK, `${t.id}.mp4`))}'`).join('\n'));
fs.writeFileSync(aList, timeline.map((t) => `file '${posix(path.join(WORK, `${t.id}.wav`))}'`).join('\n'));
const vCat = path.join(WORK, 'video-all.mp4');
const aCat = path.join(WORK, 'voice-all.wav');
ff(['-f', 'concat', '-safe', '0', '-i', vList, '-c', 'copy', vCat]);
ff(['-f', 'concat', '-safe', '0', '-i', aList, '-c', 'copy', aCat]);

// ── Mix: voice on top, music ducked underneath it, fades in/out
const total = cursor;
const music = path.join(AUDIO, 'music.mp3');
const mix = path.join(WORK, 'mix.wav');
if (fs.existsSync(music)) {
  ff([
    '-i', aCat, '-stream_loop', '-1', '-i', music,
    '-filter_complex',
    `[1:a]aresample=48000,volume=0.22,afade=t=in:d=0.8,afade=t=out:st=${(total - 2.2).toFixed(2)}:d=2.2,atrim=0:${total.toFixed(3)}[m];` +
      `[0:a]asplit=2[v][key];[m][key]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=350[duck];` +
      `[duck][v]amix=inputs=2:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=9[out]`,
    '-map', '[out]', '-t', total.toFixed(3), mix,
  ]);
} else {
  ff(['-i', aCat, '-af', 'loudnorm=I=-15:TP=-1.5:LRA=9', mix]);
}

const landscape = path.join(OUT, 'fieldnotes-promo.mp4');
ff(['-i', vCat, '-i', mix, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', landscape]);

// ── Vertical cut: sharp centre frame over a blurred, zoomed copy of itself
const vertical = path.join(OUT, 'fieldnotes-promo-vertical.mp4');
ff([
  '-i', landscape,
  '-filter_complex',
  '[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,gblur=sigma=40,eq=brightness=-0.04[bg];' +
    '[0:v]scale=1080:-2:flags=lanczos[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2,format=yuv420p[v]',
  '-map', '[v]', '-map', '0:a', '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-c:a', 'copy', '-movflags', '+faststart', vertical,
]);

// ── Subtitles
const ts = (sec) => {
  const ms = Math.round(sec * 1000);
  const h = String(Math.floor(ms / 3600000)).padStart(2, '0');
  const m = String(Math.floor((ms % 3600000) / 60000)).padStart(2, '0');
  const s = String(Math.floor((ms % 60000) / 1000)).padStart(2, '0');
  return `${h}:${m}:${s},${String(ms % 1000).padStart(3, '0')}`;
};
const srt = timeline
  .map((t, i) => `${i + 1}\n${ts(t.hasVoice ? t.voiceStart : t.start)} --> ${ts(t.hasVoice ? t.voiceEnd : t.start + t.dur - 0.1)}\n${t.vo}\n`)
  .join('\n');
fs.writeFileSync(path.join(OUT, 'fieldnotes-promo.srt'), srt);

console.log(`\n✓ ${total.toFixed(1)}s film`);
console.log(`  ${landscape}\n  ${vertical}\n  ${path.join(OUT, 'fieldnotes-promo.srt')}`);
