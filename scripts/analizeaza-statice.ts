// Rulează O DATĂ analiza pentru c01–c30 (fără worker, fără SSE) și scrie data/rapoarte/<id>.json.
// Sare peste ce există deja. Rapoartele parțiale (un pas eșuat) nu se scriu, ca la o nouă rulare să fie refăcute.
// Pornire: npx tsx scripts/analizeaza-statice.ts (din rădăcina repo-ului).
import { config } from 'dotenv';
import { access, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { creeazaClientAnthropic, modeleDinEnv } from '../lib/analiza/ai';
import { executaAnaliza } from '../lib/analiza/pasi';
import { CREATORI } from '../lib/data/creatori';
import type { CreatorMotor } from '../lib/engine/intrari';

const radacina = process.cwd();
config({ path: path.join(radacina, '.env.local') });
config({ path: path.join(radacina, '.env') });

async function exista(cale: string): Promise<boolean> {
  try {
    await access(cale);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.log('Lipsește ANTHROPIC_API_KEY (pune-o în .env.local sau .env). Nu am rulat nimic.');
    process.exitCode = 1;
    return;
  }
  const modele = modeleDinEnv();
  if (!modele.rapid && !modele.bun && !modele.mare) {
    console.log('Lipsesc AI_MODEL_RAPID / AI_MODEL_BUN / AI_MODEL_MARE (în .env.local sau .env). Nu am rulat nimic.');
    process.exitCode = 1;
    return;
  }

  const client = creeazaClientAnthropic();
  const dir = path.join(radacina, 'data', 'rapoarte');
  await mkdir(dir, { recursive: true });

  const tinta = (CREATORI as CreatorMotor[]).filter((c: CreatorMotor) => !c.live);
  let facute = 0;
  let sarite = 0;
  let esuate = 0;

  // Apelurile AI trec oricum prin semaforul global (AI_CONCURENTA, implicit 3).
  await Promise.all(
    tinta.map(async (creator: CreatorMotor) => {
      const fisier = path.join(dir, `${creator.id}.json`);
      if (await exista(fisier)) {
        sarite += 1;
        console.log(`${creator.id}: există, sar peste`);
        return;
      }
      try {
        const raport = await executaAnaliza(async () => creator, { client, modele });
        if (raport.pasi_esuati.length > 0) {
          esuate += 1;
          console.log(`${creator.id}: raport parțial (pași eșuați: ${raport.pasi_esuati.join(', ')}), nu îl scriu`);
          return;
        }
        await writeFile(fisier, JSON.stringify(raport, null, 2) + '\n', 'utf8');
        facute += 1;
        console.log(`${creator.id}: scris`);
      } catch {
        esuate += 1;
        console.log(`${creator.id}: eșuat`);
      }
    }),
  );

  console.log(`Gata: ${facute} scrise, ${sarite} sărite, ${esuate} eșuate din ${tinta.length}.`);
  if (esuate > 0) process.exitCode = 1;
}

main().catch(() => {
  console.log('Eroare neașteptată.');
  process.exitCode = 1;
});
