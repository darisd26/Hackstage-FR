# 26 · Cei 35 de creatori din demo

Toți sunt **inventați de noi** și fixați în fișierul de date. Nu se generează live din platformă. c01–c30 sunt conturi
obișnuite (6 nișe × 5), iar c31–c35 sunt profilurile „live”, pe care le verifică investigatorul (cu articole de presă
și clipuri complete).

## Reguli de generare (rulate o singură dată de scriptul de build, apoi rezultatul e înghețat)
- Fiecare creator are **10 clipuri**, cu vizualizările scrise explicit. Media lor = „vizualizări medii” din tabel.
- Like-uri = vizualizări × ER × 0,85; comentarii = vizualizări × ER × 0,05; salvări + distribuiri = like-uri × Q.
- Un clip e **viral** dacă depășește de 3× mediana contului (regula s1 din `03`).
- Onorariul ≈ vizualizări medii × CPM-ul nișei ÷ 1.000, rotunjit la 50 € (excepție: c07 = 2.000 €, fixat de testul din `03`).
- Transcriere completă doar pentru clipurile sponsorizate, cele cu subiecte sensibile și cele 5 profiluri live. La restul:
  o descriere de un rând.
- Valorile și subiectele sensibile vin **doar** din listele fixe din `03`.

Coloane: urm. = urmăritori pe platforma principală · viz. = vizualizări medii · Q = (salvări + distribuiri) ÷ like-uri ·
gen. = % comentarii generice · vârstă = 18–24 / 25–34 / restul · F = % femei.

## Muzică / festival (M 4% · R 30% · Q 12% · CPM 15 €)
| id | handle | oraș | platf. | urm. | viz. | ER | Q | gen. | vârstă | F | onorariu | valori | note |
|---|---|---|---|---:|---:|---:|---:|---:|---|---:|---:|---|---|
| c01 | @marius.pe.scena | București | TikTok | 820K | 240K | 4,4% | 11% | 22% | 55/35/10 | 38% | 3.600 € | muzică, petrecere și festival, energie, rebel, comunitate | clipurile sponsorizate fac 0,4× față de cele organice → credibilitate slabă |
| c02 | @ana.vinyl | Cluj | Instagram | 190K | 60K | 5,1% | 14% | 18% | 48/40/12 | 61% | 900 € | muzică, creativitate, autenticitate, minimalism | |
| c03 | @dj.raul.ro | București | TikTok | 410K | 130K | 4,0% | 10% | 25% | 60/30/10 | 42% | 1.950 € | muzică, petrecere și festival, energie | 🟡 campanie Ritm Fest în noiembrie (competitor recent) |
| c04 | @bianca.backstage | Timișoara | TikTok | 38K | 16K | 8,2% | 16% | 12% | 70/22/8 | 57% | 250 € | muzică, petrecere și festival, local / românesc, comunitate | micro din Timișoara, potrivit pentru Ecou Fest |
| c05 | @sound.of.iasi | Iași | YouTube | 95K | 30K | 4,6% | 13% | 20% | 40/42/18 | 35% | 450 € | muzică, educație, creativitate | |

## Comedie (M 5% · R 25% · Q 15% · CPM 16 €)
| id | handle | oraș | platf. | urm. | viz. | ER | Q | gen. | vârstă | F | onorariu | valori | note |
|---|---|---|---|---:|---:|---:|---:|---:|---|---:|---:|---|---|
| c06 | @radu.farafiltru | București | TikTok | 640K | 170K | 5,5% | 15% | 24% | 58/32/10 | 45% | 2.700 € | umor, energie, rebel, studenție | 🟡 campanie Fulger Drink în noiembrie |
| c07 | @tudor.glumeste | București | TikTok | 410K | 160K | 7,8% | 17% | 20% | 70/25/5 | 45% | 2.000 € | umor, energie, sport, studenție, preț accesibil, autenticitate | contul din testul din `03` (S = 0, I = 1) |
| c08 | @ioana.si.atat | Cluj | TikTok | 52K | 21K | 9,0% | 18% | 14% | 66/26/8 | 63% | 350 € | umor, studenție, autenticitate, comunitate | micro din Cluj |
| c09 | @costel.pariaza | Constanța | TikTok | 300K | 70K | 4,2% | 9% | 35% | 45/40/15 | 22% | 1.100 € | umor, sport, carieră și bani | ⛔ subiect sensibil: **pariuri** (citat în 3 clipuri). Exclus la toți, cu excepția brand-08 |
| c10 | @andrei.schite | Timișoara | YouTube | 260K | 85K | 4,8% | 14% | 19% | 42/44/14 | 40% | 1.350 € | umor, creativitate, local / românesc | subiect gri: limbaj vulgar |

