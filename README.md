# Neyveli Navigator (`navgrid-neyveli`) – Online AI Chatbot

Mobile-friendly and desktop-optimized interactive map of the Neyveli Township with an **online AI chatbot** that understands natural-language questions about houses, shops, temples, schools, community halls, administrative offices and Smart Address Codes — even when the user makes spelling mistakes.

---

## 🚀 Quick start

```bash
# 1. Install dependencies
npm install        # or: yarn / pnpm install

# 2. Configure the AI (takes 2 minutes — FREE)
cp .env.example .env
# Then edit .env and add your OpenRouter API key:
#   OPENAI_API_KEY=sk-or-v1-YOUR_KEY_HERE
# Get a free key at: https://openrouter.ai/keys  (no credit card needed)

# 3. Run the full stack
npm run dev
```

Open **http://localhost:3000** in your browser.

> **Tip:** if port 3000 is taken, the server picks the next free port.

---

## 🧠 AI Model used

The chatbot uses **Google Gemini 2.5 Flash** via OpenRouter — the best available
model for this use case. It handles complex Tamil/English (Tanglish) queries,
understands abbreviations, tolerates spelling mistakes, and replies smartly
using the township's dataset.

```env
OPENAI_MODEL=google/gemini-2.5-flash
OPENAI_API_URL=https://openrouter.ai/api
```

### Other free models you can try:
| Model ID | Notes |
|---|---|
| `google/gemini-2.5-flash` | **Recommended** — best reasoning, fast |
| `google/gemini-2.0-flash-exp:free` | Slightly older, still good |
| `meta-llama/llama-3.1-8b-instruct:free` | Lightweight, fast |
| `mistralai/mistral-7b-instruct:free` | Good general purpose |

---

## 🧠 What the chatbot can do

Ask anything in plain English or Tanglish — it fuzzy-matches your question
against every township dataset and replies with clickable Google Maps links:

| Try asking…                                       | What happens                        |
| ------------------------------------------------- | ------------------------------------ |
| `where is ambal nagar block 19 type E door 13?`   | finds the house even with typos      |
| `NVY-19-AMB-E-13`                                 | resolves the Smart Address Code      |
| `nearest temple to block 12`                      | lists temples + map links            |
| `bharath petrol bunk`                             | shop / POI search                    |
| `hi`                                              | warm greeting + capability summary   |

---

## 🛠 Useful scripts

| Command                | What it does                                          |
| ---------------------- | ----------------------------------------------------- |
| `npm run dev`          | Express + Vite + chatbot (recommended)                |
| `npm run dev:client`   | Vite only (proxies `/api` → `localhost:3000`)         |
| `npm run build`        | Build the static client into `dist/`                  |
| `npm run build:server` | Bundle the Express server for production              |
| `npm run start:server` | Run the production build                              |

---

## 🔌 Switching AI providers

Any OpenAI-compatible endpoint works. Just change the env vars:

```env
# Example: use OpenAI directly
OPENAI_API_URL=https://api.openai.com
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o-mini
```

---

## 🐛 Troubleshooting

* **"Failed to execute 'json' on 'Response'"** – run `npm run dev` (not `npm run dev:client`) to start both the API server and Vite.
* **"AI service isn't configured yet"** – set `OPENAI_API_KEY` in `.env` and restart.
* **Maps don't show a house** – set `DATABASE_URL` if you need the structured house-locator dropdowns (chatbot works without a DB).
