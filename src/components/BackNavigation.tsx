"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

export default function BackNavigation({
  fallback = "/",
  label = "Back",
  preferFallback = false,
  className = "",
}: {
  fallback?: string;
  label?: string;
  preferFallback?: boolean;
  className?: string;
}) {
  const router = useRouter();

  function goBack() {
    if (preferFallback) {
      router.push(fallback);
      return;
    }
    let cameFromThisSite = false;
    try {
      cameFromThisSite = Boolean(document.referrer && new URL(document.referrer).origin === window.location.origin);
    } catch {
      cameFromThisSite = false;
    }
    const nextHistoryIndex = window.history.state?.idx;
    if (cameFromThisSite && typeof nextHistoryIndex === "number" && nextHistoryIndex > 0) {
      router.back();
      return;
    }
    router.push(fallback);
  }

  return (
    <button
      type="button"
      onClick={goBack}
      className={`group inline-flex min-h-10 items-center gap-2 rounded-full border border-[#17251e]/15 bg-white/75 px-4 py-2 text-xs font-semibold text-[#173a2a] shadow-sm backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[#173a2a]/35 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#173a2a] ${className}`}
    >
      <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />
      {label}
    </button>
  );
}
