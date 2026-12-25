import { Plus } from "lucide-react";
import type { Faq, Item } from "@/lib/site";

const FaqList = ({ items }: { items: Item<Faq>[] }) => (
  <div className="border-t">
    {items.map((f) => (
      <details key={f.id} className="group border-b">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-xl font-semibold [&::-webkit-details-marker]:hidden">
          {f.question}
          <Plus aria-hidden="true" className="shrink-0 text-leaf transition-transform group-open:rotate-45" />
        </summary>
        <p className="max-w-prose whitespace-pre-line pb-6 text-lg">{f.answer}</p>
      </details>
    ))}
  </div>
);

export default FaqList;
