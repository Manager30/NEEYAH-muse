"use client";

import { MessageSquare } from "lucide-react";

export default function WhatsAppButton() {
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "07046407655";
  const digits = number.replace(/\D/g, "");
  const normalizedNumber = digits.startsWith("0") ? `234${digits.slice(1)}` : digits;
  const href = `https://wa.me/${normalizedNumber}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      title="Chat on WhatsApp"
      className="group fixed bottom-5 left-5 z-40 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#173a2a] px-4 text-sm font-semibold text-white shadow-lg transition hover:bg-[#24543d] sm:bottom-6 sm:left-6"
    >
      <MessageSquare className="h-5 w-5" />
      <span>Chat with us</span>
    </a>
  );
}
