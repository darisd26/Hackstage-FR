# 24 · MOCAPP față de noi: cum lucrează ei, de unde au datele și ce facem mai bine

Căutat pe 2026-12-12 (site-ul mocapp.net, pagina de prețuri, interviuri din ZF, Forbes, Revista Biz). Completează
secțiunea „MOCAPP în detaliu” din [06_concurenta_si_cifre.md](06_concurenta_si_cifre.md).

**Ce e sigur și ce e dedus:** marcăm cu *(dedus)* ce nu scrie nicăieri explicit. Cifrele lor diferă de la an la an
(500 de influenceri în 2018, 2.000 în 2024, 7.500+ în 2026), așa că le spunem ca „spun ei”.

---

## 1. Cum funcționează MOCAPP, pas cu pas

1. **Contul.** Brandul își face cont gratuit, cu probă de 48 de ore.
2. **Abonamentul** (pagina de prețuri, acum):
   - **Grow, 110 €/lună:** chat direct cu influencerii, un om din echipă, 1 oră de asistență pe lună, cel mult 3 branduri.
   - **Advanced, 276 €/lună:** cercetare personalizată după „48 de criterii”, măsurarea rezultatelor, 4 ore de asistență.
   - **MOCAPP 360°:** campania făcută de echipa lor (full-service), preț la cerere.
   - Pe lângă abonament, **iau comision din bugetul campaniei**, plătit din onorariile influencerilor (spune ZF).
     Pe blogul lor apar 15–25% din buget plus 1.500–2.000 € pentru cercetare (vezi `23`).
3. **Căutarea.** Un **motor de căutare cu filtre**: rețea, oraș, țară, nișă, tip de creator (actor, model, vedetă,
   expert), număr de urmăritori. Fondatorul spune că găsești 20–50 de influenceri relevanți în jumătate de oră, apoi
   **brandul alege singur**, după buget. Pe site scrie „AI Discovery engine”, fără alte detalii.
4. **Propunerea personalizată** în **24–48 de ore**, făcută de echipa lor (planurile mari).
5. **Contracte digitale** (semnate și de pe telefon), un singur buget negociat pentru toți influencerii.
6. **Măsurarea:** linkuri urmărite și coduri de reducere generate automat, rapoarte, feedback pe livrabile.
7. **Creativitatea** (brief-ul, ideea de clip) o aduce **agenția clientului** (spune ZF). La 360° o face echipa lor,
   „de la concept la execuție”, adică **oameni, nu unealta**.

**Pe scurt:** MOCAPP e o **bază de influenceri verificați + un marketplace + o agenție**. Puterea lor e baza de date
și relațiile, nu analiza.

## 2. De unde au datele despre influenceri

| Ce | Ce știm |
|---|---|
| **Influencerii se înscriu singuri** | Da, cu formular și **verificare manuală**. Fondatorul spune că refuză ~40% dintre cei care cer să intre. Influencerul semnează contract cu platforma. |
| **Ce are fiecare profil** | demografia publicului, performanța din trecut, onorariile (rate card) și verificări de siguranță a brandului. Un indicator propriu: „community quality rate”. Spun că statisticile sunt „actualizate zilnic”. |
| **Rate card-urile** | sunt în platformă („mii de rate card-uri”). *(dedus)* Le dau influencerii sau managerii lor la înscriere. |
| **HypeAuditor** | e partenerul **studiului anual** (EMV-ul și cheltuielile sunt modelate de HypeAuditor). **Nu scrie** că profilurile din platformă vin de la HypeAuditor. *(dedus)* E foarte probabil că îl folosesc pentru urmăritori falși și demografie. |
| **API-urile oficiale Instagram / TikTok** | **nu sunt pomenite nicăieri**. *(dedus)* Demografia vine fie din capturile de statistici trimise de creator, fie dintr-un furnizor ca HypeAuditor. |

**Concluzia:** datele lor sunt **o bază închisă, curatoriată de oameni**. E un avantaj (verificate) și o slăbiciune
(lent, 7.500 de oameni din ~325.000 de conturi de creatori din România, adică ~2%).

