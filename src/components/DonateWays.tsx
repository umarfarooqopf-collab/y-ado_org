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

/** Bank, Easypaisa and PayPal details. Anything left empty in the admin is hidden. */
const DonateWays = () => {
  const { donate: d } = useSettings();
  return (
    <div className="grid gap-5 text-foreground lg:grid-cols-[1.5fr_1fr_1fr]">
      {(d.iban || d.account_no) && (
        <section className="rounded-lg bg-white p-6 ring-1 ring-border">
          <h3 className="text-2xl text-primary">Bank transfer</h3>
          <dl className="mt-3">
            {d.bank_name && <CopyLine label="Bank" value={d.bank_name} />}
            {d.account_title && <CopyLine label="Account title" value={d.account_title} />}
            {d.account_no && <CopyLine label="Account number" value={d.account_no} />}
            {d.iban && <CopyLine label="IBAN" value={d.iban} />}
          </dl>
        </section>
      )}
      {d.easypaisa_no && (
        <section className="rounded-lg bg-white p-6 ring-1 ring-border">
          <h3 className="text-2xl text-primary">Easypaisa</h3>
          <dl className="mt-3">
            <CopyLine label="Number" value={d.easypaisa_no} />
            {d.easypaisa_name && <CopyLine label="Name" value={d.easypaisa_name} />}
          </dl>
        </section>
      )}
      {d.paypal_qr && (
        <section className="rounded-lg bg-white p-6 ring-1 ring-border">
          <h3 className="text-2xl text-primary">PayPal</h3>
          <p className="mt-3">Scan this code with your phone camera.</p>
          <img src={d.paypal_qr} alt="PayPal QR code for donating to YADO" width={340} height={411} loading="lazy" className="mt-3 h-auto w-44" />
        </section>
      )}
    </div>
  );
};

export default DonateWays;
