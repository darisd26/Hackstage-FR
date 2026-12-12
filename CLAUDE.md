# OVRlap · instrucțiuni pentru Claude Code

## Proiectul
OVRlap (fostul AMPRENTA): potrivire între branduri și creatori de conținut, pentru HACKSTAGE 2026.
Căpitan: **Daris**. Partener: **Andrei**.
Stack: **Next.js + TypeScript pe VPS, PostgreSQL + Drizzle, worker Node separat, SSE** (detalii în `anexe/18` și `anexe/19`).

## Surse de adevăr (le citești, nu le reinventezi)
- `anexe/PLAN_DEZVOLTARE.md`: produsul și tehnica.
- `anexe/PLAN_FINAL.md`: deciziile luate și programul.
- `anexe/02_date.md`: datele. `anexe/03_scor.md`: formula de potrivire.
- `anexe/18_contract.md`: contractul dintre motor și interfață. **Înghețat la 10:30.**
- `anexe/19_prompt_pornire.md`: promptul de pornire.
- `anexe/25_branduri_fictive.md`: cele 8 branduri.
- `anexe/26_creatori_fictivi.md`: cei 35 de creatori. `anexe/27_profiluri_live.md`: clipurile, comentariile și presa pentru c31–c35.
- `build-plan/*/03_design_ovrlap.md`: identitatea vizuală.
- `build-plan/` e planul cel mai nou. Unde `anexe/PLAN_FINAL.md` (scris vineri) spune altceva despre roluri, căpitan, cine face motorul și ecranele, folderul `docs/` sau pașii de la 10:00, câștigă `build-plan/`. Căpitanul e **Daris**.
- Dacă două surse se contrazic: la forma datelor câștigă `anexe/18`, la aspect câștigă `03_design_ovrlap.md`. În orice alt caz te oprești și întrebi.

## Ce e vechi
- `anexe/09_design.md` și `anexe/amprenta-brand.html` descriu brandbook-ul vechi AMPRENTA (noapte, violet, lime, Unbounded). Culorile și fonturile lor **nu se mai folosesc**. Din `09` rămân doar bugetul de efecte, mișcarea, regulile de scenă și textele.
- Oriunde scrie AMPRENTA în anexe, e vorba de OVRlap. În interfață scrii mereu **OVRlap**.

## Datele
- c01–c30 sunt date **fixe, comise în repo**. Nu se generează nimic live pentru ei.
- Doar c31–c35 trec live prin pipeline-ul de analiză.
- Cifrele nu se inventează: vin din `anexe/26` sau din scriptul cu seed fix, rulat o singură dată.
- Nicio persoană reală, niciun artist real.

## Interfața
- Urmează strict `03_design_ovrlap.md`: **un singur buton portocaliu pe ecran**, fără efectele din lista „Nu facem”.
- Orice text sau imagine generată are badge-ul **„Generat cu AI”**. Orice ecran cu creatori are **„Date fictive pentru demo”**.
- Riscul se arată mereu ca punct + cuvânt + motiv, niciodată doar prin culoare.
- Cifre în format românesc (1.234,5).

## Cum lucrează agenții
- Un agent = o sarcină = un set clar de fișiere. Lucrezi **doar** pe fișierele din sarcina ta.
- Doi agenți nu ating niciodată același fișier în paralel.
- Contractul (`anexe/18`, apoi tipurile din cod) nu se modifică fără acordul lui Daris și al lui Andrei.
- Agenții disponibili sunt în `.claude/agents/`. Modelul: Haiku pentru date, mockuri, teste și componente simple; Sonnet pentru logică, pipeline, ecrane și review; Opus doar pentru orchestrare și debug greu.

## Securitate
- Cheile API și parolele stau doar în `.env.local` (pe laptop) și în `.env` (pe VPS). Niciodată în repo, în commituri, în loguri sau în mesaje.
- `.env.example` conține doar numele variabilelor, fără valori.
- Nu se editează cod direct pe VPS; tot ce ajunge acolo vine din GitHub.
