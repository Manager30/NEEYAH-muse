import { NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { confirmPaystackOrder } from "@/lib/paystack-orders";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const reference = url.searchParams.get("reference");
  if (!reference || reference.length > 120) {
    return NextResponse.redirect(new URL("/checkout?payment=invalid", url.origin));
  }

  try {
    const result = await confirmPaystackOrder(reference);
    if (result.ok) {
      return NextResponse.redirect(new URL(`/orders/${result.orderId}?payment=success`, url.origin));
    }

    const db = await getDB();
    await db.collection("orders").updateOne(
      { paymentReference: reference, paymentStatus: "pending" },
      { $set: { paymentStatus: "failed", paymentProviderStatus: "failed", updatedAt: new Date() } },
    );
    const order = await db.collection("orders").findOne({ paymentReference: reference });
    if (order?._id) {
      return NextResponse.redirect(new URL(`/orders/${order._id.toString()}?payment=failed`, url.origin));
    }
    return NextResponse.redirect(new URL("/checkout?payment=failed", url.origin));
  } catch (error) {
    console.error("Paystack callback verification failed:", error);
    return NextResponse.redirect(new URL("/checkout?payment=verification-error", url.origin));
  }
}