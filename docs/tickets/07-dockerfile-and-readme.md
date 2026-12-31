# Ticket 7: Dockerfile and README

**Goal:** someone new can run the whole app by following the README.
**Spec:** [Endpoints](../spec.md#endpoints), [Settings](../spec.md#settings)
**Needs:** ticket 6

## What to build
- A `Dockerfile` that builds the app and runs it on Node 22, without development packages and not as root.
- A `.dockerignore`, so `.env`, `node_modules` and `.git` never get into the image.
- The app must accept outside connections inside Docker. Today `src/main.ts` listens only on `127.0.0.1`, so nothing outside the container could reach it.
- Settings are given when the container starts. No secrets in the image.
- A new README that replaces the Nest one:
  - what the app does
  - how to run it, with and without Docker
  - every env variable
  - every endpoint with a `curl` example
  - how to run the tests
  - the known limits: bots and link previews count as clicks, and register can show that an email has an account

## Checks
- [ ] The image builds.
- [ ] The container connects to MongoDB, and I can register, log in, create a link, open it and see its stats.
- [ ] The container doesn't start without `JWT_SECRET`, or when it has fewer than 32 characters.
- [ ] `.env` is not in the image.
- [ ] The app doesn't run as root inside the container.
- [ ] Every command in the README was run and works.

## Ask or tell me first
- Ask before changing `docker-compose.yml`. Today, `docker compose up -d` starts only MongoDB.

## Not in this ticket
Deploying the app, publishing the image, and GitHub Actions (stage 7).
