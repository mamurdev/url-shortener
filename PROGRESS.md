# URL Shortener: Progress

How to use this file:
- Do one box at a time. Tick it only after you SAW the check work.
- New chat or new session? Start with: "Read PROGRESS.md and continue from the first unticked box."
- If a new step comes up, add it here so nobody forgets it.

Terminals (2 total):
- Terminal 1: Claude Code (writes code; the reviewer runs inside it too)
- Terminal 2: yours (runs the app, curl, git)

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
- [ ] Ticket 2. Validate URLs and return clear errors
- [ ] Ticket 3. Register and log in
  - [ ] REMINDER: before committing, open a NEW Claude Code session in Terminal 2 and type: "Review my uncommitted changes against the ticket 3 file. Only report problems, don't edit anything."
- [ ] Ticket 4. Links belong to users (list, delete, ownership check)
  - [ ] REMINDER: before committing, open a NEW Claude Code session in Terminal 2 and type: "Review my uncommitted changes against the ticket 4 file. Only report problems, don't edit anything."
- [ ] Ticket 5. Save every click
- [ ] Ticket 6. Stats endpoint
- [ ] Ticket 7. Dockerfile and README

(The interview in D may change this list. Update it then.)

### F. Finish stage 1
- [ ] F1. Test the whole app by hand, start to end
- [ ] F2. Security review
- [ ] F3. Explain the main decisions in my own words, without looking
- [ ] F4. Push and tag `stage-1`

---

## The ticket loop (every ticket, same order)

1. `/clear` in Terminal 1 for a fresh session
2. Create a git branch for the ticket
3. Ask Claude to read the ticket and tell me its plan. No code yet
4. Agree on the plan
5. Claude writes a failing test, then the code
6. Claude shows proof: test output and a real request and response
7. I test it myself in Terminal 2
8. The reviewer runs automatically. No report? Type: "run the reviewer"
9. Claude fixes the real problems. Run the tests again
10. I read the diff. If I don't understand something, I ask
11. Commit and merge
12. Tick the box here
13. Write 2-3 lines below in Notes: what I learned

---

## Later stages (details added when we get there)

- [ ] Stage 2. Load test with k6. Save the "before" numbers
- [ ] Stage 3. Redis cache. Compare with stage 2
- [ ] Stage 4. Queue for clicks: BullMQ, then Kafka
- [ ] Stage 5. ClickHouse for analytics
- [ ] Stage 6. Prometheus + Grafana
- [ ] Stage 7. GitHub Actions

---

## Notes (what I learned)

### Ticket 1
- Duplicate codes: `unique: true` of MongoDB refuses to have the same code twice. Attempts are allowed up to 5 times.
- Race condition: two requests check at the same moment, both think the code is free, and both save it. So we save first and don't check.