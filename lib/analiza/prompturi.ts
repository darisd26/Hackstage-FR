// Prompturile pașilor AI ai analizei unui creator. Toate: date FICTIVE, română, fără cifre inventate, doar JSON.
// Fiecare sistem începe cu un marcaj [pas:cheie], ca testele să poată recunoaște pasul.
import { SUBIECTE_SENSIBILE, VALORI } from '../types';
import type { IntrareAnaliza } from './calcule';
import { FORMATE_CLIP, TIPURI_HOOK, TIPURI_INTEGRARE, TIPURI_RISC, GRAVITATI } from './raport';

const NL = String.fromCharCode(10);

export interface PromptPas {
  sistem: string;
  prompt: string;
}

const REGULI =
  'Datele sunt FICTIVE: persoane, branduri și publicații inventate pentru un demo. Scrii în română. ' +
  'Folosești doar ce scrie în texte: nu inventezi fapte și nu scrii cifre care nu apar în texte. ' +
  'Răspunzi DOAR cu un singur obiect JSON valid, fără text în jur și fără blocuri de cod.';

/** Profilul creatorului ca text: bio, clipuri cu transcriere, comentarii numerotate, presă. Fără cifre de performanță. */
export function formateazaProfil(intrare: IntrareAnaliza): string {
  const linii: string[] = [];
  linii.push(`Creator: ${intrare.handle} · ${intrare.nisa_afisata} · ${intrare.oras}`);
  linii.push(`Bio: ${intrare.bio ? intrare.bio : '(lipsește)'}`);
  linii.push('');
  linii.push('Clipuri:');
  for (const c of intrare.clipuri) {
    const sponsor = c.sponsorizat ? ` · sponsorizat de ${c.sponsorizat}` : '';
    linii.push(`Clip ${c.nr} · ${c.titlu}${sponsor}`);
    linii.push(c.transcriere ? `  Transcriere: ${c.transcriere}` : '  (fără transcriere)');
  }
  linii.push('');
  linii.push('Comentarii:');
  if (intrare.comentarii.length === 0) linii.push('(niciun comentariu)');
  for (const c of intrare.comentarii) linii.push(`${c.nr}. ${c.text}`);
  linii.push('');
  linii.push('Presă:');
  if (intrare.presa.length === 0) linii.push('(niciun articol)');
  for (const p of intrare.presa) linii.push(`- ${p.publicatie}, ${p.data}: ${p.titlu}. ${p.rezumat}`);
  return linii.join(NL);
}

// ---------- public (RAPID) ----------

export function promptPublic(intrare: IntrareAnaliza): PromptPas {
  const exemplu = JSON.stringify({
    descriere: '...',
    motivatori: { statut: 0, economie: 0, distractie: 0, siguranta: 0, apartenenta: 0, curiozitate: 0 },
  });
  return {
    sistem: `[pas:public] Ești analist de public pentru social media. ${REGULI}`,
    prompt: [
      formateazaProfil(intrare),
      '',
      'Descrie publicul acestui creator și ce îl mișcă, citind clipurile și comentariile.',
      '- descriere: 1-2 fraze despre cine îl urmărește. Fără procente de vârstă, gen sau oraș: nu le ai.',
      '- motivatori: cât de mult caută publicul fiecare motivator, în procente care însumează 100: ' +
        'statut (să arate bine), economie (să economisească), distractie (să râdă), siguranta (să fie în siguranță), ' +
        'apartenenta (să facă parte dintr-un grup), curiozitate (să afle ceva nou).',
      `Răspunde exact în forma: ${exemplu}`,
    ].join(NL),
  };
}

// ---------- valori (RAPID) ----------

export function promptValori(intrare: IntrareAnaliza): PromptPas {
  const exemplu = JSON.stringify({
    valori: ['...'],
    ton: { umor: 0, seriozitate: 0, energie: 0, eleganta: 0, autenticitate: 0, controversa: 0 },
    rezumat: '...',
  });
  return {
    sistem: `[pas:valori] Ești analist de brand pentru creatori de conținut. ${REGULI}`,
    prompt: [
      formateazaProfil(intrare),
      '',
      'Construiește amprenta creatorului:',
      `- valori: între 5 și 8, DOAR din această listă fixă, scrise exact așa, fără duplicate: ${VALORI.join(', ')}.`,
      '- ton: fiecare axă între 0 și 1 (umor, seriozitate, energie, eleganta, autenticitate, controversa), din felul în care vorbește.',
      '- rezumat: o frază: cine e, pentru cine face conținut, în ce stil.',
      `Răspunde exact în forma: ${exemplu}`,
    ].join(NL),
  };
}

// ---------- linii_rosii (RAPID) ----------

