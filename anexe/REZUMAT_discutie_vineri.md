# Conversația cu Daris despre aplicație (11.12.2026, seara)

Trei înregistrări de pe Desktop, transcrise local cu Whisper large-v3-turbo. Transcrierile brute, cu minutajul, sunt
alături: `Intrarea Sutașului.txt` (14:25), `Strada Copilului.txt` (11:58), `Intrarea Sutașului 2.txt` (1:50).
Whisper nu desparte vorbitorii, iar pe alocuri a auzit greșit („Globac” = Global Records, „Pescobar” = Pablo Escobar,
„GV-ul” = un model rapid și ieftin, neclar care). Unde nu se aude cine a zis ceva, scrie „unul dintre voi”.

Ordinea probabilă: **Sutașului 1** (scorul și piața), apoi **Strada Copilului** (trecerea prin plan), care se
termină cu „Deci pe scurt, stai.” și continuă direct în **Sutașului 2** (ideea pe scurt, ca pentru pitch).

---

## 1. Intrarea Sutașului: scorul și cât valorează piața

**Cât de adânc analizăm**
- Andrei: cât mai mulți indicatori. Analizăm **toate** videourile din ultimele 4–5 luni, nu un eșantion ales la
  întâmplare. Dar dacă influencerul n-a făcut nimic apropiat de ideea brandului (exemplu: o băutură), nu mai are rost
  să-i analizăm videourile.
- Daris: dacă filtrăm atât de strict, ies prea puține potriviri, cu scoruri de 30–40%.

**Răspunsul lui Andrei: scorul relativ**
- Brandul nu vede scorul brut. Cel mai bun găsit apare la **100**, ceilalți proporțional (de exemplu 80, 70).
- Argumentul: dacă în România nu există nimeni peste 65 pentru brandul ăla, primul e oricum cea mai bună alegere
  posibilă, și brandul tot vrea să facă marketing. Nu-l oprești din a plăti afișându-i 25.
- Daris a zis la un moment dat că e „over-engineered”, apoi a acceptat că merită pentru bani.

**Cifrele (calculate pe loc, cu un AI)**
- Piața de influencer marketing din România: 126 mil. € în 2026. (Documentul 23 a corectat-o deja la **121 mil. €**.)
- Global Records: ~150 de talente × minim 150.000 de urmăritori ≈ 22,5 mil. urmăritori. Global ar avea ~10% din
  piață, adică ~12 mil. €/an. Dacă aplicația le aduce +2%, înseamnă ~300.000 €/an în plus pentru ei.
- În afara Global: circa 4.500 de conturi din România cu peste 150.000 de urmăritori (Whisper a auzit și cifre pe
  rețele: TikTok, 1.670 YouTube, 1.160 Instagram, peste 100.000 de urmăritori; de verificat).
- **Platformă deschisă oricui, cu comision.** 10% nu acceptă nimeni; 2–5% da. 2% din toată piața ≈ 2,5 mil. €/an.
  Dacă intră doar jumătate din piață (~60 mil. €), 2% înseamnă ~1,2 mil. €/an.
- Nu lucrăm cu cost pe vizualizare, ca la reclamele Meta. Un parteneriat cu un influencer e altceva.
- **Pentru pitch:** vorbim în cifre, cu potențialul pieței și sursele, plus un mic research despre agențiile
  existente.

## 2. Strada Copilului: trecerea prin plan

Andrei a citit planul (obiective, ce nu facem, anti-obiective, stack, fluxuri, arhitectură). Ce s-a decis sau discutat:

| Subiect | Ce s-a zis |
|---|---|
| Motorul AI | Rămâne **varianta C, hibridă**: codul conduce pașii, clasificarea merge în paralel, agentul investigator pornește doar la semnale de risc. |
| **Verificator la final** | Să adăugăm un **Opus** care ia toate datele la sfârșit și le verifică. |
| **Model rapid în loc de Haiku** | Un model mult mai ieftin și aproape instant (~900 ms) în locul lui Haiku, pentru pașii unde doar decide, nu structurează (de exemplu comparația). Numele s-a auzit „GV”: **de lămurit care e.** |
| Decizia AI-ului | AI-ul poate decide să nu recomande deloc pe cineva (exemplu: notă sub 12 la o categorie, când media e 22). Cineva a zis că scorul „nu trebuie să fie relativ”, ceea ce intră în conflict cu discuția din Sutașului 1. |
| Scorul | Rămâne cum e în plan: **calculat în cod**, AI-ul doar îl explică. |
| Swipe ca la Tinder | Cineva a zis „nu-mi place ideea”, iar celălalt a răspuns „Ok”. **De confirmat dacă renunțăm la swipe.** |
| Reanaliza nocturnă | Daris: o dată pe noapte e prea scump. Mai bine o dată pe săptămână sau în funcție de cât de des postează influencerul, cu limite. În demo rămâne butonul „Reanalizează acum”. |
| Controversele | Dezbatere deschisă. Unul: nu-i scoatem complet pe cei controversați, că nimeni nu mai câștigă bani de pe ei. Celălalt: niciun brand nu ia acum un influencer controversat, deci îi punem jos, cu roșu. |
| Brandurile mici | Majoritatea sunt firme mici cu campanii de 1.000–2.000 €. Pentru ele, primul din listă e practic o garanție de campanie bună. |

## 3. Intrarea Sutașului 2: ideea pe scurt (aproape gata de pitch)

1. Scăpăm patronii și oamenii de marketing de partea care durează cel mai mult: **research-ul** de influenceri.
2. Verificăm profilurile influencerilor și business-ul brandului (site și produs introduse pe platformă).
3. Facem cele mai bune potriviri.
4. **Nou:** dăm idei de reclamă pentru fiecare influencer: formatul, ce să spună, cum să se poarte. Le scoatem din
   ce a funcționat deja la el.
5. Urmărirea campaniei și un **preț aproximativ**.
6. Exemplul de folosire: am o băutură răcoritoare, pun site-ul, o poză și cum funcționează produsul, primesc automat
   top 5 influenceri, zic că am 6.000 € și cum îi împart, aleg zona și vârsta publicului.

---

## Ce rămâne de hotărât

1. **Scorul relativ (cel mai bun = 100) sau scorul brut?** Riscul: un 100 afișat peste o potrivire brută de 25
   încalcă anti-obiectivul „brandul trebuie să vadă de ce i se recomandă cineva” și poate fi citit de juriu ca
   înșelător. Propunere: **ambele**. Clasamentul relativ pentru ordine, plus o etichetă onestă de potrivire
   („potrivire slabă / bună / foarte bună”) din scorul brut.
2. **Swipe sau listă?**
3. **Care e modelul „GV”** care înlocuiește Haiku?
4. **Controversații:** jos cu roșu, ascunși sau lăsați la alegerea brandului printr-un filtru?
5. **Ideile de reclamă, urmărirea campaniei și prețul** apar în pitch-ul lui Daris, dar urmărirea campaniei e în
   „ce nu facem mâine”. Ideile de reclamă ar fi ieftin de adăugat în sinteza Sonnet. Restul doar le spunem în pitch.
