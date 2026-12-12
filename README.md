<p align="center">
  <img src="public/logo.svg" alt="OVRlap" height="64">
</p>

<h1 align="center">OVRlap</h1>

<p align="center">
  <strong>Influencerii potriviți pentru afacerea ta, într-un minut.</strong><br>
  Tu ne dai adresa site-ului. Noi verificăm fiecare creator. Tu primești cei mai potriviți 5.
</p>

<p align="center">
  <a href="https://ovrlap.ro"><strong>🌐 ovrlap.ro</strong></a> ·
  <a href="prezentare/OVRlap_prezentare.pdf"><strong>📊 Prezentarea</strong></a> (<a href="prezentare/OVRlap_prezentare.pdf">PDF</a>, <a href="prezentare/OVRlap_prezentare.pptx">PowerPoint</a>) ·
  <a href="prezentare/OVRlap_video.mp4"><strong>🎬 Videoul</strong></a> (1:50, MP4)
</p>

<p align="center">Proiect pentru <strong>HACKSTAGE 2026</strong> · Echipa: Daris (căpitan) și Andrei</p>

---

## Pe scurt

În România se dau 121 de milioane de euro pe an pe influenceri, dar doar aproximativ o firmă mică din o sută lucrează cu ei (în Marea Britanie, una din opt). Patronii nu au încredere: aleg după numărul de urmăritori, plătesc conturi cu urmăritori cumpărați și nu știu dacă cei care îi văd sunt clienții lor.

OVRlap rezolvă asta. Un patron care nu știe marketing scrie adresa site-ului și primește, în mai puțin de un minut:

- **cei mai potriviți 5 creatori**, fiecare cu un scor din 100 explicat în cuvinte și cifre;
- **semaforul de risc** pentru fiecare (verde, galben, roșu), mereu cu motivul;
- **cât costă** și câți oameni din publicul lui îl vor vedea;
- **3 idei de clip** scrise pe stilul fiecărui creator.

Regula noastră: **AI-ul înțelege, formula decide, codul explică.** AI-ul citește site-ul și profilurile, dar alegerea o face o formulă transparentă, iar fiecare cifră de pe ecran poate fi urmărită până la sursă.

> Toate brandurile și toți creatorii din demo sunt **fictivi**. Ecranele cu creatori au badge-ul „Date fictive pentru demo”, iar textele generate au badge-ul „Generat cu AI”.

---

## Cum funcționează aplicația

```
 Adresa site-ului ─▶ Amprenta brandului ─▶ Filtre dure ─▶ Scorul ─▶ Top 5 ─▶ Detaliu creator ─▶ Conceptul de campanie
   (ecranul 2)          (ecranul 3, AI)       (cod)      (formulă)  (ecr. 4)     (ecranul 5)          (ecranul 6, AI)
```

### 1. Pagina principală (`/`)

Explică, pentru un patron, de ce alegerea după urmăritori costă bani și cum lucrează OVRlap în 3 pași. Are un **calculator de buget**: alegi suma (2.000–10.000 €) și rețelele, iar aplicația compară, cu motorul real, „cum aleg brandurile azi” (după urmăritori) cu „cum alege OVRlap”. În demo, la 8.000 € pe TikTok, alegerea după urmăritori trimite 550 € la conturi cu urmăritori cumpărați, iar 1.000 de oameni potriviți costă 21 € în loc de 29 €.

### 2. Firma și brief-ul (`/brief`)

Patronul scrie adresa site-ului, ce produs vrea să promoveze și, în limbaj liber, pentru cine. Poate porni și de la unul dintre cele 8 branduri-exemplu (de pildă `/brief?exemplu=brand-03`, festivalul **Ecou Fest**).

### 3. Amprenta brandului (`/amprenta`)

Aici lucrează AI-ul, iar pașii se văd în timp real pe ecran (prin SSE):

| Pas | Ce face |
|---|---|
| **Citesc site-ul** | descarcă pagina și o transformă în text curat (Cheerio, max. ~8.000 de caractere) |
| **Public** | deduce vârsta, genul și orașele clienților țintă |
| **Valori** | alege valorile și tonul brandului dintr-o listă fixă |
| **Linii roșii** | află subiectele de care brandul nu vrea să fie legat (pariuri, alcool, politică etc.) |
| **Caut creatori** | trimite amprenta la motorul de potrivire |

Fiecare pas cere de la model doar JSON, pe care îl validăm cu Zod, cu o reîncercare și timeout de 20 s. Patronul vede amprenta rezultată și o **poate corecta** (alt public, altă rețea: TikTok, Instagram, YouTube) înainte de căutare.

### 4. Top 5 (`/potrivire`)

Motorul de potrivire, scris în TypeScript și **complet determinist** (fără AI), trece prin toți cei 35 de creatori:

**a) Filtrele dure** exclud creatorul, în ordine, dacă:

1. nu e activ pe rețeaua brandului;
2. vorbește despre un subiect din liniile roșii ale brandului;
3. are exclusivitate cu un concurent;
4. are o linie roșie proprie care atinge produsul brandului;
5. onorariul lui depășește bugetul;
6. sub 20% din audiența lui e în orașele țintă.

Exclușii nu dispar: apar pliați, fiecare cu motivul.

**b) Scorul** pentru cei rămași:

