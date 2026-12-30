# Deployment: From Your Laptop to the Internet

## What it is

Deploying means running your app on a computer that is always on and that others can reach. Your laptop does three jobs today; in production each has its own home:

| Job             | On your laptop       | In production |
| --------------- | -------------------- | ------------- |
| Run the website | `next dev`           | Vercel        |
| Run the API     | `node src/server.ts` | Render        |
| Keep the data   | Postgres in Docker   | Neon          |

These are **managed platforms**: you give them code, they look after the machines. Neon is to Postgres what Atlas is to MongoDB. On AWS you would build the same from ECS Fargate, RDS and a load balancer: more control, more work, more cost.

## Ideas you need

**Environment variables.** The code is the same everywhere; the settings differ. Locally they come from `.env`, in production from each host's dashboard. That's why secrets never need to be in git.

**`127.0.0.1` and `0.0.0.0`.** `127.0.0.1` only accepts connections from the same computer. On Render, requests come from outside, so the API listens on `0.0.0.0`.

**Health checks.** Render calls `/health` to see if the API is alive. It doesn't ask the database, because restarting the API can't fix a database, and the constant calls would keep Neon awake.

**Sleeping.** Free hosts stop programs nobody uses. Your timer survives because the database stores its **start time**, not a counter.

**Migrations before code.** New code may need a new column. So the build updates the database first, and a failure stops the release.

**Two locks.** The website asks for a password. The API has its own public address, so a locked website alone isn't enough: it also wants a secret that only the website's server knows.

**Fail closed.** If a password setting is forgotten, the site shuts instead of opening. A mistake then costs you a minute, not your data.

## In the code

- `render.yaml`, `apps/web/vercel.json`: how each host builds and starts the app
- `apps/web/src/proxy.ts`, `src/lib/site-password.ts`: the website password
- `apps/api/src/lib/api-secret.ts`: the API secret
- `infra/backup-db.sh`: backups

Why `timingSafeEqual` and not `===`? `===` stops at the first wrong character, so a very patient attacker could learn from the timing how much was right.

## Try it

1. Run `curl -i https://<your-api>.onrender.com/study-sessions/current`. Which status do you get, and which lock is it?
2. Start the timer, restart the API on Render, and reload the page. Why is the time still right?
3. Make a backup and restore it into a test database ([steps](../deployment.md#backups-once-a-week)).

## Common mistakes

- Using `/health/ready` for the keep-awake ping: Neon never sleeps and the free hours run out.
- Removing a column in the same release that stops using it: the old version is still running for a few minutes.
- Changing a variable on Vercel and not redeploying.
- Having backups but never trying to restore one.

## Check yourself

1. Why does the API need its own secret if the website has a password?
2. What happens to a running timer when Render puts the API to sleep?
3. Why do migrations run before the new version starts?
4. Why is a standby database not a backup?
