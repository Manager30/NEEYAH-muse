"use client";

import ChatWidget from "./ChatWidget";
import WhatsAppButton from "./WhatsAppButton";

export default function ClientWidgets() {
  return (
    process.env.NEXT_PUBLIC_TAWK_ID ? <ChatWidget /> : <WhatsAppButton />
  );
}
