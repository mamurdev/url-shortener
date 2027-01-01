# Ticket 4: Links belong to users

**Goal:** I must log in to create links, and I can list and delete only my own.
**Spec:** [Ownership](../spec.md#ownership), [Listing links](../spec.md#listing-links), [Deleting links](../spec.md#deleting-links)
**Needs:** ticket 3, ticket 5 (clicks) and stage 3 (Redis)

## What to build
- `POST /links` needs a token. Every link has a required `ownerId`, taken from the token and never from the request body.
- `GET /links?page=1&limit=20` returns `{ items, total, page, limit }` with only my links, newest first. 20 by default, 100 at most.
- Each item has `code`, `shortUrl`, `url` and `createdAt`.
- `DELETE /links/:code` returns 204. It is one update that matches `code`, `ownerId` and `deletedAt: null`, and it sets `deletedAt`.
- Deleting a link also removes it from the Redis cache, so the redirect stops working right away.
- The redirect and the list skip deleted links. The unique index still covers deleted codes.
- `GET /:code` stays open to everyone.

## Tests
- [ ] Creating, listing and deleting give 401 without a valid token.
- [ ] An `ownerId` in the request body can't change the owner.
- [ ] User B's list doesn't show user A's links.
- [ ] User B gets 404 when deleting user A's link. The body is the same as for a missing link, and the link still works.
- [ ] After deleting, the redirect gives 404, the link is gone from the list and the total, and a second delete gives 404.
- [ ] A link that is already in the Redis cache gives 404 right after it is deleted.
- [ ] Opening a deleted code gives 404 and saves no click.
- [ ] A deleted code is never used again.
- [ ] The list is newest first, and page 2 continues after page 1.
- [ ] Limit 100 works. Limit 101, limit 0, page 0 and `page=abc` give 400.

## Ask or tell me first
- **Ask before clearing the old test links** from the local database. Show me how many there are first.

## Before committing
- Do a security review as well as the normal review.
- Follow the REMINDER for this ticket in `PROGRESS.md`.

## Not in this ticket
Ownership for stats (ticket 6). Restoring links. Cursor pagination.