```
Scor = 100 × (0,30·A + 0,25·V + 0,20·P + 0,15·I + 0,10·B) × multiplicatorul de risc
```

| | Componentă | Pondere | Ce măsoară |
|---|---|---|---|
| **A** | Audiența | 30% | cât se suprapune publicul creatorului cu ținta brandului, pe vârstă, gen și oraș |
| **V** | Valori și ton | 25% | valorile comune și potrivirea de ton |
| **P** | Performanța | 20% | implicarea publicului, istoricul de campanii, credibilitatea la reclame |
| **I** | Integritatea | 15% | semnele de urmăritori neautentici și subiectele sensibile |
| **B** | Bugetul | 10% | cât din buget ia onorariul |

Multiplicatorul de risc: verde ×1,0 · galben ×0,9 · roșu ×0,7.

Pe fiecare card din top 5 se văd scorul, costul pe vizualizare, publicul estimat și semaforul de risc, scris mereu ca punct + cuvânt + motiv, niciodată doar prin culoare. Creatorii cu probleme ascunse apar separat, la „Semnalați”.

### 5. Detaliul unui creator

„Vezi detaliile” deschide profilul complet: **semnătura** (două bucle suprapuse, a brandului și a creatorului, de unde vine numele OVRlap), cum colaborați, costul, audiența, radarul tonului și raportul de integritate, cu citatul sau clipul care susține fiecare semn bun sau risc.

### 6. Conceptul de campanie (`/campanie`)

Pentru creatorul ales, AI-ul scrie **3 concepte de clip** pe stilul lui și pe produsul brandului, pentru rețeaua aleasă. Exemplu: `/campanie?brand=brand-03&creator=c04`.

### În spate: analiza creatorilor

Profilul fiecărui creator trece printr-o analiză în 6 pași (citesc profilul → public → valori → linii roșii → verific riscurile → scriu raportul), cu modele diferite după greutatea pasului (rapid, bun, mare). Pentru c01–c30 analiza a fost rulată o singură dată și rapoartele sunt fixate în repo; c31–c35 trec prin analiză **live**, într-un worker Node separat, iar pașii se văd în **camera de control** (`/control`).

---

## Demo recomandat

Live pe **[ovrlap.ro](https://ovrlap.ro)**, toate pe brandul **Ecou Fest** (`brand-03`), un festival fictiv, 8.000 € buget, TikTok:

1. `/`: pagina principală și calculatorul de buget.
2. `/brief?exemplu=brand-03`: brief-ul completat.
3. `/amprenta?brand=brand-03`: pașii AI și amprenta brandului.
4. `/potrivire`: top 5, exclușii și semnalații.
5. „Vezi detaliile” la creatorul **c04**.
6. `/campanie?brand=brand-03&creator=c04`: cele 3 idei de clip.
7. `/exemplu`: tot cazul explicat pas cu pas, cu cifrele motorului.
8. `/pitch`: prezentarea (săgeți, Space sau PageDown; slide-ul curent rămâne în `?s=`).

---

## Tehnic

| | |
|---|---|
| **Aplicația** | Next.js (App Router) + React + TypeScript |
| **Baza de date** | PostgreSQL + Drizzle ORM |
| **AI** | Claude (Anthropic SDK), răspunsuri JSON validate cu Zod |
| **Timp real** | Server-Sent Events, pentru pașii AI |
| **Analize lungi** | worker Node separat, cu coadă de joburi |
| **Găzduire** | VPS, cu pm2 (`ovrlap-web` și `ovrlap-worker`) și HTTPS |

Structura:

- `app/`: ecranele și rutele API (`/api/brand-job`, `/api/match`, `/api/campaign`, `/api/creator/[id]`, `/api/jobs`, `/api/health`).
- `lib/engine/`: motorul de potrivire (filtre, scor, explicații, simulatorul de buget).
- `lib/brand-job/`: amprenta brandului din site. `lib/analiza/`: analiza creatorilor. `lib/campanie/`: conceptele de clip.
- `worker/`: worker-ul care rulează analizele live.
- `data/`: brandurile, creatorii și rapoartele fixe (toate fictive).
- `anexe/`: sursele de adevăr (produsul, contractul, datele, formula). `build-plan/`: planul zilei.

## Pornire locală

Node 22.

```bash
npm install
cp .env.example .env.local   # completezi valorile local, nu le comiți
npm run dev                  # aplicația pe http://localhost:3000
npm run worker:dev           # worker-ul, în alt terminal
```

Pe VPS: `npm ci && npm run db:migrate && npm run build && pm2 start ecosystem.config.cjs`. Sănătate: `GET /api/health`.

Cheile API stau doar în `.env.local` (pe laptop) și în `.env` (pe VPS), niciodată în repo; `.env.example` are doar numele variabilelor.

## Teste

`npm run verify` rulează tipurile, testele și build-ul. Pe Ecou Fest, testele verifică cele patru capcane din date:

- c04 apare în top 5;
- c03 are semaforul galben;
- c09 e exclus pentru pariuri;
- c13 apare la „Semnalați”.

## Echipa

- **Daris (căpitan):** infrastructură, date, pipeline-ul de analiză, camera de control.
- **Andrei:** design, motorul de potrivire, ecranele brandului, pitch-ul.
