# Andrei · Programul și prompturile

Tu deții: designul (tokenuri, componente de bază), motorul de potrivire, ecranele brandului (1–6), slide-urile de pitch, README-ul și, după primul commit, CLAUDE.md și `.claude/agents/`.
Daris deține: repo-ul, datele, pipeline-ul de analiză, camera de control, deploy-urile.

Fiecare prompt se dă **lui Opus**. Opus pornește agenții indicați, cu modelul indicat.

---
## Pasul 1 · 10:00–10:15 · Lucru în folder temporar (repo-ul nu e gata încă)
Prompt pentru Opus:
> Lucrează într-un folder temporar. Citește `anexe/03` și `anexe/18`. Pornește 1 agent **Haiku** care scrie tipurile din contract și mockurile pentru: un brand, top 5 creatori, un creator exclus și evenimentele SSE de progres. Tu scrii formula scorului din `anexe/03` (5 componente, rezultat întreg din 100), ca funcție pură, fără interfață.

Gata când: ai tipuri, mockuri și formula. Le copiezi în repo după clone.

## Pasul 2 · 10:15–10:45 · Baza de design (2 agenți Haiku)
Prompt pentru Opus:
> Clonează repo-ul și adaugă ce am făcut în folderul temporar. Citește `build-plan/Andrei/03_design_ovrlap.md`. Pornește 2 agenți **Haiku** în paralel:
> Agentul A: tokenurile de culoare, tipografie, spațiere, rază și mișcare, stilurile globale, fonturile (Space Grotesk, Inter, Space Mono), logoul OVRlap ca SVG după descrierea din document.
> Agentul B: componentele de bază: buton (principal portocaliu, secundar indigo, fantomă), card, badge (inclusiv „Date fictive pentru demo” și „Generat cu AI”), bara de scor, inelul de scor, semaforul de risc (punct + cuvânt + motiv), pastila de filtru cu număr.
> Agenții nu ating aceleași fișiere. La final verifici tu o pagină de probă cu toate componentele.

Gata când: **SYNC 1 (10:30)** confirmi contractul; la 10:45 pagina de probă e curată.

## Pasul 3 · 10:45–12:30 · Motorul de potrivire (1 agent Sonnet + 1 agent Haiku)
Prompt pentru Opus:
> Pornește 1 agent **Sonnet** pentru motor, după `anexe/02`, `anexe/03`, `anexe/18`: filtrele dure (linii roșii, buget, geografie), scorul pe cele 5 componente, semaforul de risc, predicția de vizualizări, încadrarea în buget și explicația „de ce” într-o frază cu cifre („78% din public are 18–24 de ani”).
> În paralel, 1 agent **Haiku** scrie testele cazurilor-capcană: toate testele din README, pe brand 03 · Ecou Fest: c04 în top 5, c03 galben, c09 exclus pentru „pariuri” (doar primul filtru care pică), c13 roșu în secțiunea „Semnalați 🔴”, plus testul formulei pe c07 și c13. Valorile brandului vin fixe din `anexe/25`, nu de la AI. Testele se scriu înainte, motorul trebuie să le treacă.
> În paralel, separat, 1 agent **Sonnet** pentru jobul de brand: citește pagina brandului de pe serverul nostru, extrage pașii scurți (public, valori, linii roșii) cu schemele de validare într-un modul separat, trimite progresul prin SSE, apoi cheamă endpointul de potrivire.

Gata când: toate testele-capcană trec.

## Pasul 4 · 12:30–12:45 · Ecranul 4 pe mock
Prompt pentru Opus:
> Construiește ecranul 4 (top 5) pe mockul de potrivire: carduri cu inel de scor, bare pe componente, „de ce”, semafor, creatorul exclus pliat cu motivul vizibil. Respectă efectele din `03_design_ovrlap.md` (scorul numără 0 → 90 o singură dată, barele se umplu pe rând, cardurile apar la 40 ms unul de altul). Ecranul 2 → 3 folosește camera de control a lui Daris, nu una nouă.

Gata când: **SYNC 2 (12:45)** – îi dai ramura lui Daris pentru integrare.

## Pasul 5 · 13:30–15:00 · Conceptul și detaliul creatorului (2 agenți Sonnet)
Prompt pentru Opus:
> Pornește 2 agenți **Sonnet** pe fișiere separate:
> Agentul A: ecranul 6, conceptul de campanie (P4), marcat „Generat cu AI”.
> Agentul B: panoul de detaliu al creatorului (se deschide din top 5, 180 ms, opacitate + scale 0,97 → 1).
> Tu repari nepotrivirile din interfață raportate de reviewerul lui Daris.

Gata când: **SYNC 3 / tăiere 1 (15:00)**.

## Pasul 6 · 15:00–18:00 · Ecranul 5 și detaliile (1 agent Sonnet + 1 agent Haiku)
Prompt pentru Opus:
> 1 agent **Sonnet**: ecranul 5 al creatorului cu semnătura vizuală (cele două bucle OVRlap se suprapun, intersecția se aprinde portocaliu, forma fiecărei bucle e desenată din datele ei), regulile „cum colaborați”, P4 complet, costul și cardul.
> 1 agent **Haiku**: radarul (dacă nu l-am tăiat), două serii maximum, fără umbre.
> Apoi rulezi testul premium din `03_design_ovrlap.md`.

Gata când: **demo intern 18:00**.

## Pasul 7 · 18:00–21:00 · Lustruire și materiale
- Prompt pentru Opus: „Rulează audit și polish pe fiecare ecran, verifică 1440 × 900 la 125% și 150%, verifică diacriticele ȘȚĂÎÂ șțăîâ în Space Grotesk. Repară doar, nu adăuga.”
- 1 agent **Haiku**: README-ul proiectului și slide-urile de pitch (Daris e căpitanul și e prezentat ca atare; fără artiști sau persoane reale).
- **20:00 tăiere 2**: doar buguri.
- 21:00: rulezi demo-ul pentru video, Daris înregistrează.
