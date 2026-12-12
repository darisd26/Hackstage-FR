# Designul OVRlap (din manualul de identitate vizuală nou)

Înlocuiește complet brandbook-ul vechi AMPRENTA (noapte/violet/lime, Unbounded). Bugetul de efecte, mișcarea, regulile de scenă și textele din `anexe/09` rămân, cu culorile de mai jos.

## Numele și logoul
- Grafia e mereu **OVRlap**: „OVR” bold, majuscule; „lap” mai subțire, litere mici. Niciodată tot cu majuscule sau tot cu litere mici.
- Emblema: două bucle geometrice rotunjite care se suprapun exact în centru. Stânga **indigo #3D348B** = brandul. Dreapta **portocaliu #F35B04** = creatorul. Intersecția = potrivirea.
- Pe fundal închis: bucla stângă și textul devin albe, bucla dreaptă rămâne portocalie.
- Zonă de protecție: înălțimea literei O pe toate laturile. Minim 120 px logoul complet, 24 px simbolul.
- Logoul e plat: fără umbre, contururi, degradeuri, rotiri, deformări, fără să stea peste fotografii aglomerate.

## Culori și proporții (60 / 25 / 10 / 5)
| Nume | HEX | Rol | Cât |
|---|---|---|---|
| Alb curat | #FAFAFA | fundalul aplicației (temă deschisă implicită) | 60% |
| Indigo OVRlap | #3D348B | titluri, linkuri, focus, bucla brandului, butonul secundar | 25% |
| Indigo închis | #1E1A40 | textul principal, panouri închise (camera de control, hero) | 10% |
| Portocaliu energic | #F35B04 | **doar** scorul de potrivire, cifrele mari, butonul principal, intersecția buclelor | 5% |
| Alb pur | #FFFFFF | cardurile pe fundalul #FAFAFA | – |

Reguli: text pe #FAFAFA doar în #1E1A40 sau #3D348B; pe indigo, text alb. Niciun text lung în portocaliu. **Un singur buton portocaliu pe ecran.** Excepție (decisă pe 12 decembrie 2026): butonul fix „Opțiuni demo” din colțul din dreapta jos, pe `/brief` și `/creator` (componenta `components/intrare/OptiuniDemo.tsx`), e portocaliu pe lângă butonul principal al ecranului. Nu se adaugă alte butoane portocalii.

## Risc (în afara paletei, ca să nu se confunde cu portocaliul)
Verde #1F9D5B · Chihlimbar #D99A00 · Roșu #D92D3A. Mereu **punct + cuvânt + motiv** („RISC SCĂZUT”), niciodată doar culoarea. Portocaliul nu înseamnă niciodată risc.

## Tipografie (Google Fonts, diacritice cu virgulă)
| Rol | Font | Greutăți |
|---|---|---|
| Titluri | Space Grotesk | 600, 700 |
| Text și interfață | Inter | 400, 500 |
| Scoruri, KPI, etichete, badge-uri | Space Mono | 400, 700 |

Scorul se scrie ca în manual: **„90% MATCH”**, în Space Mono, 48–72 px pe ecranele principale. Text minim 16 px.

## Forme
- Colțuri ușor rotunjite: carduri 12 px, butoane și pastile complet rotunjite, badge-uri mici.
- Inelul și barele de scor: portocaliu pe un fond indigo foarte deschis; graficele circulare și barele doar în indigo și portocaliu, maximum două serii, fără 3D sau umbre.
- Buclele suprapuse pot apărea supradimensionat, cu transparență subtilă, ca fundal pe hero și pe slide-uri.

## Semnătura și efectele (ce se schimbă față de anexa 09)
- Semnătura: bucla indigo (brandul) și bucla portocalie (creatorul) se apropie; intersecția se umple portocaliu plin. Forma fiecărei bucle e desenată din datele ei. Bucla brandului trece fără tăietură de pe ecranul 3 pe ecranul 4.
- Scorul numără 0 → 90 (900 ms), barele se umplu la 60 ms una de alta, pașii AI se bifează în timp ce lucrează, creatorul exclus se pliază cu motivul vizibil. Toate rămân, în portocaliu în loc de lime.
- Lista „Nu facem” rămâne neschimbată, cu o excepție (decisă pe 12 decembrie 2026): 3D-ul ușor din redesign, din `components/efecte/`. Asta înseamnă emblema `Emblema3D` (plutire și înclinare după cursor), înclinarea cardurilor (`data-inclinare`) și apariția la scroll (`data-apare`). Inelul, barele și graficele de scor rămân fără 3D. Totul respectă `prefers-reduced-motion`: fără mișcare, emblema e statică și conținutul apare direct.
- A doua excepție (decisă pe 12 decembrie 2026): cât se scriu conceptele de campanie, în locul scheletului apare `components/efecte/IncarcareEmblema.tsx`. Când sunt depărtate, buclele sunt sfere (brandul indigo, creatorul portocaliu, cu lumină și umbră). Pe măsură ce se apropie se aplatizează, iar la suprapunere devin emblema plată (indigo, contur portocaliu, intersecția portocalie plină). Apoi se depărtează și redevin sfere. Fără rotire 3D, ca cercurile să nu devină elipse. Apare doar în starea de încărcare a conceptului (panoul de detalii și `/campanie`). Cu `prefers-reduced-motion`: logoul static, drept.

## Testul premium (la 18:00 și înainte de predare)
Același ca în `anexe/09` §9, cu un punct în plus: pe niciun ecran portocaliul nu depășește aproximativ 5% din suprafață.
