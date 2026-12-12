import { useEffect, useRef, useState } from "react";
import { useIsDark } from "@/lib/theme";

interface OfferFaviconProps {
  src: string;
  /** Rendered size in pixels, also used for the intrinsic size. */
  size: number;
  className?: string;
  loading?: "lazy" | "eager";
  onFail?: () => void;
}

/**
 * A provider icon that stays visible in both themes. A dark logo turns white
 * on the dark page, and a light logo turns dark on the light page. Logos with
 * colour or a middle brightness stay as they are.
 */
export function OfferFavicon({ src, size, className = "", loading, onFail }: OfferFaviconProps) {
  const dark = useIsDark();
  const imgRef = useRef<HTMLImageElement>(null);
  const [brightness, setBrightness] = useState<number | null>(null);

  // Read the average brightness of the logo once the image is decoded.
  useEffect(() => {
    const img = imgRef.current;
    if (!img) return;
    let cancelled = false;
    const read = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = 16;
        canvas.height = 16;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, 16, 16);
        const { data } = ctx.getImageData(0, 0, 16, 16);
        let sum = 0;
        let count = 0;
        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] < 40) continue;
          sum += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
          count += 1;
        }
        if (!cancelled && count > 0) setBrightness(sum / count / 255);
      } catch {
        // Canvas blocked or the logo cannot be read: keep it as it is.
      }
    };
    if (img.complete && img.naturalWidth > 0) {
      read();
      return () => {
        cancelled = true;
      };
    }
    img.addEventListener("load", read, { once: true });
    return () => {
      cancelled = true;
      img.removeEventListener("load", read);
    };
  }, [src]);

  // Only logos that would sink into the background change: near-black ones on
  // the dark page and near-white ones on the light page.
  const invert =
    brightness !== null && (dark ? brightness < 0.4 : brightness > 0.82);

  return (
    <img
      ref={imgRef}
      src={src}
      alt=""
      width={size}
      height={size}
      loading={loading}
      onError={(event) => {
        // Without a fallback the icon just goes away.
        if (onFail) onFail();
        else event.currentTarget.style.display = "none";
      }}
      className={`${className} ${invert ? "invert" : ""}`}
    />
  );
}
