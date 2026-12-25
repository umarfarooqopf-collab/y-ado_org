import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { errorText } from "@/lib/api";
import { admin } from "./api";
import { ConfirmDelete, failed, ImagesInput, inputCls, Labeled, LoadError, Loading, PageTitle, saved } from "./ui";

interface Account { id: string; name: string; email: string; phone: string | null; photo_url: string | null; status: string; has_password: number }
type Draft = { id?: string; name: string; email: string; phone: string; photo_url: string; status: string; password: string };
const empty: Draft = { name: "", email: "", phone: "", photo_url: "", status: "approved", password: "" };
const labels: Record<string, string> = { approved: "Approved, can log in", pending: "Waiting for approval", rejected: "Rejected" };

const AccountsPage = () => {
  const [rows, setRows] = useState<Account[] | null>(null);
  const [error, setError] = useState("");
  const [edit, setEdit] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState<Account | null>(null);
  const load = useCallback(async () => {
    try {
      setError("");
      setRows((await admin<{ rows: Account[] }>("volunteers_list")).rows);
    } catch (e) {
      setError(errorText(e));
    }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await admin("volunteer_save", { ...edit });
      saved("Account saved");
      setEdit(null);
      await load();
    } catch (err) {
      failed(err);
    }
    setBusy(false);
  };
  const text = (k: "name" | "email" | "phone" | "password", label: string, type = "text", required = false, hint?: string) => (
    <Labeled label={label} hint={hint}>
      {(id) => <input id={id} type={type} required={required} value={edit![k]} onChange={(e) => setEdit({ ...edit!, [k]: e.target.value })} className={inputCls} autoComplete="off" />}
    </Labeled>
  );

  return (
    <>
      <PageTitle title="Volunteer logins" text="Accounts for the volunteer dashboard. Create one after you accept an application, then send the person their password.">
        <button type="button" onClick={() => setEdit(empty)} className="btn-green min-h-[44px] px-4"><Plus size={20} /> Add account</button>
      </PageTitle>
      {error ? <LoadError error={error} retry={load} /> : !rows ? <Loading /> : !rows.length ? <p className="rounded-lg bg-white p-8 ring-1 ring-border">No accounts yet.</p> : (
        <ul className="divide-y rounded-lg bg-white ring-1 ring-border">
          {rows.map((v) => (
            <li key={v.id} className="flex flex-wrap items-center gap-3 p-4">
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{v.name}</p>
                <p className="truncate text-base text-muted-foreground">{v.email}{v.phone && `, ${v.phone}`}</p>
                <p className="text-base">{labels[v.status] ?? v.status}{!Number(v.has_password) && ", no password set"}</p>
              </div>
              <button type="button" onClick={() => setEdit({ id: v.id, name: v.name, email: v.email, phone: v.phone ?? "", photo_url: v.photo_url ?? "", status: v.status, password: "" })} className="inline-flex h-11 items-center gap-2 rounded px-3 font-semibold text-leaf hover:bg-secondary"><Pencil size={18} /> Edit</button>
              <button type="button" onClick={() => setDeleting(v)} aria-label={`Delete ${v.name}`} className="flex h-11 w-11 items-center justify-center rounded text-accent hover:bg-accent/10"><Trash2 size={20} /></button>
            </li>
          ))}
        </ul>
      )}
      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <DialogContent className="max-h-[92dvh] max-w-lg overflow-y-auto" onInteractOutside={(e) => e.preventDefault()}>
          {edit && (
            <form onSubmit={save} className="space-y-4">
              <DialogHeader className="text-left"><DialogTitle className="text-2xl text-primary">{edit.id ? "Edit account" : "Add account"}</DialogTitle><DialogDescription className="sr-only">Volunteer login details</DialogDescription></DialogHeader>
              {text("name", "Name", "text", true)}
              {text("email", "Email", "email", true)}
              {text("phone", "Phone")}
              <Labeled label="Status">
                {(id) => <select id={id} value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value })} className={inputCls}>{Object.entries(labels).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>}
              </Labeled>
              {text("password", edit.id ? "New password" : "Password", "text", !edit.id, edit.id ? "Leave empty to keep the current one." : "At least 6 characters.")}
              {edit.id && <Labeled label="Photo">{(id) => <ImagesInput id={id} value={edit.photo_url ? [edit.photo_url] : []} onChange={(v) => setEdit((x) => x && { ...x, photo_url: v[0] ?? "" })} />}</Labeled>}
              <button type="submit" disabled={busy} className="btn-green">{busy ? "Saving…" : "Save"}</button>
            </form>
          )}
        </DialogContent>
      </Dialog>
      <ConfirmDelete what={deleting && `the account of ${deleting.name}`} onCancel={() => setDeleting(null)} onConfirm={async () => {
        try { await admin("volunteer_delete", { id: deleting!.id }); saved("Account deleted"); await load(); } catch (e) { failed(e); }
        setDeleting(null);
      }} />
    </>
  );
};

export default AccountsPage;
