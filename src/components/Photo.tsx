import Img from "@/components/Img";
import { cn } from "@/lib/utils";

/** Portrait of a person, or their initials when there is no photo. */
const Photo = ({ src, name, className }: { src?: string; name: string; className?: string }) =>
  src ? (
    <Img src={src} alt={name} sizes="(min-width: 768px) 300px, 50vw" className={cn("object-cover object-[50%_20%]", className)} />
  ) : (
    <div aria-hidden="true" className={cn("flex items-center justify-center bg-secondary font-display text-4xl font-bold text-leaf", className)}>
      {name.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase()}
    </div>
  );

export default Photo;
