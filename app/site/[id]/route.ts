import { brandDupaId } from "@/data/branduri";

export const dynamic = "force-dynamic";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Site-ul fictiv al brandului, servit de aplicația noastră (domeniile .example nu se pot deschide). */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const brand = brandDupaId(id);
  if (!brand) {
    return new Response("Site inexistent", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
  const produse = brand.produse.map((p) => `<li>${esc(p)}</li>`).join("");
  const cod = brand.cod_reducere ? `<p>Cod de reducere: ${esc(brand.cod_reducere)}</p>` : "";
  const conturi = brand.conturi_sociale.length
    ? `<p>Ne găsești pe: ${esc(brand.conturi_sociale.join(", "))}</p>`
    : "";
  const html = `<!doctype html>
<html lang="ro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(brand.nume)}</title>
</head>
<body>
<main>
<h1>${esc(brand.nume)}</h1>
<p>${esc(brand.text_site)}</p>
<h2>Produse</h2>
<ul>${produse}</ul>
${cod}
${conturi}
</main>
</body>
</html>
`;
  return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } });
}
