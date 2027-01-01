# Ticket 6: Stats endpoint

**Goal:** I can see how many clicks my link got, and on which days.
**Spec:** [Stats](../spec.md#stats), [Ownership](../spec.md#ownership)
**Needs:** tickets 4 and 5

## What to build
- `GET /links/:code/stats` needs a token and returns:

  ```json
  { "totalClicks": 12, "clicksPerDay": [{ "date": "2027-01-01", "count": 3 }] }
  ```

- `totalClicks` counts all clicks, also those older than 30 days.
- `clicksPerDay` has exactly 30 days in UTC, today included, oldest first. Empty days show 0.
- We count from the click records with a MongoDB aggregation, not a separate counter.
- The link is found with `code` and `ownerId` in the same query, and deleted links are skipped.

## Tests
- [ ] A new link shows a total of 0 and 30 days with 0.
- [ ] Clicks on different days are counted on the right days.
- [ ] A click at 23:59 UTC and one at 00:00 UTC are on different days.
- [ ] A click from 40 days ago is in the total but not in the days.
- [ ] Clicks on another link are not counted.
- [ ] Without a valid token, stats give 401.
- [ ] User B gets 404 for user A's link. The body is the same as for a missing link, and the link still works.
- [ ] Stats for a deleted link give 404.

## Before committing
- Do a security review as well as the normal review, because this is user data.

## Not in this ticket
Top referrers, browsers, countries, unique visitors and custom date ranges.
