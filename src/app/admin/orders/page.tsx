"use client";

import React, { useEffect, useState } from "react";

type OrderItem = { productId: string; name: string; price: number; quantity: number };
type Order = {
  _id: string;
  email: string;
  total: number;
  status: string;
  paymentStatus?: string;
  items: OrderItem[];
  createdAt: string;
};

const statusOptions = ["pending", "processing", "shipped", "delivered", "cancelled"];

function statusStyles(status: string) {
  switch (status) {
    case "delivered":
      return "bg-emerald-100 text-emerald-800";
    case "shipped":
      return "bg-sky-100 text-sky-800";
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

  async function loadOrders() {
    setLoading(true);
    const res = await fetch("/api/admin/orders");
    const data = await res.json();
    setOrders(Array.isArray(data) ? data : []);
    setLoading(false);
  }

  useEffect(() => {
    loadOrders();
  }, []);

  async function updateStatus(id: string, status: string) {
    setUpdatingId(id);
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setOrders((prev) => prev.map((o) => (o._id === id ? { ...o, status } : o)));
    }
    setUpdatingId(null);
  }

  return (
    <div>
      <div className="mb-10">
        <p className="text-xs uppercase tracking-[0.35em] text-emerald-600">Fulfillment</p>
        <h1 className="mt-2 text-4xl font-semibold text-zinc-950">Orders</h1>
      </div>

      <div className="overflow-hidden rounded-[1.75rem] border border-zinc-200 bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="border-b border-zinc-100 bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500">
            <tr>
              <th className="px-6 py-4 text-left font-semibold">Order</th>
              <th className="px-6 py-4 text-left font-semibold">Customer</th>
              <th className="px-6 py-4 text-left font-semibold">Items</th>
              <th className="px-6 py-4 text-left font-semibold">Total</th>
              <th className="px-6 py-4 text-left font-semibold">Payment</th>
              <th className="px-6 py-4 text-left font-semibold">Status</th>
              <th className="px-6 py-4 text-left font-semibold">Date</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="px-6 py-8 text-center text-zinc-400">
                  Loading orders...
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-8 text-center text-zinc-400">
                  No orders yet.
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order._id} className="border-t border-zinc-100 hover:bg-zinc-50">
                  <td className="px-6 py-4 font-mono text-xs text-zinc-500">
                    #{order._id.slice(-8)}
                  </td>
                  <td className="px-6 py-4">{order.email}</td>
                  <td className="px-6 py-4 text-zinc-500">
                    {(order.items || []).reduce((sum, i) => sum + i.quantity, 0)} item(s)
                  </td>
                  <td className="px-6 py-4 font-semibold">${order.total?.toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${paymentStyles(order.paymentStatus)}`}>
                      {order.paymentStatus || "pending"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <select
                      value={order.status}
                      disabled={updatingId === order._id}
                      onChange={(e) => updateStatus(order._id, e.target.value)}
                      className={`rounded-full border-0 px-3 py-1 text-xs font-medium ${statusStyles(order.status)}`}
                    >
                      {statusOptions.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-6 py-4 text-zinc-500">
                    {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : ""}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
