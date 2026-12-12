"use client";

// Butonul spre conceptul de campanie (ecranul 6) pentru perechea brand × creator. Apare la toți creatorii cu risc scăzut;
// doar primul e portocaliu (un singur buton portocaliu pe ecran), restul sunt indigo.

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";

export function ButonConcept({
  brandId,
  creatorId,
  retea,
  varianta = "principal",
}: {
  brandId: string;
  creatorId: string;
  retea?: string;
  varianta?: "principal" | "secundar";
}) {
  const router = useRouter();
  const href =
    `/campanie?brand=${encodeURIComponent(brandId)}&creator=${encodeURIComponent(creatorId)}` +
    (retea ? `&retea=${encodeURIComponent(retea)}` : "");
  return (
    <Button varianta={varianta} onClick={() => router.push(href)} onMouseEnter={() => router.prefetch(href)}>
      Fă conceptul de campanie
    </Button>
  );
}
