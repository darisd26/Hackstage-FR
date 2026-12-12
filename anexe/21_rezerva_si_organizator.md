# 21 · Planul de rezervă, cheia API și întrebările pentru organizator

Scris pe 2026-12-11.

---

## 1. Ce facem dacă pică ceva

| Ce pică | Cum ne dăm seama | Ce facem |
|---|---|---|
| **Internetul locației** | deploy-ul nu se încarcă | hotspotul de pe telefon (verificat sâmbătă dimineață că merge pe laptop) |
| **Internetul complet** (și hotspotul) | nimic nu se încarcă | aplicația pornită local (`npm run dev`, pornită înainte de scenă); exemplele merg din cache, fără internet |
| **API-ul Anthropic** (lent, limită, cădere) | cererile live durează peste 15 s sau dau eroare | exemplele merg oricum din cache; pentru o cerere nouă, ecranul spune „AI-ul nu răspunde acum, uite exemplul”. Nu reîncercăm pe scenă. |
| **Cheia API golită sau oprită** | eroare 401/429 | a doua cheie (sau limită mărită) pregătită în `.env.local`, schimbată în `.env` pe VPS în 2 minute |
| **Deploy-ul stricat la ultimul push** | deploy-ul arată eroare | pe VPS, înapoi la commitul bun de dinainte și repornire cu pm2 (fără cod nou) |
| **Proiectorul** (culorile închise se spală, rezoluție mică) | la proba de duminică dimineață, nu se citesc cifrele | zoom 125–150%; variantă de contrast mai mare (fond mai deschis), un buton ascuns sau `?contrast=1` |
| **Laptopul care prezintă** | nu pornește, nu se conectează la proiector | al doilea laptop, cu aceeași aplicație deschisă pe deploy și local; adaptoarele la amândoi |
| **Demo-ul live, pe scenă** | ceva nu se încarcă în 5 s | pornim **videoul de rezervă** (înregistrat sâmbătă la 21:00), fără scuze lungi: „uite cum arată” |
| **Un membru lipsește** | – | regulamentul cere minimum 2 prezenți; suntem doar doi, deci venim amândoi (Art. 4.7) |

**Duminică, 09:00–09:30:** deschidem deploy-ul pe internetul lor, încărcăm o dată toate exemplele, verificăm
proiectorul dacă ne lasă, verificăm sunetul videoului.

## 2. Cheia API (ca să nu ne-o golească nimeni)

Linkul și QR-ul ajung la juriu, la mentori și la alte echipe.
- **Limită de cheltuială** în Anthropic Console: [de exemplu 30 $], cu alertă la 50%.
- **Limită de cereri pe IP** la rutele cu AI (de exemplu 10 pe oră); brandurile salvate pentru „Reluare” nu consumă.
- **Pe linkul public**, cererile noi (brief scris de mână) merg doar cu un cod scurt pe care îl dăm noi juriului; fără
  cod, apare doar „încearcă exemplele”. Pe laptopul nostru, merge tot.
- Cheia nu apare niciodată în repo, în capturi sau în videoul de rezervă (atenție la `.env.local` deschis pe ecran).
- **După eveniment** (luni): rotim cheia. Deploy-ul rămâne (repo-ul și prototipul trebuie să fie accesibile 12 luni,
  Art. 5.5), dar pe cache.

## 3. Repo-ul și predarea

- Repo pe **contul personal** al lui Andrei (nu în organizația Chromify), creat gol azi.
- **Fără licență open-source** în repo (organizatorul are opțiunea de cumpărare de la Art. 8.4; nu complicăm).
- Dacă e privat: acces de citire pentru conturile date de organizator, **înainte de 11:00 duminică**.
- **Predarea, duminică 10:00–11:00** (nu la ultimul minut): link la prototip, link la repo, videoul demo, slide-urile
  (`/pitch`), README-ul cu „AI folosit”. Trimitem la 10:15 și verificăm că linkurile se deschid de pe telefon, fără cont.
- Repo-ul trebuie să rămână accesibil **12 luni**.

## 4. Întrebări pentru organizator (azi pe Discord, apoi la check-in)

**Azi, pe Discord, cât mai devreme** (de răspunsul lor depind lucruri de azi):
1. **Videoul de prezentare:** putem veni cu cadre video generate înainte (o scenă cu un personaj fictiv), montate la
   eveniment cu ecranele reale ale aplicației? Sau tot materialul video trebuie făcut la eveniment? *(Fără un „da”
   scris, nu generăm nimic: `13`.)*
2. **Textele pregătite:** putem pune în repo, la 10:00, texte pregătite înainte ca cercetare: prompturile AI,
   formula descrisă în cuvinte, configurările generice pentru Claude (agenți, skill de brand), brand book-ul și
   logo-ul? Le declarăm în README.
3. Avem voie să lucrăm la proiect **noaptea, în afara locației** (22:00–09:00)?

**La check-in sau la deschidere:**
4. Cum și unde se face **predarea** duminică (formular, email, link)? Ce conturi de GitHub primesc acces dacă repo-ul
   e privat?
5. Demo-ul se face de pe **laptopul nostru**? Ce conector are proiectorul (HDMI / USB-C)? Are sunet?
6. Ce **materiale de artist** primim pentru jackpot?
7. **Selly și Global Records:** ne pot da câțiva artiști sau creatori care sunt de acord, în scris, să fie analizați
   pentru modul agenție (`16`, partea 3)? Demo-ul nu depinde de răspuns.
8. Se poate testa proiectorul duminică înainte de 11:00?

## 5. Ce luăm (de bifat azi)

Buletinul · ambele laptopuri + încărcătoare · prelungitor · adaptoare HDMI și USB-C · hub · căști · mouse ·
telefonul cu hotspot (și încărcător) · baterie externă · bani pentru mâncare (prânz și cină nu sunt garantate) ·
videoul de rezervă și slide-urile salvate și local, nu doar pe internet.
