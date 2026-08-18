import { NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import stripe from "@/lib/stripe";
import Stripe from "stripe";
import { ObjectId } from "mongodb";

function toIdFilter(id: string) {
  return ObjectId.isValid(id) ? { _id: new ObjectId(id) } : { _id: id };
}

export async function POST(req: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!stripe || !webhookSecret) {
    return NextResponse.json(
      { error: "Stripe webhook is not configured on the server." },
      { status: 500 },
    );
  }

  const signature = req.headers.get("stripe-signature");
  const rawBody = await req.text();

  let event: Stripe.Event;
  try {
    if (!signature) throw new Error("Missing stripe-signature header");
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    console.error("Stripe webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const db = await getDB();
  const ordersColl = (db as any).collection("orders");

  if (event.type === "payment_intent.succeeded") {
    const intent = event.data.object as Stripe.PaymentIntent;
    const orderId = intent.metadata?.orderId;
    if (orderId) {
      await ordersColl.updateOne(
        toIdFilter(orderId),
        {
          $set: {
            paymentStatus: "paid",
            paidAt: new Date().toISOString(),
            stripePaymentIntentId: intent.id,
          },
        },
      );
    }
  }

  if (event.type === "payment_intent.payment_failed") {
    const intent = event.data.object as Stripe.PaymentIntent;
    const orderId = intent.metadata?.orderId;
    if (orderId) {
      await ordersColl.updateOne(
        toIdFilter(orderId),
        { $set: { paymentStatus: "failed" } },
      );
    }
  }

  return NextResponse.json({ received: true });
}
