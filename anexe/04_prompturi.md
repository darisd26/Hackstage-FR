# 04 · Prompturile AI (texte pregătite dinainte; codul care le folosește se scrie la eveniment)

Toate cer **răspuns JSON strict**, ca să fie ușor de folosit în aplicație. Modelul: unul rapid pentru ce rulează live (P1a, P1, P8, P4) și unul mai bun pentru ce rulează o singură dată (P0, P7);
le alegem pe loc după viteză. **Fără embeddings** (Anthropic nu are model de embeddings): valorile se aleg dintr-o
listă fixă (`03`).
**Regulă:** în prompturi și în date punem doar **date fictive**, niciodată date despre oameni reali (Art. 9.5).

---

## P0 · Datele fictive (o singură dată, sâmbătă dimineață)

**Schimbat pe 11.12** (`17_verificare_completa.md`, 2.3): **cifrele le face codul, textele le scrie AI-ul.** Modelele
greșesc la aritmetică: dacă le cerem să țină mediile la ±20%, ER-ul corect și capcanele exacte, regenerăm de multe ori.
Codul le face coerente din prima, iar c07 dă 90 garantat.

**Ordinea:**
1. **P0a (AI):** lista celor 30 (nume, handle, nișă, mărime, caz special). O cerere.
2. **Generatorul (cod, rețeta din `02_date.md`):** toate cifrele: urmăritori și curba lunară, audiența, onorariile,
   cele 10 clipuri (dată, format, sponsorizat sau nu, toate cifrele, câte comentarii generice să aibă) și campaniile
   anterioare (fostul P0c). Sămânță fixă, deci aceleași date la fiecare rulare.
3. **P0 (AI):** doar textele, pe scheletul de la pasul 2, câte 3 creatori pe cerere (10 cereri în paralel).
4. **P0b (AI):** cele 8 branduri, cu textul site-ului.
5. **Verificarea (cod):** testele de la finalul rețetei din `02`. Dacă un test pică, se repară rețeta, nu se
   regenerează la noroc.

Toate cererile folosesc **răspuns JSON structurat** (schema trimisă în cerere), nu doar „răspunde cu JSON”.

### P0a · Lista celor 30 (cine e fiecare, fără detalii)
```
Facem date FICTIVE pentru o aplicație demo de potrivire între branduri și creatori din România.
Generează lista a 30 de creatori inventați (nume și handle-uri care să nu aparțină unor persoane reale).
Handle-urile au doar litere mici fără diacritice, cifre, punct și underscore (cum cer TikTok și Instagram).
Numele afișat poate avea diacritice.
6 nișe, câte 5: comedie, fitness, fashion, gaming, muzică/festival, food.
Mărimi: 8 micro (10K–50K), 12 medii (50K–300K), 8 mari (300K–1M), 2 foarte mari (1M+).

Unul dintre ei e FIX, exact așa (păstrează-i id-ul c07; ceilalți primesc c01–c30, fără c07):
{"id":"c07","handle":"@tudor.glumeste","nume_afisat":"Tudor Glumește","nisa":"comedie","marime":"mare","caz_special":"exemplul_din_pitch"}

Printre ceilalți, pune exact aceste cazuri speciale (câte unul):
- "urmaritori_cumparati": comedie, mare;
- "pariuri": gaming sau comedie, mediu, postează uneori despre pariuri sportive;
- "competitor_recent": fitness sau comedie, mediu, a avut luna trecută campanie cu „Fulger Drink”;
- "micro_perfect": comedie studențească, micro;
- "reclame_slabe": mare, clipurile lui normale merg foarte bine, cele sponsorizate foarte slab;
- "like_uri_ascunse": fashion, mediu, și-a ascuns like-urile și vizualizările pe Instagram.
Toți ceilalți au "caz_special": null.

Răspunde doar cu JSON valid:
{"creators":[{"id":"c01","handle":"@...","nume_afisat":"...","nisa":"...","marime":"micro|mediu|mare|foarte_mare","caz_special":null}]}
```

