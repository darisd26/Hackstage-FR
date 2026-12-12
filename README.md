# OVRlap · HACKSTAGE 2026

Potrivire între branduri și creatori de conținut. Echipa: Daris (căpitan) și Andrei.

- `CLAUDE.md`: regulile pentru Claude Code.
- `.claude/agents/`: agenții de codare.
- `anexe/`: sursele de adevăr (produsul, contractul, datele, scorul).
- `build-plan/`: programul zilei și prompturile, câte un folder pentru fiecare.

Toate datele despre branduri și creatori sunt fictive, pentru demo.

## Ce face

Brandul scrie, în limbaj liber, ce vinde și pentru cine. OVRlap îi dă top 5 creatori, fiecare explicat: de ce se potrivește, cât costă o vizualizare, ce semafor de risc are. Pentru fiecare creator arată și conceptul clipului care i se cere.

## Demo

Demo-ul merge pe brandul **Ecou Fest** (`brand-03`).

1. `/potrivire`: top 5 creatori, cu scorul și semaforul de risc.
2. Din top 5, „Vezi detaliile” la un creator: semnătura (cele două bucle suprapuse), cum colaborați, costul, audiența, radarul tonului și integritatea.
3. `/campanie?brand=brand-03&creator=c04`: conceptul de campanie, cu cele trei clipuri.
4. `/pitch`: cele 5 slide-uri. Navigare cu săgețile, Space sau PageDown; slide-ul curent rămâne în `?s=`.

## Cum decide

Scorul = 100 × (0,30·A + 0,25·V + 0,20·P + 0,15·I + 0,10·B) × multiplicatorul de risc.

- **A**, audiența (30%): suprapunerea pe vârstă, gen și oraș cu ținta brandului.
- **V**, valori și ton (25%): valorile comune, alese dintr-o listă fixă, și potrivirea de ton.
- **P**, performanța (20%): implicarea, istoricul de campanii și credibilitatea la reclame.
- **I**, integritatea (15%): semnele de urmăritori neautentici și subiectele sensibile.
- **B**, bugetul (10%): cât din buget ia onorariul.

Multiplicatorul de risc: verde ×1,0, galben ×0,9, roșu ×0,7.

Filtrele dure, în ordine, exclud creatorul dacă: nu e activ pe platforma brandului; are un subiect din liniile roșii ale brandului; are exclusivitate într-o industrie concurentă; are o linie roșie proprie care atinge industria sau produsul brandului; onorariul depășește bugetul; sub 20% din audiență e în orașele țintă. Exclușii apar pliați, cu motivul.

AI-ul înțelege, formula decide, codul explică.

## Date și AI

- Datele despre branduri și creatori sunt fictive. Pe ecranele cu creatori apare badge-ul „Date fictive pentru demo”.
- Textele generate cu AI au badge-ul „Generat cu AI”.
- Cheile API stau doar în `.env.local` (pe laptop) și în `.env` (pe VPS). Nu intră în repo; `.env.example` are doar numele variabilelor.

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

## Teste

`npm run verify` rulează tipurile, testele și build-ul. Pe brandul Ecou Fest, testele verifică cele patru capcane:

- c04 apare în top 5;
- c03 are semaforul galben;
- c09 e exclus pentru pariuri;
- c13 apare la „Semnalați”.

## Echipa

- **Daris (căpitan):** infrastructură, date, pipeline, camera de control.
- **Andrei:** design, motorul de potrivire, ecranele brandului, pitch-ul.
