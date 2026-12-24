# LexRay

[![CI](https://github.com/Souzafilipe91/lexray/actions/workflows/ci.yml/badge.svg)](https://github.com/Souzafilipe91/lexray/actions/workflows/ci.yml)

AI contract auditing for small businesses in Brazil. Upload a contract as a PDF and LexRay identifies the type of document, flags risky clauses, suggests safer wording, and drafts the negotiation email. The product UI is in Brazilian Portuguese.

## What it does

- **Contract analysis:** Claude identifies the document type (lease, NDA, services agreement and so on) and picks the 3 or 4 risk categories that matter most for it, instead of using a fixed checklist.
- **Risk dashboard:** each finding has a HIGH, MEDIUM or LOW level, the original clause, an explanation, and a suggested rewrite. Missing clauses are listed too.
- **Negotiation email:** turns the findings into a formal email to the other party.
- **PDF report and history:** export any analysis, or come back to it later.
- **Account deletion:** users can erase their account and all of their analyses.

## How it works

```
PDF upload -> text extraction (in memory) -> Claude -> structured JSON -> PostgreSQL -> dashboard / PDF / email
```

1. The browser sends the PDF through a typed tRPC mutation.
2. The server extracts the text in memory. The original file is never written to disk or to the database.
3. Claude returns the analysis as JSON. The server computes the overall risk in code, not in the prompt.
4. The result is stored under the user's ID, and every analysis query filters by that ID.

## Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Tailwind CSS 4, shadcn/ui |
| API | Node.js, Express, tRPC 11, Zod |
| AI | Claude via the Anthropic SDK |
| Database | PostgreSQL, Drizzle ORM |
| Auth | Email and password (bcrypt), signed JWT in an HTTP-only cookie |
| Security | Helmet headers and CSP, rate limits per IP |
| Tests and CI | Vitest, GitHub Actions (type check, tests, build) |

## Run it locally

You need Node.js 22+, pnpm, a PostgreSQL database, and an Anthropic API key.

```bash
git clone https://github.com/Souzafilipe91/lexray.git
cd lexray
pnpm install
cp .env.example .env   # set DATABASE_URL, JWT_SECRET and ANTHROPIC_API_KEY
pnpm db:push           # apply the database migrations
pnpm dev               # http://localhost:3000
```

| Command | Purpose |
|---|---|
| `pnpm check` | Type check |
| `pnpm test` | Run the tests (no API key needed, external calls are mocked) |
| `pnpm build` | Production build |

## Project layout

```
client/    React app
server/    tRPC routers, contract analysis, PDF extraction and reports
shared/    Types used by both sides
drizzle/   Database schema and migrations
```

See [DEPLOY.md](DEPLOY.md) for deployment.

## Limitations

- Scanned PDFs are not supported yet, because there is no OCR step.
- The full contract text is sent to the model in a single request, so very long contracts are bounded by its context window.
- LexRay supports business decisions. It does not replace a lawyer.

Built by [Filipe Souza](https://www.linkedin.com/in/filipe-pimenta-souza).
