# Daris · Programul și prompturile (căpitan)

Tu deții: repo-ul, infrastructura, baza de date, datele creatorilor, pipeline-ul de analiză (worker, coadă, streaming de progres), camera de control (ecranul cu pașii AI), deploy-urile, videoul și predarea.
Andrei deține: designul, motorul de potrivire, ecranele brandului, CLAUDE.md și `.claude/agents/` după primul commit.

Fiecare prompt de mai jos se dă **lui Opus** (orchestratorul). Opus pornește agenții indicați, cu modelul indicat.

---
## Pasul 0 · înainte de 10:00 (fără Opus)
- Creează repo-ul gol pe GitHub, adaugă-l pe Andrei colaborator.
- Copiază în repo: `anexe/`, `build-plan/`, CLAUDE.md și `.claude/agents/` (textele din `build-plan/Andrei/02_claude_md_si_agenti.md`, puse în fișiere exact cum scrie acolo).
- Pregătește VPS-ul după `04_vps_si_deploy.md`, Pasul V0 (cât mai devreme dimineața).
- Gata când: Andrei poate face clone, iar adresa publică se deschide cu HTTPS de pe telefon.

## Pasul 1 · 10:00–10:15 · Scheletul (Opus singur, fără agenți)
Prompt pentru Opus:
> Ești orchestratorul OVRLAP. Citește CLAUDE.md, `anexe/PLAN_DEZVOLTARE.md`, `anexe/PLAN_FINAL.md`, `anexe/02`, `anexe/03`, `anexe/18` și `anexe/19`. Fă tu, fără agenți, scheletul proiectului exact pe stack-ul din `anexe/18`: structura de foldere, configurarea, variabilele de mediu (doar nume, fără valori), un endpoint de sănătate și o pagină goală. Fă commit „schelet” și push. Nu scrie încă nicio logică. La final listează-mi structura de foldere și ce comenzi pornesc proiectul.

Gata când: proiectul pornește local și Andrei îl poate trage.

## Pasul 2 · 10:15–10:30 · Schema și worker-ul (2 agenți Sonnet în paralel)
Prompt pentru Opus:
> Pornește 2 agenți **Sonnet** în paralel, pe fișiere separate.
> Agentul A (schema): din `anexe/18`, scrie schema bazei de date pentru branduri, creatori, rapoarte de analiză, potriviri și joburi. Adaugă migrarea și un seed gol. Nu atinge alte fișiere.
> Agentul B (worker): scrie coada de joburi și worker-ul de analiză, cu un endpoint care trimite progresul prin SSE, pas cu pas, cu numele de pași din `anexe/18`. Deocamdată pașii sunt simulați (întârzieri), fără apeluri AI.
> Când termină amândoi, verifici tu că un job simulat trece de la „în coadă” la „gata” și că evenimentele SSE ajung. Apoi deploy și commit „schema + worker”.

Gata când: **SYNC 1 (10:30)** – îi confirmi lui Andrei că contractul e înghețat și deploy-ul merge.

## Pasul 3 · 10:30–11:30 · Datele creatorilor (3 agenți Haiku)
Prompt pentru Opus:
> Pornește agenții astfel:
> 2 agenți **Haiku** în paralel: transformă fișierul cu cei 35 de creatori în fișiere de date statice, conform tipurilor din `anexe/18`. Agentul 1 face c01–c15, agentul 2 face c16–c30. Pentru fiecare creator scriu și 6–8 texte de clipuri (descriere + transcriere scurtă) care respectă nișa, tonul și semnalele de risc descrise. Fără nume de persoane sau artiști reali. c09 are clar conținut despre **pariuri** (subiectul din lista fixă). c03 are campania Ritm Fest din noiembrie (galben). c13 are 35% din audiență în Timișoara + Cluj + București și semnele de urmăritori cumpărați din `anexe/03` (roșu). Cifrele trebuie să dea exact exemplul din `anexe/03`.
> Cifrele (urmăritori, ER, vizualizări, like-uri) **nu** le inventează agenții: pentru ele scrie tu un mic script care rulează o singură dată cu seed fix, pe baza reperelor pe nișă din `anexe/03`. Ieșirea scriptului se comite ca fișier static. Scriptul nu rulează la runtime.
> 1 agent **Haiku** separat: profilurile c31–c35. Copiază **exact** din `anexe/27` clipurile, comentariile și articolele, iar cifrele din tabelul live din `anexe/26`; nu inventează nimic. Fără postări de rezervă: c35 rămâne verde.
> La final, 1 agent **Haiku** scrie teste care verifică cifrele din fișiere față de tabelul din documentul cu creatori.

