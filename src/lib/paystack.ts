import { createHmac, timingSafeEqual } from "node:crypto";

type PaystackResponse<T> = {
  status: boolean;
  message?: string;
  data?: T;
};

export type PaystackTransaction = {
  reference: string;
  status: string;
  amount: number;
  currency: string;
  customer?: { email?: string };
  metadata?: { orderId?: string };
};

function getSecretKey() {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) throw new Error("PAYSTACK_SECRET_KEY is not configured.");
  if (!key.startsWith("sk_test_")) {
    throw new Error("Only Paystack test keys are enabled for this store.");
  }
  return key;
}

async function paystackRequest<T>(path: string, init?: RequestInit) {
  const response = await fetch(`https://api.paystack.co${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${getSecretKey()}`,
      "Content-Type": "application/json",
      ...init?.headers,
    },
    cache: "no-store",
  });
  const payload = (await response.json()) as PaystackResponse<T>;
  if (!response.ok || !payload.status || !payload.data) {
    throw new Error(payload.message || "Paystack request failed.");
  }
  return payload.data;
}

export async function initializePaystackTransaction(input: {
  email: string;
  amountKobo: number;
  reference: string;
  orderId: string;
  callbackUrl: string;
}) {
  return paystackRequest<{
    authorization_url: string;
    access_code: string;
    reference: string;
  }>("/transaction/initialize", {
    method: "POST",
    body: JSON.stringify({
      email: input.email,
      amount: input.amountKobo,
      currency: "NGN",
      reference: input.reference,
      callback_url: input.callbackUrl,
      metadata: { orderId: input.orderId },
    }),
  });
}

export async function verifyPaystackTransaction(reference: string) {
  return paystackRequest<PaystackTransaction>(
    `/transaction/verify/${encodeURIComponent(reference)}`,
  );
}

export function isValidPaystackSignature(rawBody: string, signature: string) {
  const secret = getSecretKey();
  const expected = createHmac("sha512", secret).update(rawBody).digest();
  let received: Buffer;
  try {
    received = Buffer.from(signature, "hex");
  } catch {
    return false;
  }
  return received.length === expected.length && timingSafeEqual(received, expected);
}