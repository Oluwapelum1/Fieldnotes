// video/voice.mjs — Generates the voiceover (and optional music bed) with ElevenLabs.
//
//   ELEVENLABS_API_KEY=sk_...  node voice.mjs
//
// Optional env:
//   VOICE_ID   ElevenLabs voice ID (default: "Sarah", a warm, natural American voice).
//              Other natural-sounding premade voices: Brian nPczCjzI2devNBz1zQrb (warm US male),
//              George JBFqnCBsd6RMkjVDRZzb (relaxed British male), Jessica cgSgspJ2msm6clMCkdW9 (playful US female).
//   MODEL_ID   default eleven_multilingual_v2 (most natural for narration).
//   MUSIC=0    skip generating the background music bed.
//
// Each line is sent with the line before and after it (previous_text / next_text) so intonation
// carries across cuts like one continuous read.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { scenes } from './script.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const AUDIO = path.join(here, 'audio');
const key = process.env.ELEVENLABS_API_KEY;
const voiceId = process.env.VOICE_ID ?? 'EXAVITQu4vr4xnSDxMaL';
const modelId = process.env.MODEL_ID ?? 'eleven_multilingual_v2';

if (!key) {
  console.log('ℹ No ELEVENLABS_API_KEY set: skipping voiceover. The video will build with captions and timed silence.');
  console.log('  Set it and re-run:  ELEVENLABS_API_KEY=sk_... npm run voice && npm run build');
  process.exit(0);
}

fs.mkdirSync(AUDIO, { recursive: true });

async function tts(text, previous, next) {
  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`,
    {
      method: 'POST',
      headers: { 'xi-api-key': key, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
      body: JSON.stringify({
        text,
        model_id: modelId,
        previous_text: previous || undefined,
        next_text: next || undefined,
        voice_settings: {
          stability: 0.38, // lower = more expressive, less monotone
          similarity_boost: 0.8,
          style: 0.32, // a touch of performance without going theatrical
          use_speaker_boost: true,
          speed: 1.0,
        },
      }),
    }
  );
  if (!res.ok) throw new Error(`ElevenLabs TTS ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return Buffer.from(await res.arrayBuffer());
}

for (let i = 0; i < scenes.length; i++) {
  const s = scenes[i];
  const out = path.join(AUDIO, `${s.id}.mp3`);
  process.stdout.write(`🎙  ${s.id} … `);
  const buf = await tts(s.vo, scenes[i - 1]?.vo, scenes[i + 1]?.vo);
  fs.writeFileSync(out, buf);
  console.log(`${(buf.length / 1024).toFixed(0)} KB`);
}

if (process.env.MUSIC !== '0') {
  process.stdout.write('🎵 music bed … ');
  try {
    const res = await fetch('https://api.elevenlabs.io/v1/music?output_format=mp3_44100_128', {
      method: 'POST',
      headers: { 'xi-api-key': key, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
      body: JSON.stringify({
        prompt:
          'Playful, warm indie-pop instrumental for a product promo. Light plucked guitar, soft claps, upright bass, gentle glockenspiel, ' +
          'bright and curious mood, steady 104 BPM, no vocals, clean ending.',
        music_length_ms: 75000,
      }),
    });
    if (!res.ok) throw new Error(`${res.status}: ${(await res.text()).slice(0, 200)}`);
    fs.writeFileSync(path.join(AUDIO, 'music.mp3'), Buffer.from(await res.arrayBuffer()));
    console.log('done');
  } catch (err) {
    // Free plans can't use the Music API; the Sound Effects API can still make a seamless 22 s loop,
    // which build.mjs repeats under the voice.
    console.log(`music API unavailable (${err.message.slice(0, 60)}…), trying a sound-effects loop`);
    try {
      const res = await fetch('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128', {
        method: 'POST',
        headers: { 'xi-api-key': key, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
        body: JSON.stringify({
          text:
            'Warm playful indie pop instrumental music loop, plucked acoustic guitar, soft hand claps, light glockenspiel, upright bass, upbeat 104 bpm, no vocals',
          duration_seconds: 22,
          prompt_influence: 0.45,
          loop: true,
        }),
      });
      if (!res.ok) throw new Error(`${res.status}`);
      fs.writeFileSync(path.join(AUDIO, 'music.mp3'), Buffer.from(await res.arrayBuffer()));
      console.log('   loop saved');
    } catch (loopErr) {
      console.log(`   skipped (${loopErr.message}). The video will use voice only.`);
    }
  }
}
