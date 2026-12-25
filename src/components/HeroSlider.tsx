import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import Img, { cover } from "@/components/Img";
import type { Item, Slide } from "@/lib/site";

const control =
  "flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white hover:text-primary focus-visible:outline-white";

/** Photos of real work, each with a line saying what and where it was. */
const HeroSlider = ({ slides }: { slides: Item<Slide>[] }) => {
  const [ref, embla] = useEmblaCarousel({ loop: true });
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    if (!embla) return;
    const onSelect = () => setIndex(embla.selectedScrollSnap());
    embla.on("select", onSelect);
    return () => void embla.off("select", onSelect);
  }, [embla]);

  useEffect(() => {
    if (!embla || !playing || slides.length < 2) return;
    const t = setTimeout(() => embla.scrollNext(), 6000);
    return () => clearTimeout(t);
  }, [embla, playing, index, slides.length]);

  const go = useCallback(
    (dir: 1 | -1) => {
      setPlaying(false);
      if (dir === 1) embla?.scrollNext();
      else embla?.scrollPrev();
    },
    [embla],
  );

  if (!slides.length) return null;
  return (
    <div role="group" aria-roledescription="carousel" aria-label="Photos of our work" className="flex h-full flex-col">
      <div ref={ref} className="min-h-0 flex-1 overflow-hidden">
        <div className="flex h-full touch-pan-y">
          {slides.map((s, i) => (
            <div key={s.id} aria-hidden={i !== index} className="relative aspect-[16/9] min-w-0 flex-[0_0_100%] lg:aspect-auto lg:h-full">
              <Img src={s.image} alt={s.caption} eager={i === 0} sizes={(r) => `(min-width: 1024px) max(55vw, ${Math.round(620 * r)}px), ${cover(16 / 9, "100vw")(r)}`} className="absolute inset-0 h-full w-full object-cover" />
            </div>
          ))}
        </div>
      </div>
      <div className="flex min-h-[64px] items-center justify-between gap-4 bg-[#02331a] px-5 py-2 text-white sm:px-8">
        <p className="text-base leading-snug" aria-live={playing ? "off" : "polite"}>
          {slides[index]?.caption}
        </p>
        {slides.length > 1 && (
          <div className="flex shrink-0 gap-2">
            <button type="button" className={control} onClick={() => go(-1)} aria-label="Previous photo">
              <ChevronLeft size={22} />
            </button>
            <button type="button" className={`${control} hidden sm:flex`} onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pause the slideshow" : "Play the slideshow"}>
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
