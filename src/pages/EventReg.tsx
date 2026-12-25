import { Link, useSearchParams } from "react-router-dom";
import PageHeader from "@/components/PageHeader";
import { BotTrap, FormStatus } from "@/components/FormStatus";
import { TextField } from "@/components/Field";
import { useFormSend } from "@/hooks/use-form-send";
import { apiPost } from "@/lib/api";
import { formatDate, useEvents, useTitle } from "@/lib/site";

const EventReg = () => {
  useTitle("Event registration");
  const [params] = useSearchParams();
  const open = useEvents().upcoming.filter((e) => e.registration);
  const chosen = open.find((e) => String(e.id) === params.get("event")) ?? (open.length === 1 ? open[0] : undefined);
  const { sending, status, onSubmit } = useFormSend(
    (d) => apiPost("event_reg.php", Object.fromEntries(d)),
    "Your registration was sent. We will contact you by email.",
  );

  if (!open.length) {
    return (
      <>
        <PageHeader title="Event registration" />
        <section className="section wrap">
          <h2 className="h-section">No event is open for registration right now</h2>
          <p className="mt-4 max-w-prose text-lg">New events are announced on the projects and events page. You can also ask us about the next one.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/events" className="btn-green">See projects and events</Link>
            <Link to="/contact" className="btn-line">Contact us</Link>
          </div>
        </section>
      </>
    );
  }
  return (
    <>
      <PageHeader title="Event registration" text="Reserve your place. We will contact you by email." />
      <form onSubmit={onSubmit} className="section wrap relative !max-w-3xl space-y-5">
        <BotTrap />
        <label className="block">
          <span className="mb-1.5 block font-semibold">Event</span>
          <select name="event_name" required defaultValue={chosen?.title ?? ""} className="h-12 w-full rounded-lg border border-input bg-white px-3">
            <option value="" disabled>Choose an event</option>
            {open.map((e) => <option key={e.id} value={e.title}>{e.title}, {formatDate(e.event_date)}</option>)}
          </select>
        </label>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Full name" name="full_name" required maxLength={255} autoComplete="name" />
          <TextField label="Phone" name="phone" type="tel" required maxLength={30} autoComplete="tel" />
          <TextField label="Email" name="email" type="email" required maxLength={255} autoComplete="email" />
          <TextField label="City and district" name="address" maxLength={500} />
          <TextField label="College or university" name="current_college" maxLength={255} />
          <TextField label="Date of birth" name="date_of_birth" type="date" />
          <TextField label="CNIC" name="cnic" maxLength={20} inputMode="numeric" className="sm:col-span-2" hint="Only seen by YADO staff." />
        </div>
        <label className="flex items-start gap-3">
          <input type="checkbox" name="agree" value="1" required className="mt-1 h-5 w-5 accent-[#014421]" />
          <span>I agree that YADO may use these details to organize this event.</span>
        </label>
        <FormStatus status={status} />
        <button type="submit" disabled={sending} className="btn-green w-full sm:w-auto">{sending ? "Sending…" : "Register"}</button>
      </form>
    </>
  );
};

export default EventReg;
