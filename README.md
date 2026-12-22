# AITHERIX

A private, multi-model AI workspace built on Cloudflare Workers. Keep your projects, chats, files, code, and shared project memory in one place — and switch between Groq, Gemini, OpenRouter, and Workers AI without losing context.

## Features

- **Multi-provider chat**: Starts on Groq (`openai/gpt-oss-120b`), with live model lists for Groq, Gemini, OpenRouter, and Cloudflare Workers AI.
- **Automatic handoff**: When a provider hits a rate limit or temporary error before streaming starts, AITHERIX switches to the next available provider and shows which model answered.
- **Model-aware thinking effort**: Shows effort controls only for models that actually support them.
- **Live streaming & safe stop**: SSE token streaming for Groq, Gemini, and OpenRouter. Stopping mid-reply saves the partial response cleanly in D1.
- **Project Brain & checkpoints**: Store summary, current task, completed work, decisions, and next steps per project. Checkpoints snapshot both Project Brain notes and project files (up to 20 kept).
- **Files & code editor**: Upload files to Cloudflare Workers KV with live progress indicators, preview images, edit text/code files with Tab and `Ctrl+S`, restore previous versions (up to 20 kept), and extract text from PDF/DOCX files for chat context.
- **Context handoff**: Copy your project summary, memory, and recent messages in one click to paste into ChatGPT, Claude, or Kimi.
- **Dark & light UI**: Geist typography with warm amber accents, responsive across desktop and mobile.
- **Auth & security**: Password login with HMAC-signed HttpOnly session cookies, same-origin checks on writes, and D1-backed login rate limiting.

## Stack

- **Frontend**: Vanilla HTML, CSS, and ES module JavaScript in `public/` (no build step)
- **Backend**: Cloudflare Worker in `worker/index.js`
- **Database**: Cloudflare D1 (`DB`)
- **File storage**: Cloudflare Workers KV (`FILE_KV`)
- **AI fallback**: Cloudflare Workers AI (`AI`)

## Quick start

See [SETUP.md](SETUP.md) for local setup, Cloudflare deployment, and GitHub Actions setup.

```bash
npm install
npm run build
npm test
npm run dev
```

## Notes

- Keep `.env.production`, `.dev.vars`, `.worker-secrets`, and API keys out of Git.
- Always review generated code before running it.

## License

MIT — see [LICENSE](LICENSE).
