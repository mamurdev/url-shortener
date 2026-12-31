# Ticket 2: Validate URLs and return clear errors

**Goal:** bad URLs are refused with a message that says what is wrong.
**Spec:** [Creating links](../spec.md#creating-links), [Errors](../spec.md#errors)
**Needs:** ticket 1

## What to build
- `POST /links` accepts only a valid `http` or `https` URL with at most 2,048 characters.
- It refuses links to our own shortener, using the host in `BASE_URL`. Upper and lower case count as the same host.
- Bad input returns 400 in Nest's standard format, and the message names the field.
- Unexpected errors return 500 without details. The details go only to our log.

## Tests
- [ ] A normal `http` and a normal `https` URL work.
- [ ] A missing URL, an empty one, a number and `not a url` give 400.
- [ ] `javascript:alert(1)` and `ftp://example.com` give 400.
- [ ] 2,048 characters works and 2,049 gives 400.
- [ ] A link to our own shortener gives 400, also in capital letters.
- [ ] The 400 message names the `url` field.
- [ ] An unexpected error gives 500 and shows no internal details.

## Ask or tell me first
- Ask before adding a validation package, such as Zod.

## Not in this ticket
Visiting the URL to see if it exists. Blocking private addresses like `192.168.x.x`.
