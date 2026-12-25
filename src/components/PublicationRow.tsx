import { FileDown } from "lucide-react";
import Img from "@/components/Img";
import { formatDate, type Item, type Publication } from "@/lib/site";

const PublicationRow = ({ item: p }: { item: Item<Publication> }) => (
  <article className="grid gap-5 rounded-lg bg-white p-5 ring-1 ring-border sm:grid-cols-[150px_1fr] sm:p-6">
    {p.image && <Img src={p.image} alt={`Cover of ${p.title}`} sizes="150px" className="w-32 rounded object-contain sm:w-full" />}
    <div className="sm:col-start-2">
      <h3 className="text-2xl text-primary">{p.title}</h3>
      <p className="mt-1 text-muted-foreground">{[p.category, formatDate(p.date)].filter(Boolean).join(", ")}</p>
      <p className="mt-3 max-w-prose">{p.summary}</p>
      {p.pdf && (
        <a href={p.pdf} target="_blank" rel="noopener noreferrer" className="btn-green mt-5">
          <FileDown size={20} aria-hidden="true" /> Open the PDF
        </a>
      )}
    </div>
  </article>
);

export default PublicationRow;
