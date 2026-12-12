# Textele pentru CLAUDE.md și `.claude/agents/`

Daris le pune în repo la 10:00. După aceea le deține Andrei.

## CLAUDE.md (conținut, în cuvinte)
- Proiect: OVRLAP (fost AMPRENTA), potrivire între branduri și creatori. Căpitan: Daris.
- Surse de adevăr: `anexe/PLAN_DEZVOLTARE.md`, `anexe/PLAN_FINAL.md`, `anexe/02`, `anexe/03`, `anexe/18` (contract, înghețat la 10:30), `anexe/25`, fișierul cu creatori, `build-plan/*/03_design_ovrlap.md`.
- c01–c30 sunt date fixe, comise. Doar c31–c35 se analizează live.
- Orice text sau imagine generată are badge-ul „Generat cu AI”; orice ecran cu creatori are „Date fictive pentru demo”.
- Un agent lucrează doar pe fișierele din sarcina lui. Nu modifică contractul fără acordul ambilor.
- Interfața urmează strict 03_design_ovrlap.md: un singur buton portocaliu pe ecran, fără efectele din lista „Nu facem”.
- Cifre în format românesc.

## Agenți (câte un fișier în `.claude/agents/`)
| Nume | Model | Rol | Ce poate atinge |
|---|---|---|---|
| implementer-sonnet | Sonnet | logică, pipeline, ecrane | doar fișierele din sarcină |
| implementer-haiku | Haiku | date, mockuri, componente simple, texte | doar fișierele din sarcină |
| test-writer | Haiku | teste după specificație, înaintea codului | doar folderul de teste |
| reviewer | Sonnet | compară codul cu contractul și designul, raportează | read-only |
| debugger | Opus | doar la blocaj de peste 30 de minute | fișierele bugului |
