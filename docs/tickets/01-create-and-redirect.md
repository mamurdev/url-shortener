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