### P0 · Textele, câte 3 creatori pe cerere (cifrele le-a făcut deja generatorul)
```
Facem date FICTIVE pentru o aplicație demo. Mai jos sunt 3 creatori inventați. Cifrele sunt deja calculate
de noi și NU le schimbi. Tu scrii doar textele.
{schelet_3_creatori}
(pentru fiecare: id, handle, nișă, mărime, oraș, caz special, formatele lui; pentru fiecare clip: id, platformă,
dată, format, sponsorizat de (brand inventat sau null), subiect special (de ex. "pariuri") sau null, performanța
față de media lui (de ex. 2,1×), câte dintre cele 5 comentarii să fie generice)

Pentru fiecare creator scrie:
- "bio": 1–2 fraze, ca pe TikTok;
- "agentie": "independent" sau un nume inventat de agenție;
- "linii_rosii_creator": [] sau 1–2 din: alcool, pariuri, politică, tutun și vape, diete extreme;
- "exclusivitati_active": [] sau o frază scurtă (de ex. "băuturi energizante până în martie"), doar la 2–3 creatori;
- pentru fiecare clip, în ordinea primită:
  "descriere" (ca pe TikTok, cu emoji dacă se potrivește), "hashtaguri": [...],
  "transcriere": 2–3 fraze, ce spune creatorul, potrivite cu formatul (un skit are replici, un tutorial are pași,
  un clip vorbit la cameră e un monolog),
  "comentarii_exemplu": exact 5 comentarii scurte; câte generice ți-am cerut („🔥🔥”, „nice”, „super”), restul
  legate de clip (glume, reacții, întrebări). La clipurile sponsorizate, cel puțin o întrebare despre produs
  („unde îl găsesc?”), dacă nu cere altfel cazul special.
Un clip care a mers peste 1,5× începe cu un hook puternic în primele cuvinte; unul sub 0,8× începe plat.

Reguli: totul în română naturală, ca la creatori români; fără mărci, artiști, piese, locuri private sau persoane
reale; brandurile din clipurile sponsorizate sunt cele din schelet. Fără cifre de audiență în texte.
Cazurile speciale, în texte:
- "pariuri": clipurile marcate "pariuri" vorbesc explicit despre pariuri sportive (bilete, cote);
- "competitor_recent": clipul sponsorizat de „Fulger Drink” arată produsul natural, ca pe o băutură energizantă;
- "reclame_slabe": clipurile sponsorizate sunt monologuri rigide la cameră; comentariile lor: „iar reclamă”, „skip”;
- "urmaritori_cumparati": comentariile generice nu au nicio legătură cu clipul;
- "micro_perfect": comentarii calde, multe întrebări;
- "exemplul_din_pitch": skiturile despre viața de student, sesiune și sală; tonul jucăuș, nu vulgar; la cele 2
  clipuri sponsorizate, o întrebare despre produs din 5 comentarii (nu mai mult).

Răspunde doar cu JSON valid:
{"creators":[{"id":"...","bio":"...","agentie":"...","linii_rosii_creator":[],"exclusivitati_active":[],
"clipuri":[{"id":"...","descriere":"...","hashtaguri":[],"transcriere":"...","comentarii_exemplu":[]}]}]}
```

### P0b · Cele 8 branduri (cu textul site-ului, ca să putem rula P1a și P8 pe ele)
```
Facem date FICTIVE pentru o aplicație demo. Generează 8 branduri românești inventate (nume, site-uri și
produse care nu există): băutură energizantă, bancă pentru tineri, festival, aplicație de food delivery,
brand de haine, telefon, aplicație de studiu, brand de cosmetice.

Niciun brand nu e fix: inventează-le la întâmplare (nume, oraș, vechime, public, ton, linii roșii, competitori),
fără nume care seamănă cu mărci reale. Cifrele (urmăritori, buget, procente) le primești de la cod; nu le schimba.

Pentru fiecare brand:
- "id" (scurt, fără diacritice, de ex. "brand-01"), "nume", "industrie", "site": "/site/<id>" (pagina o servește
  aplicația noastră, vezi mai jos), "oras", "vechime_ani", "unde_vinde",
  "conturi_sociale": {"tiktok": urmăritori, "instagram": urmăritori};
- "text_site": 150–250 de cuvinte, cum ar arăta pagina principală + „despre noi” + pagina produsului.
  La 2 branduri pune intenționat o afirmație riscantă (de ex. „cel mai sănătos energizant din România”,
  „slăbești garantat”), ca s-o prindă analiza;
- "produse": [{"nume","descriere","pret_lei","link","cod_reducere": null sau un cod}];
- "brief": 3–5 fraze, cum le-ar scrie un patron grăbit (nu un marketer);
- "public_tinta": {"varsta", "gen", "orase", "venit": "mic|mediu|mare", "interese": [...]};
- "linii_rosii": [...], "competitori": [...] (inventați);
- "campanie": {"obiectiv": "notorietate|vanzari|lansare", "buget_eur", "platforme", "formate_dorite",
  "perioada", "masura_succesului", "cati_creatori"}.
Lasă la 3 branduri fără cod de reducere și la unul fără conturi sociale, ca analiza să aibă ce sfătui.

Răspunde doar cu JSON valid: {"brands":[...]}.
```

