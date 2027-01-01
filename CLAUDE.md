@AGENTS.md

# URL Shortener

An API that turns long URLs into short links, redirects visitors, and counts clicks.

## Stack

- Node 22, NestJS 12 on Express, TypeScript 6 in strict mode
- MongoDB 8.0, run locally with Docker Compose
- oxlint for linting, Prettier for formatting

## Folders

- `src/`: one folder per feature, each with its own Nest module
- `docs/spec.md`: what we are building (written in step D2)
- `docs/tickets/`: one file per ticket (written in step D4)

## Commands

- `docker compose up -d`: start MongoDB
- `docker compose stop`: stop MongoDB and keep its data
- `npm run start:dev`: run the app and restart it on changes
- `npm run build`: compile to `dist/`
- `npm run lint`: check the code
- `npm run format`: format the code (rewrites files)

## Project rules

- We build in stages. Check PROGRESS.md. Don't add Redis, queues, Kafka, ClickHouse or monitoring before their stage.
- Use @nestjs/mongoose for the database.
- The GitHub repo is public. Never commit secrets: real values go only in `.env`, and `.env.example` has placeholders.
- Until tickets 3 and 4 are done, the app listens only on `127.0.0.1` and is never deployed. Until then, anyone who can reach the app can create links.

## Ticket loop

This replaces the global "show the report, then stop" review rule. Full steps are in PROGRESS.md.

- Save the plan in the ticket, build test first, run the `reviewer` agent, fix the real problems, rerun the tests, then open a PR. Don't stop in between.
- Stop and ask only for: new packages, deleting data, security decisions, or anything not in the spec.
- End with at most 10 lines: what changed, what the reviewer found, what was fixed or skipped, and how to try it.
- Never merge until I say so.
- PRs are squash merged, so the PR title must be a good commit message, like `feat: cache links in Redis`. Small docs changes go straight to main, without a merge commit.