## 3. Cum putem lua noi datele (legal)

**La hackathon:** doar date fictive, generate de cod (Art. 9.4 și 9.5 din regulament: fără scraping, fără date
personale reale în AI). Asta nu se schimbă.

**În produsul real, în ordinea în care le-am face:**

1. **Creatorul își conectează contul** (OAuth, cu acordul lui), la fel ca la Stripe sau Google:
   - **Instagram** (cont Business sau Creator): API-ul oficial Meta dă urmăritori, reach, vizualizări pe postare și
     demografia urmăritorilor (vârstă, gen, oraș).
   - **TikTok**: API-ul pentru dezvoltatori dă profilul și statisticile clipurilor; pentru demografie există API-ul
     de business și programul TikTok One / Creator Marketplace, pentru parteneri aprobați.
   - **YouTube**: YouTube Data API + YouTube Analytics (demografie, timp de vizionare).
   - Avantajul: **datele sunt cele reale, din contul creatorului**, nu estimate din afară. Urmăritorii falși se văd
     direct (reach mic față de urmăritori), iar MOCAPP nu face asta.
2. **Un furnizor de date licențiat** (HypeAuditor, Modash etc.), prin API, pentru creatorii care nu s-au înscris încă.
   Îi plătim pe ei, ei răspund de cum au strâns datele. Bun ca să pornim cu o bază mare din prima zi.
3. **Exportul manual** (capturi sau CSV din statistici), ca rezervă, pentru creatorii mici.
4. **Rezultatele campaniilor făcute prin noi** (vizualizări, clickuri, vânzări pe cod). Asta e **singura sursă pe
   care n-o are nimeni altcineva**: fiecare campanie încheiată face predicția mai bună.

*De verificat înainte de a promite în pitch:* ce câmpuri exacte dă azi fiecare API și ce aprobări cere (Meta și
TikTok își schimbă des regulile). În pitch spunem doar „prin API-urile oficiale, cu acordul creatorului”.

## 4. Comparația

| | **MOCAPP** | **AMPRENTA (noi)** |
|---|---|---|
| Pentru cine | marketeri și agenții | **patronul fără echipă de marketing**, plus agenții și label-uri |
| De unde pornești | filtre (nișă, oraș, urmăritori) | **site-ul și produsul tău**, lipite într-un câmp |
| Cine alege | brandul, din listă, sau echipa lor în 24–48 h | aplicația, în ~1 minut, **cu motivul scris** pentru fiecare |
| Potrivirea | pe brand și pe public | **pe produs**: același brand poate avea alt creator pentru fiecare produs |
| Ce analizează | public, performanță, preț, verificare manuală | aceleași, plus **valori, ton, ce clip îi iese, credibilitatea la reclame, ce îl mișcă pe public** |
| Urmăritori falși | verificare manuală + (probabil) HypeAuditor | semafor 🟢🟡🔴 **cu dovada** („+200K urmăritori într-o lună, vizualizări 2%”) |
| Rezultatul estimat | nu (doar măsurare după campanie) | **înainte să plătești**: vizualizări, cost pe vizualizare, mixul în buget |
| Campania și clipul | le aduce agenția clientului sau echipa 360° | **generate automat**: tipul de campanie, formatul clipului, 3 concepte cu hook și script |
| Datele | bază închisă, ~7.500 de creatori | conturi conectate prin API + furnizor licențiat + rezultatele campaniilor noastre |
| Preț | 110–276 €/lună + 15–25% comision | abonament mic + comision de 5–8% (vezi `23`) |
| Agenți AI | nu | **asistentul AI al patronului poate folosi aplicația singur** |

**Ce au ei și noi nu (de spus cinstit dacă întreabă juriul):** 9 ani de relații, contracte și plăți gata făcute,
creatori verificați de oameni, clienți mari. Răspunsul nostru: *„Nu vrem să înlocuim o agenție ca MOCAPP. Le putem
fi chiar unealta: noi facem analiza în minute, ei rămân cu relațiile și contractele.”*

