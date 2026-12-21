# AITHERIX

Chat with Claude, GPT, Gemini, Kimi, DeepSeek, Llama and more from one place.
If a model hits a rate limit, AITHERIX passes the whole conversation to the next
model in your chain so the answer carries on where it stopped.

## Features
- Model picker grouped by provider, plus your own custom model IDs
- Thinking effort selector (Off / Low / Medium / High / Max) for reasoning models
- Automatic handoff on rate limits or overload, with a fallback order you can change
- Light and dark mode, with a toggle in the sidebar (and the top bar on phones)
- File uploads (images, PDFs, text and code files), drag and drop and paste
- Files created by the model can be downloaded in one click
- Markdown with syntax highlighted code blocks and copy buttons
- Chat history: search, pin, rename, delete, edit and resend, regenerate
- Custom instructions that are shared with every model
- Works on phone, tablet and desktop

## How the model selection works
The model you pick stays picked. Auto-handoff only borrows another model for a
single reply when the first one is rate limited or overloaded, and the next
message goes back to the model you chose. Other errors (wrong key, unknown model
ID, no credits) are shown as they are so you can see what is actually wrong.

## API keys (add at least one)
| Provider | Free tier | Get a key |
|---|---|---|
| Google AI Studio | Gemini Flash models, free daily limits | https://aistudio.google.com/apikey |
| Groq | Fast Llama, Qwen, Kimi and GPT-OSS models | https://console.groq.com/keys |
| OpenRouter | Many `:free` models | https://openrouter.ai/keys |
| Vercel AI Gateway | Monthly free credits, all major models | https://vercel.com/ai-gateway |

Either paste the keys in **Settings & API keys** inside the app (they stay in your
browser), or set them as environment variables on the server (see `.env.example`).

## Run locally
```bash
pnpm install        # or npm install
cp .env.example .env.local   # optional, add your keys
pnpm dev
```
Then open http://localhost:3000

## Deploy
1. Push this folder to a GitHub repository.
2. Import it at https://vercel.com/new.
3. Add your keys under Environment Variables, then deploy.

On Vercel the AI Gateway can sign in automatically, so Gateway models may work
without a key. GitHub Pages will not work because the app needs the `/api/chat`
server route to keep keys private.

## Project structure
```
app/api/chat/route.ts        streams the reply from the selected provider
app/api/providers/route.ts   tells the UI which providers have server keys
components/aitherix/         sidebar, chat, composer, pickers, settings, theme toggle, footer
lib/models.ts                model list, providers, thinking levels
lib/storage.ts               chats (IndexedDB) and settings (localStorage)
lib/prepare-history.ts       builds the shared context that makes handoff possible
```

## Notes
- Groq and OpenRouter change their free models all the time, so once a key is added the app asks
  each provider which models that account can use right now (`/api/models`). The built-in list is
  only a fallback. You can still add any model ID under Settings, Custom models.
- OpenRouter free models can return a 404 until you allow them in https://openrouter.ai/settings/privacy
  (turn on the free model options there).
- Chats are stored in your browser, so clearing site data deletes them.

© Priyanshu Singh. All rights reserved.
