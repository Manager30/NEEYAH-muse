import { NextRequest, NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import stripe from "@/lib/stripe";

type OrderItem = {
  productId: string;
  name: string;
  price: number;
  quantity: number;
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { items, email, shippingAddress, phone } = body;

    if (
      !Array.isArray(items) ||
      items.length === 0 ||
      !email ||
      !shippingAddress
    ) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    const db = await getDB();
    const ordersCollection = db.collection("orders");

    const total = items.reduce(
      (sum: number, item: OrderItem) => sum + item.price * item.quantity,
      0,
    );

    const orderResult = await ordersCollection.insertOne({
      email,
      phone: phone || "",
      items,
      shippingAddress,
      total,
      paymentStatus: "pending",
      status: "pending",
      createdAt: new Date(),
    });

    const orderId = orderResult.insertedId.toString();

    let clientSecret: string | undefined;

    if (stripe && process.env.STRIPE_SECRET_KEY) {
      try {
        const paymentIntent = await stripe.paymentIntents.create({
          amount: Math.round(total * 100),
          currency: "usd",
          metadata: {
            orderId,
            email,
          },
        });

        clientSecret = paymentIntent.client_secret ?? undefined;
      } catch (stripeError) {
        console.warn(
          "Stripe unavailable, continuing without payment intent:",
          stripeError,
        );
      }
    }

    return NextResponse.json({
      orderId,
      clientSecret,
      total,
      status: "pending",
      paymentStatus: "pending",
    });
  } catch (error) {
    console.error("Order creation error:", error);
    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 },
    );
  }
}
