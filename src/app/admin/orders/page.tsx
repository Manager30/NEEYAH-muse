"use client";

import React, { useEffect, useState } from "react";

type OrderItem = { productId: string; name: string; price: number; quantity: number };
type Order = {
  _id: string;
  email: string;
  customerName?: string;
  phone?: string;
  total: number;
  status: string;
  paymentStatus?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  cancellationReason?: string;
  items: OrderItem[];
  createdAt: string;
  lastEmail?: { status: string; sent: boolean; at: string };
};

const statusTransitions: Record<string, string[]> = {
  pending: ["processing", "cancelled"],
  processing: ["shipped"],
  shipped: ["out_for_delivery"],
  out_for_delivery: ["delivered"],
  delivered: [],
  cancelled: [],
};

function formatNaira(amount: number) {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(amount);
}

function statusStyles(status: string) {
  switch (status) {
    case "delivered":
      return "bg-emerald-100 text-emerald-800";
    case "shipped":
      return "bg-sky-100 text-sky-800";
    case "out_for_delivery":
      return "bg-violet-100 text-violet-800";
    case "processing":
      return "bg-amber-100 text-amber-800";
    case "cancelled":
      return "bg-rose-100 text-rose-800";
    default:
      return "bg-zinc-100 text-zinc-700";
  }
}