Gata când: testele trec, seed-ul încarcă 35 de creatori, c31–c35 nu au raport.

## Pasul 4 · 11:30–12:45 · Pipeline-ul AI real (2 agenți Sonnet)
Prompt pentru Opus:
> Înlocuiește pașii simulați din worker cu pași reali, după `anexe/18` și `anexe/02`.
> Agentul A (**Sonnet**), modul de calcule pur, fără AI: ER, medii, distribuția audienței, cost pe vizualizare, cu formatele românești din `03_design_ovrlap.md` (8.000 €, 7,8%).
> Agentul B (**Sonnet**), pașii AI: clasificatorul și audiența pe un model rapid, investigatorul de risc și sinteza pe un model mediu, o singură verificare finală pe modelul mare. Modelele exacte sunt cele din `anexe/18`. Pune limită de apeluri simultane și timeout pe fiecare apel; la timeout pasul se marchează „reîncerc” și apoi „eșuat”, fără să blocheze jobul.
> Fiecare pas trimite progresul prin SSE cu textul afișat pe ecran: „Citesc profilul → Public → Valori → Linii roșii”.
> Apoi rulezi o dată, dimineață, analiza pentru c01–c30 și comiți rapoartele ca fișiere statice. c31–c35 rămân neanalizate.
> Scrie și scriptul de reset care șterge raportul lui c32 (pentru repetiții de demo).

Gata când: **SYNC 2 (12:45)** – analiza live a lui c32 merge cap-coadă și Andrei poate citi rapoartele reale.

## Pasul 5 · 12:45–13:30 · Integrarea (Opus + 1 agent Sonnet reviewer)
Prompt pentru Opus:
> Trage ramura lui Andrei. Leagă ecranele lui de datele și evenimentele reale (în locul mockurilor). Pornește 1 agent **Sonnet** doar de review, read-only, care compară totul cu `anexe/18` și raportează nepotrivirile. Repară tu nepotrivirile din partea de backend; pe cele din interfață le listezi pentru Andrei.
> Rulează testele de acceptare din README.

Gata când: la Ecou Fest (brand 03) toate testele din README trec: c04 în top 5, c03 galben, c09 exclus pentru „pariuri”, c13 la „Semnalați 🔴”.

## Pasul 6 · 13:30–15:00 · Camera de control (1 agent Sonnet)
Prompt pentru Opus:
> Pornește 1 agent **Sonnet** pentru camera de control: ecranul pe care pașii AI se bifează în timp ce lucrează (înlocuiește spinnerul), conform `03_design_ovrlap.md` (efectul „Susținere 3”). Arată lista de creatori live c31–c35, butonul „Analizează” (singurul buton portocaliu de pe ecran), progresul SSE, stările de încărcare, eroare și AI lent desenate. Andrei folosește aceeași componentă pe ecranul 2 → 3; nu face el una separată.

Gata când: **SYNC 3 / tăiere 1 (15:00)**. Decizi ce tai, după lista din README.

## Pasul 7 · 15:00–18:00 · Stabilitate și re-analiză
Prompt pentru Opus:
> Adaugă butonul de re-analiză pe profil (doar dacă nu am tăiat-o la 15:00). Fă o rută de demo care rulează în buclă scenariul din README. Pornește 1 agent **Haiku** care scrie teste pentru scenariul de demo (c32 neanalizat înainte, primul după analiză; c35 rămâne verde după analiză). Repară ce pică.

Gata când: **demo intern 18:00** fără nicio eroare în consolă.

## Pasul 8 · 18:00–21:00 · Buguri și deploy final
- 18:00–20:00: doar buguri din demo-ul intern, prompt scurt pentru Opus cu bugul exact și pașii de reproducere.
- **20:00 tăiere 2**: niciun lucru nou.
- 20:30: rulezi resetul pentru c32, deploy final, verificare pe 1440 × 900 la 125% și 150%.

## Pasul 9 · 21:00–21:30 · Video și predare
- 21:00: înregistrezi videoul (Andrei rulează demo-ul).
- 21:30: push final, verifici că README-ul lui Andrei e în repo, predai.
