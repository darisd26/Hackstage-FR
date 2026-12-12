// Camera de control: lista c31–c35 din baza de date, butonul „Analizează” și pașii AI în timp real.
// Local: http://localhost:3000/control. În dezvoltare, ?mock=ok|coada|reincerc|pas-esuat|job-esuat|lent|conexiune|conexiune-pierduta
// rulează un scenariu din data/mock-sse.json în loc de un job real.
import { CameraControl } from "@/components/control/CameraControl";
import { incarcaCreatoriLive } from "@/components/control/incarca-creatori";
import { parseScenariu } from "@/components/control/mock";

export const dynamic = "force-dynamic";
export const metadata = { title: "Camera de control · OVRlap" };

export default async function PaginaControl({
  searchParams,
}: {
  searchParams: Promise<{ mock?: string | string[] }>;
}) {
  const { mock } = await searchParams;
  const { creatori, sursa } = await incarcaCreatoriLive();
  const scenariuMock = process.env.NODE_ENV === "production" ? null : parseScenariu(mock);
  return <CameraControl creatori={creatori} sursa={sursa} scenariuMock={scenariuMock} />;
}
