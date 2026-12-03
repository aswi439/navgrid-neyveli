/**
 * Online AI Chatbot Widget with Voice AI.
 *
 * Text: sent to `trpc.chatbot.chat` (unchanged).
 * Voice input: mic button records audio -> POST /api/voice/stt -> text
 *   is sent as the user message.
 * Voice output: every assistant reply is spoken via POST /api/voice/tts
 *   (can be muted with the speaker toggle).
 */
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  Bot,
  Loader2,
  Mic,
  Send,
  Square,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Streamdown } from "streamdown";
import { trpc } from "@/lib/trpc";

type Message = { role: "user" | "assistant"; content: string };

const GREETING: Message = {
  role: "assistant",
  content:
    "Hi! I'm the **Neyveli Navigator** assistant. Ask me about any house, shop, temple, hall, school, or office in the township — or paste a Smart Address Code. I'll find it on the map for you.",
};

const VOICE_PREF_KEY = "nn_voice_enabled";

/** Strip markdown so the TTS voice reads clean prose. */
function stripMarkdown(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_~#>]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export default function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // --- Voice state ------------------------------------------------------
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");

  // MediaRecorder fallback refs (only used if SpeechRecognition unavailable)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  // SpeechRecognition refs
  const recognitionRef = useRef<any>(null);
  const finalTranscriptRef = useRef<string>("");
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const manualStopRef = useRef<boolean>(false);

  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const spokenIndexRef = useRef<number>(0);

  // Load voice preference
  useEffect(() => {
    try {
      const saved = localStorage.getItem(VOICE_PREF_KEY);
      if (saved !== null) setVoiceEnabled(saved === "1");
    } catch {
      /* ignore */
    }
    // Don't speak the greeting on first mount
    spokenIndexRef.current = 1;
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(VOICE_PREF_KEY, voiceEnabled ? "1" : "0");
    } catch {
      /* ignore */
    }
    if (!voiceEnabled) stopSpeaking();
  }, [voiceEnabled]);

  const chat = trpc.chatbot.chat.useMutation({
    onSuccess: (data) => {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.success
            ? data.message
            : data.message || "Something went wrong. Please try again.",
        },
      ]);
    },
    onError: (err) => {
      toast.error("Chat failed");
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `Sorry — I couldn't reach the AI service. (${err.message})`,
        },
      ]);
    },
  });

  const isLoading = chat.isPending;

  // Auto-scroll on new messages
  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, isLoading, interimTranscript]);

  // Speak new assistant messages
  useEffect(() => {
    if (!voiceEnabled) return;
    for (let i = spokenIndexRef.current; i < messages.length; i++) {
      const m = messages[i];
      if (m.role === "assistant") {
        const text = stripMarkdown(m.content);
        if (text) void speak(text);
      }
    }
    spokenIndexRef.current = messages.length;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages, voiceEnabled]);

  // Keep the counter in sync even when voice is off (so re-enabling
  // doesn't replay the whole history).
  useEffect(() => {
    if (!voiceEnabled) spokenIndexRef.current = messages.length;
  }, [messages.length, voiceEnabled]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopSpeaking();
      stopMediaStream();
      stopRecognition();
    };
  }, []);

  // Listen for custom trigger events from HUD chips or external buttons
  const sendTextRef = useRef<(text: string) => void>(() => {});
  useEffect(() => {
    const handleOpenChat = (e: Event) => {
      const customEvent = e as CustomEvent<{ query?: string }>;
      setOpen(true);
      if (customEvent.detail?.query) {
        sendTextRef.current(customEvent.detail.query);
      }
    };
    window.addEventListener("nn-open-chat", handleOpenChat);
    return () => {
      window.removeEventListener("nn-open-chat", handleOpenChat);
    };
  }, []);

  // ------------------------------------------------------------------
  // Text send
  // ------------------------------------------------------------------
  const sendText = (text: string) => {
    const clean = text.trim();
    if (!clean || isLoading) return;
    const next: Message[] = [...messages, { role: "user", content: clean }];
    setMessages(next);
    setInput("");
    chat.mutate({
      messages: next.map((m) => ({ role: m.role, content: m.content })),
    });
  };
  sendTextRef.current = sendText;

  const send = () => sendText(input);

  // ------------------------------------------------------------------
  // Voice input — real-time via Web Speech API (with MediaRecorder fallback)
  // ------------------------------------------------------------------
  const getSpeechRecognition = (): any => {
    if (typeof window === "undefined") return null;
    return (
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition ||
      null
    );
  };

  const clearSilenceTimer = () => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  };

  const stopRecognition = () => {
    clearSilenceTimer();
    const rec = recognitionRef.current;
    if (rec) {
      try {
        rec.onresult = null;
        rec.onerror = null;
        rec.onend = null;
        rec.stop();
      } catch {
        /* ignore */
      }
      recognitionRef.current = null;
    }
  };

  const startRecording = async () => {
    if (isRecording || isTranscribing || isLoading) return;
    stopSpeaking();

    const SR = getSpeechRecognition();
    if (SR) {
      // ---- Real-time in-browser transcription ----------------------
      // MUST run synchronously off the user gesture — no awaits before start().
      try {
        const rec = new SR();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = navigator.language || "en-US";

        finalTranscriptRef.current = "";
        manualStopRef.current = false;
        setInterimTranscript("");

        const scheduleAutoSend = () => {
          clearSilenceTimer();
          silenceTimerRef.current = setTimeout(() => {
            // Silence detected — stop and send whatever we have.
            manualStopRef.current = true;
            try {
              rec.stop();
            } catch {
              /* ignore */
            }
          }, 1400);
        };

        rec.onresult = (event: any) => {
          let finalText = finalTranscriptRef.current;
          let interim = "";
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const r = event.results[i];
            if (r.isFinal) finalText += r[0].transcript;
            else interim += r[0].transcript;
          }
          finalTranscriptRef.current = finalText;
          setInterimTranscript((finalText + " " + interim).trim());
          scheduleAutoSend();
        };

        rec.onerror = (event: any) => {
          const code = event?.error || "unknown";
          if (code !== "no-speech" && code !== "aborted") {
            toast.error(`Voice error: ${code}`);
          }
        };

        rec.onend = () => {
          clearSilenceTimer();
          setIsRecording(false);
          const text = finalTranscriptRef.current.trim();
          setInterimTranscript("");
          recognitionRef.current = null;
          if (text) sendText(text);
          else if (manualStopRef.current)
            toast.error("Didn't catch that — please try again.");
        };

        recognitionRef.current = rec;
        rec.start();
        setIsRecording(true);
        return;
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        toast.error(`Couldn't start voice: ${msg}`);
        stopRecognition();
        return;
      }
    }

    // ---- Fallback: MediaRecorder -> server STT -------------------
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const candidates = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/mp4",
        "audio/mpeg",
      ];
      const mimeType =
        candidates.find(
          (t) =>
            typeof MediaRecorder !== "undefined" &&
            MediaRecorder.isTypeSupported?.(t)
        ) || "";

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        const blob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        stopMediaStream();
        if (blob.size < 1024) {
          toast.error("That recording was empty — please try again.");
          return;
        }
        await transcribeAndSend(blob);
      };

      recorder.start();
      setIsRecording(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      toast.error(
        msg.includes("Permission")
          ? "Microphone permission denied."
          : `Couldn't access microphone: ${msg}`
      );
      stopMediaStream();
    }
  };

  const stopRecording = () => {
    if (!isRecording) return;
    // If SpeechRecognition is active, stop it — onend will send.
    if (recognitionRef.current) {
      manualStopRef.current = true;
      clearSilenceTimer();
      try {
        recognitionRef.current.stop();
      } catch {
        /* ignore */
      }
      return;
    }
    setIsRecording(false);
    try {
      mediaRecorderRef.current?.stop();
    } catch {
      /* ignore */
    }
  };

  const stopMediaStream = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    mediaRecorderRef.current = null;
  };

  const transcribeAndSend = async (blob: Blob) => {
    setIsTranscribing(true);
    try {
      const ext =
        blob.type.includes("mp4") || blob.type.includes("mpeg")
          ? "mp4"
          : "webm";
      const form = new FormData();
      form.append("audio", blob, `recording.${ext}`);

      const res = await fetch("/api/voice/stt", {
        method: "POST",
        body: form,
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: res.statusText }));
        throw new Error(err.error || `STT failed (${res.status})`);
      }
      const data = (await res.json()) as { text?: string };
      const text = (data.text || "").trim();
      if (!text) {
        toast.error("Couldn't hear anything — please try again.");
        return;
      }
      sendText(text);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      toast.error(`Voice input failed: ${msg}`);
    } finally {
      setIsTranscribing(false);
    }
  };


  // ------------------------------------------------------------------
  // Voice output (TTS)
  // ------------------------------------------------------------------
  const stopSpeaking = () => {
    if (currentAudioRef.current) {
      try {
        currentAudioRef.current.pause();
        currentAudioRef.current.src = "";
      } catch {
        /* ignore */
      }
      currentAudioRef.current = null;
    }
    setIsSpeaking(false);
  };

  const speak = async (text: string) => {
    if (!text) return;
    stopSpeaking();
    try {
      setIsSpeaking(true);
      const res = await fetch("/api/voice/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: res.statusText }));
        throw new Error(err.error || `TTS failed (${res.status})`);
      }
      const buf = await res.blob();
      const url = URL.createObjectURL(buf);
      const audio = new Audio(url);
      currentAudioRef.current = audio;
      audio.onended = () => {
        URL.revokeObjectURL(url);
        if (currentAudioRef.current === audio) {
          currentAudioRef.current = null;
          setIsSpeaking(false);
        }
      };
      audio.onerror = () => {
        URL.revokeObjectURL(url);
        setIsSpeaking(false);
      };
      await audio.play();
    } catch (err) {
      setIsSpeaking(false);
      // Don't spam the user with toasts on missing key; log quietly.
      // eslint-disable-next-line no-console
      console.warn("[tts]", err);
    }
  };

  // Keep input focused
  useEffect(() => {
    if (open && !isLoading && !isRecording) inputRef.current?.focus();
  }, [open, isLoading, isRecording]);

  const micBusy = isRecording || isTranscribing;
  const micLabel = isRecording
    ? "Stop recording"
    : isTranscribing
    ? "Transcribing…"
    : "Speak your question";

  return (
    <>
      {/* Floating launcher */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          aria-label="Open chatbot"
          className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition hover:scale-105"
        >
          <Bot className="h-7 w-7" />
        </button>
      )}

      {/* Chat panel */}
      {open && (
        <Card className="fixed bottom-6 right-6 z-50 flex h-[min(600px,80vh)] w-[min(400px,92vw)] flex-col overflow-hidden shadow-2xl">
          <header className="flex items-center justify-between border-b bg-primary px-4 py-3 text-primary-foreground">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5" />
              <div>
                <p className="text-sm font-semibold leading-none">
                  Neyveli Navigator AI
                </p>
                <p className="text-xs opacity-80">
                  {isSpeaking
                    ? "Speaking…"
                    : isRecording
                    ? "Listening…"
                    : "Ask anything about the township"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  if (voiceEnabled) stopSpeaking();
                  setVoiceEnabled((v) => !v);
                }}
                aria-label={voiceEnabled ? "Mute voice replies" : "Unmute voice replies"}
                title={voiceEnabled ? "Mute voice replies" : "Unmute voice replies"}
                className="rounded p-1 hover:bg-white/10"
              >
                {voiceEnabled ? (
                  <Volume2 className="h-4 w-4" />
                ) : (
                  <VolumeX className="h-4 w-4" />
                )}
              </button>
              <button
                onClick={() => setOpen(false)}
                aria-label="Close chatbot"
                className="rounded p-1 hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </header>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-3 overflow-y-auto bg-muted/30 p-3"
          >
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${
                  m.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-relaxed shadow-sm ${
                    m.role === "user"
                      ? "rounded-br-sm bg-primary text-primary-foreground"
                      : "rounded-bl-sm bg-background"
                  }`}
                >
                  {m.role === "assistant" ? (
                    <div className="prose prose-sm max-w-none break-words [&_a]:text-primary [&_a]:underline">
                      <Streamdown>{m.content}</Streamdown>
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap">{m.content}</p>
                  )}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm bg-background px-3 py-2 text-sm shadow-sm">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-muted-foreground">Thinking…</span>
                </div>
              </div>
            )}

            {isTranscribing && (
              <div className="flex justify-end">
                <div className="flex items-center gap-2 rounded-2xl rounded-br-sm bg-primary/90 px-3 py-2 text-sm text-primary-foreground shadow-sm">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Transcribing…</span>
                </div>
              </div>
            )}

            {isRecording && interimTranscript && (
              <div className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-primary/70 px-3 py-2 text-sm italic text-primary-foreground shadow-sm">
                  {interimTranscript}
                  <span className="ml-1 inline-block h-2 w-2 animate-pulse rounded-full bg-white/80" />
                </div>
              </div>
            )}
          </div>


          {/* Composer */}
          <div className="flex items-center gap-2 border-t bg-background p-3">
            <Button
              type="button"
              onClick={isRecording ? stopRecording : startRecording}
              disabled={isLoading || isTranscribing}
              size="icon"
              variant={isRecording ? "destructive" : "outline"}
              aria-label={micLabel}
              title={micLabel}
            >
              {isRecording ? (
                <Square className="h-4 w-4" />
              ) : isTranscribing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Mic className="h-4 w-4" />
              )}
            </Button>

            <Input
              ref={inputRef}
              value={input}
              disabled={isLoading || micBusy}
              placeholder={
                isRecording
                  ? "Recording… tap the square to stop"
                  : "Ask about a house, shop, temple, hall…"
              }
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
            />
            <Button
              onClick={send}
              disabled={isLoading || micBusy || !input.trim()}
              size="icon"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </div>
        </Card>
      )}
    </>
  );
}