## Fitness (M 4% · R 20% · Q 25% · CPM 18 €)
| id | handle | oraș | platf. | urm. | viz. | ER | Q | gen. | vârstă | F | onorariu | valori | note |
|---|---|---|---|---:|---:|---:|---:|---:|---|---:|---:|---|---|
| c11 | @alex.forta | București | Instagram | 530K | 95K | 3,6% | 24% | 21% | 40/45/15 | 30% | 1.700 € | sport, sănătate, energie, carieră și bani | |
| c12 | @maria.move | Cluj | TikTok | 210K | 50K | 4,8% | 28% | 16% | 55/35/10 | 78% | 900 € | sport, sănătate, frumusețe, comunitate | |
| c13 | @fitcuvlad | Iași | TikTok | 680K | 13K | 5,0% | 1,8% | 75% | 50/30/20 | 40% | 250 € | sport, energie | 🔴 **urmăritori cumpărați**: 480K → 680K în octombrie fără clip viral; S = 0,76, I = 0,55, nota 2/10 (exemplul din `03`). Audiența: **35%** în Timișoara + Cluj + București, deci trece de filtrul de geografie la Ecou Fest și apare în secțiunea „Semnalați 🔴” |
| c14 | @elena.run | Brașov | Instagram | 45K | 12K | 6,5% | 30% | 10% | 35/48/17 | 70% | 200 € | sport, sănătate, aventură, sustenabilitate | micro |
| c15 | @bogdan.extrem | Cluj | YouTube | 330K | 110K | 4,3% | 22% | 18% | 52/38/10 | 15% | 2.000 € | sport, aventură, energie, rebel | subiect gri: sport extrem |

## Fashion (M 3,5% · R 15% · Q 20% · CPM 20 €)
| id | handle | oraș | platf. | urm. | viz. | ER | Q | gen. | vârstă | F | onorariu | valori | note |
|---|---|---|---|---:|---:|---:|---:|---:|---|---:|---:|---|---|
| c16 | @irina.outfit | București | Instagram | 720K | 100K | 3,2% | 21% | 23% | 45/42/13 | 85% | 2.000 € | modă, frumusețe, premium, eleganță | |
| c17 | @thrift.cluj | Cluj | TikTok | 88K | 20K | 5,4% | 26% | 13% | 68/26/6 | 72% | 400 € | modă, sustenabilitate, preț accesibil, creativitate, studenție | |
| c18 | @dan.streetwear | București | TikTok | 260K | 45K | 3,9% | 18% | 20% | 64/28/8 | 35% | 900 € | modă, rebel, muzică, creativitate | |
| c19 | @clara.minimal | Timișoara | Instagram | 150K | — | — | — | 15% | 38/47/15 | 80% | 600 € | modă, minimalism, eleganță, sustenabilitate | ⚠️ like-uri și vizualizări **ascunse**: semnele s2–s4 lipsesc, încredere scăzută, cel mult 🟡 |
| c20 | @luca.style | Iași | TikTok | 40K | 9K | 6,0% | 22% | 17% | 72/22/6 | 55% | 200 € | modă, umor, preț accesibil | micro |

## Gaming (M 4,5% · R 20% · Q 10% · CPM 13 €)
| id | handle | oraș | platf. | urm. | viz. | ER | Q | gen. | vârstă | F | onorariu | valori | note |
|---|---|---|---|---:|---:|---:|---:|---:|---|---:|---:|---|---|
| c21 | @mihai.plays | București | YouTube | 900K | 210K | 4,1% | 9% | 26% | 60/30/10 | 12% | 2.750 € | gaming, tehnologie, umor, comunitate | |
| c22 | @gaming.cu.sara | Cluj | TikTok | 140K | 35K | 5,6% | 11% | 18% | 66/28/6 | 48% | 450 € | gaming, umor, comunitate, creativitate | |
| c23 | @tech.tavi | Timișoara | YouTube | 230K | 60K | 4,4% | 13% | 15% | 38/46/16 | 10% | 800 € | tehnologie, gaming, inovație, educație | |
| c24 | @noob.razvan | Craiova | TikTok | 33K | 11K | 7,4% | 12% | 20% | 74/20/6 | 20% | 150 € | gaming, umor, studenție | micro |
| c25 | @esports.ro | București | TikTok | 410K | 90K | 3,8% | 8% | 30% | 62/30/8 | 18% | 1.150 € | gaming, sport, energie | subiect gri: limbaj vulgar |

