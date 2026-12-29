import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Img from "@/components/Img";
import type { Item, Slide } from "@/lib/site";
import { cn } from "@/lib/utils";

/** Only the small arrow is visible; the whole 44px square can be clicked. */
const arrow =
  "absolute top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center text-white [filter:drop-shadow(0_0_2px_#000)_drop-shadow(0_0_5px_rgba(0,0,0,0.8))] focus-visible:-outline-offset-2 focus-visible:outline-white";

/** Torn paper, drawn in a 1440 x 60 box. The back layer is see-through, like the fibres of the paper. */
const TORN_BACK =
  "M0,61 L0,15.1 L5,18.5 L24,15 L32,12.8 L37,19.8 L42,18.9 L47,17.4 L66,14.3 L74,11.6 L79,2 L93,13.2 L112,17.7 L120,19.2 L139,19.9 L158,23.9 L169,13.7 L188,26.6 L215,21.8 L220,29.5 L247,22.6 L266,29.2 L280,30 L291,32.2 L299,29.3 L313,24.7 L321,31.9 L335,33.5 L343,25.2 L351,24.6 L362,15.4 L381,10.8 L400,17.6 L427,18.4 L432,18.2 L440,15.2 L445,9.5 L456,10.3 L470,7.5 L481,6.1 L495,7.4 L522,6.1 L530,5.8 L541,16.3 L568,13.9 L579,16.1 L598,19.2 L606,26.8 L614,20.6 L619,23.9 L638,29.2 L649,30.9 L657,30.3 L676,31.8 L703,28.3 L730,29.8 L757,30.4 L771,20.5 L779,28.2 L793,29.2 L807,30.8 L815,28.7 L820,30 L828,28.2 L839,32.6 L858,26.6 L869,33.3 L888,34.4 L907,27 L915,30.4 L923,29.7 L934,30.3 L939,28.5 L944,32.1 L949,32.2 L968,25.9 L982,25.8 L993,35.1 L1007,24.6 L1012,29.1 L1023,35.2 L1050,30.9 L1058,29.8 L1072,29.3 L1080,27.4 L1091,25.8 L1102,21.7 L1107,20 L1112,18.5 L1117,8.4 L1125,5 L1152,9.9 L1171,5.3 L1198,12 L1203,3.9 L1208,13 L1219,5.8 L1224,13.2 L1235,16.9 L1249,14.1 L1254,9.9 L1273,25.7 L1300,21.4 L1314,25.6 L1322,27.9 L1349,24.8 L1357,16.1 L1371,7.7 L1390,11.3 L1401,5.5 L1406,11.7 L1425,4.3 L1433,4 L1440,8 L1440,61 Z";
const TORN =
  "M0,61 L0,29.5 L14,36 L33,28.5 L38,18.4 L46,28.6 L60,26.7 L74,34 L79,31.2 L84,28.5 L98,25.2 L106,17.6 L133,25.2 L160,20.5 L174,23.4 L188,23.6 L199,16 L207,32.5 L221,24.2 L240,25.2 L248,27.8 L259,25.7 L264,24.3 L278,21.5 L305,24.8 L332,29.7 L346,32.1 L365,25.9 L379,18.3 L406,19.4 L411,25.6 L419,27.2 L446,20.5 L457,34.3 L471,34.3 L479,29.7 L484,27.1 L495,32.3 L514,31.7 L522,22.6 L527,20.8 L554,23.3 L568,22.6 L576,26.7 L581,30.4 L586,29.9 L591,33.2 L599,31.3 L604,23.9 L615,32.8 L634,26.4 L661,23.6 L680,32.3 L688,20.6 L693,27.7 L707,30.1 L734,26 L748,16.9 L753,21.6 L780,22.4 L791,21.1 L796,17.4 L815,26.9 L834,29.6 L861,23.7 L872,27.8 L877,18.8 L904,28.4 L923,27.3 L928,28.5 L955,30.4 L966,20.4 L974,29.1 L1001,25.4 L1015,24.9 L1042,20.3 L1050,24.7 L1077,24.8 L1091,35.1 L1096,36 L1104,41.4 L1112,42.4 L1117,36.1 L1125,35.9 L1139,34.2 L1144,40 L1171,30 L1190,33.9 L1217,30.2 L1228,29.8 L1255,28.6 L1263,25.7 L1282,28.2 L1290,19.1 L1301,21.6 L1320,18.6 L1339,18.8 L1366,17.9 L1380,22.8 L1391,19.9 L1410,25.8 L1424,19.7 L1435,18.8 L1440,20 L1440,61 Z";

