"use client";

// Butonul „Vezi detaliile” de pe cardul unui creator. Deschide panoul lateral cu detaliul (ecranul 5).
// Se pune în card în locul butonului fantomă de acum: <ButonDetalii creator={c} brandId={brandId} />.

import { useCallback, useRef, useState } from "react";
import { Button } from "@/components/ui";
import type { PotrivireCreator } from "@/lib/types";
import { PanouDetaliu } from "./PanouDetaliu";

export interface ButonDetaliiProps {
  creator: PotrivireCreator;
  brandId: string;
}

export function ButonDetalii({ creator, brandId }: ButonDetaliiProps) {
  const [deschis, setDeschis] = useState(false);
  const radacina = useRef<HTMLSpanElement>(null);

  const inchide = useCallback(() => {
    setDeschis(false);
    // focusul revine pe buton
    window.setTimeout(() => radacina.current?.querySelector("button")?.focus(), 0);
  }, []);

  return (
    <span ref={radacina} style={{ display: "contents" }}>
      <Button varianta="fantoma" aria-haspopup="dialog" aria-expanded={deschis} onClick={() => setDeschis(true)}>
        Vezi detaliile
      </Button>
      {deschis && <PanouDetaliu creator={creator} brandId={brandId} onInchide={inchide} />}
    </span>
  );
}
