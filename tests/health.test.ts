import { describe, expect, it } from "vitest";
import { GET } from "@/app/api/health/route";

describe("GET /api/health", () => {
  it("răspunde ok fără bază de date configurată", async () => {
    delete process.env.DATABASE_URL;
    const res = await GET();
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toMatchObject({ status: "ok", serviciu: "ovrlap", db: "neconfigurat" });
  });
});
