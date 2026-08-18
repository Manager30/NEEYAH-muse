"use client";

import { MessageSquare } from "lucide-react";
import { useEffect } from "react";

export default function ChatWidget() {
  const id = process.env.NEXT_PUBLIC_TAWK_ID;
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "1234567890";
  const normalizedNumber = number.replace(/\D/g, "");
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
        className="group fixed right-6 bottom-20 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-(--accent) text-white shadow-lg"
      >
        <MessageSquare className="h-6 w-6" />
        <span className="pointer-events-none absolute bottom-full mb-2 hidden whitespace-nowrap rounded-full bg-black px-2 py-1 text-xs text-white opacity-0 transition-opacity duration-200 group-hover:block group-hover:opacity-100">
          Chat support
        </span>
      </a>
    );
  }

  return null;
}
