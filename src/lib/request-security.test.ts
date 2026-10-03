import { describe, expect, it } from "vitest";
import { rejectCrossOriginMutation } from "./request-security";

describe("same-origin mutation guard", () => {
  it("allows same-origin and non-browser server requests", () => {
    expect(rejectCrossOriginMutation(new Request("https://shop.example/api/orders", {
      method: "POST",
      headers: { origin: "https://shop.example", "sec-fetch-site": "same-origin" },
    }))).toBeNull();
    expect(rejectCrossOriginMutation(new Request("https://shop.example/api/orders", { method: "POST" }))).toBeNull();
  });

  it("rejects a foreign origin and cross-site fetch metadata", async () => {
    const foreignOrigin = rejectCrossOriginMutation(new Request("https://shop.example/api/orders", {
      method: "POST",
      headers: { origin: "https://attacker.example" },
    }));
    expect(foreignOrigin?.status).toBe(403);

    const crossSite = rejectCrossOriginMutation(new Request("https://shop.example/api/orders", {
      method: "POST",
      headers: { "sec-fetch-site": "cross-site" },
    }));
    expect(crossSite?.status).toBe(403);
  });
});
