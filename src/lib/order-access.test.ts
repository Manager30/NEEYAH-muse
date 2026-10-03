import { describe, expect, it } from "vitest";
import { createOrderAccessToken, verifyOrderAccessToken } from "./order-access";

describe("guest order access", () => {
  it("creates a random bearer token that verifies against its stored hash", () => {
    const access = createOrderAccessToken();

    expect(access.token).toHaveLength(43);
    expect(access.hash).not.toContain(access.token);
    expect(verifyOrderAccessToken(access.token, access.hash)).toBe(true);
  });

  it("rejects incorrect tokens and malformed stored hashes", () => {
    const access = createOrderAccessToken();

    expect(verifyOrderAccessToken(`${access.token}x`, access.hash)).toBe(false);
    expect(verifyOrderAccessToken(access.token, "invalid-hash")).toBe(false);
  });
});
