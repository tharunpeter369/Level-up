# GitHub OAuth and Cookie Sessions

You already know Express/MERN apps where users log in with a password and get a JWT stored in `localStorage`. SkillForge uses **GitHub OAuth + opaque `httpOnly` cookie sessions stored in Postgres**. This guide explains why, how every step works, and what breaks if you cut corners.

---

## 1. What it is (in plain English)

- **OAuth (GitHub login):** Instead of storing passwords yourself, you ask GitHub: _"Can you confirm who this person is?"_ GitHub sends them back with a temporary one-time `code`, and your API trades that code for their GitHub ID (`github_id`), login, and email.
- **Session cookie:** Once you know who they are, your API creates a random secret token (like a coat-check ticket), stores a **SHA-256 hash** of it in Postgres (`sessions`), and hands the raw ticket to the browser in an `httpOnly` cookie (`sf_session`).

Every future request includes that cookie automatically. Your API hashes the cookie value, looks up the row in `sessions`, checks `expires_at`, and attaches `request.userId`.

---

## 2. How the login flow works step by step

```
Browser                 apps/api (Fastify)              GitHub              Postgres
   |                            |                          |                    |
   |-- GET /auth/github ------->|                          |                    |
   |<-- 302 redirect + state ---|                          |                    |
   |    cookie (10 min, HttpOnly)                          |                    |
   |                                                       |                    |
   |-- Authorize app ------------------------------------->|                    |
   |<-- 302 /auth/github/callback?code=abc&state=xyz ------|                    |
   |                                                       |                    |
   |-- GET /auth/github/callback?code=abc&state=xyz ------>|                    |
   |   (sends state cookie automatically)                  |                    |
   |                            |-- compare state cookie == query state (timingSafeEqual)
   |                            |-- POST token exchange -->|                    |
   |                            |<-- GitHub access token --|                    |
   |                            |-- GET /user ------------>|                    |
   |                            |<-- { id, login, email } -|                    |
   |                            |-- upsert user + insert SHA-256(token) ------->|
   |<-- 302 / + Set-Cookie: sf_session=<raw>; HttpOnly; SameSite=Lax; Secure ---|
```

### Why the `state` cookie matters (CSRF protection)

Without `state`, an attacker could start a GitHub login with _their_ account, stop before the callback, and trick you into opening `/auth/github/callback?code=ATTACKERS_CODE`. Your browser would log you into the attacker's account and save your study notes there (**login CSRF**).

Checking that the URL `state` matches the short-lived `state` cookie set in your browser stops that cold.

### Why we hash the session token before saving it

Think of `sessions.token_hash` like a password hash (except fast **SHA-256** is fine here because the token is already 256 bits of `crypto.randomBytes(32)` entropy — nobody can brute-force it). If a database backup or SQL dump ever leaks, the attacker **cannot** turn those hashes back into working cookies.

---

## 3. Cookie sessions vs JWT in `localStorage`

| Property        | Opaque cookie session (SkillForge)      | JWT in `localStorage`                            |
| --------------- | --------------------------------------- | ------------------------------------------------ |
| XSS protection  | `HttpOnly` blocks JS from reading it    | Any injected script can steal the token          |
| Instant logout  | `DELETE FROM sessions WHERE ...`        | Token stays valid until expiry (needs blocklist) |
| Size on request | Tiny random ID (~43 chars)              | Larger base64 payload                            |
| Scaling cost    | 1 indexed DB lookup per request (fast!) | Zero DB lookup (stateless)                       |

In an interview, mentioning that you chose **server-side sessions** because instant revocation and `HttpOnly` security outweigh saving a 0.2ms indexed primary-key lookup is a great senior-level answer.

---

## 4. How SkillForge uses it

Spec: `docs/specs/phase-2.md` (`AUTH-1` to `AUTH-7`).

- **Replaces Phase 1 cleanly:** In Phase 1, a Fastify decorator attached `SINGLE_USER_ID` to every request (`apps/api/src/modules/users/`). Phase 2 swaps **only that decorator** to read `sf_session`, hash it, look it up in `sessions`, and reject missing/expired sessions with `401`. Feature routes stay untouched.
- **Keeps your Phase 1 data:** Setting `OWNER_GITHUB_ID` in `.env` attaches your GitHub account to `SINGLE_USER_ID` once on first login.
- **Cookie flags:**
  - `HttpOnly`: JavaScript (`document.cookie`) cannot read it.
  - `SameSite=Lax`: Browser will not send it on cross-site `POST` forms (blocks most CSRF).
  - `Path=/`: Sent to every API route.
  - `Secure`: Sent over HTTPS only in production (`NODE_ENV === "production"`).
- **Never log raw tokens:** Pino logs request IDs and user IDs, never cookies, `code`, `state`, or GitHub access tokens.

---

## 5. Try-it exercises (before coding Task 1)

1. Run in Node:
   ```js
   import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
   const token = randomBytes(32).toString("base64url");
   const hash = createHash("sha256").update(token).digest("hex");
   console.log({ tokenLength: token.length, hashLength: hash.length });
   ```
   Notice that `token` and `hash` are different lengths, and hashing the same token twice always returns the same hex string.
2. Check what `timingSafeEqual(a, b)` does when `a.length !== b.length` (it throws — so always check byte length first!).

---

## 6. Common mistakes

- Comparing `state` with `===` instead of checking equal buffer lengths + `crypto.timingSafeEqual`.
- Storing the **raw** session token in Postgres instead of its SHA-256 hash.
- Forgetting `HttpOnly` or `SameSite=Lax` on the cookie.
- Putting `GITHUB_CLIENT_SECRET` in a `NEXT_PUBLIC_*` variable (it must live only in the API server `.env`).
- Checking `userId` from the request body instead of the session decorator.
- Forgetting to delete the `sessions` row on `POST /auth/logout` (clearing the browser cookie alone leaves the token valid if someone copied it).

---

## 7. Check-yourself questions

1. What attack does the `state` cookie prevent during `/auth/github/callback`?
2. Why is SHA-256 safe for `sessions.token_hash`, whereas passwords require slow hashes like Argon2 or bcrypt?
3. If someone runs an XSS snippet on your frontend, can they read `sf_session`? Can they still make requests as you?
4. Why does `POST /auth/logout` both clear the cookie **and** delete the database row?
5. Why didn't we have to rewrite every `/problems` and `/sessions` query to move from Phase 1 single-user mode to multi-user login?
