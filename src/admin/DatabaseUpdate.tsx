import { useState } from "react";
import { DatabaseBackup } from "lucide-react";
import { FormStatus, type Status } from "@/components/FormStatus";
import { errorText } from "@/lib/api";
import { admin } from "./api";
import { saved } from "./ui";

/** Shown instead of the dashboard until an admin has updated the database of the old website. */
const DatabaseUpdate = ({ email, onDone, onLogout }: { email: string; onDone: () => void; onLogout: () => void }) => {
  const [backup, setBackup] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<Status | null>(null);
  const run = async () => {
    setBusy(true);
    setStatus(null);
    try {
      const r = await admin<{ changed: boolean }>("db_update", { backup });
      saved(r.changed ? "Database updated" : "The database was already up to date");
      onDone();
    } catch (e) {
      setStatus({ ok: false, text: errorText(e) });
      setBusy(false);
    }
  };
  return (
    <main className="flex min-h-screen items-center justify-center bg-secondary p-4">
      <div className="w-full max-w-xl space-y-5 rounded-lg bg-white p-7 ring-1 ring-border sm:p-9">
        <DatabaseBackup size={40} className="text-primary" aria-hidden="true" />
        <h1 className="text-3xl text-primary">Update the database</h1>
        <p>The new website needs a few extra tables and columns. This is done once.</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Your applications, messages, donations, registrations and accounts stay as they are.</li>
          <li>The website texts, events and team are copied into the new tables, so you can edit them here.</li>
          <li>Until then the donation and volunteer application forms are paused.</li>
        </ul>
        <label className="flex cursor-pointer items-start gap-3 rounded-lg bg-secondary p-4 font-semibold">
          <input type="checkbox" checked={backup} onChange={(e) => setBackup(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-[#014421]" />
          I exported a backup of the database in phpMyAdmin today.
        </label>
        <FormStatus status={status} />
        <button type="button" onClick={run} disabled={!backup || busy} className="btn-green w-full disabled:opacity-50">{busy ? "Updating…" : "Update the database"}</button>
        <p className="text-base text-muted-foreground">Logged in as {email}. <button type="button" onClick={onLogout} className="link">Log out</button></p>
      </div>
    </main>
  );
};

export default DatabaseUpdate;
