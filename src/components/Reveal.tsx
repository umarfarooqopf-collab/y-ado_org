import type { ReactNode } from "react";
import { useInView } from "react-intersection-observer";
import { cn } from "@/lib/utils";

/** Fades its content in once, when it scrolls into view. */
const Reveal = ({ children, className }: { children: ReactNode; className?: string }) => {
  const { ref, inView } = useInView({ triggerOnce: true, rootMargin: "0px 0px -8% 0px" });
  return (
    <div ref={ref} className={cn("reveal", inView && "is-in", className)}>
      {children}
    </div>
  );
};

export default Reveal;
