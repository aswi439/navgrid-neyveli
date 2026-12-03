/**
 * Express routes for voice chat: speech-to-text and text-to-speech.
 * Registered from index.ts before the Vite/static middleware so the
 * routes take precedence over the SPA catch-all.
 */
import type { Express, Request, Response } from "express";
import multer from "multer";
import { synthesizeSpeech, transcribeAudio } from "./elevenlabs";

// Keep uploads in memory; recordings are small (<5 MB) and we forward them
// directly to ElevenLabs without touching disk.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 }, // 15 MB safety cap
});

export function registerVoiceRoutes(app: Express) {
  // --- Speech-to-Text ---------------------------------------------------
  app.post(
    "/api/voice/stt",
    upload.single("audio"),
    async (req: Request, res: Response) => {
      try {
        const file = req.file;
        if (!file || !file.buffer || file.buffer.length < 512) {
          return res
            .status(400)
            .json({ error: "No audio received. Please record again." });
        }
        const result = await transcribeAudio(
          file.buffer,
          file.mimetype,
          file.originalname || "recording.webm"
        );
        return res.json(result);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        // eslint-disable-next-line no-console
        console.error("[voice/stt]", message);
        return res.status(500).json({ error: message });
      }
    }
  );

  // --- Text-to-Speech ---------------------------------------------------
  app.post("/api/voice/tts", async (req: Request, res: Response) => {
    try {
      const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
      const voiceId =
        typeof req.body?.voiceId === "string" && req.body.voiceId.length > 0
          ? req.body.voiceId
          : undefined;

      if (!text) {
        return res.status(400).json({ error: "text is required" });
      }
      // ElevenLabs rejects very long inputs; clamp defensively.
      const clipped = text.slice(0, 4000);

      const audio = await synthesizeSpeech(clipped, voiceId);
      const buf = Buffer.from(audio);
      res.setHeader("Content-Type", "audio/mpeg");
      res.setHeader("Content-Length", buf.length.toString());
      res.setHeader("Cache-Control", "no-store");
      return res.send(buf);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      // eslint-disable-next-line no-console
      console.error("[voice/tts]", message);
      return res.status(500).json({ error: message });
    }
  });
}
