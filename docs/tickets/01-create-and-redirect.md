# Ticket 1: Create a short link and redirect

**Goal:** I send a long URL, get a short link, and opening it takes me to the long URL.
**Spec:** [Short codes](../spec.md#short-codes), [Redirects](../spec.md#redirects), [Settings](../spec.md#settings)
**Needs:** nothing

## What to build
- Connect the app to MongoDB with `MONGODB_URI`.
- `POST /links` with `{ "url": "https://example.com" }` returns 201 with `code`, `shortUrl`, `url` and `createdAt`.
- `GET /:code` returns 302 to the long URL with `Cache-Control: no-store`.
- An unknown code returns 404 in Nest's standard error format.
- Codes: 7 random letters and numbers, unique index, try again if the code exists, skip reserved route names.
- Fixed routes are registered before `GET /:code`.
- All link queries live in `LinksService`.
- Remove the "Hello World!" sample and its tests.

## Tests
- [ ] Create a link, open it, and get a 302 to the same URL with `no-store`.
- [ ] The same URL sent twice gives two different codes.
- [ ] If a code already exists, a new one is tried.
- [ ] A reserved name like `metrics` is never used as a code.
- [ ] Codes with 6 or 8 characters, or with a symbol like `-`, give 404.
- [ ] An unknown code gives 404.

## Ask or tell me first
- Ask before adding packages: `@nestjs/mongoose`, `mongoose`, and `@nestjs/config` if we use it.
- Tell me to add `BASE_URL=http://localhost:3000` to `.env`. Also add it to `.env.example`.
- Tests must use their own database, never the one I use by hand.

## Not in this ticket
URL validation (ticket 2), login (ticket 3), owners (ticket 4), clicks (ticket 5).
Until ticket 4, anyone can create links, so run the app only on this laptop.

## Plan
Agreed before coding.

**Request flow**
- `POST /links` → make a code → save it → return the link
- `GET /aB3xK9p` → find the link → 302 to the long URL

**Files in `src/links/`**

| File | Job |
|---|---|
| `link.schema.ts` | What a link looks like in MongoDB: `code` (unique), `url`, `createdAt` |
| `code-generator.ts` | Makes a random code and skips reserved names |
| `links.service.ts` | All database queries for links |
| `links.controller.ts` | `POST /links` |
| `redirect.controller.ts` | `GET /:code`, registered last |
| `links.module.ts` | Connects these parts |

**Interface**

```ts
class LinksService {
  create(url: string): Promise<Link>;
  findByCode(code: string): Promise<Link | null>;
}
```

**Main choices**
1. **Taken codes:** save and let the unique index refuse a duplicate, then try a new code, up to 5 times. Checking first isn't safe, because two requests can check at the same moment.
2. **Randomness:** `randomInt` from Node's `crypto`, because `Math.random()` can be predicted.
3. **Reserved names ignore case:** Express treats `/Metrics` and `/metrics` as the same address, so both are blocked.
4. **Startup:** the app waits until the unique index exists (`waitForModelInit`). It stops with a clear error if `MONGODB_URI` or `BASE_URL` is missing.

**How tests run**
- Write each test before its code.
- Tests that need MongoDB use a separate database, `url-shortener-test`, which is emptied between tests.
- **Tests refuse to run unless the database name ends with `-test`.** The check runs before anything connects or is emptied, so a wrong setting can't delete the links I made by hand.
- **Database test files run one at a time** (`fileParallelism: false` in the Vitest config for those tests). They share one database, so they could delete each other's data.

**Packages:** `@nestjs/mongoose` 12, `mongoose` 9 and `@nestjs/config` 12. The last one reads `.env` and checks the settings at startup.

**Before starting**
- Add `BASE_URL=http://localhost:3000` to `.env`.
- Start MongoDB with `docker compose up -d`.
