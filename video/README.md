# Fieldnotes promo video

A ~60-second promo recorded from the live site, cut to an ElevenLabs voiceover.

```bash
cd video
npm install
npx playwright install chromium   # first time only

npm run capture                   # record every scene from the live site → frames/
ELEVENLABS_API_KEY=sk_... npm run voice   # voiceover (+ music bed) → audio/
npm run build                     # cut, mix, export → out/
```

Outputs in `out/`:
- `fieldnotes-promo.mp4`: 1920×1080, for YouTube, the website and marketplaces
- `fieldnotes-promo-vertical.mp4`: 1080×1920, for Reels, TikTok and Shorts
- `fieldnotes-promo.srt`: subtitles timed to the voice

Without an API key the build still works: scenes use fallback timings and the film is silent.

## Change things

- **Words**: edit `vo` (spoken) and `caption` (taped label) in `script.mjs`, then run `npm run voice && npm run build`.
- **Voice**: set `VOICE_ID`. The default is Sarah (warm, natural American). Others that sound human: Brian `nPczCjzI2devNBz1zQrb`, George `JBFqnCBsd6RMkjVDRZzb`, Jessica `cgSgspJ2msm6clMCkdW9`, or any voice from your ElevenLabs Voice Library.
- **No music**: `MUSIC=0 npm run voice`.
- **A different site URL**: `FIELDNOTES_URL=https://yourdomain.com npm run capture`.
- **Re-record one scene**: `node capture.mjs 06-pile`.

Each scene is cut to exactly the length of its spoken line, so the picture always matches the voice.
