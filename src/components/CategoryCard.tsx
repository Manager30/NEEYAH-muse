"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import SafeImage from "@/components/SafeImage";

export default function CategoryCard({
  title,
  href,
  image,
  subtitle,
  count,
}: {
  title: string;
  href: string;
  image?: string;
  subtitle?: string;
  count?: number;
}) {
  return (
    <Link href={href} className="group block h-full">
      <motion.article
        whileHover={{ y: -6 }}
        className="h-full overflow-hidden rounded-3xl border border-[#17251e]/10 bg-[#fffdf8] shadow-sm transition-shadow hover:shadow-xl sm:rounded-[1.8rem]"
      >
        <div className="relative aspect-[1.18] w-full overflow-hidden bg-[#ebe7df]">
          {image ? (
            <SafeImage
              src={image}
              alt={title}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <div aria-hidden="true" className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_75%_20%,#d8b99b_0,transparent_35%),linear-gradient(140deg,#e8e3d8,#dbe4da)]">
              <span className="font-(family-name:--font-display) text-7xl italic text-[#173a2a]/70 sm:text-8xl">{title.trim().charAt(0).toUpperCase()}</span>
              <span className="absolute bottom-4 text-[9px] font-semibold uppercase tracking-[0.25em] text-[#34443b]/75">NEEYAH MUSE · COLLECTION</span>
            </div>
          )}
          <div className="absolute inset-0 bg-linear-to-t from-[#17251e]/35 via-transparent to-transparent opacity-70" />
          {count !== undefined ? (
            <div className="absolute right-3 top-3 rounded-full border border-white/60 bg-[#fffdf8]/90 px-2.5 py-1 text-[9px] font-semibold text-[#173a2a] backdrop-blur">
              {count} {count === 1 ? "piece" : "pieces"}
            </div>
          ) : null}
        </div>
        <div className="space-y-2 p-3 sm:p-4">
          <div className="flex items-center justify-between">
            <div className="line-clamp-1 text-sm font-semibold tracking-tight text-[#17251e] sm:text-base">
              {title}
            </div>
          </div>
          {subtitle ? (
            <div className="line-clamp-2 min-h-10 text-xs leading-5 text-[#68736b] sm:text-sm">{subtitle}</div>
          ) : null}
          <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#8b5a36] transition group-hover:gap-2.5 sm:text-sm">
            Explore collection <span aria-hidden="true">↗</span>
          </div>
        </div>
      </motion.article>
    </Link>
  );
}