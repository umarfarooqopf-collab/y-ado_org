import { useCallback, useEffect, useState, type FormEvent } from "react";
import { errorText } from "@/lib/api";
import { admin } from "./api";
import { settingGroups, type SettingField } from "./config";
import { failed, ImagesInput, inputCls, Labeled, LoadError, Loading, PageTitle, PdfInput, RowsInput, saved } from "./ui";

type Values = Record<string, unknown>;

const Input = ({ f, value, onChange }: { f: SettingField; value: unknown; onChange: (v: unknown) => void }) => {
  const str = typeof value === "string" ? value : "";
  if (f.kind === "rows") {
    return (
      <fieldset>
        <legend className="mb-1 font-semibold">{f.label}</legend>
        {f.hint && <p className="mb-2 text-base text-muted-foreground">{f.hint}</p>}
        <RowsInput rows={(value as Record<string, string>[]) ?? []} fields={f.rows!} addLabel={f.addLabel!} onChange={onChange} />
      </fieldset>
    );
  }
  return (
    <Labeled label={f.label} hint={f.hint}>
      {(id) => {
        switch (f.kind) {
          case "long": return <textarea id={id} rows={4} value={str} onChange={(e) => onChange(e.target.value)} className={`${inputCls} !h-auto py-2`} />;
          case "lines": return <textarea id={id} rows={6} value={((value as string[]) ?? []).join("\n")} onChange={(e) => onChange(e.target.value.split("\n"))} className={`${inputCls} !h-auto py-2`} />;
          case "image": return <ImagesInput id={id} value={str ? [str] : []} onChange={(v) => onChange(v[0] ?? "")} />;
          case "pdf": return <PdfInput id={id} value={str} onChange={onChange} />;
          default: return <input id={id} value={str} onChange={(e) => onChange(e.target.value)} className={inputCls} />;
        }
      }}
    </Labeled>
  );
};

const Group = ({ group, initial }: { group: (typeof settingGroups)[number]; initial: Values }) => {
  const [values, setValues] = useState(initial);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await admin("settings_save", { key: group.key, value: values });
      setDirty(false);
      saved(`${group.title}: saved. The website shows it now.`);
    } catch (err) {
      failed(err);
    }
    setBusy(false);
  };
  return (
    <details className="group rounded-lg bg-white ring-1 ring-border">
      <summary className="cursor-pointer p-5 font-display text-2xl font-bold text-primary">
        {group.title} {dirty && <span className="font-sans text-base font-semibold text-accent">not saved yet</span>}
      </summary>
      <form onSubmit={save} className="space-y-5 border-t p-5">
        <p className="text-muted-foreground">{group.text}</p>
        {group.fields.map((f) => <Input key={f.key} f={f} value={values[f.key]} onChange={(v) => { setDirty(true); setValues((x) => ({ ...x, [f.key]: v })); }} />)}
        <button type="submit" disabled={busy} className="btn-green">{busy ? "Saving…" : "Save"}</button>
      </form>
    </details>
  );
};

const SettingsPage = () => {
  const [data, setData] = useState<Record<string, Values> | null>(null);
  const [error, setError] = useState("");
  const load = useCallback(() => {
    setError("");
    admin<{ settings: Record<string, Values> }>("settings_get").then((r) => setData(r.settings)).catch((e) => setError(errorText(e)));
  }, []);
  useEffect(load, [load]);
  return (
    <>
      <PageTitle title="Texts and donation details" text="Open a part, change it and save." />
      {error ? <LoadError error={error} retry={load} /> : !data ? <Loading /> : (
        <div className="space-y-4">{settingGroups.map((g) => <Group key={g.key} group={g} initial={data[g.key] ?? {}} />)}</div>
      )}
    </>
  );
};

export default SettingsPage;