/** Home hero: photos of real work behind the text (children), each with a line saying what and where it was. */
const HeroSlider = ({ slides, children }: { slides: Item<Slide>[]; children: ReactNode }) => {
  const count = slides.length;
  // "prev" stays fully visible under the new photo until that one has faded in.
  const [{ index, prev, clicked }, setShown] = useState({ index: 0, prev: -1, clicked: false });
  const [loaded, setLoaded] = useState<ReadonlySet<number>>(new Set());
  const [still] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const touchX = useRef(0);

  const show = (step: 1 | -1, byClick: boolean) =>
    setShown((s) => ({ index: (s.index + step + count) % count, prev: s.index, clicked: byClick }));

  // Every change of photo, also by click, starts a new 3 seconds.
  const ready = loaded.has((index + 1) % count); // on a slow connection, wait for the photo
  useEffect(() => {
    if (still || !ready || count < 2) return;
    const t = setTimeout(() => show(1, false), 3000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- show only depends on count
  }, [still, ready, count, index]);

  const done = (i: number) => setLoaded((l) => (l.has(i) ? l : new Set(l).add(i)));

  return (
    <section
      className="relative isolate flex min-h-[max(560px,calc(100vh-77px))] touch-pan-y flex-col overflow-hidden bg-[#00321b] text-white supports-[height:100svh]:min-h-[max(560px,calc(100svh-77px))]"
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        const moved = e.changedTouches[0].clientX - touchX.current;
        if (count > 1 && Math.abs(moved) > 50) show(moved < 0 ? 1 : -1, true);
      }}
    >
      <div role="group" aria-roledescription="carousel" aria-label="Photos of our work" className="absolute inset-0 -z-10 overflow-hidden">
        {slides.map((s, i) => (
          <div
            key={s.id}
            aria-hidden={i !== index}
            onTransitionEnd={() => i === index && setShown((p) => ({ ...p, prev: -1 }))}
            className={cn(
              "absolute inset-0",
              i === index ? cn("z-[2] opacity-100 transition-opacity", clicked ? "duration-300" : "duration-1000") : i === prev ? "z-[1] opacity-100" : "opacity-0",
            )}
          >
            <div className={cn("absolute inset-0", (i === index || i === prev) && "motion-safe:animate-hero-zoom")}>
              {/* Tiny copy (about 20 KB): a click shows the new photo at once, the sharp one then covers it */}
              <Img src={s.image} alt="" sizes="1px" className="absolute inset-0 h-full w-full object-cover" />
              {(i === index || i === prev || loaded.size > 0) && (
                <Img
                  src={s.image}
                  alt={s.caption}
                  eager={i === 0}
                  onLoad={() => done(i)}
                  onError={() => done(i)}
                  // Phones get half the pixels: enough behind the dark layer, and much less data
                  sizes={(r) => `(max-width: 767px) max(100vw, ${Math.round(50 * r)}vh), max(100vw, ${Math.round(100 * r)}vh)`}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              )}
            </div>
          </div>
        ))}
        {/* Green behind the text: from the bottom on phones and tablets, from the left on wide screens */}
        <div className="absolute inset-0 z-[3] bg-[linear-gradient(to_top,rgba(0,50,27,0.95)_0%,rgba(0,50,27,0.82)_640px,rgba(0,50,27,0.15)_860px)] sm:bg-[linear-gradient(to_top,rgba(0,50,27,0.95)_0%,rgba(0,50,27,0.85)_60%,rgba(0,50,27,0.15)_100%)] lg:bg-[linear-gradient(to_top,rgba(0,0,0,0.85)_0%,rgba(0,0,0,0.6)_20%,transparent_45%),linear-gradient(to_right,rgba(0,50,27,0.92)_0%,rgba(0,50,27,0.85)_36%,rgba(0,50,27,0.55)_50%,transparent_65%)]" />
      </div>

      {/* Same width and padding as the navbar, so the text starts exactly under the logo */}
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-end px-5 pt-16 sm:px-8">
        <div className="max-w-[640px]">{children}</div>
      </div>

      {count > 0 && (
        <p className="mx-auto mt-6 max-w-[640px] px-5 pb-2 text-center text-base leading-snug [text-shadow:0_1px_4px_rgba(0,0,0,0.7)]" aria-live={clicked ? "polite" : "off"}>
          {slides[index]?.caption}
        </p>
      )}

      {count > 1 && (
        <>
          <button type="button" className={cn(arrow, "left-0 justify-start pl-px sm:pl-1.5 xl:pl-3")} onClick={() => show(-1, true)} aria-label="Previous photo">
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <button type="button" className={cn(arrow, "right-0 justify-end pr-px sm:pr-1.5 xl:pr-3")} onClick={() => show(1, true)} aria-label="Next photo">
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </>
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
