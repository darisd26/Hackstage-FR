# 03 · Formula de potrivire („predictive matching”)

**Ideea de bază:** AI-ul (LLM-ul) **înțelege** textele (brief, bio, postări) și le transformă în amprente. Scorul îl
calculează apoi **o formulă transparentă**, nu o „cutie neagră”. Explicația („de ce”) o scrie codul după un șablon,
din cifrele formulei (pasul 4), deci nu poate inventa nimic.
În pitch: *„AI-ul înțelege, formula decide, cifrele explică.”*

**Actualizat pe 11.12** (după `17_verificare_completa.md`): fără embeddings (V pe o listă fixă de valori), semnele de
urmăritori neautentici (pasul 2b), P cu credibilitatea la reclame, reperele pe nișă, „de ce”-ul din șablon. Exemplul
dă tot **90**.

## Pasul 1: filtre dure (creatorul e EXCLUS dacă oricare e adevărat)
1. Nu e activ pe platforma cerută de brand.
2. Are **subiecte sensibile** din liniile roșii ale brandului (de exemplu pariuri, alcool). Subiectele vin din
   amprenta creatorului (P7, cu citatul ca dovadă), pe aceeași listă de categorii ca liniile roșii ale brandului.
3. Are **exclusivitate activă** în industria brandului.
4. **Liniile lui roșii** includ industria sau produsul brandului (de exemplu „nu fac reclame la energizante”).
5. Onorariul, pe formatul platformei principale a brandului, depășește **bugetul total**.
6. Sub 20% din audiență e în orașele țintă (sau în țară, dacă brandul nu dă orașe).

**Nu excludem, dar avertizăm 🟡:** o campanie cu un **competitor** în ultimele 3 luni („a lucrat în noiembrie cu
Fulger Drink”). Decizia rămâne la brand.

Exclușii se afișează pliat, **cu motivul**, ca juriul să vadă că filtrele chiar funcționează.

## Pasul 2: cele 5 componente (fiecare între 0 și 1)

| Componentă | Pondere | Cum se calculează |
|---|---|---|
| **A: Audiență** | **30%** | Cât de mult se suprapune audiența creatorului cu ținta brandului. Pe vârstă, gen și oraș: adunăm, pe fiecare categorie, **minimul** dintre procentul brandului și cel al creatorului (suprapunerea histogramelor). A = 0,5·vârstă + 0,2·gen + 0,3·geografie. Geografia = procentul audienței aflat în orașele țintă ÷ 50%, plafonat la 1. |
| **V: Valori și ton** | **25%** | 0,6 · **valori comune** + 0,4 · **potrivirea de ton**. Valori comune = câte dintre valorile brandului le are și creatorul ÷ câte valori are brandul. Valorile se aleg de AI **doar din lista fixă de mai jos** (fără embeddings: Anthropic nu are model de embeddings). Potrivirea de ton = 1 − media diferențelor absolute pe cele 6 axe de ton. |
| **P: Performanță** | **20%** | 0,5 · implicarea + 0,3 · istoricul + 0,2 · credibilitatea la reclame. **Implicarea** = ER ÷ (2 × M, ER-ul median al nișei), plafonat la 1. **Istoricul** = 0,9 · limitat între 0 și 1 de (r − 0,3) ÷ 0,9 + 0,1 · (campanii livrate la timp ÷ toate), unde r = media vizualizărilor din campanii ÷ vizualizările lui medii. **Credibilitatea** = 0,7 · min(1, mediana clipurilor sponsorizate ÷ mediana celor organice) + 0,3 · min(1, procentul de comentarii „întrebări despre produs” la sponsorizate ÷ 15%); minus 0,2 dacă are peste 4 clipuri sponsorizate din 10. Fără campanii sau fără clipuri sponsorizate, valoarea neutră e 0,5. |
| **I: Integritate** | **15%** | 1 − 0,6 · S − 0,4 · G. **S** = indicele semnelor de urmăritori neautentici, între 0 și 1, calculat de cod din 6 semne (vezi pasul 2b). **G** = subiecte sensibile „gri” (nu linii roșii, dar riscante): 0 dacă nu are, 0,5 pentru unul, 1 pentru două sau mai multe. |
| **B: Buget** | **10%** | Onorariul (pe formatul platformei principale a brandului, de exemplu clipul TikTok) sub 30% din buget → 1. Între 30% și 100% din buget → scade liniar de la 1 la 0,3. |

### Lista fixă de valori (30)

AI-ul alege 5–8 pentru brand (P1) și 5–8 pentru creator (P7) **doar de aici**, ca să se poată compara exact:

