import { NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { isValidPaystackSignature } from "@/lib/paystack";
import { confirmPaystackOrder } from "@/lib/paystack-orders";

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-paystack-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing webhook signature." }, { status: 401 });
  }

  try {
    if (!isValidPaystackSignature(rawBody, signature)) {
      return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
    }
  } catch (error) {
    console.error("Paystack webhook configuration error:", error);
    return NextResponse.json({ error: "Payment webhook is not configured." }, { status: 503 });
  }

  let event: { event?: string; data?: { reference?: string } };
  try {
    event = JSON.parse(rawBody) as typeof event;
  } catch {
    return NextResponse.json({ error: "Invalid webhook payload." }, { status: 400 });
  }

  const reference = event.data?.reference;
  if (!reference) return NextResponse.json({ received: true });

  try {
    if (event.event === "charge.success") {
      const confirmation = await confirmPaystackOrder(reference);
      if (!confirmation.ok && confirmation.reason?.startsWith("Payment is being confirmed")) {
        return NextResponse.json({ error: confirmation.reason }, { status: 503 });
      }
    } else if (event.event === "charge.failed") {
      const db = await getDB();
      await db.collection("orders").updateOne(
        { paymentReference: reference, paymentStatus: "pending" },
        { $set: { paymentStatus: "failed", paymentProviderStatus: "failed", updatedAt: new Date() } },
      );
    }
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Paystack webhook processing failed:", error);
    return NextResponse.json({ error: "Webhook processing failed." }, { status: 500 });
  }
}