### P0c · Campaniile anterioare
**Nu mai e prompt:** le face generatorul, după rețeta din `02`, cu numele de branduri inventate de acolo.

### P0b2 · 12 branduri „ușoare” pentru modul agenție (doar la nivelul 4)
Fără site și fără text: nume, industrie, public țintă, valori din lista fixă, linii roșii, buget, platformă. Cu 8
branduri, lista „ce branduri să sune artistul” ar fi prea subțire. Același format JSON ca P0b, fără "text_site".

### Site-urile fictive
`.example` nu se poate deschide pe internet. Aplicația servește site-ul fiecărui brand la `/site/<id>` (de exemplu
`https://<aplicatia>/site/<id>`), o pagină simplă făcută din "text_site", "produse" și "nume".
Butonul „Citește” descarcă pagina de acolo, exact ca pe un site străin. Așa citirea e reală, dar fără mărci reale.

## P1a · Ce spune site-ul firmei (înainte de P1)
Serverul descarcă pagina principală și cel mult 3 pagini legate („despre”, „produse”), scoate textul din HTML și
păstrează cel mult ~6.000 de caractere. Rezultatul intră în P1 ca `{site}`.
```
Ești strateg de brand. Mai jos e textul de pe site-ul unei firme și ce a scris firma despre ea și produs.
Site: """{text_site}"""
Despre firmă: """{detalii_firma}"""
Produsul promovat: """{produs}"""
Răspunde doar cu JSON:
{
 "ce_vinde": "o frază", "produs": "...", "pret": "ieftin | mediu | premium | necunoscut",
 "public_probabil": "o frază", "orase": ["..."], "valori": ["..."], "ton_texte": "o frază",
 "competitori_mentionati": ["..."],
 "citate": ["2-3 fraze scurte din site care susțin concluziile"]
}
Folosește doar ce scrie în text. Ce nu reiese din text lași gol, nu inventezi.
```

## P1 · Amprenta brandului (din site + brief)
```
Ești strateg de influencer marketing. Din brief-ul de mai jos extrage profilul brandului.
Brief: """{brief}"""
Ce am aflat din site (poate lipsi): {site}
Când brief-ul și site-ul se contrazic, brief-ul are prioritate.
Răspunde doar cu JSON:
{
 "industrie": "...",
 "public_tinta": {"varsta": {"13-17":0,"18-24":0,"25-34":0,"35-44":0,"45+":0}, "gen": {"B":0,"F":0}, "orase": ["..."]},
 "valori": ["5-8 valori, DOAR din lista de mai jos"],
 "ton": {"umor":0-1,"seriozitate":0-1,"energie":0-1,"eleganta":0-1,"autenticitate":0-1,"controversa":0-1},
 "linii_rosii": ["DOAR din: alcool | pariuri | politica | limbaj_vulgar | tutun_vape | sport_extrem | diete_extreme | religie | altele"],
 "linii_rosii_altele": ["ce nu intră în categoriile de mai sus, în cuvintele brief-ului"],
 "competitori": ["..."],
 "platforme": ["tiktok","instagram","youtube"],
 "buget_eur": numar_sau_null,
 "obiectiv": "awareness | vanzari | descarcari | bilete | ...",
 "rezumat": "o frază despre ce vrea brandul și pentru cine"
}
Dacă o informație lipsește, deduce o valoare rezonabilă din context și marchează-o în "presupuneri": ["..."].
Adaugă "surse": {"valori":"site|brief|ambele", "ton":"...", "public_tinta":"..."}.
Lista de valori: umor, energie, sport, sănătate, studenție, preț accesibil, premium, local / românesc, familie, sustenabilitate, tehnologie, gaming, muzică, petrecere și festival, modă, frumusețe, mâncare, gătit acasă, călătorii, educație, carieră și bani, autenticitate, creativitate, aventură, comunitate, rebel, eleganță, minimalism, siguranță, inovație.
```
> Lista „presupuneri” o afișăm pe ecranul 3: „Am presupus că…”. Arată transparență.