## 5. Ce ajutăm în plus: ce campanie și ce tip de clip

Asta e partea pe care **nu o face automat nimeni**. MOCAPP îți dă omul; noi îți spunem și **ce să facă omul**.

### Din ce date

| De la | Ce luăm |
|---|---|
| **Produs** | categoria, prețul, dacă **se vede imediat ce face** (nota 2–10 din P8: cremă = 9, asigurare = 2), dacă e cumpărat din impuls sau după gândire, sezonul |
| **Business** | obiectivul (notorietate, vânzări, lansare), bugetul, publicul țintă, tonul brandului, liniile roșii, dacă are cod de reducere și pagină de produs |
| **Influencer** | **ce clip îi iese** (formatul și hook-ul cu cele mai multe vizualizări, categoria 12 din `14`), credibilitatea la reclame (5), tonul (8), ce îl mișcă pe public (11), prețul (13) |

### Regulile (le aplică codul, AI-ul doar scrie conceptul)

**Tipul de campanie**, după obiectiv și produs:

| Situația | Campania recomandată |
|---|---|
| Obiectiv **vânzări**, produs ieftin, cumpărat din impuls | **mulți micro-creatori** (10–30), fiecare cu **cod de reducere propriu**, plata parțial pe rezultat |
| **Lansare** de produs nou | **val în 2 pași**: 2–3 creatori mari în aceeași săptămână (notorietate) + micro-creatori o săptămână după (dovadă socială) |
| **Notorietate** de brand | **ambasador pe 3–6 luni**: 1–2 creatori potriviți pe valori, cu postări repetate (încrederea crește cu repetarea) |
| Produs **scump** sau tehnic | **review lung** (YouTube sau clip de 60–90 s) + recenzie sinceră, cu plusuri și minusuri |
| Buget mic, vrei reclame plătite | **UGC**: creatorul filmează, brandul promovează clipul din contul lui (cost fix, fără onorariu de vedetă) |
| Business local (restaurant, salon) | **creatori din același oraș**, vizită filmată, ofertă doar pentru urmăritorii lor |

**Formatul clipului**, după cât de „vizibil” e produsul:

| Produsul | Formatele care merg |
|---|---|
| Se vede imediat ce face (nota 7–10): cosmetice, mâncare, gadgeturi | **înainte / după**, **tutorial**, **test pe loc**, **unboxing**, „get ready with me” |
| Se vede parțial (4–6): haine, băuturi, aplicații | **o zi din viața mea**, **POV**, **comparație** („am încercat 3, uite care”), trend cu sunet popular |
| Abstract (1–3): asigurări, bănci, servicii | **skit / poveste** cu o problemă și rezolvarea ei, **umor**, **„lucruri pe care nu le știai”** |

**Apoi îl potrivim pe creator:** dintre formatele bune pentru produs, îl alegem pe cel care **lui îi iese cel mai
bine**. Dacă produsul cere tutorial, dar creatorul face doar skituri, îi propunem un skit cu produsul în el, nu îl
forțăm într-un format în care pierde vizualizări. Dacă **credibilitatea la reclame** e mică, recomandăm integrare
naturală (produsul în fundal sau în poveste), nu clip dedicat.

**Ce primește patronul** (ecranul de concept, marcat „AI-generated”):
- tipul de campanie și **de ce** („produs ieftin, vrei vânzări → 12 micro-creatori cu cod”);
- **mixul în buget**: cine, câte clipuri, cât costă, câte vizualizări estimate;
- **3 concepte de clip** pentru fiecare creator: formatul, hook-ul din primele 3 secunde, scriptul pe scurt, unde
  apare produsul, chemarea la acțiune;
- **ce să măsoare** (cod de reducere, link urmărit) și un avertisment dacă îi lipsește ceva („nu ai cod de reducere:
  n-o să știi câte vânzări a adus campania”).

