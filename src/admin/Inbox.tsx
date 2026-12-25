import { useCallback, useEffect, useState } from "react";
import { Download, FileText, Reply, Search, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { API, errorText } from "@/lib/api";
import { cn } from "@/lib/utils";
import { admin, when } from "./api";
import { inboxes, type InboxType, type Row } from "./config";
import { ConfirmDelete, failed, inputCls, LoadError, Loading, PageTitle, saved } from "./ui";

const statuses = ["new", "read", "replied"] as const;

export const StatusBadge = ({ status }: { status: string }) => (
  <span className={cn("shrink-0 rounded-full px-3 py-0.5 text-base font-semibold", status === "new" ? "bg-accent text-white" : status === "replied" ? "bg-leaf/15 text-primary" : "bg-muted text-muted-foreground ring-1 ring-border")}>
    {status.charAt(0).toUpperCase() + status.slice(1)}
  </span>
);

interface Answer { rows: Row[]; total: number; pages: number }

const Inbox = ({ type, onChange }: { type: InboxType; onChange: () => void }) => {
  const box = inboxes[type];
  const [typed, setTyped] = useState("");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Answer | null>(null);
  const [error, setError] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [deleting, setDeleting] = useState<string[] | null>(null);

  // Search a moment after typing stops.
  useEffect(() => {
    const t = setTimeout(() => { setQ(typed.trim()); setPage(1); }, 300);
    return () => clearTimeout(t);
  }, [typed]);

  const load = useCallback(async () => {
    try {
      setError("");
      const r = await admin<Answer>("inbox_list", { type, q, status, page });
      if (page > r.pages) setPage(r.pages);
      else setData(r);
      setPicked([]);
    } catch (e) {
      setError(errorText(e));
    }
  }, [type, q, status, page]);
  useEffect(() => { void load(); }, [load]);

  const patch = (ids: string[], change: Row) =>
    setData((d) => d && { ...d, rows: d.rows.map((r) => (ids.includes(String(r.id)) ? { ...r, ...change } : r)) });

  const mark = async (ids: string[], s: string, quiet = false) => {
    try {
      await admin("inbox_status", { type, ids, status: s });
      patch(ids, { status: s });
      setPicked([]);
      onChange();
      if (!quiet) saved(`Marked as ${s}`);
    } catch (e) {
      failed(e);
    }
  };

  const open = (r: Row) => {
    setOpenId(String(r.id));
    if (r.status === "new") void mark([String(r.id)], "read", true);
  };

  const remove = async () => {
    const ids = deleting ?? [];
    try {
      await admin("inbox_delete", { type, ids });
      saved(ids.length === 1 ? "Deleted" : `${ids.length} entries deleted`);
      setOpenId(null);
      await load();
      onChange();
    } catch (e) {
      failed(e);
    }
    setDeleting(null);
  };

  const setPublic = async (r: Row, on: boolean) => {
    try {
      await admin("donation_public", { id: r.id, on });
      patch([String(r.id)], { is_public: on ? 1 : 0 });
      saved(on ? "Now shown on the public donor list" : "Removed from the public donor list");
    } catch (e) {
      failed(e);
    }
  };

  const current = data?.rows.find((r) => String(r.id) === openId);
  const exportUrl = `${API}/admin.php?${new URLSearchParams({ action: "export", type, q, status })}`;
  const nameOf = (r: Row) => String(r[box.name] || "Anonymous");

  return (
    <>
      <PageTitle title={box.title} text={type === "donation" ? "Payment confirmations and questions from donors." : undefined}>
        <a href={exportUrl} className="btn-line min-h-[44px] bg-white"><Download size={20} /> Export to CSV</a>
      </PageTitle>
      <div className="mb-4 flex flex-wrap gap-3">
        <label className="relative min-w-[220px] flex-1">
          <span className="sr-only">Search</span>
          <Search size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input type="search" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Search" className={`${inputCls} pl-10`} />
        </label>
        <select aria-label="Status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className={`${inputCls} !w-44`}>
          <option value="">All</option>
          {statuses.map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
      </div>

      {picked.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-1 rounded-lg bg-white px-4 py-2 ring-1 ring-leaf">
          <strong>{picked.length} selected</strong>
          {statuses.map((s) => <button key={s} type="button" onClick={() => mark(picked, s)} className="link min-h-[44px]">Mark as {s}</button>)}
          <button type="button" onClick={() => setDeleting(picked)} className="min-h-[44px] font-semibold text-accent">Delete</button>
        </div>
      )}

      {error ? <LoadError error={error} retry={load} /> : !data ? <Loading /> : !data.rows.length ? (
        <p className="rounded-lg bg-white p-8 ring-1 ring-border">{q || status ? "Nothing matches this search. Clear the search or choose “All”." : "Nothing here yet. New entries from the website appear here."}</p>
      ) : (
        <>
          <ul className="divide-y rounded-lg bg-white ring-1 ring-border">
            {data.rows.map((r) => {
              const id = String(r.id);
              return (
                <li key={id} className="flex items-center">
                  <label className="flex h-full min-h-[64px] cursor-pointer items-center px-4">
                    <span className="sr-only">Select {nameOf(r)}</span>
                    <input type="checkbox" checked={picked.includes(id)} onChange={(e) => setPicked(e.target.checked ? [...picked, id] : picked.filter((x) => x !== id))} className="h-5 w-5 accent-[#014421]" />
                  </label>
                  <button type="button" onClick={() => open(r)} className="flex min-w-0 flex-1 items-center gap-4 py-3 pr-4 text-left hover:bg-secondary">
                    <span className="min-w-0 flex-1">
                      <span className={cn("block truncate", r.status === "new" ? "font-bold" : "font-medium")}>{nameOf(r)}</span>
                      <span className="block truncate text-base text-muted-foreground">{box.summary(r)}</span>
                    </span>
                    <span className="hidden shrink-0 text-base text-muted-foreground md:block">{when(String(r[box.date] ?? ""))}</span>
                    <StatusBadge status={String(r.status)} />
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 flex items-center justify-between">
            <p className="text-muted-foreground">{data.total} in total</p>
            {data.pages > 1 && (
              <div className="flex items-center gap-3">
                <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="btn-line min-h-[44px] bg-white px-4">Previous</button>
                <span>Page {page} of {data.pages}</span>
                <button type="button" disabled={page >= data.pages} onClick={() => setPage(page + 1)} className="btn-line min-h-[44px] bg-white px-4">Next</button>
              </div>
            )}
          </div>
        </>
      )}

      <Dialog open={!!current} onOpenChange={(o) => !o && setOpenId(null)}>
        <DialogContent className="max-h-[92dvh] max-w-2xl overflow-y-auto">
          {current && (
            <>
              <DialogHeader className="pr-6 text-left">
                <DialogTitle className="text-2xl text-primary">{nameOf(current)}</DialogTitle>
                <DialogDescription className="text-base">{when(String(current[box.date] ?? ""))}</DialogDescription>
              </DialogHeader>
              <dl className="space-y-4">
                {box.fields.filter(([k]) => current[k] !== null && current[k] !== undefined && current[k] !== "").map(([k, label]) => (
                  <div key={k}>
                    <dt className="text-base text-muted-foreground">{label}</dt>
                    <dd className="whitespace-pre-wrap break-words">
                      {k === "email" ? <a className="link" href={`mailto:${current[k]}`}>{current[k]}</a> : k === "phone" ? <a className="link" href={`tel:${current[k]}`}>{current[k]}</a> : current[k]}
                    </dd>
                  </div>
                ))}
              </dl>
              {current.has_file === "yes" && (
                <a href={`${API}/admin.php?${new URLSearchParams({ action: "file", type, id: String(current.id) })}`} target="_blank" rel="noopener noreferrer" className="btn-line w-full sm:w-auto sm:justify-self-start"><FileText size={20} /> {type === "application" ? "Open CV" : "Open payment screenshot"}</a>
              )}
              {current.has_file === "missing" && <p className="text-accent">A file was attached, but it is no longer on the server.</p>}
              {type === "donation" && current.kind !== "inquiry" && (
                <label className="flex items-center gap-3 rounded-lg bg-secondary p-4">
                  <input type="checkbox" checked={Number(current.is_public) === 1} onChange={(e) => setPublic(current, e.target.checked)} className="h-5 w-5 accent-[#014421]" />
                  <span>Payment checked: show name and amount on the public donor list</span>
                </label>
              )}
              <div className="flex flex-wrap items-center gap-3 border-t pt-4">
                {current.email && (
                  <a href={`mailto:${current.email}?subject=${encodeURIComponent(type === "contact" ? `Re: ${current.subject}` : "YADO")}`} className="btn-green min-h-[44px] px-4"><Reply size={20} /> Reply by email</a>
                )}
                <label className="flex items-center gap-2">
                  Status
                  <select value={String(current.status)} onChange={(e) => mark([String(current.id)], e.target.value)} className={`${inputCls} !w-32`}>
                    {!statuses.some((s) => s === current.status) && <option value={String(current.status)}>{current.status}</option>}
                    {statuses.map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                  </select>
                </label>
                <button type="button" onClick={() => setDeleting([String(current.id)])} className="ml-auto inline-flex min-h-[44px] items-center gap-2 font-semibold text-accent"><Trash2 size={20} /> Delete</button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
      <ConfirmDelete what={deleting && (deleting.length === 1 ? `this ${box.one}` : `${deleting.length} entries`)} onCancel={() => setDeleting(null)} onConfirm={remove} />
    </>
  );
};

export default Inbox;
