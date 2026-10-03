import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDB } from "@/lib/db";
import { createOrderAccessToken, hashOrderAccessToken } from "@/lib/order-access";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const orderId = url.searchParams.get("orderId");
  const token = url.searchParams.get("token");
  if (!orderId || !ObjectId.isValid(orderId) || !token || token.length > 200) {
    return NextResponse.redirect(new URL("/auth/signin", url.origin));
  }

  try {
    const db = await getDB();
    const accessHash = hashOrderAccessToken(token);
    const now = new Date();
    const guestAccess = createOrderAccessToken();
    const orders = db.collection("orders");
    const result = await orders.updateOne({
      _id: new ObjectId(orderId),
      trackingEmailTokenHash: accessHash,
      trackingEmailTokenExpiresAt: { $gt: now },
    }, {
      $addToSet: { trackingAccessTokenHashes: guestAccess.hash },
      $unset: { trackingEmailTokenHash: "", trackingEmailTokenExpiresAt: "" },
      $set: { updatedAt: now },
    });

    if (!result.modifiedCount) return NextResponse.redirect(new URL("/auth/signin?tracking=expired", url.origin));

    const response = NextResponse.redirect(new URL(`/orders/${orderId}`, url.origin));
    response.cookies.set(`nm_order_${orderId}`, guestAccess.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: `/orders/${orderId}`,
      maxAge: 60 * 60 * 24 * 30,
    });
    return response;
  } catch (error) {
    console.error("Guest tracking link exchange failed:", error);
    return NextResponse.redirect(new URL("/auth/signin?tracking=unavailable", url.origin));
  }
}
