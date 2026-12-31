# Ticket 5: Save every click

**Goal:** every visit to a short link is saved, and a problem with saving never stops the visitor.
**Spec:** [Clicks](../spec.md#clicks)
**Needs:** ticket 4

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
- [ ] Unknown and deleted codes give 404 and save nothing.
- [ ] The saved click has no IP address.

## How to check by hand
There is no stats endpoint yet, so look at the click in MongoDB.

## Not in this ticket
Reading the numbers (ticket 6). A queue (stage 4). Filtering bots.
