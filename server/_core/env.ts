import crypto from "node:crypto";

const isProduction = process.env.NODE_ENV === "production";

function required(name: string, value: string | undefined): string {
  if (!value || value.trim() === "") {
    if (isProduction) {
      throw new Error(
        `[env] Missing required environment variable: ${name}. ` +
          `Refusing to start the server in production without it.`
      );
    }
    // In development we log a warning so the developer notices.
    // eslint-disable-next-line no-console
    console.warn(`[env] Warning: environment variable ${name} is not set.`);
    return "";
  }
  return value;
}

// JWT/cookie secret must be strong in production. Fall back to an ephemeral
// runtime secret if JWT_SECRET is not provided so serverless API routes
// (such as public chatbot queries) do not crash on cold start.
const rawJwtSecret = process.env.JWT_SECRET;
if (isProduction && (!rawJwtSecret || rawJwtSecret.length < 32)) {
  // eslint-disable-next-line no-console
  console.warn(
    "[env] Warning: JWT_SECRET is missing or <32 chars in production; using ephemeral runtime secret."
  );
}
const cookieSecret =
  rawJwtSecret && rawJwtSecret.length >= 32
    ? rawJwtSecret
    : isProduction
      ? crypto.randomBytes(32).toString("hex")
      : "dev-only-insecure-jwt-secret-please-change-in-production-32chars";

// ---------------------------------------------------------------------------
// LLM provider resolution
// ---------------------------------------------------------------------------
// Priority (highest -> lowest):
//   1. OPENAI_API_KEY env var        (user's own key)
//   2. OPENROUTER_API_KEY env var    (OpenRouter key)
//   3. BUILT_IN_FORGE_API_KEY        (legacy compat)
//
// Set OPENAI_API_KEY or OPENROUTER_API_KEY in `.env` (local) or Vercel Env Vars.
// ---------------------------------------------------------------------------

const DEFAULT_MODEL = "google/gemini-2.5-flash";
const DEFAULT_API_URL = "https://openrouter.ai/api";

export const ENV = {
  appId: process.env.VITE_APP_ID ?? "",
  cookieSecret,
  databaseUrl: process.env.DATABASE_URL ?? "",
  oAuthServerUrl: process.env.OAUTH_SERVER_URL ?? "",
  ownerOpenId: process.env.OWNER_OPEN_ID ?? "",
  isProduction,
  // LLM provider (any OpenAI-compatible endpoint: OpenRouter, OpenAI, Groq, etc.)
  forgeApiUrl:
    process.env.OPENAI_API_URL ??
    process.env.BUILT_IN_FORGE_API_URL ??
    DEFAULT_API_URL,
  forgeApiKey:
    process.env.OPENAI_API_KEY ??
    process.env.OPENROUTER_API_KEY ??
    process.env.BUILT_IN_FORGE_API_KEY ??
    "",
  llmModel:
    process.env.OPENAI_MODEL ??
    process.env.LLM_MODEL ??
    DEFAULT_MODEL,
  corsAllowedOrigins: (process.env.CORS_ALLOWED_ORIGINS ?? "")
    .split(",")
    .map(o => o.trim())
    .filter(Boolean),
};
