import { NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { ObjectId, type Document } from "mongodb";
import { sendOrderStatusEmail } from "@/lib/email";
import { createGuestOrderTrackingLink } from "@/lib/order-access";
import { rejectCrossOriginMutation } from "@/lib/request-security";

type OrderDocument = Document & {
  createdAt?: Date | string;
  paymentStatus?: string;
};

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string } | undefined)?.role;
  return role === "admin";
}

function toIdFilter(id: string) {
  return ObjectId.isValid(id) ? { _id: new ObjectId(id) } : { _id: new ObjectId() };
}

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const db = await getDB();
    const docs = await db.collection<OrderDocument>("orders").find({}, {
      projection: {
        _id: 1,
        email: 1,
        customerName: 1,
        phone: 1,
        total: 1,
        currency: 1,
        status: 1,
        paymentStatus: 1,
        trackingNumber: 1,
        trackingUrl: 1,
        cancellationReason: 1,
        items: 1,
        createdAt: 1,
        lastEmail: 1,
      },
    }).sort({ createdAt: -1 }).toArray();
    return NextResponse.json(docs);
  } catch (error) {
    console.error("Admin order listing failed:", error);
    return NextResponse.json({ error: "Could not load orders." }, { status: 503 });
  }
}

export async function PATCH(req: Request) {
  const originError = rejectCrossOriginMutation(req);
  if (originError) return originError;
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { id, status, trackingNumber, trackingUrl, cancellationReason } = body;
  const allowedStatuses = ["pending", "processing", "shipped", "out_for_delivery", "delivered", "cancelled"];
  if (typeof id !== "string" || !id || (status !== undefined && !allowedStatuses.includes(status))) {
    return NextResponse.json({ error: "Missing or invalid order ID/status." }, { status: 400 });
  }

  const update: Record<string, unknown> = { updatedAt: new Date() };
  if (status !== undefined) update.status = status;
  if (trackingNumber !== undefined) {
    if (typeof trackingNumber !== "string" || trackingNumber.length > 120) {
      return NextResponse.json({ error: "Tracking number is invalid." }, { status: 400 });
    }
    update.trackingNumber = trackingNumber.trim();
  }
  if (trackingUrl !== undefined) {
    let validTrackingUrl = !trackingUrl;
    if (typeof trackingUrl === "string" && trackingUrl) {
      try {
        validTrackingUrl = new URL(trackingUrl).protocol === "https:";
      } catch {
        validTrackingUrl = false;
      }
    }
    if (typeof trackingUrl !== "string" || !validTrackingUrl) {
      return NextResponse.json({ error: "Tracking link must use HTTPS." }, { status: 400 });
    }
    update.trackingUrl = trackingUrl.trim();
  }
  if (Object.keys(update).length === 1) {
    return NextResponse.json({ error: "No order changes were provided." }, { status: 400 });
  }

  try {
    const coll = (await getDB()).collection<OrderDocument>("orders");
    const existing = await coll.findOne(toIdFilter(id));
    if (!existing) return NextResponse.json({ error: "Order not found" }, { status: 404 });
    const transitions: Record<string, string[]> = {
      pending: ["processing", "cancelled"],
      processing: ["shipped"],
      shipped: ["out_for_delivery"],
      out_for_delivery: ["delivered"],
      delivered: [],
      cancelled: [],
    };
    if (status && status !== existing.status && !transitions[String(existing.status ?? "pending")]?.includes(status)) {
      return NextResponse.json({ error: "That order status transition is not allowed." }, { status: 409 });
    }
    if (status && ["processing", "shipped", "out_for_delivery", "delivered"].includes(status) && existing.paymentStatus !== "paid") {
      return NextResponse.json({ error: "Only paid orders can be prepared or shipped." }, { status: 409 });
    }
    if (status === "cancelled" && existing.paymentStatus === "paid") {
      return NextResponse.json({ error: "Paid orders require a refund before cancellation." }, { status: 409 });
    }
    if (status === "cancelled" && existing.paymentStatus !== "failed") {
      return NextResponse.json({ error: "Only failed-payment orders can be cancelled. Verify pending Paystack payments first." }, { status: 409 });
    }
    if (status === "cancelled" && (typeof cancellationReason !== "string" || !cancellationReason.trim() || cancellationReason.length > 500)) {
      return NextResponse.json({ error: "Add a short cancellation reason (maximum 500 characters)." }, { status: 400 });
    }
    if (status === "cancelled") update.cancellationReason = cancellationReason.trim();
    const nextTrackingNumber = typeof trackingNumber === "string" ? trackingNumber.trim() : String(existing.trackingNumber ?? "");
    const nextTrackingUrl = typeof trackingUrl === "string" ? trackingUrl.trim() : String(existing.trackingUrl ?? "");
    if (["shipped", "out_for_delivery", "delivered"].includes(String(status)) && !nextTrackingNumber && !nextTrackingUrl) {
      return NextResponse.json({ error: "Save a tracking number or carrier link before updating this shipment status." }, { status: 409 });
    }
    const expectedState: Record<string, unknown> = {
      ...toIdFilter(id),
      status: existing.status === undefined ? { $exists: false } : existing.status,
      paymentStatus: existing.paymentStatus === undefined ? { $exists: false } : existing.paymentStatus,
    };
    const result = await coll.updateOne(expectedState, { $set: update });
    if (!result.matchedCount) return NextResponse.json({ error: "This order changed while you were editing it. Refresh and try again." }, { status: 409 });

    // null = no email was due (e.g. only tracking details changed)
    let emailSent: boolean | null = null;
    if (status && status !== existing.status && typeof existing.email === "string") {
      try {
        const trackingAccessUrl = await createGuestOrderTrackingLink(id);
        emailSent = await sendOrderStatusEmail({
          to: existing.email,
          name: typeof existing.customerName === "string" ? existing.customerName : undefined,
          orderId: id,
          status,
          trackingNumber: nextTrackingNumber || undefined,
          trackingUrl: nextTrackingUrl || undefined,
          trackingAccessUrl,
          cancellationReason: typeof cancellationReason === "string" ? cancellationReason.trim() : typeof existing.cancellationReason === "string" ? existing.cancellationReason : undefined,
        });
      } catch (error) {
        emailSent = false;
        console.error("Order status email preparation failed:", error);
      }
      try {
        await coll.updateOne(
          { _id: existing._id },
          { $set: { lastEmail: { status, sent: emailSent === true, at: new Date() } } },
        );
      } catch (error) {
        console.error("Could not record email result:", error);
      }
    }
    return NextResponse.json({ ok: true, emailSent });
  } catch (error) {
    console.error("Admin order update failed:", error);
    return NextResponse.json({ error: "Could not update order." }, { status: 503 });
  }
}