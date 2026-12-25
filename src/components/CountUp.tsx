import { useEffect, useState } from "react";
import { useInView } from "react-intersection-observer";

/** Counts up to the number inside a text such as "100+" or "10K+". */
const CountUp = ({ value }: { value: string }) => {
  const { ref, inView } = useInView({ triggerOnce: true });
  const m = value.match(/^(\D*)(\d[\d,]*)(.*)$/);
  const end = m ? Number(m[2].replace(/,/g, "")) : 0;
  const [n, setN] = useState(end);

  useEffect(() => {
    if (!inView || !end || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min((now - start) / 1200, 1);
      setN(Math.round(end * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, end]);

  if (!m) return <>{value}</>;
  return (
    <span ref={ref}>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true">{m[1]}{n.toLocaleString("en")}{m[3]}</span>
    </span>
  );
};

export default CountUp;