**Exemplu (un energizant fără zahăr generat de AI, vânzări, 4.000 €):** produs vizibil (6/10), ieftin, din impuls →
campanie cu micro-creatori și coduri. Creatorul de fitness, căruia îi merg clipurile „înainte de sală”, primește
POV-ul „antrenament la 6 dimineața, fără zahăr”. Comediantul, căruia îi merg skiturile, primește skitul „colegul care
bea 3 cafele vs. eu”.

### Fraza pentru pitch

> „MOCAPP îți spune **cine**. Noi îți spunem **cine, de ce, cât aduce și ce clip să filmeze**, în un minut, pornind
> doar de la site-ul tău.”

## 6. Lucrează Global Records cu MOCAPP?

**Nu am găsit nicio dovadă.** Pe site-ul MOCAPP, în studiu și în interviuri nu apare nici Global Records, nici
diviziile lor. Clienții pomeniți de MOCAPP sunt branduri (Vodafone, Orange, Adidas, Carrefour, ING, Kaufland,
Samsung, Revolut), nu case de discuri.

**De ce credem că nu, cel puțin nu ca relație principală:**
- Global Records are **propria echipă** pentru asta: **Global Talent United** (peste 600 de campanii de endorsement
  cu artiștii lor) și **The Drop**, divizia care leagă artiștii de branduri. Adică fac în casă ce face MOCAPP.
- Pentru ei MOCAPP e mai degrabă **concurent** la bugetele brandurilor decât furnizor.
- Fondatorul MOCAPP, Florin Grozea, vine din muzică și a avut propria agenție de talente (Hit Yourself), separată
  de MOCAPP din 2018. Nicio legătură cu Global.

**Ce nu putem exclude:** unii artiști Global pot apărea individual în baza MOCAPP, sau pot fi lucrat pe campanii
punctuale ale unui brand. N-am găsit asta, dar nici nu se vede din afară.

**De ce contează pentru noi:** Global e în juriu și **are deja o echipă care caută branduri pentru artiști**.
AMPRENTA în modul invers („artistul tău → ce branduri să sune, cu pitch-ul gata”) e **unealta pentru echipa lor**,
nu un MOCAPP în plus. Nu îi întrebăm dacă lucrează cu MOCAPP; le spunem ce câștigă echipa Global Talent United.

---

## Surse

- MOCAPP: [mocapp.net](https://mocapp.net/) · [platforma](https://mocapp.net/platform/) ·
  [prețuri](https://mocapp.net/pricing/) · [studiul 2026](https://mocapp.net/influencer-marketing-romania-study-2026/)
- [ZF, oct. 2026, interviu cu Florin Grozea](https://www.zf.ro/zf-it-generation/start-up-update-florin-grozea-fondatorul-ceo-ul-mocapp-platforma-influencer-marketing-profitabili-2024-iar-anul-acesta-ne-apropiem-1-5-mil-euro-cifra-afaceri-2027-prioritatea-noastra-ne-extindem-23255399)
- [Forbes România, 2024](https://www.forbes.ro/?p=407331) ·
  [Revista Biz, interviu 2018](https://www.revistabiz.ro/florin-grozea-mocapp-ajuta-brandurile-sa-gaseasca-cei-mai-potriviti-influenceri/) ·
  [Revista Biz, abonamente 2022](https://www.revistabiz.ro/mocapp-lanseaza-un-nou-tip-de-abonament/)
- Global Records: [Global Talent United, Forbes](https://www.forbes.ro/global-talent-united-derulat-peste-600-de-campanii-de-endorsement-ultimul-87888) ·
  [The Drop, Business Review](https://business-review.eu/business/media-marketing/global-records-launches-the-drop-a-special-projects-division-for-artists-and-brands-261217)
- API-uri de date: [TikTok Creator Marketplace API, TechCrunch](https://techcrunch.com/2021/08/31/tiktoks-new-creator-marketplace-api-lets-influencer-marketing-companies-tap-into-first-party-data) ·
  [Modash API](https://www.modash.io/influencer-marketing-api)
