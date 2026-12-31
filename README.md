# AITHERIX

A multi-model AI workspace built on Cloudflare Workers. Keep your chats, project files, code, and shared notes in one place—and switch between Groq, Gemini, OpenRouter, Workers AI, or your own API keys without losing context.

**Live app:** https://app.aitherix.workers.dev

## Features

- **Guest trial (3 free messages)**: New visitors land on the full welcome screen and can send up to 3 streaming messages before being prompted to log in or sign up. Failed provider attempts never burn a free message, and signed-in users land on a clean `"What's on your mind today?"` screen.
- **Email-first bottom-sheet auth**: Slides up from the bottom over the workspace with a close button, Google/GitHub OAuth (PKCE), and an automatic email check (`POST /api/auth/check-email`) that shows the password field for existing accounts or name + password for new signups. Email OTP is used for password resets.
- **Multi-provider chat & streaming**: Live model lists for Groq, Google Gemini, OpenRouter, and Cloudflare Workers AI, with throttled streaming, scroll preservation, and safe mid-stream Stop that persists partial replies in D1.
- **Smart fallback with reasons**: Automatically retries on `413` in compact mode and falls back on rate limits (`429`), auth/quota errors, or unavailable models—adjusting `max_tokens` per model and trimming history for Groq free tier. Each reply shows which fallback answered and why the previous attempt failed.
- **Encrypted cloud API key vault**: Save multiple free or paid API keys (Groq, Gemini, OpenRouter, OpenAI, DeepSeek, Mistral, Together, Fireworks, Cerebras, or custom HTTPS endpoints) encrypted with AES-256-GCM in D1. Keys are never returned to the browser.
- **Account security & profile menu**: Click your profile row in the sidebar to open your avatar/name/email, **Profile** editor (image upload or HTTPS URL, name, email), **Settings**, and **Log out**. Backed by revocable D1 sessions, IP+email rate limiting, Cloudflare Turnstile, email verification reset on email changes, and strict per-user data isolation.
- **Clean sidebar & mobile UI**: Empty workspaces show **No projects** instead of auto-creating a default project, both mobile and desktop use the same toggle-sidebar panel icon, and the mobile header displays **AITHERIX**.
- **Vision, images & audio**: Filter models by **All**, **Read images**, or **Create images**. Image attachments auto-route to a vision-capable model (with client-side compression). Image generation uses FLUX.1 (or Gemini with your own key) and saves outputs to Project Files. Supports American English voice dictation and read-aloud TTS (tuned for iOS Safari/mobile Chrome).
- **Workspace extras**: Side-by-side model compare, Prompt Library, global search across titles/messages/files, Edit message, safe Regenerate, cross-AI handoff (works for both signed-in projects and guest chats), Auto-fill Project Brain from chat, reference-counted KV checkpoints with pre-restore verification and auto-backup, and PWA manifest.
- **Readable mobile tables & themes**: Markdown tables switch to stacked cards on phones (with **Cards / Table** toggle and **Copy CSV**). True OLED `#000000` dark theme and crisp light theme.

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
