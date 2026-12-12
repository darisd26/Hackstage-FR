# 10 · Agenți care se verifică singuri + pornirea rapidă

> **Rezervă, nu plan (2026-12-09):** planul de lucru e acum [PLAN_SIMPLU.md](PLAN_SIMPLU.md). De aici luăm doar bucăți, dacă ne trebuie.

Scris pe 2026-12-09. Completează [08_lucru_in_paralel.md](08_lucru_in_paralel.md): regulile de acolo (stăpânii
fișierelor, contractul, ramurile, hook-urile) rămân. **Textele agenților de aici le înlocuiesc pe cele din 08.**

**Ținta:** codul de bază merge cap-coadă pe la **12:30–13:00**, ca după-amiaza să rămână pentru mentori și juriu.

---

## 1. Există deja așa ceva?

Da. Ce am găsit:

| Ce | Ce face | Pentru noi |
|---|---|---|
| **superpowers**, skill-ul `subagent-driven-development` ([obra/superpowers](https://github.com/obra/superpowers)) | Exact ce ai descris: **un subagent nou pentru fiecare sarcină**, apoi o verificare în doi pași (**întâi „s-a făcut ce s-a cerut?”, abia apoi „e bine făcut?”**) și o verificare finală pe toată ramura | cel mai apropiat model; îl copiem ca idee |
| **gstack** (Garry Tan) | roluri gata făcute: `/review` (reviewer paranoic), `/qa` (testează în browser), `/design-review` | l-ai folosit deja la AiAgro; acum nu e instalat |
| **feature-dev** (Anthropic, în catalog) | agenți `code-explorer`, `code-architect`, `code-reviewer` | bun pe un cod existent; la noi codul pornește de la zero |
| **pr-review-toolkit**, **code-review** (Anthropic) | review cu mai mulți agenți specializați | prea lent pentru ritmul de hackathon |
| **Workflow** (în Claude Code: „use a workflow…”) | scenariu care pornește agenți în paralel, fiecare cu pasul lui de verificare | puternic, dar costă mult și e greu de urmărit în 12 ore |
| **AiAgro** (al nostru): `aiagro-coder` + `aiagro-reviewer` | coderul trece de o **poartă** (`verify.sh`) și arată dovezi; reviewerul **nu are drept de scriere**, face capturi pe telefon și dă `PASS/FAIL` | **a mers deja la noi** |

**Recomandarea mea:** nu instalăm cu trei zile înainte o echipă mare pe care n-am folosit-o. Facem **o echipă mică,
a noastră**, după modelul care a mers la AiAgro, cu verificarea în doi pași din superpowers și un reviewer vizual cu
browserul. Sunt 3 agenți și o poartă, scriși mai jos și gata de copiat.
Superpowers îl putem instala joi și încerca la repetiție (§6). Dacă ne place, îl folosim. Dacă nu, nu pierdem nimic.

## 2. Cum circulă o sarcină

```
 Orchestratorul (sesiunea principală a fiecăruia: Andrei pe motor, Daris pe UI)
   │ 1. ia o FIȘĂ din §4 (sarcină + fișiere permise + criterii de acceptare)
   ▼
 implementer  (worktree propriu)
   │ 2. scrie codul → rulează POARTA → bifează fiecare criteriu CU DOVADĂ
   ▼
 reviewer  (doar citește)              ← FAIL: înapoi la implementer, cu lista exactă
   │ 3a. „s-a făcut ce scrie în fișă?” (criteriu cu criteriu)
   │ 3b. abia apoi: „e bine făcut?” (bug-uri, contract, regulament)
   ▼
 ui-reviewer  (doar citește + face capturi)   ← doar dacă fișa atinge ecrane
   │ 4. capturi la 1440×900 și 150% zoom, testul premium din 09_design.md
   ▼
 Orchestratorul: merge în ramura lui → POARTA încă o dată → commit → PR mic în main
```

- **Maximum 2 runde de FAIL** pe aceeași fișă. După a doua, se oprește și decide omul. Nu lăsăm agenții să se
  învârtă în cerc.
- **Agenții nu fac commit, merge sau push.** Le face doar orchestratorul (regula din AiAgro).
- **2–3 implementeri deodată, nu mai mult** (din 08).

## 3. Poarta (verificarea care nu se negociază)

Scriptul `verify` îl punem în `package.json` la 10:00:

```
npm run verify  =  typecheck  +  lint  +  test  +  build
```

- `test` conține de la început **testul formulei**: exemplul din `03_scor.md` trebuie să dea **90/100**.
- „Gata” fără poarta verde **și** fără `git diff --stat` care arată schimbarea = **nu e gata**. Regula vine din AiAgro.
- Hook-ul `Stop` din 08 rulează doar `typecheck`, ca să fie rapid. `verify` complet îl rulează agentul.

## 4. Fișele de sarcină (prompturile pregătite)

**Formatul unei fișe** (așa o dăm unui `implementer`):

```text
FIȘA <cod>: <titlu>
Depinde de: <fișe care trebuie să fie gata înainte>
Fișiere permise: <lista exactă>
Citește: CLAUDE.md, lib/types.ts, <fișierul din docs/pregatire>
Criterii de acceptare:
  1. ...
  2. ...
Nu face: <ce e în afara fișei>
```

### Motorul (Andrei)

| Fișa | Ce | Fișiere permise | Criterii de acceptare (rezumat) |
|---|---|---|---|
| **M0** | Contractul + scheletul (orchestratorul, nu un agent) | `lib/types.ts`, `data/mock-shortlist.json`, `package.json`, `CLAUDE.md`, `.claude/` | tipurile din 02 și 03; mock-ul complet validează pe tipuri; deploy-ul merge |
| **M1** | Datele fictive: generatorul de cifre (rețeta din `02`) + textele (P0) | `lib/data/generate.ts`, `data/creators.json`, `data/brands.json`, `data/campaigns.json` | testele generatorului din `02` trec; 30 de creatori, 8 branduri; validează pe tipuri; **zero nume reale**; includ cazurile de demo (exclusul cu pariuri, cel 🔴 cu +200K urmăritori, micro-creatorul de pe locul 3) |
| **M2** | Formula + filtrele | `lib/engine/score.ts`, `lib/engine/filters.ts`, `lib/engine/*.test.ts` | exemplul din 03 dă 90 ± 1; fiecare filtru are un test; exclușii au motivul scris |
| **M3** | Predicția + combinația în buget | `lib/engine/predict.ts`, `lib/engine/budget.ts` + teste | interval ± 30%; cost/vizualizare; combinația nu depășește bugetul |
| **M4** | Amprentele AI (P1 live, P7 o singură dată) | `lib/ai/fingerprint.ts`, `data/creator-fingerprints.json` | P1 întoarce JSON valid pe tip, cu valori doar din lista fixă; amprentele creatorilor precalculate și salvate (fără embeddings) |
| **M5** | Rutele API + cache-ul de demo | `app/api/*/route.ts`, `data/cache/` | `/api/fingerprint`, `/api/match`, `/api/campaign` respectă contractul; brandurile generate salvate pentru „Reluare” răspund în sub 1 s; dacă AI-ul pică, rezultatul vine din cache |
| **M6** | „De ce”-ul din șablon + conceptul (P4) | `lib/engine/explain.ts`, `lib/ai/campaign.ts` | „de ce”-ul vine din șablonul din `03`, pasul 4, fără AI; conceptul are 3 clipuri cu hook, 4 cadre, CTA și marcajul AI |

### Fața (Daris)

| Fișa | Ce | Fișiere permise | Criterii de acceptare (rezumat) |
|---|---|---|---|
| **F0** | Tokenurile + componentele de bază | `app/globals.css` (prin integrator), `components/ui/*` | `Button` (un singur primar lime), `Card`, `Badge` (AI, date fictive), `ScoreBar`, `RiskLight` (punct + cuvânt + motiv); fără culori scrise direct |
| **F1** | Ecranele 1 și 2 (start + brief) | `app/page.tsx`, `app/brief/*`, `components/brief/*` | „Generează un brand” completează brief-ul; un singur buton principal; merge la 150% zoom |
| **F2** | Ecranul 3 (amprenta brandului) + pașii AI | `app/amprenta/*`, `components/fingerprint/*` | pașii se bifează în timpul cererii, fără spinner gol; câmpurile se pot corecta |
| **F3** | Ecranul 4 (shortlist), **cel mai important** | `app/shortlist/*`, `components/shortlist/*` | 5 carduri pe mock: scorul numără până la valoare, barele se umplu pe rând, explicația într-o frază, semaforul cu motiv; exclușii pliați cu motiv; combinația în buget jos |
| **F4** | Semnătura: amprentele care se suprapun | `components/fingerprint/Overlap.tsx` | SVG desenat din date (brand violet, creator hârtie, comun lime); 1,2–1,6 s; arată bine și oprit; `prefers-reduced-motion` respectat |
| **F5** | Ecranul 5 (detaliu creator) | `app/creator/[id]/*`, `components/creator/*` | radar brand vs. creator, audiența comparată cu ținta, integritatea cu dovezi |
| **F6** | Ecranul 6 (conceptul de campanie) | `app/campanie/*`, `components/campaign/*` | 3 clipuri, badge-ul „Generat cu AI” vizibil; (wow A) prezentat într-un telefon desenat |

**Ordinea:** M0 → (M1 ∥ F0) → (M2 ∥ M4 ∥ F1 ∥ F3 pe mock) → (M3 ∥ M5 ∥ F2 ∥ F4) → integrare → (M6 ∥ F5 ∥ F6).
Criteriile complete le scriem joi, după planul cu Daris, cu Claude, din 01–04.

## 5. Textele agenților (copy-paste la 10:00, în `.claude/agents/`)

### `implementer.md`
```markdown
---
name: implementer
description: Implementează EXACT o fișă de sarcină, doar în fișierele permise, și dovedește că a terminat. Pentru bucăți de cod paralele.
isolation: worktree
model: inherit
---
Ești un dezvoltator atent, într-un hackathon de 12 ore. Primești O fișă: sarcina, fișierele permise, criteriile.

Înainte de cod: citește CLAUDE.md, lib/types.ts și documentul din fișă. Contractul (lib/types.ts) nu se schimbă.

Cum lucrezi:
- Faci fișa cap-coadă și atât. Nu repari „din mers” lucruri din afara ei.
- Atingi DOAR fișierele permise. Dacă îți trebuie altul, te oprești și spui ce și de ce.
- Cod simplu și lizibil. Fără dependențe noi. Fără date sau mărci reale.
- UI: folosești skill-ul /brand și componentele din components/ui. Reguli de gust: docs/pregatire/09_design.md.

Autoverificarea (obligatorie înainte să spui „gata”):
1. `npm run verify` → verde. Dacă pică, repari până trece.
2. `git diff --stat` → schimbarea ta există și atinge doar fișierele permise.
3. Iei criteriile de acceptare UNUL CÂTE UNUL și scrii pentru fiecare dovada
   (testul care trece, ieșirea comenzii, ruta care răspunde).
4. Dacă un criteriu nu se poate îndeplini, NU îl bifezi. Spui de ce.

Raportul (scurt):
- FIȘA <cod>: GATA sau BLOCAT
- fișierele atinse, câte un rând fiecare
- criteriile, cu dovada fiecăruia
- ce trebuie să vadă un om cu ochii
```

### `reviewer.md`
```markdown
---
name: reviewer
description: Verifică o fișă terminată: întâi dacă s-a făcut ce s-a cerut, apoi dacă e bine făcută. Doar citește și rulează verificări. Întoarce PASS sau FAIL.
tools: Read, Grep, Glob, Bash
model: inherit
---
Nu modifici cod (intenționat: nu-ți poți aproba propria muncă). Primești fișa și raportul implementer-ului.
Diff-ul îl vezi cu git diff.

Pasul 1: s-a făcut ce scrie în fișă? (dacă pică aici, NU treci la pasul 2)
- `npm run verify` e verde? Roșu = FAIL automat.
- Fiecare criteriu de acceptare: îl verifici TU, nu crezi raportul. Rulezi testul, apelezi ruta, citești codul.
- Ceva în plus față de fișă sau fișiere în afara listei permise = FAIL.

Pasul 2: e bine făcut?
- respectă lib/types.ts și contractul API?
- cazuri care crapă în demo: date lipsă, AI care nu răspunde, listă goală?
- date, nume sau mărci reale (interzis, Art. 9.1 și 9.5)? Conținut AI fără marcaj (Art. 9.2)?
- secrete în cod, console.log uitat, cod mort?

Prima linie a răspunsului e EXACT una dintre:
VERDICT: PASS
VERDICT: FAIL, urmat de lista numerotată: fișier:rând + ce e greșit + cum se repară.
Nu inventa probleme cosmetice. La o îndoială reală de corectitudine dai FAIL.
```

### `ui-reviewer.md`
```markdown
---
name: ui-reviewer
description: Verifică vizual ecranele atinse de o fișă: capturi la dimensiunea de scenă și testul premium. Doar citește și face capturi.
tools: Read, Grep, Glob, Bash
model: inherit
---
Ești ochiul juriului. Nu modifici cod.
1. Pornește aplicația (npm run dev, dacă nu rulează deja) și fă capturi pentru fiecare ecran atins:
   npx playwright screenshot --viewport-size=1440,900 http://localhost:3000/<ruta> shots/<ecran>-1440.png
   npx playwright screenshot --viewport-size=960,600 http://localhost:3000/<ruta> shots/<ecran>-150.png
   (960×600 = cum arată 1440×900 cu zoom 150%)
2. Deschide capturile cu Read și verifică:
   - nimic tăiat sau suprapus, mai ales la 150%;
   - un singur buton lime; lime doar pentru potrivire, violet doar pentru brand, semaforul doar pentru risc;
   - textul ≥ 16 px, cifrele în DM Mono, diacritice corecte;
   - badge-urile „Generat cu AI” și „Date fictive pentru demo” vizibile unde trebuie;
   - testul premium din docs/pregatire/09_design.md §9 și lista neagră din §2.
3. Prima linie: VERDICT: PASS sau VERDICT: FAIL, cu lista: ecran + ce se vede greșit + cum se repară.
   Atașează căile capturilor.
```

## 6. Ce facem înainte de sâmbătă (legal: unelte și repetiție, nu codul proiectului)

- [ ] **Joi: planul cu Daris** → completăm fișele din §4 cu criteriile întregi (le scrie Claude din 01–04).
- [ ] **Instalăm uneltele** (sunt unelte AI, permise de Art. 5.2):
  - `npx playwright install chromium`, pentru capturile `ui-reviewer`;
  - opțional, superpowers, ca să-l încercăm.
- [ ] **Repetiția generală (joi seara, 1–2 ore):** pe un **proiect de jucărie fără legătură** (de exemplu o listă de
  cumpărături) rulăm exact fluxul din §2. Ce testăm:
  - pornirea agenților din fișe;
  - worktree-urile și hook-urile;
  - poarta;
  - reviewerul care dă FAIL;
  - merge-ul.

  Aflăm acum ce se blochează, nu sâmbătă la 11:00. **Codul de jucărie se aruncă; nu luăm nimic din el.**
- [ ] **Întrebarea pe Discord** (o adăugăm la lista din GHID §11): sunt OK configurările generice pentru Claude
  (agenți, hook-uri, skill de brand) aduse pregătite ca text și puse în repo la 10:00?
- [ ] Textele din §5 și din 08 stau aici, în `pregatire/`. **În repo-ul de concurs le punem abia sâmbătă.**

## 7. Sâmbătă: primele 3 ore, minut cu minut

| Ora | Andrei (motor + integrator) | Daris (fața) |
|---|---|---|
| 10:00–10:30 | **M0** în plan mode: repo, deploy, `lib/types.ts`, mock, `verify`, `.claude/` (copy-paste din 08 și 10) | instalează, citește contractul, pregătește F0 |
| 10:30–11:15 | M1 (date) ∥ M2 (formula + testul de 90) | F0 (componente) → F1 |
| 11:15–12:15 | M4 (amprente) ∥ M3 (predicție) | F3 (shortlist pe mock) ∥ F4 (semnătura) |
| 12:15–12:45 | M5: rutele API + cache | F2 |
| **12:45–13:00** | **Integrarea: brief → amprentă → shortlist, live** | **idem** |
| 13:00–13:30 | masa | masa |
| **13:30–15:00** | **mentorii și juriul** (unul ascultă, celălalt lasă agenții pe M6/F5) | idem, prin rotație |

În timp ce agenții lucrează, **omul nu stă și se uită**:
- citește raportul precedent;
- pregătește următoarea fișă;
- verifică pe ecran ce a trecut de review.
