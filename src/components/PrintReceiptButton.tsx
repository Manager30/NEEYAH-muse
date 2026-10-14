"use client";

import { Printer } from "lucide-react";

export default function PrintReceiptButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 rounded-full bg-[#173a2a] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#24543d]"
    >
      <Printer className="h-4 w-4" /> Download / Print receipt
    </button>
  );
}