function paymentStyles(paymentStatus?: string) {
  switch (paymentStatus) {
    case "paid":
      return "bg-emerald-100 text-emerald-800";
    case "failed":
      return "bg-rose-100 text-rose-800";
    default:
      return "bg-amber-100 text-amber-800";
  }
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [tracking, setTracking] = useState<Record<string, { number: string; url: string }>>({});
  const [cancellationReasons, setCancellationReasons] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;
    fetch("/api/admin/orders")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not load orders.");
        return data;
      })
      .then((data: Order[]) => {
        if (!active) return;
        setOrders(Array.isArray(data) ? data : []);
        if (Array.isArray(data)) {
          setTracking(Object.fromEntries(data.map((order) => [order._id, { number: order.trackingNumber ?? "", url: order.trackingUrl ?? "" }])));
          setCancellationReasons(Object.fromEntries(data.map((order) => [order._id, order.cancellationReason ?? ""] as const)));
        }
      })
      .catch((error: unknown) => {
        if (active) setMessage(error instanceof Error ? error.message : "Could not load orders.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  async function updateStatus(id: string, status: string) {
    setUpdatingId(id);
    setMessage(null);
    try {
      const order = orders.find((entry) => entry._id === id);
      const shipmentChange = ["shipped", "out_for_delivery", "delivered"].includes(status);
      const shipmentDetails = tracking[id] ?? { number: "", url: "" };
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          status,
          ...(shipmentChange ? { trackingNumber: shipmentDetails.number, trackingUrl: shipmentDetails.url } : {}),
          ...(status === "cancelled" ? { cancellationReason: cancellationReasons[id] ?? "" } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not update the order status.");
      setOrders((prev) => prev.map((entry) => (entry._id === id ? {
        ...entry,
        status,
        lastEmail: data.emailSent === null || data.emailSent === undefined
          ? entry.lastEmail
          : { status, sent: data.emailSent === true, at: new Date().toISOString() },
        ...(shipmentChange ? { trackingNumber: shipmentDetails.number, trackingUrl: shipmentDetails.url } : {}),
      } : entry)));
      const emailNote =
        data.emailSent === false
          ? " ⚠ The customer email could NOT be sent. Check the email settings."
          : data.emailSent === true
            ? " Customer emailed."
            : "";
      if (shipmentChange && order) setMessage(`Order marked ${status.replaceAll("_", " ")} and tracking saved.${emailNote}`);
      else setMessage(`Order status updated to ${status.replaceAll("_", " ")}.${emailNote}`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not update the order status.");
    } finally {
      setUpdatingId(null);
    }
  }

  async function saveTracking(id: string) {
    setUpdatingId(id);
    setMessage(null);
    const details = tracking[id] ?? { number: "", url: "" };
    try {
      const response = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, trackingNumber: details.number, trackingUrl: details.url }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save tracking details.");
      setOrders((previous) => previous.map((order) => order._id === id ? { ...order, trackingNumber: details.number, trackingUrl: details.url } : order));
      setMessage("Tracking details saved.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save tracking details.");
    } finally {
      setUpdatingId(null);
    }
  }

  function nextAvailableStatuses(order: Order) {
    return (statusTransitions[order.status] ?? []).filter((status) => {
      if (status === "processing") return order.paymentStatus === "paid";
      if (status === "cancelled") return order.paymentStatus === "failed" && Boolean(cancellationReasons[order._id]?.trim());
      if (["shipped", "out_for_delivery", "delivered"].includes(status)) {
        return order.paymentStatus === "paid" && Boolean(tracking[order._id]?.number.trim() || tracking[order._id]?.url.trim());
      }
      return true;
    });
  }

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-800">Fulfillment · Control Room</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-zinc-950">Orders</h1>
          <p className="mt-2 text-sm text-zinc-700">Customer contact, payment status, and shipment tracking are shown on each order.</p>
        </div>
        <span className="rounded-full border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-800">{orders.length} orders</span>
      </div>

      {message ? <p role="status" className={`mb-5 rounded-2xl border px-4 py-3 text-sm font-medium ${message.includes("⚠") ? "border-amber-300 bg-amber-50 text-amber-950" : "border-emerald-200 bg-emerald-50 text-emerald-950"}`}>{message}</p> : null}

      {loading ? <div className="rounded-3xl border border-zinc-200 bg-white p-10 text-center text-sm font-medium text-zinc-700">Loading customer orders…</div> : null}
      {!loading && !orders.length ? <div className="rounded-3xl border border-dashed border-zinc-300 bg-white p-10 text-center text-sm font-medium text-zinc-700">No orders yet.</div> : null}

      <div className="space-y-5">
        {orders.map((order) => {
          const nextStatuses = nextAvailableStatuses(order);
          const totalItems = (order.items || []).reduce((sum, item) => sum + item.quantity, 0);
          const trackingDetails = tracking[order._id] ?? { number: "", url: "" };
          return (
            <article key={order._id} className="overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm">
              <div className="flex flex-col gap-4 border-b border-zinc-200 bg-zinc-50/80 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
                <div className="min-w-0">
                  <p className="font-mono text-xs font-bold text-zinc-700">ORDER #{order._id.slice(-8).toUpperCase()}</p>
                  {order.customerName ? <p className="mt-2 text-sm font-bold text-zinc-950">{order.customerName}</p> : null}
                  <a href={`mailto:${order.email}`} className="mt-1 block wrap-break-word text-sm font-semibold text-[#102b20] underline decoration-[#7b927f] underline-offset-2 hover:text-emerald-900">{order.email}</a>
                  <p className="mt-1 text-xs font-medium text-zinc-700">{order.phone ? `${order.phone} · ` : ""}{order.createdAt ? new Date(order.createdAt).toLocaleDateString() : "Date unavailable"} · {totalItems} item(s)</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ${statusStyles(order.status)}`}>{order.status.replaceAll("_", " ")}</span>
                  <span className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ${paymentStyles(order.paymentStatus)}`}>Payment: {order.paymentStatus || "pending"}</span>
                  {order.lastEmail && !order.lastEmail.sent ? <span title={`Last email (${order.lastEmail.status.replaceAll("_", " ")}) was not delivered`} className="rounded-full bg-rose-100 px-3 py-1.5 text-xs font-bold text-rose-800">Email not delivered</span> : null}
                  <span className="text-base font-bold text-zinc-950">{formatNaira(order.total ?? 0)}</span>
                </div>
              </div>

              <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.9fr)]">
                <section>
                  <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-zinc-700">Shipment tracking</h2>
                  {order.trackingNumber || order.trackingUrl ? (
                    <div className="mt-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950">
                      {order.trackingNumber ? <p><span className="font-semibold">Tracking number:</span> {order.trackingNumber}</p> : null}
                      {order.trackingUrl ? <a href={order.trackingUrl} target="_blank" rel="noreferrer" className="mt-1 inline-block font-semibold underline underline-offset-2">Open carrier tracking ↗</a> : null}
                    </div>
                  ) : <p className="mt-2 text-sm font-medium text-zinc-700">No tracking details saved yet.</p>}
                  <div className="mt-4 space-y-3">
                    <label className="block text-xs font-bold text-zinc-800">Tracking number<input aria-label="Tracking number" placeholder="Enter the carrier tracking number" value={trackingDetails.number} onChange={(event) => setTracking((state) => ({ ...state, [order._id]: { number: event.target.value, url: state[order._id]?.url ?? "" } }))} className="mt-1.5 w-full rounded-xl border border-zinc-400 bg-white px-3 py-2.5 text-sm font-medium text-zinc-950 placeholder:text-zinc-600 focus:border-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-800/20" /></label>
                    <label className="block text-xs font-bold text-zinc-800">Carrier tracking link<input aria-label="Tracking URL" type="url" placeholder="https://carrier.example/track" value={trackingDetails.url} onChange={(event) => setTracking((state) => ({ ...state, [order._id]: { number: state[order._id]?.number ?? "", url: event.target.value } }))} className="mt-1.5 w-full rounded-xl border border-zinc-400 bg-white px-3 py-2.5 text-sm font-medium text-zinc-950 placeholder:text-zinc-600 focus:border-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-800/20" /></label>
                    <button type="button" disabled={updatingId === order._id} onClick={() => saveTracking(order._id)} className="rounded-full border border-emerald-900 bg-white px-4 py-2 text-xs font-bold text-emerald-950 transition hover:bg-emerald-900 hover:text-white disabled:cursor-wait disabled:opacity-50">{updatingId === order._id ? "Saving…" : "Save tracking details"}</button>
                  </div>
                </section>

                <section className="border-t border-zinc-200 pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                  <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-zinc-700">Update fulfillment status</h2>
                  {order.paymentStatus !== "paid" && order.status !== "cancelled" ? <p className="mt-2 text-sm font-medium text-amber-950">Fulfillment changes unlock after Paystack confirms payment.</p> : null}
                  {order.status === "processing" || order.status === "shipped" || order.status === "out_for_delivery" ? <p className="mt-2 text-sm font-medium text-zinc-700">Next step: {statusTransitions[order.status]?.[0]?.replaceAll("_", " ") || "None"}{["processing", "shipped", "out_for_delivery"].includes(order.status) && !trackingDetails.number.trim() && !trackingDetails.url.trim() ? " · enter tracking below before marking shipped" : ""}</p> : null}
                  {order.paymentStatus === "failed" && order.status === "pending" ? <label className="mt-3 block text-xs font-bold text-zinc-800">Cancellation reason<input placeholder="Why is this order being cancelled?" value={cancellationReasons[order._id] ?? ""} onChange={(event) => setCancellationReasons((state) => ({ ...state, [order._id]: event.target.value }))} className="mt-1.5 w-full rounded-xl border border-zinc-400 bg-white px-3 py-2.5 text-sm font-medium text-zinc-950 placeholder:text-zinc-600 focus:border-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-800/20" /></label> : null}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {nextStatuses.map((status) => <button key={status} type="button" disabled={updatingId === order._id} onClick={() => updateStatus(order._id, status)} className="rounded-full bg-[#173a2a] px-4 py-2.5 text-xs font-bold capitalize text-white transition hover:bg-[#24543d] disabled:cursor-wait disabled:opacity-50">{updatingId === order._id ? "Updating…" : `Mark ${status.replaceAll("_", " ")}`}</button>)}
                    {!nextStatuses.length ? <p className="text-sm font-semibold text-zinc-700">No status update is currently available.</p> : null}
                  </div>
                </section>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}