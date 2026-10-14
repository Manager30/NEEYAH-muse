import { ObjectId } from "mongodb";
import { getDB } from "@/lib/db";
import { verifyPaystackTransaction } from "@/lib/paystack";
import { sendOrderStatusEmail } from "@/lib/email";
import { createGuestOrderTrackingLink } from "@/lib/order-access";

export async function confirmPaystackOrder(reference: string) {
  const db = await getDB();
  const orders = db.collection("orders");
  const order = await orders.findOne({ paymentReference: reference });
  if (!order) return { ok: false as const, reason: "Order not found." };
  if (order.paymentStatus === "paid") {
    return { ok: true as const, orderId: order._id.toString() };
  }

  const transaction = await verifyPaystackTransaction(reference);
  const orderId = order._id.toString();
  const expectedKobo = Math.round(Number(order.total) * 100);
  if (
    transaction.reference !== reference ||
    transaction.status !== "success" ||
    transaction.currency !== "NGN" ||
    transaction.amount !== expectedKobo ||
    transaction.metadata?.orderId !== orderId ||
    transaction.customer?.email?.toLowerCase() !== String(order.email).toLowerCase()
  ) {
    return { ok: false as const, reason: "Payment could not be verified against this order." };
  }

  const claim = await orders.updateOne(
    { _id: order._id, paymentStatus: { $in: ["pending", "failed"] }, status: { $ne: "cancelled" } },
    { $set: { paymentStatus: "verifying", updatedAt: new Date() } },
  );
  if (!claim.modifiedCount) {
    const latest = await orders.findOne({ _id: order._id });
    if (latest?.paymentStatus === "paid") {
      return { ok: true as const, orderId };
    }
    return { ok: false as const, reason: "Payment is being confirmed. Please refresh shortly." };
  }

  const products = db.collection("products");
  const decremented: Array<{ _id: ObjectId; quantity: number; variant?: { id?: string; size?: string; color?: string } }> = [];
  for (const item of order.items ?? []) {
    if (!ObjectId.isValid(item.productId)) continue;
    const productId = new ObjectId(item.productId);
    const variantFilter = item.variant
      ? {
          variants: {
            $elemMatch: {
              ...(item.variant.size ? { size: item.variant.size } : {}),
              ...(item.variant.color ? { color: item.variant.color } : {}),
              ...(item.variant.id ? { id: item.variant.id } : {}),
              stock: { $gte: item.quantity },
            },
          },
        }
      : { stock: { $gte: item.quantity } };
    const stockUpdate = item.variant
      ? { $inc: { "variants.$.stock": -item.quantity }, $set: { updatedAt: new Date() } }
      : { $inc: { stock: -item.quantity }, $set: { updatedAt: new Date() } };
    const updated = await products.updateOne(
      { _id: productId, deleted: { $ne: true }, ...variantFilter },
      stockUpdate,
    );
    if (!updated.modifiedCount) {
      await Promise.all(
        decremented.map(({ _id, quantity, variant }) =>
          variant
            ? products.updateOne(
                { _id, variants: { $elemMatch: { ...(variant.size ? { size: variant.size } : {}), ...(variant.color ? { color: variant.color } : {}), ...(variant.id ? { id: variant.id } : {}) } } },
                { $inc: { "variants.$.stock": quantity } },
              )
            : products.updateOne({ _id }, { $inc: { stock: quantity } }),
        ),
      );
      await orders.updateOne(
        { _id: order._id },
        {
          $set: {
            paymentStatus: "paid_stock_issue",
            paymentProviderStatus: "success",
            updatedAt: new Date(),
          },
        },
      );
      return { ok: false as const, reason: "Payment succeeded but stock needs admin review." };
    }
    decremented.push({ _id: productId, quantity: item.quantity, variant: item.variant });
  }

  const paidOrder = await orders.updateOne(
    { _id: order._id, paymentStatus: "verifying" },
    {
      $set: {
        paymentStatus: "paid",
        paymentProviderStatus: "success",
        status: "processing",
        paidAt: new Date(),
        updatedAt: new Date(),
      },
    },
  );
  if (paidOrder.modifiedCount) {
    let sent = false;
    try {
      const trackingAccessUrl = await createGuestOrderTrackingLink(orderId);
      sent = await sendOrderStatusEmail({
        to: String(order.email),
        name: typeof order.customerName === "string" ? order.customerName : undefined,
        orderId,
        status: "processing",
        trackingAccessUrl,
        total: Number(order.total),
        items: Array.isArray(order.items) ? order.items.map((item: { name: string; price: number; quantity: number }) => ({ name: item.name, price: item.price, quantity: item.quantity })) : [],
      });
    } catch (error) {
      console.error("Order processing email preparation failed:", error);
    }
    if (!sent) console.error("Payment receipt email was not delivered for order", orderId);
    try {
      await orders.updateOne(
        { _id: order._id },
        { $set: { lastEmail: { status: "processing", sent, at: new Date() } } },
      );
    } catch (error) {
      console.error("Could not record receipt email result:", error);
    }
  }
  return { ok: true as const, orderId };
}