import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowDown, ArrowUp, ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { errorText } from "@/lib/api";
import { formatDate, type ContentType } from "@/lib/site";
import { admin } from "./api";
import { contents, type FieldDef } from "./config";
import { ConfirmDelete, failed, ImagesInput, inputCls, Labeled, LoadError, Loading, PageTitle, PdfInput, saved } from "./ui";

type Value = string | boolean | string[];
interface Entry { id: number; published: boolean; data: Record<string, Value> }

const FieldInput = ({ f, value, onChange, focus }: { f: FieldDef; value: Value | undefined; onChange: (v: Value) => void; focus: Entry[] }) => {
  const str = typeof value === "string" ? value : "";
  if (f.kind === "bool") {
    return (
      <label className="flex min-h-[44px] items-center gap-3">
        <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 accent-[#014421]" />
        {f.label}
      </label>
    );
  }
  return (
    <Labeled label={f.required ? `${f.label} (required)` : f.label} hint={f.hint}>
      {(id) => {
        switch (f.kind) {
          case "long": return <textarea id={id} rows={5} required={f.required} value={str} onChange={(e) => onChange(e.target.value)} className={`${inputCls} !h-auto py-2`} />;
          case "image": return <ImagesInput id={id} value={str ? [str] : []} onChange={(v) => onChange(v[0] ?? "")} />;
          case "images": return <ImagesInput id={id} multiple value={Array.isArray(value) ? value : []} onChange={onChange} />;
          case "pdf": return <PdfInput id={id} value={str} onChange={onChange} />;
          case "focus": return (
            <select id={id} value={str} onChange={(e) => onChange(e.target.value)} className={inputCls}>
              <option value="">None</option>
              {focus.map((x) => <option key={x.id} value={String(x.data.slug)}>{String(x.data.title)}</option>)}
            </select>
          );
          default: return <input id={id} type={f.kind} required={f.required} value={str} onChange={(e) => onChange(e.target.value)} className={inputCls} />;
        }
      }}
    </Labeled>
  );
};

const Manager = ({ type }: { type: ContentType }) => {
  const c = contents[type];
  const [items, setItems] = useState<Entry[] | null>(null);
  const [focus, setFocus] = useState<Entry[]>([]);
  const [error, setError] = useState("");
  const [edit, setEdit] = useState<(Omit<Entry, "id"> & { id?: number }) | null>(null);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState<Entry | null>(null);

  const load = useCallback(async () => {
    try {
      setError("");
      const [r, f] = await Promise.all([
        admin<{ items: Entry[] }>("items_list", { type }),
        type === "event" ? admin<{ items: Entry[] }>("items_list", { type: "focus" }) : null,
      ]);
      // Events are shown by date on the website, so list them the same way here.
      setItems(type === "event" ? [...r.items].sort((a, b) => String(b.data.event_date).localeCompare(String(a.data.event_date))) : r.items);
      if (f) setFocus(f.items);
    } catch (e) {
      setError(errorText(e));
    }
  }, [type]);
  useEffect(() => { void load(); }, [load]);

  const nameOf = (e: Entry) => String(e.data[c.name] || `Untitled ${c.one}`);
  const pictureOf = (e: Entry) => {
    const v = c.image ? e.data[c.image] : "";
    return Array.isArray(v) ? v[0] : (v as string);
  };

  const save = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!edit) return;
    setBusy(true);
    try {
      await admin("item_save", { type, id: edit.id, data: edit.data, published: edit.published });
      saved(edit.published ? "Saved. The website shows it now." : "Saved as a draft. Visitors cannot see it.");
      setEdit(null);
      await load();
    } catch (e) {
      failed(e);
    }
    setBusy(false);
  };

  const move = async (e: Entry, dir: "up" | "down") => {
    try {
      await admin("item_move", { type, id: e.id, dir });
      await load();
    } catch (err) {
      failed(err);
    }
  };

  return (
    <>
      <PageTitle title={c.title} text={c.text}>
        <div className="flex flex-wrap gap-3">
          <a href={c.view} target="_blank" className="btn-line min-h-[44px] bg-white px-4"><ExternalLink size={19} /> View page</a>
          <button type="button" onClick={() => setEdit({ published: true, data: {} })} className="btn-green min-h-[44px] px-4"><Plus size={20} /> Add {c.one}</button>
        </div>
      </PageTitle>
      {error ? <LoadError error={error} retry={load} /> : !items ? <Loading /> : !items.length ? (
        <p className="rounded-lg bg-white p-8 ring-1 ring-border">Nothing here yet. Choose “Add {c.one}” to create the first one.</p>
      ) : (
        <ul className="divide-y rounded-lg bg-white ring-1 ring-border">
          {items.map((e, i) => (
            <li key={e.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-3 sm:flex-nowrap">
              {c.image && (pictureOf(e) ? <img src={pictureOf(e)} alt="" loading="lazy" className="h-14 w-20 shrink-0 rounded bg-secondary object-contain" /> : <span className="h-14 w-20 shrink-0 rounded bg-secondary" />)}
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{nameOf(e)}</p>
                <p className="text-base text-muted-foreground">
                  {[formatDate(String(e.data.event_date ?? e.data.date ?? "")), type === "event" && e.data.featured && "On the homepage"].filter(Boolean).join(", ")}
                  {!e.published && <span className="ml-1 rounded bg-accent/10 px-2 font-semibold text-accent">Draft, hidden</span>}
                </p>
              </div>
              <div className="flex shrink-0 items-center">
                {type !== "event" && (
                  <>
                    <button type="button" disabled={i === 0} onClick={() => move(e, "up")} aria-label={`Move ${nameOf(e)} up`} className="flex h-11 w-10 items-center justify-center rounded hover:bg-secondary disabled:opacity-25"><ArrowUp size={20} /></button>
                    <button type="button" disabled={i === items.length - 1} onClick={() => move(e, "down")} aria-label={`Move ${nameOf(e)} down`} className="flex h-11 w-10 items-center justify-center rounded hover:bg-secondary disabled:opacity-25"><ArrowDown size={20} /></button>
                  </>
                )}
                <button type="button" onClick={() => setEdit(structuredClone(e))} aria-label={`Edit ${nameOf(e)}`} className="inline-flex h-11 items-center gap-2 rounded px-3 font-semibold text-leaf hover:bg-secondary"><Pencil size={18} /> Edit</button>
                <button type="button" onClick={() => setDeleting(e)} aria-label={`Delete ${nameOf(e)}`} className="flex h-11 w-11 items-center justify-center rounded text-accent hover:bg-accent/10"><Trash2 size={20} /></button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={!!edit} onOpenChange={(o) => !o && !busy && setEdit(null)}>
        {/* A click outside must not throw away what was typed. */}
        <DialogContent className="max-h-[92dvh] max-w-2xl overflow-y-auto" onInteractOutside={(e) => e.preventDefault()}>
          {edit && (
            <form onSubmit={save} className="space-y-5">
              <DialogHeader className="text-left">
                <DialogTitle className="text-2xl text-primary">{edit.id ? "Edit" : "Add"} {c.one}</DialogTitle>
                <DialogDescription className="sr-only">Fill in the fields and save.</DialogDescription>
              </DialogHeader>
              {c.fields.map((f) => <FieldInput key={f.key} f={f} focus={focus} value={edit.data[f.key]} onChange={(v) => setEdit((x) => x && { ...x, data: { ...x.data, [f.key]: v } })} />)}
              <label className="flex items-center gap-3 rounded-lg bg-secondary p-4">
                <input type="checkbox" checked={edit.published} onChange={(e) => setEdit({ ...edit, published: e.target.checked })} className="h-5 w-5 accent-[#014421]" />
                Show on the website
              </label>
              <div className="flex gap-3">
                <button type="submit" disabled={busy} className="btn-green">{busy ? "Saving…" : "Save"}</button>
                <button type="button" disabled={busy} onClick={() => setEdit(null)} className="btn-line">Cancel</button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
      <ConfirmDelete what={deleting && `“${nameOf(deleting)}”`} onCancel={() => setDeleting(null)} onConfirm={async () => {
        try {
          await admin("item_delete", { type, id: deleting!.id });
          saved("Deleted");
          await load();
        } catch (e) {
          failed(e);
        }
        setDeleting(null);
      }} />
    </>
  );
};

const ContentPage = () => {
  const { type } = useParams();
  if (!type || !(type in contents)) return <p className="text-lg">This admin page does not exist. <Link to="/admin" className="link">Go to the overview</Link></p>;
  return <Manager key={type} type={type as ContentType} />;
};

export default ContentPage;
