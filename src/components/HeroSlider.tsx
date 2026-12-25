import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import Img, { cover } from "@/components/Img";
import type { Item, Slide } from "@/lib/site";
import { cn } from "@/lib/utils";

const control =
  "flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white hover:text-primary focus-visible:outline-white";

/** Edge of the photo, in parts of its width and height (0 to 1). */
const CURVE = "M0,0 C0.13,0 0.23,0.2 0.23,0.48 C0.23,0.74 0.31,0.89 0.48,0.89 C0.66,0.89 0.84,0.89 1,0.87";

/**
 * Photos of real work, each with a line saying what and where it was.
 * From 900px the photo and the controls are placed inside the hero section
 * (its nearest positioned parent); below that they follow the text.
 */
const HeroSlider = ({ slides }: { slides: Item<Slide>[] }) => {
  const count = slides.length;
  // "prev" stays fully visible under the new photo until that one has faded in.
  const [{ index, prev }, setShown] = useState({ index: 0, prev: -1 });
  const [loaded, setLoaded] = useState<ReadonlySet<number>>(new Set());
  const [playing, setPlaying] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const touchX = useRef(0);

  const show = useCallback((dir: 1 | -1) => setShown((s) => ({ index: (s.index + dir + count) % count, prev: s.index })), [count]);
  const go = (dir: 1 | -1) => {
    setPlaying(false);
    show(dir);
  };

  const next = (index + 1) % count;
  const ready = loaded.has(next); // on a slow connection, wait for the photo
  useEffect(() => {
    if (!playing || !ready || count < 2) return;
    const t = setTimeout(() => show(1), 3000);
    return () => clearTimeout(t);
  }, [playing, ready, count, index, show]);

  if (!count) return null;
  const near = [index, prev, ...(loaded.has(index) ? [next, (index - 1 + count) % count] : [])];
  const done = (i: number) => setLoaded((l) => (l.has(i) ? l : new Set(l).add(i)));

  return (
    <div role="group" aria-roledescription="carousel" aria-label="Photos of our work">
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <clipPath id="hero-curve" clipPathUnits="objectBoundingBox">
          <path d={`${CURVE} L1,0 Z`} />
        </clipPath>
      </svg>
      <div className="relative aspect-[4/3] sm:aspect-[16/9] min-[900px]:absolute min-[900px]:inset-y-0 min-[900px]:left-[25.7%] min-[900px]:right-0 min-[900px]:aspect-auto">
        <div
          className="absolute inset-0 touch-pan-y overflow-hidden min-[900px]:[clip-path:url(#hero-curve)]"
          onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => {
            const moved = e.changedTouches[0].clientX - touchX.current;
            if (count > 1 && Math.abs(moved) > 50) go(moved < 0 ? 1 : -1);
          }}
        >
          {slides.map((s, i) => (near.includes(i) || loaded.has(i)) && (
            <div
              key={s.id}
              aria-hidden={i !== index}
              onTransitionEnd={() => i === index && setShown((p) => ({ ...p, prev: -1 }))}
              className={cn(
                "absolute inset-0",
                i === index ? "z-[2] opacity-100 transition-opacity duration-1000" : i === prev ? "z-[1] opacity-100" : "opacity-0",
              )}
            >
              <Img
                src={s.image}
                alt={s.caption}
                eager={i === 0}
                onLoad={() => done(i)}
                onError={() => done(i)}
                sizes={(r) => `(min-width: 900px) max(75vw, ${Math.round(680 * r)}px), ${cover(4 / 3, "100vw")(r)}`}
                className={cn("h-full w-full object-cover", (i === index || i === prev) && "motion-safe:animate-hero-zoom", !playing && "[animation-play-state:paused]")}
              />
            </div>
          ))}
        </div>
        <svg viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-0 hidden h-full w-full overflow-visible min-[900px]:block">
          <path d={CURVE} fill="none" stroke="#c8141f" strokeWidth={6} vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <div className="flex min-h-[64px] items-center justify-between gap-4 px-5 py-3 sm:px-8 min-[900px]:absolute min-[900px]:bottom-0 min-[900px]:left-[46%] min-[900px]:right-0 min-[900px]:h-[11%] min-[900px]:py-0 min-[900px]:pt-1.5">
        <p className="text-base leading-snug" aria-live={playing ? "off" : "polite"}>
          {slides[index]?.caption}
        </p>
        {count > 1 && (
          <div className="flex shrink-0 gap-2">
            <button type="button" className={control} onClick={() => go(-1)} aria-label="Previous photo">
              <ChevronLeft size={22} />
            </button>
            <button type="button" className={control} onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pause the slideshow" : "Play the slideshow"}>
              {playing ? <Pause size={18} /> : <Play size={18} />}
            </button>
            <button type="button" className={control} onClick={() => go(1)} aria-label="Next photo">
              <ChevronRight size={22} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default HeroSlider;
