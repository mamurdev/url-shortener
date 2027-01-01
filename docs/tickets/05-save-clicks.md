# Ticket 5: Save every click

**Goal:** every visit to a short link is saved, and a problem with saving never stops the visitor.
**Spec:** [Clicks](../spec.md#clicks)
**Needs:** ticket 2

## What to build
- `GET /:code` saves a click, then sends the 302.
- A click has the link, the time, the referrer site name and the user agent.
- Referrer and user agent are optional and cut at 512 characters.
- From the referrer we save only the site name, like `google.com`. If we can't read it, we leave it empty.
- We never save the IP address.
- If saving fails, we log the error with the link code and still send the 302.
- `HEAD /:code` redirects but doesn't save a click.
- An index on link and time, ready for the stats in ticket 6.

## Tests
- [ ] One visit saves one click with the right link and time.
- [ ] `https://google.com/search?q=secret` is saved as `google.com`.
- [ ] A visit with no referrer and no user agent works and is saved.
- [ ] A broken referrer still redirects, and the referrer is left empty.
- [ ] A user agent with 600 characters is saved with 512.
- [ ] When saving throws an error, the visitor still gets the 302, and the log has the link code.
- [ ] `HEAD` gives a 302 and saves nothing.
- [ ] Unknown codes give 404 and save nothing.
- [ ] The saved click has no IP address.

## How to check by hand
There is no stats endpoint yet, so look at the click in MongoDB.

## Not in this ticket
Reading the numbers (ticket 6). A queue (stage 4). Filtering bots.

## Plan

**Request flow**
- `GET /:code` → find the link → save the click → 302
- `HEAD /:code` → find the link → 302

**Files**

| File | Change |
|---|---|
| `src/clicks/click.schema.ts` (new) | The click record and its index |
| `src/clicks/clicks.service.ts` (new) | Cleans the values, saves the click, logs a failure |
| `src/clicks/clicks.service.spec.ts` (new) | Fast tests for reading the site name, without a database |
| `src/clicks/clicks.module.ts` (new) | Gives `ClicksService` to other modules |
| `src/links/link.schema.ts` | Adds the type of `_id`, which MongoDB already creates |
| `src/links/links.module.ts` | Imports `ClicksModule` |
| `src/links/redirect.controller.ts` | Saves a click on `GET`, not on `HEAD` |
| `test/clicks.e2e-spec.ts` (new) | Real visits, checked in the database |

**Interface**

```ts
class ClicksService {
  // Never throws: a failure or a timeout is logged with the link code.
  record(link: Link, visit: { referrer?: string; userAgent?: string }): Promise<void>;
}
```

**A saved click**

```
{ _id, linkId, createdAt, referrer?: "google.com", userAgent?: "Mozilla/5.0 ..." }
```

**Decisions, and why**
1. **A click points to the link's `_id`, not its code.** It's the usual way to connect records in MongoDB.
2. **`record` catches its own errors.** The redirect can't forget to do it.
3. **The time is `createdAt`, filled in by Mongoose.** Links already work this way.
4. **Only `http` and `https` referrers are read.** Android apps can send `android-app://com.example`, which is not a site name.
5. **The site name is kept as sent, in lowercase and without the port.** `www.google.com` and `google.com` stay different.
6. **One handler serves `GET` and `HEAD`.** Express sends `HEAD` to the `GET` route, so the handler checks the method before saving.
7. **The index is `linkId` then `createdAt`.** Ticket 6 asks for one link's clicks in a range of days.
8. **We wait at most 1 second for the save** (added after the review). A database that never answers counts as a failed save. The click can still be saved later, so the log can report a click that does exist.

**Test order**
Each test is written before its code. Some may pass right away, because they protect behaviour we already have.
1. One visit saves one click with the right link and time, and nothing else (no IP address).
2. The referrer is saved as a site name. A broken one is left empty.
3. A visit without both headers is saved.
4. A user agent with 600 characters is saved with 512.
5. A failed save still gives the 302, and the log has the link code.
6. A save that never finishes still gives the 302, and the log has the link code.
7. `HEAD` and unknown codes save nothing.
8. The index exists.

**Before testing by hand:** restart the app. No new package or env variable. MongoDB creates the new `clicks` collection and its index when the app starts.
