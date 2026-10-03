import { createHash } from "node:crypto";
import { getDB } from "./db";

interface RateLimitDocument {
  _id: string;
  count: number;
  expiresAt: Date;
}

type RateLimitInput = {
  scope: string;
  identifier: string;
  limit: number;
  windowMs: number;
};

function digest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export async function allowRateLimit({ scope, identifier, limit, windowMs }: RateLimitInput) {
  const now = Date.now();
  const windowStart = Math.floor(now / windowMs);
  const id = digest(`${scope}:${identifier}:${windowStart}`);
  const expiresAt = new Date((windowStart + 2) * windowMs);

  const db = await getDB();
  const collection = db.collection<RateLimitDocument>("requestRateLimits");

  await collection.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });

  try {
    await collection.insertOne({ _id: id, count: 1, expiresAt });
    return true;
  } catch (error) {
    if (!error || typeof error !== "object" || !("code" in error) || error.code !== 11000) throw error;
  }

  const result = await collection.updateOne(
    { _id: id, count: { $lt: limit } },
    { $inc: { count: 1 } },
  );
  return result.modifiedCount === 1;
}

export function getTrustedClientIdentifier(headers: Headers) {
  // Only use a deployment-provided direct client address header; never trust arbitrary forwarded lists.
  const address = headers.get("x-real-ip")?.trim() || "local-client";
  return digest(address);
}