import { useState } from "react";
import { Globe } from "lucide-react";

interface SafeImageProps {
  src: string;
  srcSet?: string;
  sizes?: string;
  alt: string;
  className?: string;
  loading?: "eager" | "lazy";
  fallbackTitle?: string;
}

export function SafeImage({
  src,
  srcSet,
  sizes,
  alt,
  className = "",
  loading = "lazy",
  fallbackTitle,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#4e0b0c] to-[#2a1415] text-[#f1ede4] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Globe className="w-8 h-8 text-[#c8d5de]" strokeWidth={1.5} aria-hidden="true" />
        <span className="font-display font-semibold text-base leading-snug">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      srcSet={srcSet}
      sizes={sizes}
      alt={alt}
      loading={loading}
      decoding="async"
      referrerPolicy="no-referrer"
      draggable={false}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
