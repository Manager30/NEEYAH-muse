import { timingSafeEqual } from "node:crypto";

export function isAdminRegistrationEnabled() {
  return process.env.ADMIN_REGISTRATION_ENABLED === "true" &&
    typeof process.env.ADMIN_SECRET_KEY === "string" &&
    process.env.ADMIN_SECRET_KEY.length >= 32;
}

export function verifyAdminRegistrationKey(candidate: string, configured: string | undefined) {
  if (!configured || configured.length < 32) return false;
  const candidateBytes = Buffer.from(candidate);
  const configuredBytes = Buffer.from(configured);
  return candidateBytes.length === configuredBytes.length && timingSafeEqual(candidateBytes, configuredBytes);
}