import type { Metadata } from "next";
import { Slideuri } from "./Slideuri";

export const metadata: Metadata = { title: "Pitch · OVRlap" };

type Props = {
  searchParams: Promise<{ s?: string }>;
};

export default async function PaginaPitch({ searchParams }: Props) {
  const { s } = await searchParams;
  const start = Number.parseInt(s ?? "1", 10);

  // de înlocuit cu domeniul real
  const demoUrl = process.env.NEXT_PUBLIC_DEMO_URL || "ovrlap.ro";

  return <Slideuri start={Number.isFinite(start) ? start : 1} demoUrl={demoUrl} />;
}