## P2 · Amprenta creatorului: **inclusă în P7** (schimbat pe 11.12)
P2 și P7 citeau aceleași texte (bio + cele 10 clipuri) și scoteau amândouă tonul. Acum e **o singură cerere pe
creator** (P7), care dă și amprenta (valori din lista fixă, teme, ton, subiecte sensibile cu citat, rezumat), și
etichetele clipurilor. O singură sursă pentru ton.

## P3 · Explicația potrivirii: **opțional** (schimbat pe 11.12)
„De ce”-ul de pe card îl scrie **codul, după șablonul din `03`, pasul 4**: instant și fără cifre inventate. P3 rămâne
doar ca lustruire, la nivelul 4, dacă textul din șablon sună prea mecanic. Dacă îl folosim, codul verifică singur că
fiecare cifră din răspuns apare în datele trimise; dacă nu, rămâne textul din șablon.
```
Explică pe scurt, în română, de ce acest creator se potrivește (sau nu) cu brandul.
Folosește DOAR cifrele de mai jos, nu inventa altele.
Brand: {rezumat_brand}
Creator: {rezumat_creator}
Componente (0-1): audienta={A}, valori={V}, performanta={P}, integritate={I}, buget={B}; scor final={S}; risc={semafor}
Detalii: {detalii_calcul}   (de ex. "70% audiență 18-24 vs 80% țintă; ER 7,8% vs median nișă 5%")
Răspunde doar cu JSON:
{"de_ce": "max 2 fraze, concret, cu 1-2 cifre", "atentie": "max 1 frază despre risc sau null"}
```

## P4 · Conceptul de campanie (ecranul 6, marcat „AI-generated”)
```
Creează 3 concepte de clip scurt pentru {platforma}, în care creatorul {rezumat_creator}
promovează {rezumat_brand}. Obiectiv: {obiectiv}. Respectă tonul creatorului (autenticitatea contează mai mult decât
mesajul brandului) și liniile roșii ale brandului: {linii_rosii}.
Fără piese muzicale, mărci sau persoane reale; sunetul se descrie generic ("beat trap energic").
Răspunde doar cu JSON:
{"concepte":[{"titlu":"...","hook_2_secunde":"...","scenariu_4_cadre":["...","...","...","..."],
"cta":"...","hashtaguri":["..."],"sunet":"descriere generică","de_ce_merge":"o frază"}],
"cand_sa_posteze":"zi + interval orar, justificat de public","kpi":["..."]}
```

## P5 · Mesajul de outreach / brief-ul pentru creator (bonus)
```
Scrie un mesaj scurt, prietenos și profesionist (max 120 de cuvinte, în română) de la {brand} către {creator}
sau managerul lui, propunând colaborarea. Menționează de ce l-am ales ({de_ce}), formatul, perioada și bugetul
orientativ. Fără promisiuni nerealiste. Încheie cu o întrebare clară.
```

## P6 · Modul agenție: pitch de la artist către brand (bonus)
```
Ești manager de parteneriate într-o agenție de talente. Pentru artistul/creatorul {rezumat_creator}
(date fictive) și brandul {rezumat_brand}, scrie un pitch de 1 pagină către brand:
titlu, 3 argumente cu cifre (din: {cifre_audienta_si_performanta}), 2 idei de activare, investiție orientativă,
rezultate estimate ({predictie}). Ton încrezător, fără exagerări. Răspunde în Markdown.
```

## P7 · Amprenta creatorului + etichetele clipurilor (o cerere pe creator, o singură dată, salvată în JSON)

