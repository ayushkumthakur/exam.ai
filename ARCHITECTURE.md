# Architecture

## Runtime and request flow
- `server.js`: zero-dependency Node.js HTTP server, route definitions, auth/session checks, rate limits, request parsing, compression, and static-file delivery.
- `db.js`: SQLite connection, schema creation, indexes, and additive schema initialization. Production data lives under `DATA_DIR`.
- `ai.js`, `ai-metrics.js`: provider selection, AI request handling, fallback, and usage metrics.
- `public/index.html`: shell and ordered browser script/style loading.
- `public/api-client.js`: shared same-origin fetch transport, timeouts, JSON/error normalization, and in-flight mutation coalescing. Authentication uses the existing HttpOnly `sid` cookie; browser code must not read or store the session token.
- `public/app.js`: primary UI, routing, practice, mock tests, auth and results.
- `public/app2.js`: tutor, current affairs, progress, profile, library, and admin UI.
- `public/*.css`: presentation-only styles; `public/sw.js` caches the static shell only and deliberately bypasses `/api/*`.
- `data/` and `content/`: exam catalog, question banks, verified-source audits, and imported question content. Treat question-bank edits as content changes requiring answer/source verification.
- `tests/`: unit, policy, regression, and isolated end-to-end smoke tests. `scripts/`: local validation helpers.

## Configuration
Set variables in the host environment or local shell; never commit values:
`PORT`, `NODE_ENV`, `DATA_DIR`, `TZ_OFFSET_MIN`, `APP_SECRET`, `AI_PROVIDER`, `GEMINI_API_KEY`, `GEMINI_API_KEY_2`, `GEMINI_API_KEY_3`, `GEMINI_MODEL`, `GROQ_API_KEY`, `GROQ_API_KEY_2`, `GROQ_MODEL`, `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL`, `ADMIN_EMAILS`, `ADMIN_SETUP_KEY`, `PASSWORD_RESET_KEY`, `DB_BACKUP_KEEP`, `AI_MIN_REFRESH_GAP_MS`, `BACKUP_S3_BUCKET`, `BACKUP_S3_ACCESS_KEY_ID`, `BACKUP_S3_SECRET_ACCESS_KEY`, `BACKUP_S3_ENDPOINT`, `BACKUP_S3_REGION`, `BACKUP_S3_PREFIX`, `BACKUP_S3_TIMEOUT_MS`, `RESEND_API_KEY`, and `MAIL_FROM` (where configured).

## Local setup
1. Install Node.js 22 or newer (built-in `node:sqlite` is required).
2. Clone the repository and enter its root directory.
3. Set optional environment variables in your shell; use a disposable `DATA_DIR` for local testing.
4. Run `npm run lint`, `npm run build`, and `npm test`.
5. Start with `npm start`; open `http://localhost:3000`.

There is no bundler and no runtime npm dependency install is needed.

## Adding an exam safely
1. Add the exam to `data/catalog.js` with a stable ID, name, category, pattern, and syllabus. Do not repurpose an existing ID.
2. Check section/question counts, marking, duration, syllabus topics, and timed-section metadata against the current official notification.
3. Add questions only to the appropriate bank/import path. Verify every answer and explanation against an authoritative source; verified PYQs also require question-paper and answer-key provenance, reviewer notes, and recorded verification.
4. Add focused tests for catalog visibility, exam-fit rules, question counts, and mock blueprint behavior.
5. Run `npm run lint`, `npm run build`, and `npm test`; inspect the UI at 360px, 390px, 430px, tablet, and desktop widths.
6. Open a PR and wait for CI. Do not deploy a schema/content change directly to production without reviewing the diff and backup posture.

## Reliability notes
- Mutating requests are coalesced in-flight in the browser. Mock submission is protected by the server's atomic active-to-submitted status transition; signup is protected by the unique email constraint. Demo submission is stateless and does not create student records.
- Active mock state is server-saved through the existing autosave API; local recovery is a best-effort fallback for failed/offline saves. Timed deadlines are always calculated by the server.
- Demo quiz state is stored in `sessionStorage` only, scoped to the browser tab/session, and removed after results or reset.
- Wrong-question reports are stored separately from answer history. The user reference is nullable and set null on account deletion.
