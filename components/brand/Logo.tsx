import { CULORI } from "@/lib/design/tokens";

type Props = {
  varianta?: "complet" | "simbol";
  peInchis?: boolean;
  /** Înălțimea emblemei, în px. Minim 24 px la simbol; logoul complet are minim 120 px lățime. */
  inaltime?: number;
  className?: string;
};

// Emblema: două cercuri egale (r=30), decalate cu 40 unități, deci suprapuse cu o treime din diametru.
// Stânga = brandul (indigo), dreapta = creatorul (portocaliu). Intersecția e portocalie plin,
// fiindcă cercul din dreapta e portocaliu plin și trece peste cel din stânga.
const EMBLEMA_W = 100;
const EMBLEMA_H = 60;
const LOGO_COMPLET_W = 310; // emblemă + spațiu + „OVRlap”
const RAPORT_COMPLET = LOGO_COMPLET_W / EMBLEMA_H;
const RAPORT_SIMBOL = EMBLEMA_W / EMBLEMA_H;
const LATIME_MIN_COMPLET = 120;
const INALTIME_MIN_SIMBOL = 24;
// Zona de protecție = înălțimea literei O, adică ~39 din 60 unități de emblemă.
const ZONA_RAPORT = 39 / EMBLEMA_H;

export function Logo({ varianta = "complet", peInchis = false, inaltime, className }: Props) {
  const esteComplet = varianta === "complet";

  const minim = esteComplet ? LATIME_MIN_COMPLET / RAPORT_COMPLET : INALTIME_MIN_SIMBOL;
  const h = Math.max(inaltime ?? (esteComplet ? 44 : 24), minim);

  const culoareStanga = peInchis ? CULORI.albPur : CULORI.indigo;
  const culoareText = peInchis ? CULORI.textPeInchis : CULORI.indigoInchis;
  const zona = esteComplet ? Math.round(h * ZONA_RAPORT) : 0;

  return (
    <span className={className} style={{ display: "inline-block", padding: zona, lineHeight: 0 }}>
      <svg
        role="img"
        aria-label="OVRlap"
        viewBox={esteComplet ? `0 0 ${LOGO_COMPLET_W} ${EMBLEMA_H}` : `0 0 ${EMBLEMA_W} ${EMBLEMA_H}`}
        width={esteComplet ? h * RAPORT_COMPLET : h * RAPORT_SIMBOL}
        height={h}
        xmlns="http://www.w3.org/2000/svg"
        style={{ display: "block", overflow: "visible" }}
      >
        <circle cx="30" cy="30" r="30" fill={culoareStanga} />
        <circle cx="70" cy="30" r="30" fill={CULORI.portocaliu} />
        {esteComplet && (
          <text
            x="118"
            y="50"
            fontSize="56"
            fill={culoareText}
            style={{ fontFamily: "var(--font-titlu)" }}
          >
            <tspan fontWeight="700">OVR</tspan>
            <tspan fontWeight="400">lap</tspan>
          </text>
        )}
      </svg>
    </span>
  );
}
