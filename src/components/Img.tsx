import type { ImgHTMLAttributes } from "react";
import { useImageSize } from "@/lib/site";

type Sizes = string | ((ratio: number) => string);

interface Props extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "sizes"> {
  src: string;
  alt: string;
  /** Width of the picture on screen. A function gets the photo's own shape (width / height). */
  sizes: Sizes;
  /** Loads at once, for the first picture on a page. */
  eager?: boolean;
}

/**
 * Widths for a photo that fills a box of the given shape (object-cover).
 * A photo wider than its box is cut at the sides, so it must be loaded larger to stay sharp.
 */
export const cover = (box: number, sizes: string) => (ratio: number) => {
  const zoom = Math.max(1, ratio / box);
  return sizes.replace(/([\d.]+)(px|vw)(?=,|$)/g, (_, n: string, unit: string) => `${Math.round(Number(n) * zoom)}${unit}`);
};

/** Same rule as scripts/images.mjs and backend/images.php. */
const widths = (full: number) => [...[400, 800, 1600].filter((w) => w < full), full];

/** Picture that downloads the smallest version that still looks sharp. */
const Img = ({ src, eager, sizes, ...rest }: Props) => {
  const full = useImageSize(src);
  const base = src.replace(/\.[a-z]+$/i, "");
  return (
    <img
      // Before src and srcSet, or the browser may start loading the wrong size
      sizes={full && (typeof sizes === "string" ? sizes : sizes(full.w / full.h))}
      loading={eager ? "eager" : "lazy"}
      srcSet={full && widths(full.w).map((w) => `${base}-${w}.webp ${w}w`).join(", ")}
      src={src}
      width={full?.w}
      height={full?.h}
      decoding="async"
      {...(eager ? { fetchpriority: "high" } : {})}
      {...rest}
    />
  );
};

export default Img;
