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