umor · energie · sport · sănătate · studenție · preț accesibil · premium · local / românesc · familie ·
sustenabilitate · tehnologie · gaming · muzică · petrecere și festival · modă · frumusețe · mâncare · gătit acasă ·
călătorii · educație · carieră și bani · autenticitate · creativitate · aventură · comunitate · rebel · eleganță ·
minimalism · siguranță · inovație

Pe card scriem valorile comune pe nume („5 din 6 valori comune: umor, energie, sport, studenție, preț accesibil”).
E mai ușor de înțeles decât un „cosinus”.

### Lista fixă de subiecte sensibile

Aceeași pentru liniile roșii ale brandului (P1) și pentru subiectele găsite la creator (P7):
alcool · pariuri · politică · limbaj vulgar · tutun și vape · sport extrem · diete extreme · religie · altele.
La creator, fiecare subiect găsit are **citatul** din clip. Un subiect din liniile roșii ale brandului = exclus
(filtrul 2); un subiect care nu e în liniile lui roșii = „gri” (G, la integritate).

**Scor = 100 × (0,30·A + 0,25·V + 0,20·P + 0,15·I + 0,10·B) × multiplicatorul de risc**

Am ales ponderile **ca să oglindească grila juriului** (Impact 30% = audiența reală atinsă). Brandul le poate
modifica dintr-un slider (bonus).

**Multiplicatorul de risc (semaforul):**
- 🟢 I ≥ 0,8 și niciun avertisment → × 1,0
- 🟡 0,6 ≤ I < 0,8 sau un avertisment (competitor recent, subiect gri) → × 0,9
- 🔴 I < 0,6 (de exemplu urmăritori cumpărați) → × 0,7, plus un avertisment mare pe card
- Un singur semn foarte puternic (oricare dintre s1–s6 ≥ 0,8) face semaforul cel puțin 🟡 „de verificat”, chiar dacă
  I ≥ 0,8. Pe card apare semnul respectiv.

## Pasul 2b: semnele de urmăritori neautentici (din ele iese S)

Nu vedem direct dacă un urmăritor e fals: pentru asta ar trebui lista urmăritorilor, pe care API-urile oficiale nu o
dau (doar scraping-ul, interzis de Art. 9.4). De aceea **nu inventăm un „procent de urmăritori falși”**. Codul
calculează 6 semne din cifrele contului, fiecare între 0 (normal) și 1 (foarte suspect), și le adună ponderat.

| Semn | Ce măsoară | Cum se calculează (0 → 1) | Pondere |
|---|---|---|---:|
| **s1 · salt fără motiv** | cea mai mare creștere lunară de urmăritori din ultimele 12 luni, într-o lună **fără clip viral** (peste 3× mediana contului) | 0 la creștere ≤ 8%, crește liniar, 1 la ≥ 30%. Dacă în luna saltului e un clip viral, s1 = 0. Dacă luna e mai veche decât clipurile pe care le avem, nu putem verifica: s1 se înjumătățește | 0,25 |
| **s2 · nu se uită nimeni** | raportul de reach = vizualizări medii ÷ urmăritori, față de reperul nișei R | 0 dacă raportul ≥ 0,5·R, crește liniar, 1 la ≤ 0,1·R | 0,25 |
| **s3 · implicare prea mică** | ER-ul (interacțiuni ÷ vizualizări), față de mediana nișei M | 0 dacă ER ≥ 0,5·M, crește liniar, 1 la ≤ 0,1·M | 0,10 |
| **s4 · like-uri fără interes** | (salvări + distribuiri) ÷ like-uri, față de reperul nișei Q. Like-urile se cumpără ușor, salvările rar | 0 dacă raportul ≥ 0,3·Q, crește liniar, 1 la 0 | 0,10 |
| **s5 · comentarii goale** | procentul de comentarii generice („🔥🔥”, „nice”, fără legătură cu clipul), din etichetele P7 | 0 la ≤ 30%, crește liniar, 1 la ≥ 80% | 0,20 |
| **s6 · scăderi bruște** | cea mai mare scădere lunară (platformele șterg periodic conturile false) | 0 la ≤ 3%, crește liniar, 1 la ≥ 15% | 0,10 |

**S = 0,25·s1 + 0,25·s2 + 0,10·s3 + 0,10·s4 + 0,20·s5 + 0,10·s6**

Nota pe fișă (categoria 3, „Urmăritori reali”, din `14`) = 10 × (1 − S), rotunjită.

**Când lipsesc date** (like-uri sau vizualizări ascunse): semnele care nu se pot calcula se scot, iar ponderile
celorlalte se reîmpart proporțional. Dacă rămân mai puțin de 3 semne, S e „necunoscut”: în formulă folosim valoarea
prudentă 0,15, gradul de încredere e scăzut, iar semaforul e cel mult 🟡 „date incomplete” (regula din `14`).

