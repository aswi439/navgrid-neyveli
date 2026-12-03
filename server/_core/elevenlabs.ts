/**
 * ElevenLabs helpers for Speech-to-Text and Text-to-Speech.
 * All calls happen server-side; the API key never reaches the browser.
 */

const ELEVENLABS_API = "https://api.elevenlabs.io";

// Default TTS voice — "Sarah" (clear, friendly, multilingual).
export const DEFAULT_VOICE_ID = "EXAVITQu4vr4xnSDxMaL";
export const DEFAULT_TTS_MODEL = "eleven_turbo_v2_5";
export const DEFAULT_STT_MODEL = "scribe_v2";

function requireApiKey(): string {
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) {
    throw new Error(
      "ELEVENLABS_API_KEY is not set. Add it to your .env to enable voice chat."
    );
  }
  return key;
}

/**
 * Transcribe an audio buffer using ElevenLabs speech-to-text.
 */
export async function transcribeAudio(
  audio: Buffer,
  mimeType: string,
  filename = "recording.webm"
): Promise<{ text: string }> {
  const apiKey = requireApiKey();

  const form = new FormData();
  const blob = new Blob([new Uint8Array(audio)], { type: mimeType || "audio/webm" });
  form.append("file", blob, filename);
  form.append("model_id", DEFAULT_STT_MODEL);

  const res = await fetch(`${ELEVENLABS_API}/v1/speech-to-text`, {
    method: "POST",
    headers: { "xi-api-key": apiKey },
    body: form,
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`ElevenLabs STT failed [${res.status}]: ${body}`);
  }

  const data = (await res.json()) as { text?: string };
  return { text: (data.text ?? "").trim() };
}

/**
 * Synthesize speech from text. Returns an MP3 ArrayBuffer.
 */
export async function synthesizeSpeech(
  text: string,
  voiceId: string = DEFAULT_VOICE_ID
): Promise<ArrayBuffer> {
  const apiKey = requireApiKey();

  const url =
    `${ELEVENLABS_API}/v1/text-to-speech/${encodeURIComponent(voiceId)}` +
    `?output_format=mp3_44100_128`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "xi-api-key": apiKey,
      "Content-Type": "application/json",
      Accept: "audio/mpeg",
    },
    body: JSON.stringify({
      text,
      model_id: DEFAULT_TTS_MODEL,
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.75,
        style: 0.3,
        use_speaker_boost: true,
      },
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`ElevenLabs TTS failed [${res.status}]: ${body}`);
  }

  return res.arrayBuffer();
}
