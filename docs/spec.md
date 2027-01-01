# URL Shortener: Stage 1 Spec

An API that turns long URLs into short links, redirects visitors, and counts clicks.

This file records what we decided in the interview (step D1) and why. Stage 1 uses only NestJS and MongoDB. Anything not needed now is in the [later list](#later-list).

## Endpoints

| Method and path | What it does | Login needed |
|---|---|---|
| `POST /auth/register` | Create an account | No |
| `POST /auth/login` | Get a token | No |
| `POST /links` | Create a short link | Yes |
| `GET /links` | List my links | Yes |
| `DELETE /links/:code` | Delete my link | Yes |
| `GET /links/:code/stats` | See clicks for my link | Yes |
| `GET /:code` | Redirect to the long URL | No |

## Short codes

- **A code is 7 random letters and numbers**, like `aB3xK9p`.
  *Why:* nobody can guess the next link, and there are about 3.5 trillion codes.
- **Codes have a unique index. If a code already exists, we try again with a new one.**
  *Why:* the database guarantees that two links never share a code.
- **Users can't choose their own code.**
  *Why:* custom codes need extra rules for allowed characters, taken codes and reserved words.
- **`GET /:code` accepts only exactly 7 letters or numbers. Fixed routes are registered before it.**
  *Why:* a short link can never take over one of our own addresses.
- **Route names are reserved and can never be generated as codes.**
  *Why:* a name like `metrics` has exactly 7 letters, so it looks like a valid code. A link with that code would never open.

## Creating links

- **The URL must be valid, start with `http://` or `https://`, and have at most 2,048 characters.**
  *Why:* this stops dangerous links like `javascript:alert(1)`. We don't visit the URL, because that is slow and a site can be down for a minute.
- **Links to our own shortener are refused.**
  *Why:* they can create endless redirect loops.
- **Links to other shorteners are allowed.**
  *Why:* a list of shorteners is never complete, and it would block useful links like `youtu.be`.
- **The same URL always gets a new link, even for the same user.**
  *Why:* a user can make separate links for Instagram and email and compare them. We also don't need rules for when two URLs are "the same".
- **Links never expire.**
  *Why:* it keeps stage 1 small.

## Redirects

- **We answer with 302 and `Cache-Control: no-store`.**
  *Why:* the browser asks our server on every visit, so we count repeat visits and deleted links stop working. The cost is more requests.
- **Anyone can open a short link.**
  *Why:* visitors don't have accounts.

## Accounts and login

- **Users register with email and password.** We don't verify emails.
  *Why:* it's enough for stage 1, and we don't have to send emails.
- **Emails are saved in lowercase with a unique index.**
  *Why:* `Ana@x.com` and `ana@x.com` are the same account.
- **Passwords have 8 to 128 characters and are hashed with argon2id.**
  *Why:* we never store the password itself. argon2id is OWASP's first choice, and bcrypt ignores everything after 72 bytes.
- **A wrong email and a wrong password give the same 401 error.**
  *Why:* the login error doesn't show which emails have accounts.
- **Login returns one JWT that expires after 1 hour.**
  *Why:* it's the smallest option. The server can't cancel a token early, so we keep its life short.
- **The token contains only the user ID and the standard dates.**
  *Why:* anyone who has a JWT can read what's inside.
- **`JWT_SECRET` must have at least 32 characters, or the app refuses to start.**
  *Why:* it must never run with a missing or weak secret. Someone who guesses the secret can make their own tokens.
- **Register and login allow 10 requests per minute from one IP address, then return 429.**
  *Why:* it slows down password guessing, and each try costs our server slow argon2 work. Redirects have no limit, so the stage 2 load test works. Counters stay in memory and reset on restart. The IP is not saved to the database.

**Known limit:** register returns 409 for an email that is already used, so it can show that an email has an account.

## Ownership

- **Only logged-in users can create links, and every link has one owner.**
  *Why:* one simple rule is easier to build and test, and strangers can't fill the database.
- **Another user's link gives a 404 with the same body as a link that doesn't exist.**
  *Why:* the owner check is part of the query, so it can't be forgotten.
- **Stats and delete always put `code` and `ownerId` in the same database query.**
  *Why:* another user's link is simply "not found", so the check can't be forgotten halfway.

Tickets 1, 2 and 5 come before login, so creating links is open to everyone until ticket 4. In ticket 4 the owner becomes required, and the old test links are cleared from the local database **after asking first**.

## Listing links

- **The list has page numbers: `?page=2&limit=20`.** 20 links by default, 100 at most, newest first, with the total number of links.
  *Why:* returning everything gets slow, and page numbers are easy to test by hand. If a link is created while you change pages, one link can appear twice.
- **Each item has the code, short URL, long URL and creation date.** There is no click count.
  *Why:* click counts are in the stats endpoint.

## Deleting links

- **We soft delete: the link stays in the database with a `deletedAt` date.**
  *Why:* we can recover from mistakes, and old visitors never land on someone else's site.
- **The unique index covers all codes, including deleted ones.**
  *Why:* a deleted code is never used again.
- **Deleting is one update that matches `code`, `ownerId` and `deletedAt: null`.** A second delete gives 404.
  *Why:* the check and the change happen in one step.
- **Every link query lives in `LinksService`.**
  *Why:* the filter for deleted links stays in one place.

## Clicks

- **Each click saves the link, the time, the referrer site name and the user agent.**
  *Why:* we can't go back and collect data we didn't save.
- **Referrer and user agent are optional and cut at 512 characters.**
  *Why:* browsers don't always send them, and the visitor controls what they contain.
- **For the referrer we save only the site name, like `google.com`.**
  *Why:* full addresses can contain private information.
- **We don't save the IP address.**
  *Why:* it's personal data in many countries.
- **We save the click first, then redirect.**
  *Why:* it's simple and easy to test. It adds a little time to each redirect, which we measure in stage 2 and improve in stage 4.
- **If saving the click fails, we log the error with the link code and still send the 302.**
  *Why:* the visitor should always reach the page.
- **We wait at most 1 second for the save, then treat it as failed and redirect.**
  *Why:* a database that hangs must not hold the visitor. The click can still be saved later, so the log can report a click that does exist.
- **Every `GET` visit counts as a click. `HEAD` requests redirect but don't count.**
  *Why:* `HEAD` asks only for headers, so nobody is opening the page.

**Known limit:** link previews and bots count as clicks, so the numbers can be higher than the number of real visitors.

## Stats

- **Stats show the total clicks and the clicks per day for the last 30 days.** Days are in UTC, and empty days show 0.
  *Why:* this answers "how many?" and "when?".
- **We count from the click records each time.**
  *Why:* a separate counter could become wrong.

## Errors

We use Nest's standard format:

```json
{ "statusCode": 404, "message": "Link not found", "error": "Not Found" }
```

*Why:* Nest already does it, and the status code plus the message is enough for now.

| Status | When |
|---|---|
| 400 | Bad input. The message says which field is wrong. |
| 401 | Missing, invalid or expired token, or wrong login |
| 404 | The link doesn't exist, is deleted, or belongs to someone else |
| 409 | The email is already registered |
| 429 | Too many register or login requests |
| 500 | Unexpected problem. Details go only to our log, never to the user. |

## Settings

These are new env variables. Real values go in `.env`, which is never committed.

| Name | Used for |
|---|---|
| `JWT_SECRET` | Signing tokens. At least 32 characters, or the app won't start. |
| `BASE_URL` | Building short URLs and detecting links to our own shortener |

## Tests

**Asked for in the interview**
- [ ] User B gets 404 on user A's link for stats and for delete, and the link still works afterwards.
- [ ] After deleting, the redirect, list, stats and a second delete all treat the link as gone.
- [ ] When saving a click throws an error, the visitor still gets the 302.
- [ ] The same URL sent twice gives two different codes.

**Needed to prove the other rules**
- [ ] If a code already exists, a new one is tried.
- [ ] A reserved name like `metrics` is never used as a code.
- [ ] `GET /:code` refuses anything that isn't exactly 7 letters or numbers.
- [ ] Invalid URLs, other protocols, URLs that are too long and links to ourselves give 400.
- [ ] The redirect is a 302 with `Cache-Control: no-store`.
- [ ] A wrong email and a wrong password give the same 401.
- [ ] The same email in different upper and lower case gives 409.
- [ ] Passwords with 7 or 129 characters give 400.
- [ ] An email or password sent as an object, like `{"$ne": null}`, gives 400.
- [ ] Creating, listing, deleting and stats give 401 without a valid token, or with an expired one.
- [ ] The token contains only the user ID and the standard dates.
- [ ] The app doesn't start without `JWT_SECRET`, or when it has fewer than 32 characters.
- [ ] Request 11 within a minute to register or login gives 429.
- [ ] The list shows only my links, newest first, and never more than 100 per page.
- [ ] A click saves only the referrer's site name, cuts long values, and works when both fields are missing.
- [ ] `HEAD` redirects but doesn't add a click.
- [ ] Stats show 30 days in UTC, with 0 for empty days.

## Ask first

- Adding any package, including the ones for argon2 and rate limiting (ticket 3)
- Clearing old test links (ticket 4)

## Later list

**Links**
- Custom codes
- Links without an account
- Optional link labels
- Restoring deleted links
- Permanently removing old data
- Idempotency keys for accidental double requests
- Cursor pagination

**Login**
- Refresh tokens
- Logout
- Password reset

**Clicks and stats**
- Filter bots
- Country and unique visitors
- Top referrers and browsers
- Custom date ranges
- Click queue (stage 4)

**Errors**
- Our own error codes, like `LINK_NOT_FOUND`