**În produsul real** se adaugă un al șaptelea semn, din demografia publicului primită prin API la conturile conectate:
public din țări fără legătură cu creatorul (de exemplu un creator român cu 40% din public în afara țării și fără
clipuri în altă limbă). În demo nu îl avem.

**Ce scriem pe card:** semnele, cu cifrele lor, nu un verdict. Formularea e „**semne de urmăritori neautentici**”,
niciodată „are urmăritori falși” (pe oameni reali ar fi o acuzație). Arătăm doar semnele peste 0,3, cel mai puternic
primul:
> 🔴 **Semne de urmăritori neautentici:** +200K în octombrie, fără clip viral · vizualizările sunt 2% din urmăritori
> (în nișă: 25%) · 75% din comentarii sunt generice.

### Reperele pe nișă (fixe, scrise de noi)

Sunt **valori de lucru inventate pentru demo**, nu statistici reale. Le fixăm ca exemplul de mai jos să nu depindă de
datele generate. În produs se calculează din conturile conectate.

| Nișa | M · ER median | R · vizualizări ÷ urmăritori | Q · (salvări + distribuiri) ÷ like-uri | CPM · € la 1.000 de vizualizări sponsorizate |
|---|---:|---:|---:|---:|
| comedie | 5% | 25% | 15% | 16 |
| fitness | 4% | 20% | 25% | 18 |
| fashion | 3,5% | 15% | 20% | 20 |
| gaming | 4,5% | 20% | 10% | 13 |
| muzică / festival | 4% | 30% | 12% | 15 |
| food | 5% | 25% | 30% | 17 |

M e aceeași mediană folosită la componenta P. CPM-ul servește la nota de preț (categoria 13 din `14`), la mesajul
despre buget din fișa patronului și la generarea onorariilor fictive (`02`).

### Verificarea pe cele două conturi din demo

| | c07 (@tudor.glumeste, comedie: M 5%, R 25%) | c13 (@fitcuvlad, fitness: M 4%, R 20%, Q 25%) |
|---|---|---|
| s1 | creștere lină, 1–6% pe lună → **0** | 480K → 680K într-o lună (+42%), fără clip viral → **1** |
| s2 | 160K ÷ 410K = 39% ≥ 12,5% → **0** | 13K ÷ 680K = 1,9% ≤ 0,1 · R = 2% → **1** |
| s3 | ER 7,8% ≥ 2,5% → **0** | ER 5% pe vizualizări (cei care chiar se uită sunt reali) → **0** |
| s4 | normal → **0** | salvări + distribuiri = 1,8% din like-uri, sub 0,3 · Q = 0,3 · 25% = 7,5% → 1 − 1,8 ÷ 7,5 = **0,76** |
| s5 | 20% comentarii generice → **0** | 75% generice → **0,9** |
| s6 | nicio scădere → **0** | **0** |
| **S** | **0** | 0,25 + 0,25 + 0 + 0,076 + 0,18 + 0 ≈ **0,76** |
| **I** (fără subiecte gri) | 1 − 0 = **1,00**, nota la categoria 3 = **10/10** | 1 − 0,6·0,76 ≈ **0,55** → 🔴, nota la categoria 3 = 10 × (1 − 0,76) ≈ **2/10** |

Datele fictive trebuie generate astfel încât să dea exact semnele astea (vezi P0 în `04`).

## Pasul 3: predicția campaniei (cu interval, nu cifre „magice”)
- **Vizualizări estimate / clip** = vizualizările medii ale creatorului × 0,8 (conținutul sponsorizat are de obicei
  mai puțin reach decât cel organic) × factorul de istoric (0,8–1,2).
- **Interval afișat:** ± 30% (de exemplu „90K–170K”). Juriul o să întrebe de unde vin cifrele. Răspunsul: din
  istoricul creatorului; în producție, din API-uri oficiale și rezultatele campaniilor trecute.
- **Cost / vizualizare** = onorariul ÷ vizualizările estimate.
- **Combinația recomandată în buget:** sortăm după (scor × vizualizări) ÷ cost și adăugăm creatori până se umple
  bugetul sau până ajungem la numărul de creatori dorit de brand (câmpul „câți creatori”, implicit 3–5). Includem cel
  puțin un micro-influencer, dacă are scor peste 80. Obiectivul schimbă doar sortarea: la **notorietate** contează
  vizualizările; la **vânzări** înmulțim cu credibilitatea la reclame.
- **Predicția fără cifre** (like-uri sau vizualizări ascunse): vizualizările = urmăritori × reperul R al nișei,
  interval ±50% în loc de ±30%.

## Pasul 4: „de ce”-ul de pe card (din șablon, fără AI)

