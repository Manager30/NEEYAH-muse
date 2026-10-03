import { afterEach, describe, expect, it, vi } from "vitest";

describe("MongoDB configuration", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("fails clearly instead of accepting ephemeral production-like writes when MongoDB is absent", async () => {
    vi.stubEnv("MONGODB_URI", "");
    vi.stubEnv("MONGODB_DB", "neeyah-muse");
    const { getDB } = await import("./db");
    await expect(getDB()).rejects.toThrow("MONGODB_URI and MONGODB_DB must be configured");
  });
});