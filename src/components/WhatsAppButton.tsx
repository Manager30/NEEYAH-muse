"use client";

import { MessageSquare } from "lucide-react";

export default function WhatsAppButton() {
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "1234567890";
  const normalizedNumber = number.replace(/\D/g, "");
  const href = `https://wa.me/${normalizedNumber}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      title="Chat on WhatsApp"
      className="group fixed left-6 bottom-6 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-(--accent) text-white shadow-lg"
    >
      <MessageSquare className="h-6 w-6" />
      <span className="pointer-events-none absolute bottom-full mb-2 hidden whitespace-nowrap rounded-full bg-black px-2 py-1 text-xs text-white opacity-0 transition-opacity duration-200 group-hover:block group-hover:opacity-100">
        Chat on WhatsApp
      </span>
    </a>
  );
}
