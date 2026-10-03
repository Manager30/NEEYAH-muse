import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { getDB } from "@/lib/db";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Sign in to view your orders." }, { status: 401 });
  }

  try {
    const orders = await (await getDB()).collection("orders").find({ ownerUserId: session.user.id }, {
      projection: {
        _id: 1,
        total: 1,
        currency: 1,
        status: 1,
        paymentStatus: 1,
        createdAt: 1,
        trackingNumber: 1,
        trackingUrl: 1,
        items: 1,
      },
    }).sort({ createdAt: -1 }).limit(50).toArray();

    return NextResponse.json(orders.map((order) => ({
      id: String(order._id),
      total: Number(order.total ?? 0),
      currency: order.currency === "NGN" ? "NGN" : "NGN",
      status: typeof order.status === "string" ? order.status : "pending",
      paymentStatus: typeof order.paymentStatus === "string" ? order.paymentStatus : "pending",
      createdAt: order.createdAt instanceof Date ? order.createdAt.toISOString() : order.createdAt,
      trackingNumber: typeof order.trackingNumber === "string" ? order.trackingNumber : undefined,
      trackingUrl: typeof order.trackingUrl === "string" ? order.trackingUrl : undefined,
      itemCount: Array.isArray(order.items) ? order.items.reduce((sum: number, item: { quantity?: number }) => sum + Number(item.quantity ?? 0), 0) : 0,
    })));
  } catch (error) {
    console.error("Customer order list failed:", error);
    return NextResponse.json({ error: "Could not load your orders." }, { status: 503 });
  }
}
