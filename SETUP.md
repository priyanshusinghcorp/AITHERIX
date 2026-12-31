# Setup & Deployment

GitHub stores the source code; Cloudflare Workers hosts the live app, D1 database, and KV file storage.

## Requirements

- Node.js **22.19 or newer** (Node 24 LTS recommended)
- A Cloudflare account on the Workers Free plan
- API keys for the providers you want to use (Groq, Gemini, OpenRouter)

## Local development

1. Install dependencies:

```powershell
npm install
```

2. Copy `.dev.vars.example` to `.dev.vars` and fill in your values:

```powershell
Copy-Item .dev.vars.example .dev.vars
```

Generate a `SESSION_SECRET` with:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

3. Apply local D1 migrations and start the dev server:

```powershell
npm run db:local
npm run dev
```

Open `http://localhost:8787` to try guest chat (up to 3 free messages) or log in via the bottom-sheet modal (Google/GitHub OAuth, email/password, or legacy `APP_PASSWORD` if configured).

## Cloudflare deployment

`wrangler.jsonc` is already configured with your D1 database (`maw-db`), `FILE_KV` namespace, and `AI` binding. If you ever set up a fresh account:

```powershell
npx wrangler login
npx wrangler d1 create maw-db
npx wrangler kv namespace create FILE_KV
```

Update the IDs in `wrangler.jsonc`, then:

1. Copy `.env.production.example` to `.env.production` and fill in `APP_PASSWORD`, `SESSION_SECRET`, and your API keys.
2. Apply remote D1 migrations (`0001`–`0005`):

```powershell
npm run db:remote
```

## Optional Auth, Turnstile & Email Secrets

Set any of these in `.env.production` (and never commit `.env.production`):

- `API_VAULT_SECRET`: Separate random 32+ byte secret for AES-256-GCM encryption of saved user API keys.
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`: Google OAuth 2.0 credentials. Callback URL: `https://<your-domain>/api/auth/oauth/google/callback`.
- `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`: GitHub OAuth App credentials. Callback URL: `https://<your-domain>/api/auth/oauth/github/callback`.
- `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET`, `TURNSTILE_HOSTNAMES`: Cloudflare Turnstile widget keys and allowed hostnames (comma-separated).
- `BREVO_API_KEY`, `BREVO_FROM_EMAIL`, `BREVO_FROM_NAME`: Brevo transactional email (free tier, 300 emails/day) for OTP, email verification, and password resets.
- `OWNER_EMAIL`, `ALLOWED_EMAILS`: Optional owner email and comma-separated allowlist for invite-only mode.
- `PUBLIC_SERVER_KEYS`, `DAILY_SERVER_CHAT_LIMIT`: Control whether non-owner users can use shared server keys and their daily request cap (default `15`).

The deploy script automatically strips `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` before uploading Worker secrets.

3. Run checks and deploy:

```powershell
npm test
npm run deploy
```

> If your default `node` is older than `22.19` and you use `fnm`, run:
> `fnm exec --using=24.24.0 node scripts/deploy.mjs`

The deploy script reads `.env.production`, uploads it as encrypted Worker secrets via a temporary `.worker-secrets` file, deploys the Worker and `public/` assets, and deletes `.worker-secrets` afterward.

## GitHub & automatic deployment

Push this folder as its own Git repository (never commit `.env.production` or `.dev.vars` — both are in `.gitignore`):

```powershell
git init
git add .
git commit -m "Update AITHERIX"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
git push -u origin main
```

To enable automatic deploys from `.github/workflows/deploy.yml`, open your repo's **Settings → Secrets and variables → Actions** and add:

- `CLOUDFLARE_API_TOKEN` (Workers & KV edit permissions)
- `CLOUDFLARE_ACCOUNT_ID`
- `APP_PASSWORD`
- `SESSION_SECRET`
- `GROQ_API_KEY` (optional)
- `GEMINI_API_KEY` (optional)
- `OPENROUTER_API_KEY` (optional)

## Backups

Export D1 periodically:

```powershell
New-Item -ItemType Directory -Force backups
npm run db:backup
```

Workers KV stores uploaded/generated files, file revisions, and checkpoint snapshots. Download critical project files from the Files tab as needed.

## Updating secrets later

```powershell
npx wrangler secret put GROQ_API_KEY
```

## Troubleshooting

- **D1 errors**: Check `database_id` in `wrangler.jsonc` and run `npm run db:remote`.
- **File storage errors**: Confirm `FILE_KV` exists and matches the ID in `wrangler.jsonc`.
- **Provider not connected**: Set its Worker secret and redeploy.
- **PDF/DOCX extraction fails**: Browser extraction uses jsDelivr; if blocked, files still upload and download normally.
