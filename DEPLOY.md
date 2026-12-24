# Deploying LexRay

LexRay runs as a single Node.js process: Express serves both the API and the built React app. It needs a PostgreSQL database and an Anthropic API key.

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `JWT_SECRET` | Yes | Signs session cookies. Use a random value of at least 32 characters |
| `ANTHROPIC_API_KEY` | Yes | Contract analysis and negotiation emails |
| `NODE_ENV` | Yes | Set to `production` |
| `PORT` | No | Defaults to `3000` |
| `OWNER_OPEN_ID` | No | `openId` of the user who gets the admin role |

## Render

The repository includes a [`render.yaml`](render.yaml) blueprint.

1. In Render, create a new Blueprint from this repository.
2. Fill in `DATABASE_URL`, `JWT_SECRET` and `ANTHROPIC_API_KEY` when prompted.
3. Apply the migrations once from your machine, with `DATABASE_URL` pointing to the production database: `pnpm db:push`.

## Any other host

```bash
pnpm install --frozen-lockfile
pnpm build
pnpm db:push
pnpm start
```

The app expects exactly one reverse proxy in front of it (`trust proxy` is set to `1` in `server/_core/index.ts`). Change that value if your setup differs, because rate limits depend on the client IP.