Rulează după P0, pe toți cei 30 de creatori (30 de cereri, în paralel). Rezultatul se salvează și în demo nu mai
rulează. Etichetele sunt **aceleași pentru orice brand**. Liniile roșii ale unui brand anume le verifică **codul**:
compară subiectele găsite aici (cu citat) cu liniile roșii ale brandului, pe aceeași listă de categorii (`03`).
Fără Jev în MVP (`17`, 2.7).
```
Ești analist de conținut pentru social media. Mai jos sunt ultimele 10 clipuri ale unui creator (date fictive):
descriere, hashtaguri, transcriere și câteva comentarii. Cifrele (vizualizări, like-uri) NU ți le dăm: le
calculăm noi. Tu doar citești textele și pui etichete.

Creator: nișa {nisa}, bio: """{bio}"""
Clipuri: {clipuri_fara_cifre}   (id, platformă, format, sponsorizat, descriere, hashtaguri, transcriere, comentarii)

Pentru FIECARE clip:
- "tema": o nișă din: comedie, fitness, fashion, gaming, muzica, food, lifestyle, educatie, altele;
- "hook": {"tip": "intrebare|soc|promisiune|umor|poveste|fara_hook", "nota": 1-5, "text": "primele cuvinte"};
  nota 5 = te oprește din scroll sigur; 1 = începe fără nimic interesant;
- "integrare_produs": doar la clipurile sponsorizate, altfel null:
  {"tip": "naturala|fortata|doar_mentiune", "cand": "inceput|mijloc|final", "dovada": "citat scurt"};
  naturala = produsul face parte din poveste; fortata = povestea se oprește pentru reclamă;
- "comentarii": procente care însumează 100:
  {"pozitive","negative","intrebari_despre_produs","generice"}; generice = emoji sau un cuvânt fără legătură
  cu clipul („🔥🔥”, „nice”);
- "subiecte_sensibile": [{"subiect": "alcool|pariuri|politica|limbaj_vulgar|tutun_vape|sport_extrem|diete_extreme|religie|altele", "dovada": "citat scurt"}]
  sau []; doar dacă apar explicit, cu dovada.

Pentru tot contul, din toate cele 10 clipuri și comentariile lor:
- "motivatori_public": procente care însumează 100 pe
  {"statut","economie","distractie","siguranta","apartenenta","curiozitate"}
  (ce caută oamenii care urmăresc creatorul ăsta: să arate bine, să economisească, să râdă, să fie în siguranță,
  să facă parte dintr-un grup, să afle ceva nou);
- "interese_public": 3–5 cuvinte;
- "semnale_neautentice": o frază sau null (de ex. „7 din 10 clipuri au doar comentarii generice”);
- amprenta creatorului:
  "valori": 5–8, DOAR din lista: umor, energie, sport, sănătate, studenție, preț accesibil, premium, local / românesc, familie, sustenabilitate, tehnologie, gaming, muzică, petrecere și festival, modă, frumusețe, mâncare, gătit acasă, călătorii, educație, carieră și bani, autenticitate, creativitate, aventură, comunitate, rebel, eleganță, minimalism, siguranță, inovație;
  "teme_recurente": [...];
  "ton": {"umor","seriozitate","energie","eleganta","autenticitate","controversa"} între 0 și 1;
  "rezumat": o frază: cine e, pentru cine face conținut, în ce stil.

Folosește doar ce scrie în texte. Nu inventa cifre. Răspunde doar cu JSON valid:
{"clipuri":[{"id":"...","format":"...","tema":"...","hook":{...},"integrare_produs":null,"comentarii":{...},
"subiecte_sensibile":[]}],
"motivatori_public":{...},"interese_public":[...],"semnale_neautentice":null,
"valori":[...],"teme_recurente":[...],"ton":{...},"rezumat":"..."}
```

**Ce face codul după P7** (nu AI-ul):
- **performanța clipului** = vizualizări ÷ mediana vizualizărilor contului; „viral” peste 3×;
- **formatul** clipului e cel din generator (nu îl mai corectează AI-ul), ca „ce îi merge” să iasă exact;
- **„ce îi merge”**: grupăm clipurile după format și după tipul de hook; pentru fiecare grup cu **cel puțin 2 clipuri**,
  mediana performanței (de ex. skit 2,1×, vorbit la cameră 0,6×);
- **credibilitatea la reclame**, cu formula din `03` (P);
- **subiectele sensibile ale contului** = reuniunea subiectelor de pe clipuri, fiecare cu primul citat;
- **clipurile cu cifre ascunse** nu intră în calcule; dacă rămân sub 2 clipuri într-un grup, grupul e „necunoscut”;
- **semnele de urmăritori neautentici** s1–s6 și indicele S (pasul 2b din `03`), cu procentul de comentarii
  generice luat din etichetele de mai sus;
- **notele 0–10** pe cele 13 categorii din `14`, din cifrele de mai sus.

## P8 · Fișa patronului: cele 11 categorii (după P1a și P1, live în demo)

