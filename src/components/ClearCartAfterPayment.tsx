"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart";

export default function ClearCartAfterPayment({ orderId, paymentSuccess }: { orderId: string; paymentSuccess: boolean }) {
  const router = useRouter();
  const clearCart = useCart((state) => state.clearCart);
  const handled = useRef(false);

  useEffect(() => {
    if (!paymentSuccess || handled.current) return;
    handled.current = true;
    clearCart();
    router.replace(`/orders/${orderId}`, { scroll: false });
  }, [clearCart, orderId, paymentSuccess, router]);

  return null;
}