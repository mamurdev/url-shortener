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

## Plan
Agreed before coding.

**Request flow**
- `POST /links` → check the body → refuse links to ourselves → save it as before
- Bad input stops at the first problem and returns 400:

```json
{ "statusCode": 400, "message": ["url: must start with http:// or https://"], "error": "Bad Request" }
```

`message` is a list because Nest's validation pipe returns it that way.

**Files**

| File | Change |
|---|---|
| `src/links/create-link.schema.ts` (new) | The rules for the request body, and the check for our own host |
| `src/links/create-link.schema.spec.ts` (new) | Fast tests for the rules, without a database |
| `src/links/links.controller.ts` | Uses the schema and refuses links to our own shortener |
| `src/app.module.ts` | Turns on Nest's `StandardSchemaValidationPipe` for the whole app |
| `test/links.e2e-spec.ts` | Real requests: 201, 400 and 500 |
| `package.json`, `package-lock.json` | Adds `zod` |

**Interface**

```ts
const createLinkSchema; // checks { url: string }
function isSameHost(url: string, baseUrl: string): boolean;
```

**How we validate, and why**
1. **Zod 4 with Nest's `StandardSchemaValidationPipe`.** Nest supports it directly, and Zod has no dependencies of its own. Tickets 3 and 4 need validation too (emails, passwords, page numbers).
2. **The pipe is registered in `AppModule`, not in `main.ts`.** The tests don't run `main.ts`, so they would miss it there.
3. **The text must really start with `http://` or `https://`, in any case.** Node also accepts `https:example.com`, but a browser can read that as a path on our own site.
4. **Spaces and line breaks are refused.** Node silently removes some of them, so we would check one URL and save another.
5. **The URL is saved exactly as it was sent.** We check it but don't rewrite it.
6. **"Our own shortener" means the same host and port as `BASE_URL`.** `http://LOCALHOST:3000/x` is refused. `http://localhost:4000` is allowed, because it's a different app. `http` and `https` count as the same site.
7. **The own-host check runs in the controller, after the schema.** `BASE_URL` is only known when the app starts.
8. **No new code for 500 errors.** Nest already hides the details and logs them. A test proves both.

**Test order**
Each test is written before its code. Steps 1 and 8 may pass right away, because they protect behaviour we already have.
1. Normal `http` and `https` URLs work.
2. A missing body, a missing URL, an empty one and a number give 400, and the message names `url`.
3. `not a url` and a URL with a space or line break give 400.
4. `javascript:alert(1)`, `ftp://example.com` and `https:example.com` give 400.
5. 2,048 characters works and 2,049 gives 400.
6. `isSameHost`: same host, capital letters, other port, other site.
7. `POST /links` with a link to our own shortener gives 400, also in capital letters.
8. An unexpected error gives 500 without details, and the details are in our log.

**Before testing by hand:** restart the app after `zod` is installed. No migration and no new env variable.