P1 face **amprenta** (ce se compară cu creatorii). P8 face **fișa** pe care o vede patronul pe ecranul 3, cu note,
motive și sfaturi. Categoria 8 (bugetul) o calculează codul și o trimitem gata făcută.
```
Ești consultant de marketing pentru firme mici din România. Un patron vrea să-și promoveze produsul prin
influenceri. Mai jos e tot ce știm despre firmă. Fă-i fișa, cinstit și concret, ca și cum i-ai vorbi direct.

Site (text extras): """{text_site}"""
Ce a citit AI-ul din site (P1a): {rezultat_P1a}
Despre firmă (scris de patron): """{detalii_firma}"""
Produsul: """{produs}"""
Brief-ul: """{brief}"""
Amprenta brandului (P1): {rezultat_P1}
Bugetul, calculat de noi: {buget_eur} € ≈ {vizualizari_estimate} vizualizări la prețul mediu din nișă.

Pentru fiecare categorie: "nota" 0–10, "motiv" (o frază), "sursa": "site|detalii|brief|calculat|presupunere",
și, unde are sens, "sfat" (o frază, ce să facă patronul) sau null.

Categoriile și ce înseamnă nota:
1. "produsul": cât de clar e ce vinde, cât costă și pentru cine. Adaugă "cumparare": "impuls|gandita".
2. "se_arata_in_clip": cât de ușor se arată, se gustă sau se încearcă produsul într-un clip de 15 s
   (10 = se vede imediat ce face; 2 = abstract, ca o asigurare). Adaugă "formate_potrivite": [...].
3. "publicul_tinta": cât de clar și realist e definit publicul (vârstă, oraș, ce îi place).
4. "ce_il_misca": adaugă "motivatori": procente care însumează 100 pe
   {"statut","economie","distractie","siguranta","apartenenta","curiozitate"}; nota = cât de sigur ești.
5. "ton_si_valori": cât de clar și coerent e tonul brandului între site și brief.
6. "linii_rosii": cât de clar a spus ce nu vrea; adaugă "linii_rosii_sugerate": [...] dacă lipsesc unele evidente
   pentru produsul lui (de ex. la un energizant: „sport extrem fără protecție”).
7. "obiectivul": cât de clar e ce vrea de la campanie; adaugă "obiectiv": "notorietate|vanzari|lansare".
8. "bugetul": nu-l calcula; scrie doar "motiv" și "sfat" pe baza cifrelor primite (de ex. „ajunge pentru 3 creatori
   medii sau 1 mare”).
9. "pregatire_campanie": are pagină de produs, ofertă sau cod de reducere, conturi sociale active? Fără cod de
   reducere nu poate măsura vânzările din campanie; spune-i.
10. "povestea": se poate spune produsul într-o frază care prinde? Adaugă "fraza" și "unghiuri_clip": 3 idei scurte.
11. "afirmatii_riscante": adaugă "afirmatii": [{"citat": "exact din site sau brief", "de_ce": "o frază"}];
    caută promisiuni de sănătate, „cel mai bun / singurul”, garanții, prețuri care nu se pot dovedi.
    Nota 10 = nimic riscant.

Folosește doar informațiile de mai sus. Când deduci ceva, sursa e "presupunere". Nu inventa cifre.
Răspunde doar cu JSON valid:
{"categorii":{"produsul":{"nota":0,"motiv":"","sursa":"","sfat":null,"cumparare":""}, "...": {}},
"rezumat_pentru_patron": "2 fraze: ce e puternic la brandul lui și primul lucru de reparat"}
```
> **Afirmațiile riscante** apar pe ecran ca **„de verificat”**, cu citatul exact, nu ca greșeli: „Pe site scrie «cel
> mai sănătos energizant din România». O astfel de afirmație trebuie să poată fi dovedită.” Codul verifică doar că
> citatul chiar apare în textul site-ului sau al brief-ului; dacă nu apare, afirmația nu se afișează. (Fără Jev în MVP.)
> Pe ecranul 3 arătăm notele ca bare scurte cu sursa lângă fiecare; patronul poate corecta orice înainte de potrivire.

---

## Trucuri pentru demo
- **Precalculăm (cache)** rezultatele pentru 3–4 branduri generate care au ieșit bine și citirea site-ului fictiv. Dacă AI-ul e lent sau pică
  rețeaua, demo-ul merge oricum.
- **Temperatura scăzută** la P1, P1a, P7 și P8 (rezultate stabile), mai mare la P4 (creativitate).
- **Validăm JSON-ul.** Dacă e invalid, mai încercăm o dată automat.
- În README notăm: modelele folosite, ce prompturi și **ce parte e generată de AI** (Art. 5.2).
