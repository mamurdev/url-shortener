# Ticket 3: Register and log in

**Goal:** I can create an account, log in, and get a token that proves who I am.
**Spec:** [Accounts and login](../spec.md#accounts-and-login), [Errors](../spec.md#errors), [Settings](../spec.md#settings)
**Needs:** ticket 2

## What to build
- `POST /auth/register` with email and password returns 201 with `id` and `email`. Never return the password or its hash.
- `POST /auth/login` returns 200 with `{ "accessToken": "..." }`.
- Emails are saved in lowercase with a unique index. Passwords have 8 to 128 characters and are hashed with argon2id.
- The JWT lasts 1 hour and contains only the user ID and the standard dates.
- A guard that checks the token and gives the user ID to the route. Ticket 4 uses it on the links routes.
- Register and login each allow 10 requests per minute from one IP address, then return 429.
- The app refuses to start if `JWT_SECRET` is missing or has fewer than 32 characters.

## Tests
- [ ] Register, then log in, and get a token.
- [ ] A bad email gives 400.
- [ ] Passwords with 7 or 129 characters give 400. 8 and 128 characters work.
- [ ] An email or password sent as an object, like `{"$ne": null}`, gives 400, for register and for login.
- [ ] `Ana@x.com` and `ana@x.com` are the same account: the second register gives 409, and login works with both.
- [ ] Two registers with the same email at the same moment give one 201 and one 409.
- [ ] A wrong email and a wrong password give the same 401 body.
- [ ] The database has an argon2id hash, not the password.
- [ ] The token contains only the user ID and dates, and expires after 1 hour.
- [ ] The guard refuses a missing, changed or expired token with 401, and accepts a good one.
- [ ] Request 11 within a minute gives 429, for register and for login.
- [ ] The app doesn't start without `JWT_SECRET`, or with one of 31 characters. 32 characters works.

## Ask or tell me first
- Ask before adding packages: argon2, rate limiting (`@nestjs/throttler`), and JWT.
- Tell me to add `JWT_SECRET` to `.env`, and how to make a random one. In `.env.example`, use only a placeholder.

## Before committing
- Do a security review as well as the normal review.
- Follow the REMINDER for this ticket in `PROGRESS.md`.

## Known limit
Register returns 409 for an email that is already used, so it can show that an email has an account.

## Not in this ticket
Protecting the links routes (ticket 4). Refresh tokens, logout, password reset and email verification.
