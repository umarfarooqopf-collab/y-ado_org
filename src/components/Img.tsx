import type { ImgHTMLAttributes } from "react";
import manifest from "@/data/images.json";

const sizesOf = manifest as Record<string, { w: number; h: number; s: number[] }>;

interface Props extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> {
  src: string;
  alt: string;
  /** Loads at once, for the first picture on a page. */
  eager?: boolean;
}

/** Picture that downloads the smallest version that still looks sharp. */
const Img = ({ src, eager, sizes = "(min-width: 768px) 50vw, 100vw", ...rest }: Props) => {
  const info = sizesOf[src];
  const base = src.replace(/\.[a-z]+$/i, "");
  return (
    <img
      src={src}
      srcSet={info?.s.map((w) => `${base}-${w}.webp ${w}w`).join(", ")}
      sizes={info ? sizes : undefined}
      width={info?.w}
      height={info?.h}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      {...(eager ? { fetchpriority: "high" } : {})}
      {...rest}
    />
  );
};

export default Img;
