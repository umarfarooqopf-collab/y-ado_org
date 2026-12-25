import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Img, { cover } from "@/components/Img";
import PageHeader from "@/components/PageHeader";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useItems, useTitle } from "@/lib/site";

const Gallery = () => {
  useTitle("Gallery");
  const photos = useItems("gallery");
  const [open, setOpen] = useState<number | null>(null);
  const step = (d: number) => setOpen((i) => (i === null ? null : (i + d + photos.length) % photos.length));
  const current = open === null ? null : photos[open];

  return (
    <>
      <PageHeader title="Gallery" text="Photos from our seminars, school sessions and relief work." />
      <section className="section wrap">
        {!photos.length && <p className="text-lg">No photos are online yet.</p>}
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
          {photos.map((p, i) => (
            <li key={p.id}>
              <button type="button" onClick={() => setOpen(i)} aria-label={`Enlarge: ${p.caption || `photo ${i + 1}`}`} className="group block w-full overflow-hidden rounded-lg">
                <Img src={p.image} alt={p.caption} sizes={cover(4 / 3, "(min-width: 768px) 365px, 50vw")} className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
              </button>
            </li>
          ))}
        </ul>
      </section>
      <Dialog open={!!current} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent
          className="max-w-5xl gap-3 p-3 sm:p-5"
          onKeyDown={(e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}
        >
          {current && (
            <>
              <Img src={current.image} alt={current.caption} eager sizes={(r) => `min(100vw, 984px, ${Math.round(75 * r)}vh)`} className="max-h-[75vh] w-full rounded object-contain" />
              <div className="flex items-center justify-between gap-4 pr-8 sm:pr-0">
                <DialogTitle className="font-sans text-lg font-semibold">{current.caption || "Photo"}</DialogTitle>
                <DialogDescription className="sr-only">Use the arrow buttons to see more photos.</DialogDescription>
                <div className="flex shrink-0 gap-2">
                  <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary text-primary"><ChevronLeft /></button>
                  <button type="button" onClick={() => step(1)} aria-label="Next photo" className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary text-primary"><ChevronRight /></button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default Gallery;
