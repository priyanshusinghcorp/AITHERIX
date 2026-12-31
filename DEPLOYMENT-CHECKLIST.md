# Deployment Checklist

- [x] Worker name and `APP_NAME` set to `app` / `AITHERIX` in `wrangler.jsonc`
- [x] D1 database (`maw-db`) and `FILE_KV` namespace IDs configured in `wrangler.jsonc`
- [ ] `.env.production` created locally with strong `APP_PASSWORD`, `SESSION_SECRET`, and provider keys
- [ ] Confirm `.env.production`, `.dev.vars`, and `.worker-secrets` are ignored by Git
- [ ] Run `npm run db:remote` to apply all D1 migrations (`0001`–`0005`)
- [ ] Run `npm run build` and `npm test` using Node.js 22.19+
- [ ] Deploy with `npm run deploy` (or `fnm exec --using=24.24.0 node scripts/deploy.mjs`)
- [ ] Sign in at `https://app.aitherix.workers.dev`
- [ ] Verify guest chat allows 3 free streaming messages, then opens the bottom-sheet login/signup modal
- [ ] Verify email check switches cleanly between password (existing account) and name + password (new account)
- [ ] Verify profile menu opens Profile (avatar/name/email editor), Settings (without duplicate Log out), and Log out
- [ ] Verify Groq OpenAI model loads by default, test chat streaming, Stop, handoff, and mobile header (`AITHERIX`)
- [ ] Test uploading a file and verify the progress spinner/bar appears on desktop and mobile
- [ ] Test editing a file, version restore, and checkpoint restore
