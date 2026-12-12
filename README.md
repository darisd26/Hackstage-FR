# OVRlap · HACKSTAGE 2026

Potrivire între branduri și creatori de conținut. Echipa: Daris (căpitan) și Andrei.

- `CLAUDE.md`: regulile pentru Claude Code.
- `.claude/agents/`: agenții de codare.
- `anexe/`: sursele de adevăr (produsul, contractul, datele, scorul).
- `build-plan/`: programul zilei și prompturile, câte un folder pentru fiecare.

Toate datele despre branduri și creatori sunt fictive, pentru demo.

## Pornire

Stack: Next.js (App Router) + TypeScript, PostgreSQL + Drizzle, worker Node separat, SSE. Node 22.

```bash
npm install
cp .env.example .env.local   # completezi valorile local, nu le comiți
npm run dev                  # aplicația pe http://localhost:3000
npm run worker:dev           # worker-ul, în alt terminal
npm run verify               # tipuri + teste + build
```

Sănătate: `GET /api/health`. Pe VPS: `npm ci && npm run db:migrate && npm run build && pm2 start ecosystem.config.cjs`.
