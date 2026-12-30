# Deployment Guide

How SkillForge runs in production, and how to set it up from zero. Background: [learn/deployment.md](learn/deployment.md). Requirements: [specs/release-1.md](specs/release-1.md).

```
Browser → Vercel (apps/web) → Render (apps/api) → Neon (Postgres)
          site password        API secret          database URL
```

Do the steps in this order: each one needs a value from the step before. Button names on these sites can change a little. Keep every secret in a password manager, never in the repo or a chat.

## First setup

### 1. Merge to `main`

Render and Vercel both deploy `main`, and Render reads `render.yaml` from it.

### 2. Neon: the database

1. Create a project: Postgres **18**, region **AWS Singapore**.
2. In the compute settings, set the maximum size to **0.25 CU**. The free 100 CU-hours then last about 400 hours a month.
3. Open **Connect**, turn **connection pooling off**, and copy the URL. The host name must not contain `-pooler`: our API has its own pool and sets a time limit per connection, which Neon's pooler may not accept.

### 3. Render: the API

1. **New → Blueprint**, and choose this repo. Render finds `render.yaml`.
2. Enter `DATABASE_URL` (from step 2) and `DEFAULT_USER_NAME`.
3. Deploy. The log should show `Migrations applied.`, `User ready` and `Syllabus imported`.
4. Open `https://<your-api>.onrender.com/health`: it shows `"status":"ok"`. `/health/ready` must show `UNAUTHORIZED`.
5. Under **Environment**, copy the `API_SECRET` that Render created.

### 4. Vercel: the website

1. **Add New → Project**, and import this repo.
2. **Root Directory:** `apps/web`.
3. Add these variables for **Production only**. Previews without them stay closed, which is what we want.

| Name                           | Value                                           |
| ------------------------------ | ----------------------------------------------- |
| `API_URL`                      | `https://<your-api>.onrender.com`               |
| `API_SECRET`                   | the value from Render                           |
| `SITE_PASSWORD`                | a new one: `openssl rand -hex 16`               |
| `ENABLE_EXPERIMENTAL_COREPACK` | `1` (uses the pnpm version from `package.json`) |

4. Deploy. Then check **Settings → Build and Deployment → Node.js Version** is **24.x**; if you change it, redeploy.

### 5. Check it

- [ ] A private window asks for a password, and a wrong one doesn't get in. (Any user name works.)
- [ ] The footer says "All systems working".
- [ ] A Module 1 lesson opens with its animation.
- [ ] Start a timer, close the tab, open the site on your phone: the timer still runs. Stop it after a minute and it's in **Sessions**.

### 6. Keep the API awake (optional)

Let a free uptime service open `https://<your-api>.onrender.com/health` every 10 minutes. Use `/health` only: it doesn't touch the database, so Neon can sleep. Render's 750 free hours cover one service all month, so don't add a second one.

## Every release

Merge to `main`. Vercel deploys at once; Render deploys after CI is green, and only if API files changed.

Because the two finish at different times, old and new code run side by side for a few minutes. So **add first, remove later**: add a column or field in one release, use it, and remove the old one in a later release.

**Something broke?** Vercel: open the last good deployment and choose **Instant Rollback**. Render: open the last good deploy and choose **Rollback**. A rollback doesn't undo migrations.

## Backups: once a week

Neon's free plan only goes back 6 hours. Start Docker, then:

```bash
pnpm db:backup   # paste the Neon URL when asked
```

The copy lands in `backups/` (not in git). It holds your personal data, so keep a second one somewhere private. Test a restore now and then, into an **empty** database:

```bash
docker compose exec postgres sh -c 'createdb -U "$POSTGRES_USER" restore_test'
docker compose exec -T postgres sh -c 'pg_restore -U "$POSTGRES_USER" --no-owner -d restore_test' < backups/<file>.dump
```

## Problems

| You see                               | Cause and fix                                                               |
| ------------------------------------- | --------------------------------------------------------------------------- |
| "SITE_PASSWORD is not set"            | Add it in Vercel for Production, then redeploy                              |
| "The API sent an unexpected response" | `API_SECRET` differs between Vercel and Render. After changing it, redeploy |
| "Can't reach the API"                 | Check `API_URL`, and the API's log on Render                                |
| API stops with `Invalid environment…` | The log names the missing or wrong variable                                 |
| First page takes a minute             | The API was asleep: see step 6                                              |
