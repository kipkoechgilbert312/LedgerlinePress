import type { ImgHTMLAttributes } from "react";

type Props = ImgHTMLAttributes<HTMLImageElement> & {
  /** Intrinsic width — stabilizes CLS */
  width?: number;
  /** Intrinsic height — stabilizes CLS */
  height?: number;
  /** Prefer eager for LCP hero only */
  priority?: boolean;
  /** Optional aspect ratio class e.g. aspect-video */
  aspectClass?: string;
};

/**
 * Image helper tuned for Core Web Vitals:
 * - width/height or aspect box to reduce CLS
 * - lazy + async decode by default (eager when priority)
 * - decoding=async
 */
export function OptimizedImage({
  src,
  alt = "",
  width,
  height,
  priority = false,
  aspectClass,
  className = "",
  ...rest
}: Props) {
  if (!src) return null;
  const img = (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : "auto"}
      className={className || "h-full w-full object-cover"}
      {...rest}
    />
  );
  if (aspectClass) {
    return <div className={"overflow-hidden bg-line/30 " + aspectClass}>{img}</div>;
  }
  return img;
}
