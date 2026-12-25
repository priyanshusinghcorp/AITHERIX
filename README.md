# AITHERIX

A private multi-model AI workspace built on Cloudflare Workers. Keep your chats, project files, code, and shared notes in one place—and switch between Groq, Gemini, OpenRouter, Workers AI, or your own API keys without losing context.

**Live app:** https://app.aitherix.workers.dev

## Features

- **Multi-provider chat**: Live model lists for Groq, Google Gemini, OpenRouter, and Cloudflare Workers AI, all running through one shared streaming/chat path in the Worker.
- **Smart fallback with reasons**: Automatically falls back on rate limits (`429`), oversized requests (`413`), auth/quota errors, or unavailable models—adjusting `max_tokens` per model for Groq and trimming history on `413`. Each reply shows which fallback answered and why the previous attempt failed.
- **Bring your own API keys (BYOK)**: Paste your own Groq, Gemini, OpenRouter, or custom OpenAI-compatible API key in **Settings → Providers & API Keys**. Keys stay in your browser's `localStorage`, can be used as fallback or primary, and include a live **Test** button.
- **Vision & image generation**: Filter models by **All**, **Read images**, or **Create images**. Attaching an image to a text-only model automatically routes to a vision-capable model (with client-side compression). Asking to generate an image—or toggling **Image** mode—creates one via FLUX.1, SDXL, or Gemini, saves it to Project Files, and opens in a lightbox.
- **Smooth streaming & safe stop**: Throttled token streaming that avoids screen flicker on mobile, preserves scroll position, and saves partial replies cleanly in D1 when stopped mid-response.
- **Readable mobile tables**: Markdown tables automatically switch to stacked card rows on phones, with a **Cards / Table** toggle and **Copy CSV** button.
- **Project Brain & checkpoints**: Per-project summary, current task, completed work, decisions, and next steps shared with every model. Checkpoints snapshot both notes and files (up to 20 kept).
- **Files & code editor**: Upload files to Workers KV with progress bars, preview images, edit code with `Tab` and `Ctrl+S`, restore previous versions (up to 20 kept), and extract text from PDF/DOCX attachments.
- **OLED dark & crisp light themes**: True `#000000` black background for OLED screens in dark mode, clean white/grey light mode, subtle grey sidebar selections, and distinct accent colors for the Brain logo and capability badges.
- **Auth & security**: Password login with HMAC-signed HttpOnly cookies, same-origin checks on writes, and D1-backed login rate limiting.

## Stack

- **Frontend**: Vanilla HTML, CSS, and ES module JavaScript in `public/` (no build step)
- **Backend**: Cloudflare Worker in `worker/index.js`
- **Database**: Cloudflare D1 (`DB`)
- **File storage**: Cloudflare Workers KV (`FILE_KV`)
- **Built-in AI**: Cloudflare Workers AI (`AI`)

## Local setup

See [SETUP.md](SETUP.md) for Cloudflare bindings, secrets, and deployment details.

```bash
npm install
npm run db:local
npm run build
npm test
npm run dev
```

## Notes

- Keep `.env.production`, `.dev.vars`, `.worker-secrets`, and API keys out of Git.
- Always review generated code before running it.
