import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import Img from "@/components/Img";
import type { Item, Slide } from "@/lib/site";
import { cn } from "@/lib/utils";

const control =
  "flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white hover:text-primary focus-visible:outline-white";

/** Torn paper, drawn in a 1440 x 60 box. The back layer is see-through, like the fibres of the paper. */
const TORN_BACK =
  "M0,61 L0,15.1 L5,18.5 L24,15 L32,12.8 L37,19.8 L42,18.9 L47,17.4 L66,14.3 L74,11.6 L79,2 L93,13.2 L112,17.7 L120,19.2 L139,19.9 L158,23.9 L169,13.7 L188,26.6 L215,21.8 L220,29.5 L247,22.6 L266,29.2 L280,30 L291,32.2 L299,29.3 L313,24.7 L321,31.9 L335,33.5 L343,25.2 L351,24.6 L362,15.4 L381,10.8 L400,17.6 L427,18.4 L432,18.2 L440,15.2 L445,9.5 L456,10.3 L470,7.5 L481,6.1 L495,7.4 L522,6.1 L530,5.8 L541,16.3 L568,13.9 L579,16.1 L598,19.2 L606,26.8 L614,20.6 L619,23.9 L638,29.2 L649,30.9 L657,30.3 L676,31.8 L703,28.3 L730,29.8 L757,30.4 L771,20.5 L779,28.2 L793,29.2 L807,30.8 L815,28.7 L820,30 L828,28.2 L839,32.6 L858,26.6 L869,33.3 L888,34.4 L907,27 L915,30.4 L923,29.7 L934,30.3 L939,28.5 L944,32.1 L949,32.2 L968,25.9 L982,25.8 L993,35.1 L1007,24.6 L1012,29.1 L1023,35.2 L1050,30.9 L1058,29.8 L1072,29.3 L1080,27.4 L1091,25.8 L1102,21.7 L1107,20 L1112,18.5 L1117,8.4 L1125,5 L1152,9.9 L1171,5.3 L1198,12 L1203,3.9 L1208,13 L1219,5.8 L1224,13.2 L1235,16.9 L1249,14.1 L1254,9.9 L1273,25.7 L1300,21.4 L1314,25.6 L1322,27.9 L1349,24.8 L1357,16.1 L1371,7.7 L1390,11.3 L1401,5.5 L1406,11.7 L1425,4.3 L1433,4 L1440,8 L1440,61 Z";
const TORN =
  "M0,61 L0,29.5 L14,36 L33,28.5 L38,18.4 L46,28.6 L60,26.7 L74,34 L79,31.2 L84,28.5 L98,25.2 L106,17.6 L133,25.2 L160,20.5 L174,23.4 L188,23.6 L199,16 L207,32.5 L221,24.2 L240,25.2 L248,27.8 L259,25.7 L264,24.3 L278,21.5 L305,24.8 L332,29.7 L346,32.1 L365,25.9 L379,18.3 L406,19.4 L411,25.6 L419,27.2 L446,20.5 L457,34.3 L471,34.3 L479,29.7 L484,27.1 L495,32.3 L514,31.7 L522,22.6 L527,20.8 L554,23.3 L568,22.6 L576,26.7 L581,30.4 L586,29.9 L591,33.2 L599,31.3 L604,23.9 L615,32.8 L634,26.4 L661,23.6 L680,32.3 L688,20.6 L693,27.7 L707,30.1 L734,26 L748,16.9 L753,21.6 L780,22.4 L791,21.1 L796,17.4 L815,26.9 L834,29.6 L861,23.7 L872,27.8 L877,18.8 L904,28.4 L923,27.3 L928,28.5 L955,30.4 L966,20.4 L974,29.1 L1001,25.4 L1015,24.9 L1042,20.3 L1050,24.7 L1077,24.8 L1091,35.1 L1096,36 L1104,41.4 L1112,42.4 L1117,36.1 L1125,35.9 L1139,34.2 L1144,40 L1171,30 L1190,33.9 L1217,30.2 L1228,29.8 L1255,28.6 L1263,25.7 L1282,28.2 L1290,19.1 L1301,21.6 L1320,18.6 L1339,18.8 L1366,17.9 L1380,22.8 L1391,19.9 L1410,25.8 L1424,19.7 L1435,18.8 L1440,20 L1440,61 Z";

/** Home hero: photos of real work behind the text (children), each with a line saying what and where it was. */
const HeroSlider = ({ slides, children }: { slides: Item<Slide>[]; children: ReactNode }) => {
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

  const near = [index, prev, ...(loaded.has(index) ? [next, (index - 1 + count) % count] : [])];
  const done = (i: number) => setLoaded((l) => (l.has(i) ? l : new Set(l).add(i)));

  return (
    <section
      className="relative isolate flex min-h-[max(560px,calc(100vh-77px))] touch-pan-y flex-col overflow-hidden bg-[#02331a] text-white supports-[height:100svh]:min-h-[max(560px,calc(100svh-77px))]"
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        const moved = e.changedTouches[0].clientX - touchX.current;
        if (count > 1 && Math.abs(moved) > 50) go(moved < 0 ? 1 : -1);
      }}
    >
      <div role="group" aria-roledescription="carousel" aria-label="Photos of our work" className="absolute inset-0 -z-10 overflow-hidden">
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
              // Phones get half the pixels: enough behind the dark layer, and much less data
              sizes={(r) => `(max-width: 767px) max(100vw, ${Math.round(50 * r)}vh), max(100vw, ${Math.round(100 * r)}vh)`}
              className={cn("h-full w-full object-cover", (i === index || i === prev) && "motion-safe:animate-hero-zoom", !playing && "[animation-play-state:paused]")}
            />
          </div>
        ))}
        <div className="absolute inset-0 z-[3] bg-[rgba(0,0,0,0.6)]" />
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-5 pb-8 pt-12 text-center sm:px-8">{children}</div>

      {count > 0 && (
        <div role="group" aria-label="Slideshow controls" className="mx-auto flex min-h-[44px] w-full max-w-7xl items-center justify-between gap-4 px-5 pb-2 sm:px-8">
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
      )}

      {/* Never narrower than drawn, so the edge keeps its shape on phones */}
      <svg viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none relative left-1/2 -mb-px block h-[60px] w-[max(100%,1440px)] max-w-none shrink-0 -translate-x-1/2 fill-background">
        <path d={TORN_BACK} opacity={0.45} />
        <path d={TORN} />
      </svg>
    </section>
  );
};

export default HeroSlider;
