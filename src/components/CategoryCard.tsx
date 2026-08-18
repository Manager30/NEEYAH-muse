"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";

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
    <Link href={href} className="group block">
      <motion.article
        whileHover={{ y: -6 }}
        className="overflow-hidden rounded-md bg-white shadow-sm transition hover:shadow-md"
      >
        <div className="aspect-4/3 w-full overflow-hidden rounded-md bg-zinc-100">
          <Image
            src={image ?? "/images/placeholder.svg"}
            alt={title}
            width={400}
            height={300}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
        <div className="mt-3 space-y-2 px-3 pb-3">
          <div className="flex items-center justify-between">
            <div className="text-base font-semibold tracking-tight text-zinc-950">
              {title}
            </div>
            {count !== undefined ? (
              <div className="inline-flex items-center rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium uppercase tracking-[0.15em] text-zinc-600">
                {count} items
              </div>
            ) : null}
          </div>
          {subtitle ? (
            <div className="line-clamp-2 text-sm text-zinc-500">{subtitle}</div>
          ) : null}
          <div className="mt-4 text-sm font-medium text-emerald-700 group-hover:underline">
            Explore collection
          </div>
        </div>
      </motion.article>
    </Link>
  );
}
