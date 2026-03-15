# Low Ticket Factory

A Brazilian Portuguese SaaS application that analyzes YouTube videos using AI to generate 10 low-ticket digital product ideas (R$17–R$47), and generates full Portuguese sales pages for each idea.

## Architecture

### Monorepo Structure (pnpm workspaces)

```
artifacts/
  low-ticket-factory/    # React + Vite frontend (port from $PORT)
  api-server/            # Express API server (port 8080)
  mockup-sandbox/        # Design component sandbox

lib/
  db/                    # Drizzle ORM + PostgreSQL schema
  api-zod/               # Generated Zod schemas (from OpenAPI spec)
  api-client-react/      # Generated React Query hooks
  api-spec/              # OpenAPI 3.1 specification
  replit-auth-web/       # Replit OIDC auth for the web frontend
```

### Key Technologies
- **Frontend**: React 18 + Vite, Wouter routing, TanStack Query, Tailwind CSS v4, Framer Motion
- **Backend**: Express v5, TypeScript, tsx for dev
- **Database**: PostgreSQL via Drizzle ORM
- **Auth**: Replit OIDC (openid-client v6) with session cookies
- **AI**: OpenAI gpt-5.2 via Replit AI Integrations proxy
- **API Contract**: OpenAPI 3.1 → Zod schemas + React Query hooks (via orval codegen)

## Database Schema

- `users` — Replit user profiles (id, email, firstName, lastName, profileImageUrl)
- `sessions` — server-side session storage (sid, sess, expire)
- `analyses` — YouTube video analyses (videoId, videoTitle, channelName, viewCount, likeCount, commentCount, publishedAt, description, thumbnailUrl, potentialScore JSONB, productIdeas JSONB)

## App Flow

1. **Landing page** — unauthenticated, shows value proposition, CTA to login
2. **Dashboard** — paste YouTube URL → "Analisar" → AI fetches video data + generates 10 product ideas
3. **Analysis page** — shows video info, potential score (S/A/B/C), grid of 10 product idea cards
4. **Sales page modal** — click "Gerar Página de Vendas" → AI generates full copywritten Portuguese sales page

## Environment Variables Required

- `DATABASE_URL` — PostgreSQL connection (auto-provisioned)
- `AI_INTEGRATIONS_OPENAI_API_KEY` — OpenAI via Replit AI (auto-provisioned)
- `AI_INTEGRATIONS_OPENAI_BASE_URL` — OpenAI proxy URL (auto-provisioned)
- `REPL_ID` — Replit app ID for OIDC (auto-provisioned)
- `SESSION_SECRET` — session cookie signing (auto-provisioned)
- **`YOUTUBE_API_KEY`** — YouTube Data API v3 key (USER MUST SET THIS)

## API Endpoints

All under `/api`:

- `GET /healthz` — health check
- `GET /auth/user` — get current user
- `GET /login` — start OIDC login flow
- `GET /callback` — OIDC callback
- `GET /logout` — logout and clear session
- `POST /analysis/analyze` — analyze YouTube video (auth required)
- `GET /analysis/history` — get user's analysis history (auth required)
- `GET /analysis/:id` — get specific analysis (auth required)
- `POST /analysis/:id/sales-page` — generate sales page for a product (auth required)

## API Proxy Configuration

The frontend proxies `/api/*` to `http://localhost:8080` via Vite dev server config.

## Code Generation

To regenerate API client after OpenAPI spec changes:
```bash
pnpm --filter @workspace/api-zod run generate
pnpm --filter @workspace/api-client-react run generate
```
