import { randomUUID } from "node:crypto";
import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { createOrderAccessToken } from "@/lib/order-access";
import { authOptions } from "@/lib/auth";
import { getDB } from "@/lib/db";
import { initializePaystackTransaction } from "@/lib/paystack";
import { rejectCrossOriginMutation } from "@/lib/request-security";

type CartLine = { productId: string; quantity: number; variant?: { id?: string; size?: string; color?: string } };

export async function POST(request: Request) {
  let orderId: ObjectId | null = null;
  let db;

  try {
    const originError = rejectCrossOriginMutation(request);
    if (originError) return originError;
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Sign in before starting secure checkout." }, { status: 401 });
    }

    const body = await request.json();
    const { items, email, phone, shippingAddress } = body as {
      items?: CartLine[];
      email?: string;
      phone?: string;
      shippingAddress?: Record<string, string>;
    };

    if (
      !Array.isArray(items) ||
      items.length === 0 ||
      items.length > 30 ||
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof phone !== "string" ||
      !/^[+]?\d[\d\s().-]{6,23}$/.test(phone.trim()) ||
      phone.replace(/\D/g, "").length < 7 ||
      !shippingAddress ||
      !["street", "city", "region", "country", "postalCode"].every(
        (field) => typeof shippingAddress[field] === "string" && shippingAddress[field].trim(),
      )
    ) {
      return NextResponse.json({ error: "Enter valid contact and delivery details." }, { status: 400 });
    }

    const mergedLines = new Map<string, { quantity: number; variant?: CartLine["variant"] }>();
    for (const line of items) {
      if (
        !line ||
        typeof line.productId !== "string" ||
        !line.productId.trim() ||
        !Number.isSafeInteger(line.quantity) ||
        line.quantity < 1 ||
        line.quantity > 20 ||
        (line.variant !== undefined && (
          typeof line.variant !== "object" ||
          (line.variant.id !== undefined && typeof line.variant.id !== "string") ||
          (line.variant.size !== undefined && typeof line.variant.size !== "string") ||
          (line.variant.color !== undefined && typeof line.variant.color !== "string")
        ))
      ) {
        return NextResponse.json({ error: "One or more cart items are invalid." }, { status: 400 });
      }
      const key = `${line.productId}:${line.variant?.id ?? ""}:${line.variant?.size ?? ""}:${line.variant?.color ?? ""}`;
      const existing = mergedLines.get(key);
      const quantity = (existing?.quantity ?? 0) + line.quantity;
      if (quantity > 20) {
        return NextResponse.json({ error: "A product quantity cannot exceed 20." }, { status: 400 });
      }
      mergedLines.set(key, { quantity, variant: line.variant });
    }

    db = await getDB();
    const productsCollection = db.collection("products");
    const orderItems = [];
    const unavailableProductIds: string[] = [];
    for (const [key, line] of mergedLines) {
      const productId = key.slice(0, key.indexOf(":"));
      const { quantity, variant } = line;
      const identity = ObjectId.isValid(productId)
        ? { _id: new ObjectId(productId) }
        : { slug: productId };
      const product = await productsCollection.findOne({ ...identity, deleted: { $ne: true } });
      if (!product) {
        // Collect every dead item so one attempt can clean the whole bag.
        if (!unavailableProductIds.includes(productId)) unavailableProductIds.push(productId);
        continue;
      }
      let availableStock = product.stock;
      if (product.variants?.length) {
        if (!variant) {
          return NextResponse.json({ error: `${product.name} requires a valid size or option.` }, { status: 409 });
        }
        const matchingVariants = product.variants.filter((item: { id?: string; size?: string; color?: string }) =>
          variant.id
            ? item.id === variant.id
            : Boolean(variant.size || variant.color) &&
              (!variant.size || item.size === variant.size) &&
              (!variant.color || item.color === variant.color),
        );
        if (matchingVariants.length !== 1) {
          return NextResponse.json({ error: `${product.name} requires a valid size or option.` }, { status: 409 });
        }
        const selectedVariant = matchingVariants[0];
        availableStock = selectedVariant.stock;
      }
      if (!Number.isFinite(product.price) || product.price <= 0) {
        return NextResponse.json({ error: `${product.name} has an invalid price. Please contact the store.` }, { status: 409 });
      }
      if (!Number.isSafeInteger(availableStock) || availableStock < quantity) {
        return NextResponse.json({ error: `${product.name} does not have enough stock.` }, { status: 409 });
      }

      orderItems.push({
        productId: String(product._id),
        name: product.name,
        price: product.price,
        quantity,
        variant,
        image: Array.isArray(product.images) ? product.images[0] : undefined,
        category: product.categorySlug ?? product.category ?? "",
      });
    }

    if (unavailableProductIds.length) {
      return NextResponse.json(
        {
          error: "Some items in your bag are no longer available and were removed. Please review your bag and try again.",
          unavailableProductIds,
        },
        { status: 409 },
      );
    }

    const total = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const amountKobo = Math.round(total * 100);
    if (!Number.isSafeInteger(amountKobo) || amountKobo < 10000) {
      return NextResponse.json({ error: "Paystack checkout requires a total of at least ₦100." }, { status: 400 });
    }

    const reference = `NM-${Date.now()}-${randomUUID().replaceAll("-", "").slice(0, 12)}`;
    const trackingAccess = createOrderAccessToken();
    const order = {
      email: email.trim().toLowerCase(),
      ...(session?.user?.name ? { customerName: session.user.name } : {}),
      ...(session?.user?.id ? { ownerUserId: session.user.id } : {}),
      trackingAccessTokenHashes: [trackingAccess.hash],
      phone: typeof phone === "string" ? phone.trim() : "",
      items: orderItems,
      shippingAddress: Object.fromEntries(
        Object.entries(shippingAddress).map(([key, value]) => [key, value.trim()]),
      ),
      total,
      currency: "NGN",
      paymentProvider: "paystack",
      paymentReference: reference,
      paymentStatus: "pending",
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection("orders").insertOne(order);
    orderId = result.insertedId;
    const baseUrl = process.env.NEXTAUTH_URL || new URL(request.url).origin;

    try {
      const transaction = await initializePaystackTransaction({
        email: order.email,
        amountKobo,
        reference,
        orderId: orderId.toString(),
        callbackUrl: `${baseUrl}/api/payments/paystack/callback`,
      });
      await db.collection("orders").updateOne(
        { _id: orderId },
        { $set: { paystackAccessCode: transaction.access_code, updatedAt: new Date() } },
      );
      const response = NextResponse.json({
        orderId: orderId.toString(),
        authorizationUrl: transaction.authorization_url,
        reference: transaction.reference,
        total,
        currency: "NGN",
        items: orderItems.map(({ productId, name, price, quantity, variant }) => ({ productId, name, price, quantity, variant })),
      });
      response.cookies.set(`nm_order_${orderId.toString()}`, trackingAccess.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: `/orders/${orderId.toString()}`,
        maxAge: 60 * 60 * 24 * 30,
      });
      return response;
    } catch (error) {
      await db.collection("orders").deleteOne({ _id: orderId });
      orderId = null;
      throw error;
    }
  } catch (error) {
    console.error("Order creation or Paystack initialization failed.", {
      name: error instanceof Error ? error.name : "UnknownError",
    });
    return NextResponse.json(
      { error: "Unable to prepare secure payment. Please try again or contact support." },
      { status: 503 },
    );
  }
}