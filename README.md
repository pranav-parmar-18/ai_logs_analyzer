# Logcat Analyzer

A fast, AI-powered Android logcat analyzer that runs in the browser.

## Features

- **Instant parsing** — supports threadtime, brief, and tag logcat formats
- **Virtual scroll** — handles huge log files (100k+ lines) without lag
- **Level filters** — toggle V/D/I/W/E/F levels with live counts
- **Tag & search filters** — search messages, filter by tag or PID
- **Row detail panel** — click any row for full detail + copy
- **AI analysis** — ask Claude to summarize issues, explain errors, analyze crashes, check performance
- **Works offline** — parsing/filtering needs no API key; AI features need an Anthropic key

## Run locally

```bash
npm install
npm run dev
```

Then open http://localhost:5173

Set your Anthropic API key via the ⚙️ button (bottom right), or create `.env.local`:

```
VITE_ANTHROPIC_API_KEY=sk-ant-api03-...
```

## Deploy to Vercel

```bash
npm run build        # test build locally
vercel               # deploy
```

Or connect your GitHub repo to Vercel — it auto-detects Vite and deploys on push.

No server-side env vars needed — the API key is stored in the user's browser localStorage.

## Tech stack

- React 18 + Vite
- Lucide icons
- Anthropic claude-sonnet-4-20250514 for AI analysis
- JetBrains Mono + Syne fonts
- Zero other dependencies

## Logcat formats supported

```
# Threadtime (adb logcat -v threadtime)
01-15 08:23:10.423  1234  1234 E Tag: message

# Brief (adb logcat -v brief)
E/Tag(1234): message

# Tag
E/Tag: message
```
