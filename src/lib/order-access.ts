import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { ObjectId } from "mongodb";
import { getDB } from "./db";

export function createOrderAccessToken() {
  const token = randomBytes(32).toString("base64url");
  return { token, hash: hashOrderAccessToken(token) };
}

export function hashOrderAccessToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function verifyOrderAccessToken(token: string, storedHash: string) {
  if (!/^[a-f0-9]{64}$/i.test(storedHash)) return false;
  const candidate = Buffer.from(hashOrderAccessToken(token), "hex");
  const expected = Buffer.from(storedHash, "hex");
  return candidate.length === expected.length && timingSafeEqual(candidate, expected);
}

export async function createGuestOrderTrackingLink(orderId: string) {
  if (!ObjectId.isValid(orderId)) return undefined;
  const { token, hash } = createOrderAccessToken();
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const result = await (await getDB()).collection("orders").updateOne(
    { _id: new ObjectId(orderId) },
    { $set: { trackingEmailTokenHash: hash, trackingEmailTokenExpiresAt: expiresAt } },
  );
  if (!result.matchedCount) return undefined;
  const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
  const accessUrl = new URL("/api/orders/access", baseUrl);
  accessUrl.searchParams.set("orderId", orderId);
  accessUrl.searchParams.set("token", token);
  return accessUrl.toString();
}