Codul alege cele mai puternice două lucruri și le scrie cu cifrele lor. Instant, fără cereri în plus, fără cifre
inventate, deci nu mai trebuie verificat de un al doilea model. P3 (în `04`) rămâne doar ca lustruire opțională.

1. **Propoziția 1, componenta cea mai mare** (dintre A, V, P, B):
   - A: „{x}% din publicul lui are {grupa}, ținta ta e {y}%; {z}% e în {orașele tale}.”
   - V: „Are {k} din {n} valori ale tale: {valori}. Tonul e apropiat de al tău.”
   - P: „Implicare {ER}%, față de {M}% în nișă; campaniile lui au mers {r}× față de clipurile obișnuite.”
   - B: „~{cost} € la 1.000 de vizualizări, sub reperul nișei ({CPM} €).”
2. **Propoziția 2, „ce îi merge”** (dacă un format are cel puțin 2 clipuri și cel puțin 1,3× media):
   „{Format}-urile lui fac {m}× media. Cere-i un {format}.”
3. **Atenție** (dacă există), cel mai puternic: linia roșie aproape atinsă, competitorul recent, semnul de urmăritori
   neautentici cel mai mare, cifrele ascunse („Like-urile sunt ascunse; scor estimat, încredere medie. Cere-i
   statisticile.”).

**Gradul de încredere:** câte dintre categoriile 1–6 din `14` au date: toate 6 → ridicat; 4–5 → mediu; 3 sau mai
puțin → scăzut.

## Exemplu calculat (pentru testul codului; perechea e fixă doar în teste, în demo brandurile le generează AI-ul)
**Brand:** brandul de test (energizant fără zahăr) · țintă 18–24 (80%), 25–34 (20%) · 55% B · București + Cluj · buget 8.000 €.
**Creator:** @tudor.glumeste · TikTok 410K · ER 7,8% · 160K vizualizări medii · onorariu 2.000 € (clip TikTok).

| Componentă | Calcul | Valoare |
|---|---|---|
| Vârstă | min(0,8)+min(80,70)+min(20,17) = 87% | 0,87 |
| Gen | min(55,58)+min(45,42) = 97% | 0,97 |
| Geografie | (34% + 12%) ÷ 50% = 0,92 | 0,92 |
| **A** | 0,5·0,87 + 0,2·0,97 + 0,3·0,92 | **0,91** |
| Valori comune | brandul: energie, umor, sport, studenție, preț accesibil, sănătate; creatorul le are pe primele 5 → 5 ÷ 6 | 0,83 |
| Ton | diferență medie 0,08 pe 6 axe → 1 − 0,08 | 0,92 |
| **V** | 0,6·0,83 + 0,4·0,92 | **0,87** |
| Implicare | 7,8% ÷ (2 × 5% mediana comediei) | 0,78 |
| Istoric | 2 campanii la 1,05× media lui (r = 1,05), ambele la timp → 0,9·(0,75 ÷ 0,9) + 0,1 | 0,85 |
| Credibilitate | sponsorizatele 1,05× organicele → 0,7·1; 7,5% întrebări despre produs → 0,3·0,5 | 0,85 |
| **P** | 0,5·0,78 + 0,3·0,85 + 0,2·0,85 | **0,815** |
| **I** | niciun semn de urmăritori neautentici (S = 0, pasul 2b), niciun subiect gri → 1 − 0 | **1,00** |
| **B** | 2.000 € = 25% din buget | **1,00** |
| **Scor** | 100 × (0,273 + 0,2175 + 0,163 + 0,15 + 0,10) × 1,0 = 90,35 | **≈ 90 / 100 🟢** |
| Vizualizări estimate | 160K × 0,8 × 1,0 = 128K (interval 90K–170K) | ~130K |
| Cost / vizualizare | 2.000 € ÷ 128K = 15,6 € la 1.000 (reperul comediei: 16 €) | ~0,016 € |
| „De ce” (din șablon) | „70% din publicul lui are 18–24 de ani, ținta ta e 80%; 46% e în București și Cluj. Skiturile lui fac 2,1× media. Cere-i un skit.” | – |

**Testul de sâmbătă:** cu intrările din tabel (nu cu AI-ul), scorul trebuie să iasă 90 ± 1. Cu valorile exacte
(A = 0,905) iese 90,15; cu cele rotunjite, 90,35.

## Ce spunem despre partea „predictive”
În MVP, predicția e **euristică, transparentă și calibrată pe istoric**. Cu date reale, următorul pas e un model
antrenat pe rezultatele campaniilor (ce potriviri au mers cu adevărat), iar ponderile se învață, nu se fixează de mână.
**Fiecare campanie făcută prin platformă face predicțiile mai bune** (data flywheel). E un argument bun de business.
