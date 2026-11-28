// Vercel Function (Node.js runtime) para síntesis neural gratuita con Edge TTS.
import { EdgeTTS, Constants } from '@andresaya/edge-tts';

const ALLOWED_VOICES = new Set([
  'en-US-AriaNeural',
  'en-US-GuyNeural',
  'en-US-JennyNeural',
  'en-US-BrianNeural',
  'en-GB-SoniaNeural',
  'en-GB-RyanNeural',
  'en-GB-LibbyNeural',
  'pt-BR-FranciscaNeural',
  'pt-BR-AntonioNeural',
  'pt-BR-ThalitaNeural',
  'fr-FR-DeniseNeural',
  'fr-FR-HenriNeural',
  'fr-FR-EloiseNeural'
]);

export async function GET(request) {
  const url = new URL(request.url);
  const voice = String(url.searchParams.get('v') || 'en-US-AriaNeural').trim();
  if (!ALLOWED_VOICES.has(voice)) {
    return Response.json({ error: 'INVALID_VOICE' }, { status: 400 });
  }

  const rawText = url.searchParams.get('t') || '';
  const text = String(rawText)
    .replace(/[\x00-\x1F\x7F<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 320);

  if (!text) {
    return Response.json({ error: 'EMPTY_TEXT' }, { status: 400 });
  }

  try {
    const tts = new EdgeTTS();
    const result = await tts.generate(text, voice, {
      rate: '0%',
      pitch: '+0Hz',
      outputFormat: Constants.OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3
    });
    const buf = result?.audio;
    if (!buf || !buf.length) {
      throw new Error('EMPTY_AUDIO_BUFFER');
    }

    return new Response(buf, {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'public, max-age=604800, s-maxage=2592000, stale-while-revalidate=86400',
        'X-Content-Type-Options': 'nosniff'
      }
    });
  } catch (err) {
    return Response.json(
      { fallback: true, error: 'TTS_UNAVAILABLE', detail: String(err?.message || err).slice(0, 160) },
      { status: 502, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
