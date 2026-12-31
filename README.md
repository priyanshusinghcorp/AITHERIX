# AITHERIX

A private multi-model AI workspace built on Cloudflare Workers. Keep your chats, project files, code, and shared notes in one place—and switch between Groq, Gemini, OpenRouter, Workers AI, or your own API keys without losing context.

**Live app:** https://app.aitherix.workers.dev

## Features

- **Multi-provider chat**: Live model lists for Groq, Google Gemini, OpenRouter, and Cloudflare Workers AI, all running through one shared streaming/chat path in the Worker.
- **Smart fallback with reasons**: Automatically falls back on rate limits (`429`), oversized requests (`413`), auth/quota errors, or unavailable models—adjusting `max_tokens` per model for Groq and trimming history on `413`. Each reply shows which fallback answered and why the previous attempt failed.
- **Multi-user accounts & security**: Google OAuth (PKCE), GitHub OAuth, email/password signup & login, email OTP, password reset, safe account linking, revocable D1-backed sessions, IP+email brute-force rate limiting, Cloudflare Turnstile bot protection, and strict per-user data isolation.
- **Encrypted cloud API key vault**: Save multiple free or paid API keys (Groq, Gemini, OpenRouter, OpenAI, DeepSeek, Mistral, Together, Fireworks, Cerebras, or custom HTTPS endpoints) encrypted with AES-256-GCM in D1. Keys are never returned to the browser.
- **Free & paid model controls**: Updated 2026 free-tier defaults, live model lists (`x-goog-api-key` header for Gemini), zero-cost fallback mode, a paid-models toggle, and full add/modify/delete support for custom models.
- **Workspace extras**: Multi-model side-by-side compare, Prompt Library, global search across titles/messages/files, Edit message, safe Regenerate, Auto-fill Project Brain from chat, reference-counted KV checkpoints with auto-backup on restore, and PWA manifest.
- **Vision & image generation**: Filter models by **All**, **Read images**, or **Create images**. Attaching an image to a text-only model automatically routes to a vision-capable model (with client-side compression). Asking to generate an image—or toggling **Image** mode—creates one via FLUX.1, SDXL, or Gemini, saves it to Project Files, and opens in a lightbox.
- **Smooth streaming & safe stop**: Throttled token streaming that avoids screen flicker on mobile, preserves scroll position, and saves partial replies cleanly in D1 when stopped mid-response.
- **Readable mobile tables**: Markdown tables automatically switch to stacked card rows on phones, with a **Cards / Table** toggle and **Copy CSV** button.
- **Project Brain & checkpoints**: Per-project summary, current task, completed work, decisions, and next steps shared with every model. Checkpoints snapshot both notes and files (up to 20 kept).
- **Files & code editor**: Upload files to Workers KV with progress bars, preview images, edit code with `Tab` and `Ctrl+S`, restore previous versions (up to 20 kept), and extract text from PDF/DOCX attachments.
- **OLED dark & crisp light themes**: True `#000000` black background for OLED screens in dark mode, clean white/grey light mode, subtle grey sidebar selections, and distinct accent colors for the Brain logo and capability badges.
- **Auth & security**: Password login with HMAC-signed HttpOnly cookies, same-origin checks on writes, and D1-backed login rate limiting.

## Stack

- **Frontend**: Vanilla HTML, CSS, and ES module JavaScript in `public/` (no build step)
- **Backend**: Modular Cloudflare Worker in `worker/` (`index.js`, `auth.js`, `crypto.js`, `email.js`, `models.js`, `utils.js`)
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
