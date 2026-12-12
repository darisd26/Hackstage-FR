# 19 · Promptul de pornire (sâmbătă, 10:00)

Scris pe 2026-12-11. Îl dă **Andrei**, în Claude Code, în **plan mode**, în repo-ul nou și gol, după deschidere.
Întâi aprobăm planul, apoi Claude scrie codul. **Locurile `[…]` se completează după apelul cu Daris**
(`22_decizii_cu_Daris.md`). Tot ce e aici e text; codul se scrie abia la eveniment.

Înainte de prompt, copiem în repo (sunt texte, nu cod; vezi întrebarea pentru organizator din `21`):
- `pregatire/18_contract.md`, `03_scor.md`, `02_date.md`, `04_prompturi.md` → în `docs/` din repo-ul nou;
- `CLAUDE.md`, `.claude/agents/*`, `.claude/skills/brand/SKILL.md`, `.claude/settings.json` din `08` și `10`;
- logo-urile din `brand/logo/`.

---

```text
Construim AMPRENTA, la hackathonul HACKSTAGE 2026, provocarea Brand Partnerships. Avem până azi la 22:00.
Echipa: Andrei (motorul: date, scor, AI, API, integrarea) și Daris (ecranele). Lucrăm în paralel, deci
contractul dintre noi e sfânt: docs/18_contract.md.

Ce face aplicația: un patron pune site-ul firmei, produsul și ce vrea; aplicația citește site-ul, face
amprenta brandului și îi dă top 5 creatori, fiecare cu scor explicat, semafor de risc cu dovadă, cost pe
vizualizare și ce clip să le ceară. Formula e în docs/03_scor.md, datele în docs/02_date.md, prompturile
în docs/04_prompturi.md. Citește-le pe toate patru înainte de plan.

Reguli fără excepție:
- Toate datele sunt FICTIVE. Niciun nume, cont sau marcă reală, nicio poză cu oameni reali.
- Orice text generat de AI și afișat poartă insigna „Generat cu AI”. Pe fiecare ecran: insigna „Date fictive”.
- Cheia API stă doar în .env.local (în .gitignore din primul commit) și în .env pe VPS.
- Codul calculează cifrele; AI-ul nu inventează niciun număr.
- Fără embeddings, fără Jev. Valorile vin din lista fixă din docs/03_scor.md.

Stack: Next.js + TypeScript pe VPS, cu PostgreSQL + Drizzle, worker Node separat și SSE (hotărât 12.12). Model AI: [modelul rapid] pentru cererile live, [modelul mai bun] pentru generarea datelor, prin
cheia Anthropic din .env.local, cu răspuns JSON structurat (schemă).

Fă acum, în ordinea asta, ca un singur plan pe care îl aprob:
1. Proiectul gol, cu toate pachetele de care vom avea nevoie azi (după asta, pachete noi doar prin Andrei).
2. lib/types.ts exact după docs/18_contract.md, și data/mock-match.json: un RezultatPotrivire fals,
   complet, pentru un brand de probă, cu un creator pe locul 1 (scor 90), un 🔴, un 🟡, un exclus cu motiv și combinația.
   Daris lucrează pe el de la 10:30.
3. lib/engine/score.ts doar cu formula din docs/03_scor.md și un test: cu intrările fixe din exemplul de
   acolo, scorul iese 90 ± 1. (Restul motorului vine după.)
4. Pagina /site/[id], care afișează site-ul fictiv al unui brand dintr-un JSON; pentru acum un brand de probă,
   cu textul de mai jos (în demo, brandurile le generează AI-ul la întâmplare).
5. Tokenurile de brand (culori, fonturi) din docs și componentele Badge „Generat cu AI” și „Date fictive”.
6. Scriptul `npm run verify`: verificarea de tipuri, testele și build-ul. Nu spui „gata” până nu trece.
7. README cu: ce face proiectul, cum se rulează, secțiunea „AI folosit” (uneltele de cod, modelele din
   produs, ce a fost generat sau asistat de AI), bibliotecile cu licențele lor, „Toate datele sunt fictive”
   și „Ideea, schițele, brand book-ul și prompturile au fost pregătite înainte, ca cercetare; tot codul e
   scris la eveniment”. Echipa: Andrei + Daris.
8. Deploy pe VPS, cu cheia în .env, și o limită simplă de cereri pe IP pentru rutele cu AI.
9. Commit și push.

Textul site-ului brandului de probă (fictiv): [îl lipim din P0b, sau 120 de cuvinte scrise acum]

Când ai terminat: arată-mi linkul de deploy, rezultatul lui `npm run verify` și testul care dă 90.
```

---

## După prompt (ce urmează imediat)
- **10:30, Andrei:** fișa M1 din `10`: generatorul de cifre după rețeta din `02`, cu testele lui.
- **10:30, Daris:** F0 și F1/F3 din `10`, pe `data/mock-match.json`.
- **12:45:** integrarea, cu un brand generat de AI cap-coadă pe deploy (`PLAN_SIMPLU`).
