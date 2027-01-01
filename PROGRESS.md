# URL Shortener: Progress

How to use this file:
- Do one box at a time. Tick it only after you SAW the check work.
- New chat or new session? Start with: "Read PROGRESS.md and continue from the next unticked box in the Order of work."
- If a new step comes up, add it here so nobody forgets it.

Terminals (2 total):
- Terminal 1: Claude Code (writes code; the reviewer runs inside it too)
- Terminal 2: yours (runs the app, curl, git)

---

## Order of work

The boxes below are grouped by topic. Do them in this order:

Already built: tickets 1, 2 and 5, and the stage 2 load test.

1. Stage 3: Redis cache
2. Stage 3b: 2-3 copies of the app behind Nginx
3. Stage 4: BullMQ for clicks
4. Tickets 3, 4, 6, 7 and section F
5. Stage 4b: Kafka (a small version), then stage 5: ClickHouse
6. Stages 6 and 7
7. Stage 8: put it online

After stages 3, 3b and 4, run the same k6 test with 50 visitors and add the result to `docs/load-tests.md`.

Safety rules:
- The GitHub repo is public, so never commit secrets. Real values go only in `.env`.
- Until tickets 3 and 4 are done, the app stays on `127.0.0.1` and is never deployed. Until then, anyone who can reach it can create links.

---

## Stage 1: Working app (NestJS + MongoDB + Docker)

### A. Check the tools
- [x] A1. Node, npm, git, Docker and Claude Code are installed
- [x] A2. Docker is running
- [x] A3. Global `~/.claude/CLAUDE.md` is saved
- [x] A4. `~/.claude/agents/reviewer.md` is saved

### B. Create the project
- [x] B1. Create the NestJS project folder
- [x] B2. Open it in the editor and open 2 terminals
- [x] B3. Run the empty app. Check: "Hello World!" in the browser
- [x] B4. Copy this file into the project folder
- [x] B5. Start MongoDB with Docker Compose. Check: container is running
- [x] B6. Create `.env`. Check: git ignores it
- [x] B7. First commit
- [x] B8. Create the GitHub repo and push

### C. Prepare Claude Code
- [x] C1. Start Claude Code in Terminal 1
- [x] C2. Write the project `CLAUDE.md` (stack, folders, commands)
- [x] C3. Check that it loaded: ask "What are my rules for this project?"
- [x] C4. Commit

### D. Plan
- [x] D1. Interview: Claude asks questions, I answer
- [x] D2. Save the result as `docs/spec.md`
- [x] D3. Read the spec myself and fix what's wrong
- [x] D4. Split it into tickets in `docs/tickets/`
- [x] D5. Commit

### E. Build (repeat the ticket loop for each one)
- [x] Ticket 1. Create a short link and redirect
- [x] Ticket 2. Validate URLs and return clear errors
- [x] Ticket 5. Save every click

**Now do stages 3, 3b and 4, then come back here.**

- [ ] Ticket 3. Register and log in
  - [ ] REMINDER: before committing, open a NEW Claude Code session in Terminal 2 and type: "Review my uncommitted changes against the ticket 3 file. Only report problems, don't edit anything."
- [ ] Ticket 4. Links belong to users (list, delete, ownership check)
  - [ ] REMINDER: before committing, open a NEW Claude Code session in Terminal 2 and type: "Review my uncommitted changes against the ticket 4 file. Only report problems, don't edit anything."
- [ ] Ticket 6. Stats endpoint
- [ ] Ticket 7. Dockerfile and README

(The interview in D may change this list. Update it then.)

### F. Finish stage 1
- [ ] F1. Test the whole app by hand, start to end
- [ ] F2. Security review
- [ ] F3. Explain the main decisions in my own words, without looking
- [ ] F4. Push and tag `stage-1`
- [ ] Quiz: ask my mentor chat for 5 questions

---

## The ticket loop (every ticket, same order)

1. `/clear` in Terminal 1 for a fresh session
2. Claude does these without stopping in between:
   - Create a git branch for the ticket
   - Read the ticket and save the plan in it
   - Build it, writing each test before its code
   - Run the reviewer and fix the real problems
   - Run the tests again
   - Commit, push the branch and open a PR with `gh`. The PR description is short: what changed, why, and how it was tested
3. Claude stops to ask only for: new packages, deleting data, security decisions, or anything not in the spec
4. Claude ends with at most 10 lines: what changed, what the reviewer found, what was fixed or skipped, and how I can try it
5. I test it myself in Terminal 2
6. I read the diff on GitHub. If I don't understand something, I ask
7. Claude never merges until I say so
8. Tick the box here
9. Write 2-3 lines below in Notes: what I learned

---

## Later stages (details added when we get there)

### Stage 2: Load test with k6
- [x] Load test with k6. Save the "before" numbers
- [x] I write the most important function by hand, Claude reviews it
- [x] Quiz: ask my mentor chat for 5 questions

### Stage 3: Redis cache
Decisions:
- Store the link id and the URL. The click needs the id, and the redirect needs the URL.
- Each entry lives for 1 hour (TTL).
- If Redis is down, use MongoDB.

Steps:
- [ ] Redis cache
- [ ] I write the cache-aside function by hand, Claude reviews it
- [ ] k6 with 50 visitors. Add the result to `docs/load-tests.md` and compare with stage 2
- [ ] Quiz: ask my mentor chat for 5 questions

### Stage 3b: More copies of the app
- [ ] 2-3 copies of the app behind Nginx
- [ ] k6 with 50 visitors. Add the result to `docs/load-tests.md` and compare with stage 3
- [ ] Quiz: ask my mentor chat for 5 questions

### Stage 4: Queue for clicks
- [ ] BullMQ
- [ ] I write the most important function by hand, Claude reviews it
- [ ] k6 with 50 visitors. Add the result to `docs/load-tests.md` and compare with stage 3b
- [ ] Quiz: ask my mentor chat for 5 questions

**Before stage 4b: finish tickets 3, 4, 6, 7 and section F.**

### Stage 4b: Kafka
- [ ] Kafka, a small version
- [ ] Quiz: ask my mentor chat for 5 questions

### Stage 5: ClickHouse
- [ ] ClickHouse for analytics
- [ ] Quiz: ask my mentor chat for 5 questions

### Stage 6: Monitoring
- [ ] Prometheus + Grafana
- [ ] Quiz: ask my mentor chat for 5 questions

### Stage 7: CI
- [ ] GitHub Actions
- [ ] Quiz: ask my mentor chat for 5 questions

### Stage 8: Put it online (AWS basics)
Decisions:
- One Lightsail server with 2 GB of memory (about $12 a month).
- Don't create the AWS account before this stage, because the free credits expire.

Steps:
- [ ] Create the AWS account on the free plan and set a billing alert first
- [ ] Run the app on the server with HTTPS
- [ ] Keep secrets out of the code, and keep the databases closed to the internet
- [ ] Back up MongoDB and test restoring it
- [ ] Save screenshots and write the deploy steps in the README
- [ ] Delete the server when I'm finished, because a stopped server still costs money
- [ ] Quiz: ask my mentor chat for 5 questions

---

## Notes (what I learned)

### Ticket 1
- Duplicate codes: `unique: true` of MongoDB refuses to have the same code twice. Attempts are allowed up to 5 times.
- Race condition: two requests check at the same moment, both think the code is free, and both save it. So we save first and don't check.

### Stage 2
-So to summarize, we ran `k6`, and the max limit of redirects was around 5200. The bottleneck here is our node is running only in only one core of our cpu. To increase the limit, we can distribute the task to more librarians ie cores. How do we do it? I guess we'll find out later. 