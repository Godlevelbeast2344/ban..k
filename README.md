# Space X. KB Private Bank

Ultra-Elite Digital Private Banking Platform.

## Monorepo Structure
- `/packages/web`: Next.js (static export) → Netlify
- `/packages/api`: Express + Socket.IO → Railway
- `/packages/db`: Prisma schema + seed logic
- `/packages/shared`: Shared types and validation schemas

## Deployment (Split-Plane)
### Web (Netlify)
- Build Command: `cd packages/web && npm run build`
- Publish Directory: `packages/web/out`
- Environment: `NEXT_PUBLIC_API_URL=https://api.yourbank.com`

### API (Railway)
- Dockerfile: `packages/api/Dockerfile`
- Environment: `DATABASE_URL`, `GMAIL_USER`, `GMAIL_APP_PW`, etc.

## Security Features
- **Hashing**: Argon2id
- **JWT**: ES512 (P-521 ECDSA)
- **Audit**: Immutable signed hash chain
- **Ledger**: Immutable financial records
