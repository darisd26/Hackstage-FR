"use client";

// Singurul buton portocaliu de pe ecranul 4: duce la conceptul de campanie (ecranul 6) pentru perechea brand × creator.

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";

export function ButonConcept({ brandId, creatorId, retea }: { brandId: string; creatorId: string; retea?: string }) {
  const router = useRouter();
  const href =
    `/campanie?brand=${encodeURIComponent(brandId)}&creator=${encodeURIComponent(creatorId)}` +
    (retea ? `&retea=${encodeURIComponent(retea)}` : "");
  return (
    <Button varianta="principal" onClick={() => router.push(href)} onMouseEnter={() => router.prefetch(href)}>
      Fă conceptul de campanie
    </Button>
  );
}
