import { useState, type ImgHTMLAttributes } from "react";

/** Widths the server generates for every uploaded photo (see server/src/lib/images.ts). */
const WIDTHS = [640, 1280, 1920, 2560];
const LOCAL = /^\/uploads\/(media|guest)\/[\w.-]+\.(jpe?g|png|webp|avif)$/i;

export function srcSetFor(src: string) {
  if (!LOCAL.test(src) || /\.w\d+\.webp$/i.test(src)) return undefined;
  const base = src.replace(/\.(jpe?g|png|webp|avif)$/i, "");
  return WIDTHS.map((w) => `${base}.w${w}.webp ${w}w`).join(", ");
}

/**
 * <img> that serves right-sized WebP versions of uploaded photos via srcset.
 * `sizes` tells the browser how wide the image is displayed (default: full width).
 * Falls back to the original file if a size version is missing.
 */
export function Img({ src = "", sizes = "100vw", loading = "lazy", ...rest }: ImgHTMLAttributes<HTMLImageElement> & { src: string }) {
  const [fallback, setFallback] = useState(false);
  const srcSet = fallback ? undefined : srcSetFor(src);
  return (
    <img
      src={src}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      loading={loading}
      decoding="async"
      onError={() => srcSet && setFallback(true)}
      {...rest}
    />
  );
}
