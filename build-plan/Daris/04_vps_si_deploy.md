# Daris · VPS-ul și deploy-ul (doar text, fără cod)

Găzduirea e hotărâtă în `anexe/PLAN_DEZVOLTARE.md` și `anexe/19`: **Next.js + TypeScript pe VPS, PostgreSQL, worker Node separat, SSE**. Rezervele pentru deploy sunt în `anexe/21`. Fișierul ăsta spune doar **cine, ce și când**.

Tu deții VPS-ul. Andrei are acces SSH ca să poată verifica, dar deploy-urile le faci tu (sau Opus, la cererea ta).

---

## Pasul V0 · înainte de 10:00 (cât mai devreme dimineața, fără Opus)
- VPS pornit, cu: Node (aceeași versiune majoră ca pe laptopuri), PostgreSQL, git, pm2 și nginx.
- Acces SSH cu cheie de pe **ambele laptopuri** (al tău și al lui Andrei). Fără login cu parolă.
- Firewall: deschise doar SSH, 80 și 443. PostgreSQL ascultă doar local, nu se deschide spre internet.
- O adresă pentru juriu: un domeniu sau subdomeniu care arată spre IP-ul VPS-ului. Dacă nu avem domeniu, folosim o adresă gratuită care conține IP-ul (de tipul sslip.io), ca să putem avea HTTPS.
- HTTPS activ pe adresa respectivă (certificat Let's Encrypt), cu redirect de la http la https.
- În GitHub, pe repo: o **deploy key doar pentru citire**, generată pe VPS. VPS-ul poate descărca, dar nu poate da push.
- Gata când: de pe telefon, adresa se deschide cu lacăt și arată pagina implicită a serverului.

## Pasul V1 · după Pasul 1 (10:15) · primul deploy
- Pe VPS: `git clone` o singură dată, în folderul aplicației.
- Fișierul `.env` se scrie **de mână, pe VPS**. Numele variabilelor le iei din `.env.example`, făcut de Opus la Pasul 1. Valorile nu ajung niciodată în repo, în chat sau pe ecran.
- În `.env` intră, ca idee: cheia Anthropic, conexiunea la PostgreSQL, adresa publică a aplicației și limita de cereri pe IP pentru rutele cu AI.
- pm2 ține pornite **două procese**: aplicația web și worker-ul de analiză. Amândouă repornesc singure dacă pică și după un restart al VPS-ului.
- nginx trimite traficul spre aplicația web. **Important pentru camera de control:** pe ruta de SSE nu se face buffering și nu se închide conexiunea după câteva secunde. Altfel pașii AI apar toți deodată, la final, în loc să apară pe rând.
- Gata când (**SYNC 1, 10:30**): adresa publică arată pagina goală, endpointul de sănătate răspunde și un job simulat își trimite pașii prin SSE **pe deploy**, nu doar local.

## Fiecare deploy de azi (aceeași rețetă de fiecare dată)
1. Pe laptop: commit și push pe GitHub.
2. Pe VPS: `git pull`, instalezi dependențele, rulezi migrările bazei de date, faci build și repornești ambele procese din pm2.
3. Verifici: endpointul de sănătate, o pagină cu creatori și un job prin camera de control.
4. Notezi commitul care merge. E commitul la care te întorci dacă următorul strică ceva.

Poți cere lui Opus să scrie un singur script de deploy cu pașii de la punctul 2, rulat de tine pe VPS. Deploy-ul automat la fiecare push e opțional. Îl facem doar dacă rămâne timp după SYNC 2; azi nu e nevoie.

## Când se face deploy
| Ora | Deploy | De ce |
|---|---|---|
| 10:30 | schelet + schemă + worker simulat | SYNC 1: drumul spre server merge din prima oră |
| 11:30 | seed cu cei 35 de creatori | datele reale pe deploy |
| 12:45 | integrarea cu interfața lui Andrei | SYNC 2 se face **pe deploy** |
| 15:00 | cap-coadă pe Ecou Fest | juriul trece pe la mese (`anexe/PLAN_FINAL`) |
| 18:00 | demo intern | testul premium, pe deploy |
| 20:30 | deploy final + resetul pentru c32 | după asta, doar buguri |

## Dacă ceva nu merge (rezumat din `anexe/21`)
- **Deploy stricat:** pe VPS te întorci la ultimul commit bun și repornești din pm2. Nu repari cod nou pe server.
- **Cheia API oprită sau golită:** schimbi cheia în `.env` pe VPS cu cea de rezervă și repornești. Durează 2 minute.
- **Internetul locației:** prezinți de pe hotspot; aplicația rămâne deschisă și local pe al doilea laptop.

## Reguli
- Nimeni nu editează cod direct pe VPS. Tot ce ajunge acolo vine din GitHub.
- `.env` și `.env.local` sunt în `.gitignore` din primul commit.
- Nu deschizi `.env` pe ecran cât filmezi sau cât e proiectorul pornit.
- Luni, după eveniment: rotim cheia. Deploy-ul rămâne online 12 luni (`anexe/21`).
