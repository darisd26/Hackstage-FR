// Worker-ul de analiză: proces Node separat (pm2). Coada și pașii vin la Pasul 2.
import "dotenv/config";

console.log("[worker] pornit, aștept joburi");

const ramaiPornit = setInterval(() => {}, 60_000);

function opreste() {
  clearInterval(ramaiPornit);
  console.log("[worker] oprit");
  process.exit(0);
}

process.on("SIGINT", opreste);
process.on("SIGTERM", opreste);
