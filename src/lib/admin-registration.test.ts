import { afterEach, describe, expect, it, vi } from "vitest";
import { isAdminRegistrationEnabled, verifyAdminRegistrationKey } from "./admin-registration";

describe("admin registration gate", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("remains closed unless explicitly enabled with a strong private key", () => {
    vi.stubEnv("ADMIN_REGISTRATION_ENABLED", "false");
    vi.stubEnv("ADMIN_SECRET_KEY", "a-long-secret-that-is-more-than-32-characters");
    expect(isAdminRegistrationEnabled()).toBe(false);

    vi.stubEnv("ADMIN_REGISTRATION_ENABLED", "true");
    vi.stubEnv("ADMIN_SECRET_KEY", "short");
    expect(isAdminRegistrationEnabled()).toBe(false);

    vi.stubEnv("ADMIN_SECRET_KEY", "a-long-secret-that-is-more-than-32-characters");
    expect(isAdminRegistrationEnabled()).toBe(true);
  });

  it("accepts only an exact matching key and rejects invalid keys", () => {
    const secret = "a-long-secret-that-is-more-than-32-characters";
    expect(verifyAdminRegistrationKey(secret, secret)).toBe(true);
    expect(verifyAdminRegistrationKey("wrong-secret", secret)).toBe(false);
    expect(verifyAdminRegistrationKey(secret, undefined)).toBe(false);
    expect(verifyAdminRegistrationKey("x", "short")).toBe(false);
  });
});