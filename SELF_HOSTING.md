# Running on your own infrastructure

By default the project still uses the Figma-hosted Content API (unchanged). Setting **either** variable below switches to your own database and disables Figma-hosted storage:

| Variable | Use |
|---|---|
| `DATABASE_URL` | PostgreSQL (production). Use migrations: `pnpm payload migrate:create` then `pnpm payload migrate`; keep `DB_PUSH=false`. |
| `SQLITE_PATH` | SQLite file (local development / CI only). |
| `PAYLOAD_SECRET` | Required. Long random string. |

## Local quick start
```bash
pnpm install
cp .env.example .env.local        # set SQLITE_PATH, PAYLOAD_SECRET, SEED_PASSWORD
mkdir -p .data
pnpm seed                         # 1 school, 8 grades, 16 classes, demo users (idempotent; never deletes)
pnpm dev
```
Seed logins (all use `SEED_PASSWORD`): `superadmin@platform.test`, `principal@prestwich.test`, `admin@prestwich.test`, `teacher.4a@prestwich.test`, `teacher.4b@prestwich.test`, `parent.a@family.test`, `parent.b@family.test`, `learner.a@prestwich.test`, `learner.b@prestwich.test`, plus `principal@other.test` (second school, for isolation tests). **Never seed production.**

## Live classroom (LiveKit)
Set on the web server: `LIVEKIT_URL` (e.g. `wss://live.example.com`, used server-side), optionally `LIVEKIT_PUBLIC_URL` (the URL browsers use), `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`. Without them the lesson page says the classroom is not configured and `/api/live/token` returns 503.
* **Development:** `pnpm dev:livekit` downloads and runs a local LiveKit server with the dev keys.
* **Production:** use LiveKit Cloud or self-host (needs a public IP, TLS on 443/7880, UDP 50000–60000 or TURN; see livekit.io docs). Use real random keys.
* **Reminders:** call `GET /api/cron/live-reminders` every minute with `Authorization: Bearer $CRON_SECRET` (set `CRON_SECRET`, 16+ random chars).
* **Recording is NOT implemented** (needs LiveKit Egress + S3).

## Recorded lessons (storage + worker)
1. Create a **private** S3-compatible bucket (AWS S3, Cloudflare R2, Backblaze B2, MinIO…). Never make it public – all video is served through the app after an access check.
2. Set `S3_BUCKET`, `S3_ACCESS_KEY`, `S3_SECRET_KEY`, and for non-AWS `S3_ENDPOINT`, `S3_REGION`, `S3_FORCE_PATH_STYLE=true` (MinIO). Optional: `MAX_VIDEO_MB` (default 2048), `MAX_LESSON_MINUTES` (default 240).
3. `APP_ORIGIN=https://your-site pnpm storage:init` creates the bucket if needed and limits browser uploads (CORS) to your site.
4. **Run the worker as its own process: `pnpm worker`** (needs `ffmpeg` and `ffprobe` on the PATH, or `FFMPEG_PATH`/`FFPROBE_PATH`). Run exactly ONE instance. Without it, uploads stay "Queued".
5. Schedule `GET /api/cron/publish-lessons` every minute with `Authorization: Bearer $CRON_SECRET` (announces scheduled lessons).
6. Storage keys are never sent to browsers; deleting a lesson currently leaves its files in the bucket.

## Tests
```bash
pnpm test:access     # 52 checks: tenant isolation, role scoping, privilege escalation, workflows, audit
pnpm dev &           # then, with a freshly seeded DB:
pnpm test:e2e        # 24 browser checks (needs: pip install playwright; playwright install chromium)
pnpm test:onboarding # 25 browser checks: registration, allocation, parent verification, forced password change, transfer, school isolation
```
`pnpm test:live` (40 checks) runs real WebRTC: start `pnpm dev:livekit` and the dev server with `LIVEKIT_URL=ws://127.0.0.1:7880 LIVEKIT_API_KEY=devkey LIVEKIT_API_SECRET=secret CRON_SECRET=cron-test-secret-123`; Chromium is launched with fake camera/mic.

`pnpm test:lessons` (65 checks) needs an S3 server (`pip install "moto[server]"; moto_server -p 5000`), ffmpeg, and test media; because of tooling time limits it was run in four phases (`PHASE=a|b|c|d`, see `scripts/run-lessons-phase.sh`), S3 state being dumped/restored between phases.

`pnpm test:assessments` runs in two phases (`PHASE=a` then `PHASE=b`, see `scripts/run-assessments-phase.sh`): online tests (44 checks across both phases, incl. term reports, PDF). Needs no S3/LiveKit.

All browser suites expect the dev server on port 3100 and a **freshly seeded** database (re-seed between suites).

## Known environment notes
* `next build` fetches Google Fonts for the Payload admin layout – the build host needs internet (or font proxying).
* In self-hosted mode the `/admin` back-office still loads Figma's sign-in plug-in; **first-admin creation and `/admin` login in self-hosted mode were not tested.** Day-to-day operation uses `/portal`, not `/admin`.
* Uploads use local disk in self-hosted mode; switch to S3-compatible storage before production (`@payloadcms/plugin-cloud-storage` is already a dependency).
