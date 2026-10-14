"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

const OPTIMIZED_HOSTS = ["res.cloudinary.com", "i.pinimg.com", "images.unsplash.com"];
const FALLBACK = "/images/placeholder.svg";

function canOptimize(src: string) {
  if (src.startsWith("/")) return true;
  try {
    return OPTIMIZED_HOSTS.includes(new URL(src).hostname);
  } catch {
    return false;
  }
}

type SafeImageProps = Omit<ImageProps, "src"> & { src?: string | null };

export default function SafeImage({ src, alt, ...rest }: SafeImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const finalSrc = !src || failedSrc === src ? FALLBACK : src;

  return (
    <Image
      {...rest}
      src={finalSrc}
      alt={alt}
      unoptimized={!canOptimize(finalSrc)}
      onError={() => {
        if (src) setFailedSrc(src);
      }}
    />
  );
}