# Rules for every coding agent (Codex, Antigravity, Cursor)

Read `PLAN.md` fully before you touch anything. It is the single source of truth.
If PLAN.md and your own idea disagree, PLAN.md wins. If PLAN.md is unclear, stop and ask the human. Do not guess.

## 1. Stay in your lane
- You only edit the files your laptop and your role own (PLAN.md §5). Every other file is read-only for you.
- Never edit: `PLAN.md`, `AGENTS.md`, `README.md`, `research.md`, `.gitignore`, `.env.example`. Only the lead changes these.
- Never rename, move or delete files. Never create new files unless PLAN.md lists them.
- Two agents never edit the same file at the same time. If you need a change in a file you don't own, write the request in chat for the human and keep going.

## 2. The contract is locked
- API paths, JSON shapes, spot ids, destination ids and status values are fixed in PLAN.md §6. Use them exactly.
- Status is always one of: `"blocked"`, `"one-way"`, `"open"`. Answer state is one of: `"blocked"`, `"one-way"`, `"clear"`.
- Need a contract change? Ask the human to ask the lead. Do not change it yourself.

## 3. Keep it simple
- Plain HTML, CSS and JavaScript. No React, Vue, Svelte, Tailwind, Bootstrap, jQuery, TypeScript or build step.
- No npm packages. No `package.json`. The server uses only Node's built-in modules and `fetch`.
- The only outside library is Leaflet 1.9.4 from unpkg (frontend only).
- No Supabase, Firebase or any database. Reports live in `reports.json` on the server.
- Don't add features PLAN.md doesn't list. No dark-mode toggle, login, settings, animations or "nice to have" extras.
- Small functions, clear names, early returns. Code that a Grade XI student can read top to bottom.

## 4. Comments: almost none
- Default is no comment. Names should explain the code.
- Only comment a *why* the code can't show. One line, lowercase, written the way we'd text each other. Examples:
  - `// never guess the place fr, unverified stays off the map`
  - `// ai flopped so keywords carry the team`
  - `// 6h old news is basically fake news here`
- Banned: JSDoc blocks, banner/section comments, `// Function to ...`, `// TODO: implement`, explaining what a line does, emojis.

## 5. Never commit these
- `.env` or any API key, token or password, anywhere, ever (not in code, not in comments, not in commit messages).
- `reports.json`, `node_modules/`, `.DS_Store`, `Thumbs.db`, editor folders (`.vscode/`, `.idea/`, `.cursor/`), logs, zip files, screenshots.
- Files outside your lane.

## 6. Git
- Work on your laptop's branch only: `frontend` or `backend`. Never commit to `main` directly. Never force-push.
- Stage files by exact name: `git add server.js match.js`. Never `git add .`, `git add -A` or `git commit -a`.
- Before every commit run `git status` and `git diff --cached --name-only`. Every listed file must be in your lane.
- Commit messages: short, lowercase, like a human typed them. `backend: extract endpoint works`, `frontend: traveller answer card`.
  No "Co-authored-by", no "Generated with", no AI tool names in messages.
- Agents commit. Humans push.

## 7. Before you say "done"
- Backend: `node test.js` passes, and `node --env-file=.env server.js` starts without errors.
- Frontend: open the page through the running server (`http://localhost:3000`), check the browser console for zero errors, and check it at phone width (360px).
- Say what you did, what you skipped, and anything that's broken. Never claim something works if you didn't run it.
