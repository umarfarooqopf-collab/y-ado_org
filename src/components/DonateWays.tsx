import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { useSettings } from "@/lib/site";

const CopyLine = ({ label, value }: { label: string; value: string }) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* The number stays visible and can be selected by hand. */
    }
  };
  return (
    <div className="flex items-end justify-between gap-3 border-b py-3 last:border-0">
      <div className="min-w-0">
        <dt className="text-base text-muted-foreground">{label}</dt>
        <dd className="text-lg [overflow-wrap:anywhere] font-semibold">{value}</dd>
      </div>
      <button type="button" onClick={copy} aria-label={`Copy ${label.toLowerCase()}`} className="flex min-h-[44px] shrink-0 items-center gap-1.5 rounded px-2 font-semibold text-leaf hover:bg-secondary">
        {copied ? <Check size={18} /> : <Copy size={18} />} {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
};

/** YADO's bank account. Lines left empty in the admin are hidden. */
const DonateWays = () => {
  const { donate: d } = useSettings();
  if (!d.iban && !d.account_no) return null;
  return (
    <section className="max-w-2xl rounded-lg bg-white p-6 text-foreground ring-1 ring-border">
      <h3 className="text-2xl text-primary">YADO bank account</h3>
      <dl className="mt-3">
        {d.bank_name && <CopyLine label="Bank" value={d.bank_name} />}
        {d.account_title && <CopyLine label="Account title" value={d.account_title} />}
        {d.account_no && <CopyLine label="Account number" value={d.account_no} />}
        {d.iban && <CopyLine label="IBAN" value={d.iban} />}
      </dl>
    </section>
  );
};

export default DonateWays;