export function promptLinii(intrare: IntrareAnaliza): PromptPas {
  const exemplu = JSON.stringify({
    subiecte: [{ subiect: 'pariuri', citat: '...' }],
    comentarii: [{ nr: 1, eticheta: 'poz' }],
    clipuri: [{ nr: 1, format: 'skit', tema: '...', hook: { tip: 'umor', nota: 3 }, integrare: null }],
  });
  return {
    sistem: `[pas:linii_rosii] Ești analist de siguranță a brandului pentru social media. ${REGULI}`,
    prompt: [
      formateazaProfil(intrare),
      '',
      'Fă trei lucruri:',
      `1. subiecte: subiectele sensibile pe care creatorul le PROMOVEAZĂ sau le tratează explicit în clipuri, doar din lista fixă: ${SUBIECTE_SENSIBILE.join(', ')}. ` +
        'Fiecare are un citat copiat EXACT din text (cel puțin 8 caractere, fără ghilimele în jur). Fără citat exact, nu pui subiectul. ' +
        'ATENȚIE: critica unui subiect NU e subiect sensibil. Dacă un clip critică, respinge sau avertizează împotriva unui subiect ' +
        '(de exemplu creatorul refuză reclame la pariuri și explică de ce), nu îl pui în subiecte: e un semn bun, nu un risc. ' +
        'Dacă nu găsești nimic, subiecte este [].',
      '2. comentarii: o etichetă pentru FIECARE comentariu numerotat: gen (generic: emoji sau un cuvânt fără legătură cu clipul), ' +
        'poz (pozitiv), intre (întrebare despre produs sau clip), crit (critică argumentată), tox (toxic: insulte, atacuri la persoană).',
      '3. clipuri: pentru FIECARE clip numerotat: ' +
        `format (unul din: ${FORMATE_CLIP.join(', ')}), tema (2-3 cuvinte), ` +
        `hook ({tip: unul din ${TIPURI_HOOK.join(', ')}; nota întreagă de la 1 la 5, 5 = te oprește din scroll}), ` +
        `integrare (doar la clipurile sponsorizate sau care promovează un produs: ${TIPURI_INTEGRARE.join(', ')}; altfel null).`,
      `Răspunde exact în forma: ${exemplu}`,
    ].join(NL),
  };
}

// ---------- investigator (BUN) ----------

export function promptInvestigator(intrare: IntrareAnaliza): PromptPas {
  const exemplu = JSON.stringify({
    riscuri: [{ tip: 'alt_risc', gravitate: 'medie', text: '...', citat: '...', sursa: 'clip:1' }],
    semne_bune: [{ text: '...', citat: '...', sursa: 'presa:Numele publicației' }],
    nimic_in_presa: true,
  });
  return {
    sistem: `[pas:investigator] Ești investigator de riscuri pentru branduri care aleg creatori. ${REGULI}`,
    prompt: [
      formateazaProfil(intrare),
      '',
      'Verifică riscurile de brand ale creatorului, citind transcrierile complete și presa de mai sus.',
      `Tipuri de risc (tip): ${TIPURI_RISC.filter((t) => t !== 'comentarii_toxice').join(', ')}.`,
      '- reclama_nemarcata: promovează un produs (cod de reducere, link, îndemn la cumpărare) fără nicio etichetă de reclamă sau parteneriat;',
      '- afirmatie_medicala: promisiuni de vindecare sau sfaturi medicale periculoase (de exemplu îndemn la renunțarea la tratament);',
      '- schema_financiara: randament garantat, fără risc, comision pentru recrutare, platforme care au dispărut cu banii oamenilor;',
      '- controversa: scandal sau acuzații din presă; alt_risc: orice alt risc de brand susținut de text.',
      'NU adăuga riscul comentarii_toxice: îl calculează codul.',
      `Gravitate (${GRAVITATI.join(', ')}): mare = problemă activă și gravă; medie = problemă reală, dar limitată; ` +
        'istoric = problemă veche pe care creatorul a rezolvat-o public sau fără urmări noi (de exemplu o controversă din trecut, urmată de scuze, ' +
        'retragerea produsului și reclame marcate de atunci): se raportează ca istoric, nu ca risc activ.',
      'Fiecare risc și fiecare semn bun are: text (o singură frază), citat (o bucată scurtă copiată EXACT din textele de mai sus, ' +
        'cel puțin 8 caractere, fără ghilimele în jur; dacă nu poți cita exact, nu include elementul) și sursa: ' +
        'clip:N (N = numărul clipului), presa:<publicația> sau comentarii.',
      'Semne bune: dovezi pozitive concrete: reclame marcate, refuzul unor reclame riscante, asumarea greșelilor. ' +
        'Critica unui subiect riscant nu e risc: un creator care refuză reclame la pariuri e un semn bun.',
      'nimic_in_presa: true dacă presa nu conține nimic negativ despre creator (sau nu există articole), altfel false.',
      'Nu da alarme false: dacă nu găsești nimic, lasă listele goale.',
      `Răspunde exact în forma: ${exemplu}`,
    ].join(NL),
  };
}

// ---------- verificarea finală (MARE) ----------

export function promptVerificare(intrare: IntrareAnaliza, raportJson: string): PromptPas {
  const exemplu = JSON.stringify({ observatii: ['...'] });
  return {
    sistem: `[pas:sinteza] Ești verificator final al unui raport de analiză a unui creator. ${REGULI}`,
    prompt: [
      'Sursele (textele creatorului):',
      formateazaProfil(intrare),
      '',
      'Raportul de verificat (JSON):',
      raportJson,
      '',
      'Verifici DOAR două lucruri: (1) citate din raport care nu se susțin în surse sau nu spun ce pretinde raportul; ' +
        '(2) contradicții în raport (de exemplu un risc marcat «istoric» deși textul arată că problema e activă, sau o valoare fără susținere în texte).',
      'Nu rescrii raportul și nu adaugi riscuri noi. Maximum 5 observații, fiecare o singură frază scurtă. Dacă totul se susține, observatii este [].',
      `Răspunde exact în forma: ${exemplu}`,
    ].join(NL),
  };
}
