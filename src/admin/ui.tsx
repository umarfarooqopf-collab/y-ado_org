import { useId, useState, type ReactNode } from "react";
import { FileText, ImagePlus, Loader2, Plus, Trash2, X } from "lucide-react";
import {
  AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "@/hooks/use-toast";
import { errorText } from "@/lib/api";
import { cn } from "@/lib/utils";
import { upload } from "./api";

export const saved = (text: string) => toast({ title: text });
export const failed = (e: unknown) => toast({ title: "That did not work", description: errorText(e), variant: "destructive" });

export const inputCls = "h-11 w-full rounded-lg border border-input bg-white px-3";

export const PageTitle = ({ title, text, children }: { title: string; text?: string; children?: ReactNode }) => (
  <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
    <div>
      <h1 className="text-3xl text-primary">{title}</h1>
      {text && <p className="mt-1 max-w-2xl text-muted-foreground">{text}</p>}
    </div>
    {children}
  </div>
);

export const Loading = () => (
  <p className="flex items-center gap-2 py-10 text-muted-foreground" role="status"><Loader2 className="animate-spin" size={20} /> Loading…</p>
);

export const LoadError = ({ error, retry }: { error: string; retry: () => void }) => (
  <div role="alert" className="rounded-lg bg-accent/10 p-5">
    <p className="font-semibold text-accent">{error}</p>
    <button type="button" onClick={retry} className="btn-line mt-3 min-h-[44px] bg-white">Try again</button>
  </div>
);

/** "Are you sure?" question before anything is deleted. */
export const ConfirmDelete = ({ what, onCancel, onConfirm }: { what: string | null; onCancel: () => void; onConfirm: () => Promise<void> }) => {
  const [busy, setBusy] = useState(false);
  return (
    <AlertDialog open={what !== null} onOpenChange={(o) => !o && !busy && onCancel()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="text-2xl">Delete {what}?</AlertDialogTitle>
          <AlertDialogDescription className="text-base">This cannot be undone.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="min-h-[44px]" disabled={busy}>Keep it</AlertDialogCancel>
          <button type="button" disabled={busy} className="btn-red min-h-[44px]" onClick={async () => { setBusy(true); await onConfirm(); setBusy(false); }}>
            {busy ? "Deleting…" : "Delete"}
          </button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export const Labeled = ({ label, hint, children }: { label: string; hint?: string; children: (id: string) => ReactNode }) => {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-semibold">{label}</label>
      {hint && <p className="mb-1.5 text-base text-muted-foreground">{hint}</p>}
      {children(id)}
    </div>
  );
};

const PickFile = ({ id, accept, multiple, busy, label, onFiles }: { id: string; accept: string; multiple?: boolean; busy: boolean; label: string; onFiles: (f: File[]) => void }) => (
  <label htmlFor={id} className={cn("inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border-2 border-dashed border-input px-4 font-semibold text-primary focus-within:outline focus-within:outline-[3px] focus-within:outline-ring hover:border-primary", busy && "opacity-60")}>
    {busy ? <Loader2 className="animate-spin" size={20} /> : <ImagePlus size={20} />} {busy ? "Uploading…" : label}
    <input id={id} type="file" accept={accept} multiple={multiple} disabled={busy} className="sr-only" onChange={(e) => { onFiles([...(e.target.files ?? [])]); e.target.value = ""; }} />
  </label>
);

/** One or several pictures, with preview. */
export const ImagesInput = ({ id, value, onChange, multiple }: { id: string; value: string[]; onChange: (v: string[]) => void; multiple?: boolean }) => {
  const [busy, setBusy] = useState(false);
  const add = async (files: File[]) => {
    if (!files.length) return;
    setBusy(true);
    const urls: string[] = [];
    try {
      for (const f of files) urls.push(await upload(f, "image"));
    } catch (e) {
      failed(e);
    }
    if (urls.length) onChange(multiple ? [...value, ...urls] : urls);
    setBusy(false);
  };
  return (
    <div>
      {value.length > 0 && (
        <ul className="mb-3 flex flex-wrap gap-3">
          {value.map((src, i) => (
            <li key={src + i} className="relative">
              <img src={src} alt={`Preview ${i + 1}`} className="h-28 w-36 rounded-lg bg-secondary object-contain ring-1 ring-border" />
              {multiple && i === 0 && value.length > 1 && <span className="absolute bottom-1 left-1 rounded bg-primary px-2 text-sm text-white">Cover</span>}
              {multiple && i > 0 && (
                <button type="button" onClick={() => onChange([src, ...value.filter((_, j) => j !== i)])} className="absolute bottom-1 left-1 rounded bg-white px-2 text-sm font-semibold text-primary shadow">Make cover</button>
              )}
              <button type="button" aria-label="Remove picture" onClick={() => onChange(value.filter((_, j) => j !== i))} className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full bg-accent text-white">
                <X size={18} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <PickFile id={id} accept="image/jpeg,image/png,image/webp,image/gif" multiple={multiple} busy={busy} onFiles={add} label={multiple ? "Add pictures" : value.length ? "Change picture" : "Choose picture"} />
    </div>
  );
};

export const PdfInput = ({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) => {
  const [busy, setBusy] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-3">
      {value && (
        <>
          <a href={value} target="_blank" rel="noopener noreferrer" className="link inline-flex items-center gap-2"><FileText size={20} /> Open current PDF</a>
          <button type="button" onClick={() => onChange("")} className="min-h-[44px] font-semibold text-accent">Remove</button>
        </>
      )}
      <PickFile id={id} accept="application/pdf,.pdf" busy={busy} label={value ? "Change PDF" : "Choose PDF"} onFiles={async ([f]) => {
        if (!f) return;
        setBusy(true);
        try { onChange(await upload(f, "pdf")); } catch (e) { failed(e); }
        setBusy(false);
      }} />
    </div>
  );
};

/** Editable list of small rows, for example the impact numbers. */
export const RowsInput = <T extends Record<string, string>>({ rows, fields, addLabel, onChange }: { rows: T[]; fields: { key: keyof T & string; label: string }[]; addLabel: string; onChange: (r: T[]) => void }) => (
  <div className="space-y-3">
    {rows.map((r, i) => (
      <div key={i} className="flex items-center gap-2">
        <div className="grid flex-1 gap-2 sm:grid-cols-2">
          {fields.map((f) => (
            <input key={f.key} aria-label={`${f.label}, row ${i + 1}`} placeholder={f.label} value={r[f.key] ?? ""} className={inputCls}
              onChange={(e) => onChange(rows.map((x, j) => (j === i ? { ...x, [f.key]: e.target.value } : x)))} />
          ))}
        </div>
        <button type="button" aria-label={`Remove row ${i + 1}`} onClick={() => onChange(rows.filter((_, j) => j !== i))} className="flex h-11 w-11 items-center justify-center rounded text-accent hover:bg-accent/10"><Trash2 size={20} /></button>
      </div>
    ))}
    <button type="button" onClick={() => onChange([...rows, Object.fromEntries(fields.map((f) => [f.key, ""])) as T])} className="inline-flex min-h-[44px] items-center gap-2 font-semibold text-leaf"><Plus size={20} /> {addLabel}</button>
  </div>
);
