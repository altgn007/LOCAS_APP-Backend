# #LOCAS — Backend

REST API for **#LOCAS**, a social cafe discovery app: find cafes nearby, see how
crowded they are right now, and see which cafe your friends are at.

[![CI](https://github.com/altgn007/LOCAS_APP-Backend/actions/workflows/ci.yml/badge.svg)](https://github.com/altgn007/LOCAS_APP-Backend/actions/workflows/ci.yml)
![NestJS 12](https://img.shields.io/badge/NestJS-12-e0234e)
![PostgreSQL 18](https://img.shields.io/badge/PostgreSQL-18-336791)
![License: MIT](https://img.shields.io/badge/license-MIT-blue)

The iOS client lives in [LOCAS_APP](https://github.com/altgn007/LOCAS_APP).

> **History.** #LOCAS started in 2024 as my internship project at Migros
> (sign-in and sign-up screens with a small NestJS API). I completed it later
> as a portfolio project: venues, crowdedness, friends, check-ins, posts,
> notifications, password reset, security hardening, tests and CI.

## Features

- **Accounts** — register, sign in with email or username, JWT access tokens,
  password reset with a 6-digit code sent by email.
- **Venues** — cafes with location and capacity; list nearest first or search
  by name or district.
- **Crowdedness** — active check-ins ÷ seats, shown as *quiet, moderate, busy,
  packed*.
- **Check-ins** — manual, or automatic from the app's geofences. One place at a
  time; a check-in expires after 3 hours.
- **Friends** — requests, accept or decline, "where are my friends now", friends
  at a venue.
- **Profile stats** — total check-ins, places visited, most visited cafes
  (visible to you and your friends only).
- **Posts and comments** — share a photo and caption from a cafe; a feed of you
  and your friends.
- **Notifications** — friend requests, acceptances, friends' check-ins and
  comments, with an unread counter for the app's badge.
- **Demo data** — 25 fictional Istanbul cafes, plus optional demo users,
  friendships, live check-ins and posts.

## Architecture

```mermaid
flowchart LR
    app["iOS app<br/>SwiftUI"] -- "HTTPS + JWT" --> api

    subgraph docker["docker compose"]
        api["NestJS API<br/>:3000"]
        db[("PostgreSQL 18")]
        mail["Mailpit<br/>dev mail inbox"]
        uploads[["uploads volume<br/>photos"]]
    end

    api -- TypeORM --> db
    api -- SMTP --> mail
    api -- "write / serve /uploads" --> uploads
```

Each feature is a Nest module; dependencies point one way, so there are no
circular imports:

```mermaid
flowchart TD
    Venues --> CheckIns
    Posts --> Venues
    Comments --> Posts
    CheckIns --> Friends
    Posts --> Friends
    Friends --> Users
    Friends --> Notifications
    CheckIns --> Notifications
    Comments --> Notifications
    Auth --> Users
    Auth --> Mail
```

Requests pass through, in order: **helmet** headers → **rate limiter**
(120/min, 10/min on `/auth`) → **JWT guard** (every route, unless marked
public) → **validation pipe** (unknown fields are rejected) → controller →
service. Database constraint errors become `409` instead of `500`.

## Tech stack

| Area | Choice |
|------|--------|
| Runtime | Node.js 24, TypeScript 6, ES modules |
| Framework | NestJS 12 |
| Database | PostgreSQL 18, TypeORM 1 |
| Auth | JWT (HS256), bcrypt (cost 12) |
| Validation | class-validator, class-transformer; environment validated at start-up |
| Docs | Swagger / OpenAPI at `/docs` |
| Security | helmet, @nestjs/throttler, file-type checks on uploads |
| Mail | nodemailer → Mailpit in development |
| Tests | Vitest, Supertest (unit + end-to-end against PostgreSQL) |
| Quality | ESLint (type-checked rules), Prettier |
| Delivery | Docker (multi-stage, non-root), docker compose, GitHub Actions |

## Getting started

You need Docker. Node.js 24 is only needed to run the tests or the API outside
Docker.

```bash
git clone https://github.com/altgn007/LOCAS_APP-Backend.git
cd LOCAS_APP-Backend
cp .env.example .env
```

Edit `.env`: set `DB_PASSWORD`, `JWT_SECRET` (the file shows how to generate
one) and `DEMO_PASSWORD`. Then start the API:

```bash
docker compose up -d --build
```

| What | Where |
|------|-------|
| API | http://localhost:3000 |
| API docs (Swagger) | http://localhost:3000/docs |
| Health check | http://localhost:3000/health |
| Mail inbox (reset codes) | http://localhost:8025 |
| Database admin (optional) | `docker compose --profile tools up -d`, then http://localhost:8080 |

With `SEED_DEMO=true`, sign in as **`demo`** with your `DEMO_PASSWORD`: that
account already has friends, check-ins and posts.

If a port is taken, change it in `.env` (`PORT`, `DB_PORT`, `MAILPIT_PORT`,
`ADMINER_PORT`).

### Without Docker

```bash
npm ci
docker compose up -d db mailpit   # or your own PostgreSQL and SMTP
npm run start:dev                 # DB_HOST=localhost in .env
```

## Configuration

All settings come from environment variables (see [`.env.example`](.env.example)).
The API refuses to start if one is missing or invalid.

| Variable | Purpose |
|----------|---------|
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | PostgreSQL connection |
| `JWT_SECRET` | Token signing key, at least 32 characters |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `7d` |
| `SEED_DEMO`, `DEMO_PASSWORD` | Create demo users and activity on start-up |
| `UPLOAD_DIR` | Where uploaded photos are stored |
| `SMTP_HOST`, `SMTP_PORT`, `MAIL_FROM` | Mail for reset codes; without `SMTP_HOST` mail is only logged |

## API

The full, interactive reference is at **`/docs`**. Main routes:

| Area | Routes |
|------|--------|
| Auth | `POST /auth/register`, `/auth/login`, `/auth/forgot-password`, `/auth/reset-password`, `/auth/check-email`, `/auth/check-username` |
| Users | `GET /users/me`, `DELETE /users/me`, `GET /users?q=`, `GET /users/:id` |
| Venues | `GET /venues?lat=&lng=&q=`, `GET /venues/:id` |
| Check-ins | `POST /checkins`, `DELETE /checkins/current`, `GET /checkins/current`, `GET /checkins/friends`, `GET /users/:id/checkins`, `GET /users/:id/stats` |
| Friends | `GET /friends`, `GET /friends/requests`, `GET /friends/status/:userId`, `POST /friends/requests`, `POST /friends/requests/:id/accept`, `DELETE /friends/requests/:id`, `DELETE /friends/:userId` |
| Posts | `GET /posts/feed`, `GET /posts`, `POST /posts`, `GET/PATCH/DELETE /posts/:id` |
| Comments | `GET/POST /posts/:postId/comments`, `PATCH/DELETE /comments/:id` |
| Uploads | `POST /uploads/photos` (multipart, field `photo`) |
| Notifications | `GET /notifications`, `GET /notifications/unread-count`, `POST /notifications/read` |

Example:

```bash
TOKEN=$(curl -s localhost:3000/auth/login -H 'Content-Type: application/json' \
  -d '{"emailOrUsername":"demo","password":"<your DEMO_PASSWORD>"}' | jq -r .accessToken)

curl -s "localhost:3000/venues?lat=41.0258&lng=28.974" -H "Authorization: Bearer $TOKEN"
```

## Security

- Passwords hashed with bcrypt; unknown users take as long to reject as wrong
  passwords, and both get the same message.
- Tokens are rejected once the account is deleted or the password changes.
- Reset codes are stored hashed, expire after 15 minutes and lock after 5 tries;
  the reset endpoint never reveals whether an email is registered.
- Users can only change their own posts and comments; profile stats are
  friends-only.
- Uploads are checked by their content (JPEG/PNG magic bytes), size-limited and
  stored under random names; posts only accept photo URLs from this server.
- No secrets in the repository: everything comes from `.env`, which is git-ignored.
- In Docker the database, Mailpit and Adminer listen on `127.0.0.1` only, and
  the API runs as a non-root user.

## Tests

```bash
npm test            # unit tests
npm run test:e2e    # end-to-end tests: need PostgreSQL, see below
npm run lint
```

The end-to-end tests boot the whole API against a real database named
`locas_test`, which they **empty** before each file. With the compose database
running, create it once:

```bash
docker compose exec db createdb -U locas locas_test
```

GitHub Actions runs formatting, lint, build, unit tests, end-to-end tests (with a
PostgreSQL service) and the Docker build on every push and pull request.

## Project structure

```
src/
  auth/           register, login, JWT guard, password reset
  users/          accounts and search
  venues/         cafes, distance and crowd level
  checkins/       check-ins, friends now, profile stats
  friends/        friend requests and friendships
  posts/          posts and feed
  comments/       comments on posts
  notifications/  in-app notifications
  uploads/        photo upload
  mail/           SMTP mail
  seed/           demo venues and users
  common/         decorators and error filter
  config/         environment validation
test/             end-to-end tests
```

## License

[MIT](LICENSE) © 2024 Mehmet Ali Atagün
