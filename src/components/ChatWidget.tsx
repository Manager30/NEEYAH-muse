"use client";

import { MessageSquare } from "lucide-react";
import { useEffect } from "react";

export default function ChatWidget() {
  const id = process.env.NEXT_PUBLIC_TAWK_ID;
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "1234567890";
  const digits = number.replace(/\D/g, "");
  const normalizedNumber = digits.startsWith("0") ? `234${digits.slice(1)}` : digits;
  const fallbackHref = `https://wa.me/${normalizedNumber}`;

  useEffect(() => {
    if (!id) return;
    if (document.getElementById("tawk-script")) return;

    const s = document.createElement("script");
    s.id = "tawk-script";
    s.async = true;
    s.src = `https://embed.tawk.to/${id}/default`;
    s.charset = "UTF-8";
    s.setAttribute("crossorigin", "*");
    document.body.appendChild(s);

    return () => {
      const el = document.getElementById("tawk-script");
      if (el) el.remove();
    };
  }, [id]);

  if (!id) {
    return (
      <a
        href={fallbackHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat support"
        title="Chat support"
        className="group fixed bottom-5 right-5 z-40 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#173a2a] px-4 text-sm font-semibold text-white shadow-lg transition hover:bg-[#24543d] sm:bottom-6 sm:right-6"
      >
        <MessageSquare className="h-5 w-5" />
        <span>Chat support</span>
      </a>
    );
  }

  return null;
}
