import { useEffect, useState } from "react";
import { BadgeCheck, FileText, Landmark, Users } from "lucide-react";
import { Link } from "react-router-dom";
import DonateWays from "@/components/DonateWays";
import Img, { cover } from "@/components/Img";
import PageHeader from "@/components/PageHeader";
import { BotTrap, FormStatus } from "@/components/FormStatus";
import { TextArea, TextField } from "@/components/Field";
import { useFormSend } from "@/hooks/use-form-send";
import { apiGet, apiPostForm } from "@/lib/api";
import { formatAmount, useItems, useSettings, useTitle } from "@/lib/site";

interface Donation { id: number; name: string | null; amount: string }

const Donate = () => {
  useTitle("Donate");
  const { donate: d, about } = useSettings();
  const publications = useItems("publication").filter((p) => p.pdf);
  const [kind, setKind] = useState<"donation" | "inquiry">("donation");
  const [list, setList] = useState<Donation[]>([]);

  useEffect(() => {
    // The list is extra information: if it cannot load, the page works without it.
    apiGet<{ data: Donation[] }>("donate.php").then((r) => setList(r.data)).catch(() => setList([]));
  }, []);

  const { sending, status, setStatus, onSubmit } = useFormSend(
    (data) => {
      data.set("kind", kind);
      return apiPostForm("donate.php", data);
    },
    kind === "donation"
      ? "Thank you for your donation. We received your details and will check the payment."
      : "Your question was sent. We will reply by email.",
  );
  const breakdown = d.breakdown.filter((b) => b.label && Number(b.percent) > 0);

  return (
    <>
      <PageHeader title="Donate" text={d.text}>
        <p className="mt-6">
          <a href="#ways" className="btn-red bg-[#b3121d] hover:bg-[#960d17]">See account details</a>
        </p>
      </PageHeader>

      <section className="section wrap grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 className="h-section">What your donation supports</h2>
          <ul className="mt-6 space-y-5">
            {d.uses.filter((u) => u.title).map((u) => (
              <li key={u.title}><h3 className="text-xl text-primary">{u.title}</h3><p className="text-lg">{u.text}</p></li>
            ))}
          </ul>
        </div>
        <figure>
          <Img src="/media/events/previous/flood-relief-buner1.jpg" alt="YADO volunteers giving relief items to children beside a loaded truck" sizes={cover(4 / 3, "(min-width: 1024px) 515px, 100vw")} className="aspect-[4/3] w-full rounded-lg object-cover" />
          <figcaption className="mt-2 text-muted-foreground">Flood relief distribution in Buner, August 2025</figcaption>
        </figure>
        {breakdown.length > 0 && (
          <div className="lg:col-span-2">
            <h3 className="text-2xl text-primary">How each rupee is used</h3>
            <ul className="mt-5 space-y-4">
              {breakdown.map((b) => (
                <li key={b.label}>
                  <div className="flex justify-between font-semibold"><span>{b.label}</span><span>{b.percent}%</span></div>
                  <div className="mt-1 h-3 rounded-full bg-secondary"><div className="h-3 rounded-full bg-leaf" style={{ width: `${Math.min(100, Number(b.percent))}%` }} /></div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section id="ways" className="section scroll-mt-20 bg-secondary">
        <div className="wrap">
          <h2 className="h-section">Donate by bank transfer</h2>
          <div className="mt-8"><DonateWays /></div>
        </div>
      </section>

      <section id="confirm" className="section wrap grid scroll-mt-20 gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
        <div>
          <h2 className="h-section">Tell us about it</h2>
          <p className="mt-4 text-lg">After you pay, send us the amount and a screenshot so we can match your donation. Your screenshot is only seen by YADO staff.</p>
          {d.email && <p className="mt-4 text-lg">You can also write to <a href={`mailto:${d.email}`} className="link">{d.email}</a>.</p>}
        </div>
        <form onSubmit={onSubmit} className="relative space-y-5">
          <BotTrap />
          <fieldset>
            <legend className="mb-2 font-semibold">What would you like to do?</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {([["donation", "Confirm a donation I made"], ["inquiry", "Ask a question first"]] as const).map(([v, label]) => (
                <label key={v} className={`flex min-h-[52px] cursor-pointer items-center gap-3 rounded-lg border-2 px-4 font-medium ${kind === v ? "border-primary bg-secondary" : "border-border"}`}>
                  <input type="radio" name="kind" value={v} checked={kind === v} onChange={() => { setKind(v); setStatus(null); }} className="h-5 w-5 accent-[#014421]" />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="Your name" name="name" required={kind === "inquiry"} maxLength={255} autoComplete="name" hint={kind === "donation" ? "Shown on the donor list. Leave empty to stay anonymous." : undefined} />
            <TextField label="Email" name="email" type="email" required={kind === "inquiry"} maxLength={255} autoComplete="email" hint={kind === "donation" ? "Never published. We only use it to contact you." : undefined} />
          </div>
          {kind === "donation" ? (
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField key="amount" label="Amount in rupees" name="amount" type="number" inputMode="decimal" min="1" step="0.01" required />
              <TextField key="shot" label="Payment screenshot" name="screenshot" type="file" accept="image/jpeg,image/png,image/webp,image/gif" required />
            </div>
          ) : (
            <>
              <TextField key="phone" label="Phone" name="phone" type="tel" maxLength={30} autoComplete="tel" />
              <TextArea key="message" label="Your question" name="message" required maxLength={10000} />
            </>
          )}
          <FormStatus status={status} />
          <button type="submit" disabled={sending} className="btn-green w-full sm:w-auto">{sending ? "Sending…" : kind === "donation" ? "Confirm donation" : "Send question"}</button>
        </form>
      </section>

      <section id="transparency" className="section scroll-mt-20 bg-secondary">
        <div className="wrap">
          <h2 className="h-section">How we stay accountable</h2>
          <ul className="mt-8 grid gap-8 text-lg md:grid-cols-2">
            {about.legal && <li className="flex gap-4"><BadgeCheck className="mt-1 shrink-0 text-leaf" aria-hidden="true" /><p>{about.legal}{about.registration_no && ` Registration no. ${about.registration_no}.`}</p></li>}
            {d.iban && <li className="flex gap-4"><Landmark className="mt-1 shrink-0 text-leaf" aria-hidden="true" /><p>Bank transfers go to an account in the name of the organization, not a person.</p></li>}
            <li className="flex gap-4"><Users className="mt-1 shrink-0 text-leaf" aria-hidden="true" /><p>See <Link to="/team" className="link">who runs YADO</Link> and <Link to="/events" className="link">what we have done</Link>.</p></li>
            {(publications.length > 0 || d.annual_report || d.audit_report) && (
              <li className="flex gap-4"><FileText className="mt-1 shrink-0 text-leaf" aria-hidden="true" />
                <p>
                  Read our documents:{" "}
                  {d.annual_report && <a href={d.annual_report} target="_blank" rel="noopener noreferrer" className="link mr-3">Annual report</a>}
                  {d.audit_report && <a href={d.audit_report} target="_blank" rel="noopener noreferrer" className="link mr-3">Audit report</a>}
                  {publications.length > 0 && <Link to="/publications" className="link">Publications</Link>}
                </p>
              </li>
            )}
          </ul>
          {list.length > 0 && (
            <div className="mt-14 max-w-2xl">
              <h3 className="text-2xl text-primary">Recent donations</h3>
              <table className="mt-4 w-full bg-white text-left ring-1 ring-border">
                <thead><tr className="border-b"><th scope="col" className="px-4 py-3">Donated by</th><th scope="col" className="px-4 py-3 text-right">Amount</th></tr></thead>
                <tbody>
                  {list.map((x) => <tr key={x.id} className="border-b"><td className="px-4 py-3">{x.name || "Anonymous"}</td><td className="px-4 py-3 text-right tabular-nums">{formatAmount(Number(x.amount))}</td></tr>)}
                </tbody>
                <tfoot><tr className="font-bold text-primary"><th scope="row" className="px-4 py-3">Total</th><td className="px-4 py-3 text-right tabular-nums">{formatAmount(list.reduce((s, x) => s + Number(x.amount), 0))}</td></tr></tfoot>
              </table>
            </div>
          )}
        </div>
      </section>
    </>
  );
};

export default Donate;