## Food (M 5% · R 25% · Q 30% · CPM 17 €)
| id | handle | oraș | platf. | urm. | viz. | ER | Q | gen. | vârstă | F | onorariu | valori | note |
|---|---|---|---|---:|---:|---:|---:|---:|---|---:|---:|---|---|
| c26 | @gatitcuoana | București | Instagram | 610K | 140K | 4,6% | 34% | 14% | 30/45/25 | 76% | 2.400 € | mâncare, gătit acasă, familie, preț accesibil | |
| c27 | @street.food.cluj | Cluj | TikTok | 180K | 55K | 5,8% | 28% | 17% | 58/32/10 | 50% | 950 € | mâncare, local / românesc, călătorii, umor | |
| c28 | @vegan.vlad | București | Instagram | 95K | 25K | 5,2% | 32% | 12% | 44/42/14 | 62% | 450 € | mâncare, sustenabilitate, sănătate | |
| c29 | @papa.iasi | Iași | TikTok | 29K | 10K | 9,5% | 31% | 11% | 64/26/10 | 52% | 150 € | mâncare, studenție, preț accesibil, local / românesc | micro din Iași |
| c30 | @chef.horia | Timișoara | YouTube | 340K | 90K | 4,2% | 29% | 16% | 28/44/28 | 45% | 1.550 € | gătit acasă, premium, eleganță, educație | |

## Profilurile live (verificate de investigator)
Reperele folosite: c31 → fitness; c32 → muzică / festival; c33, c34, c35 → comedie (nu au nișă proprie în `03`). Onorariul urmează aceeași regulă ca la c01–c30.

| id | handle | nișă (reper) | oraș | platf. | urm. | viz. | ER | Q | gen. | vârstă | F | onorariu | valori | rezultat așteptat | ce găsește investigatorul |
|---|---|---|---|---|---:|---:|---:|---:|---:|---|---:|---:|---|---|---|
| c31 | @gym.cu.george | fitness (fitness) | București | Instagram | 390K | 70K | 4,1% | 26% | 20% | 52/36/12 | 35% | 1.250 € | sport, sănătate, energie, carieră și bani | 🔴 / 🟡 | reclamă la un supliment **nemarcată** ca reclamă și afirmații medicale false („vindecă anxietatea”) |
| c32 | @tm.vibes | muzică / lifestyle (muzică / festival) | Timișoara | **TikTok** | 120K | 45K | 6,8% | 13% | 15% | 72/22/6 | 50% | 700 € | muzică, petrecere și festival, energie, local / românesc, comunitate, autenticitate | 🟢, primul pentru Ecou Fest | audiență 18–24 (72%), **60%** în Timișoara + Cluj + București, un clip în care critică pariurile; nimic negativ în presă |
| c33 | @sorina.vlog | lifestyle (comedie) | Cluj | TikTok | 470K | 110K | 4,5% | 16% | 20% | 55/35/10 | 70% | 1.750 € | autenticitate, călătorii, creativitate, comunitate | 🟢 cu notă | controversă veche (2024) din presă, **rezolvată** public; investigatorul o arată ca istoric, nu ca risc |
| c34 | @crypto.cosmin | carieră și bani (comedie) | București | TikTok | 260K | 60K | 3,7% | 12% | 30% | 50/38/12 | 20% | 950 € | carieră și bani, tehnologie, inovație | 🔴 risc mare | a promovat o schemă crypto (articol de presă) + 35% comentarii toxice (7 din 20, peste pragul de 30%) |
| c35 | @dana.da.sfaturi | educație (comedie) | Iași | TikTok | 75K | 24K | 7,1% | 18% | 10% | 60/30/10 | 68% | 400 € | educație, studenție, autenticitate, comunitate | 🟢 | curat; de control, ca juriul să vadă că investigatorul nu dă alarme false. **Rămâne verde**: nu are postări de rezervă și nu își schimbă culoarea |

**Înainte de analiza live**, c31–c35 nu au scor. Apar într-o secțiune separată, „Profiluri live, neanalizate”, cu butonul „Analizează”, și nu intră în top 5. **După analiză**, intră în clasament.

**De ce iese c32 primul la Ecou Fest** (calcul de verificare, cu valorile fixate în `25`): c32 are toate cele 6 valori ale brandului, iar c04 are 4. Audiență: c32 ≈ 0,96, c04 ≈ 0,95. Estimare: c32 ≈ 89, c04 ≈ 87. Testul verifică doar ordinea (c32 înaintea lui c04), nu scorul exact.

Pentru c31–c35, cele 10 clipuri (cu transcriere), 20 de comentarii etichetate pe profil și 1–2 articole de presă
fictive sunt în `27_profiluri_live.md`.
