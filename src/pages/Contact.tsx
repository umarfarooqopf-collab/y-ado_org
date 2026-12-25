import PageHeader from "@/components/PageHeader";
import { BotTrap, FormStatus } from "@/components/FormStatus";
import { TextArea, TextField } from "@/components/Field";
import { useFormSend } from "@/hooks/use-form-send";
import { apiPost } from "@/lib/api";
import { useSettings, useTitle } from "@/lib/site";

const Contact = () => {
  useTitle("Contact us");
  const { contact } = useSettings();
  const { sending, status, onSubmit } = useFormSend(
    (d) => apiPost("contact.php", Object.fromEntries(d)),
    "Your message was sent. We will reply by email.",
  );
  return (
    <>
      <PageHeader title="Contact us" text="Questions about our programs, ideas for working together, or help with volunteering: write to us." />
      <section className="section wrap grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
        <address className="space-y-8 text-lg not-italic">
          {contact.email && <div><h2 className="text-2xl text-primary">Email</h2><a href={`mailto:${contact.email}`} className="link mt-1 inline-block">{contact.email}</a></div>}
          {contact.phone && <div><h2 className="text-2xl text-primary">Phone</h2><a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="link mt-1 inline-block">{contact.phone}</a></div>}
          {contact.address && (
            <div>
              <h2 className="text-2xl text-primary">Office</h2>
              <p className="mt-1">{contact.address}</p>
              {contact.map_url && <a href={contact.map_url} target="_blank" rel="noopener noreferrer" className="link mt-2 inline-block">Open in Google Maps</a>}
            </div>
          )}
        </address>
        <form onSubmit={onSubmit} className="relative space-y-5">
          <h2 className="text-3xl text-primary">Send a message</h2>
          <BotTrap />
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="Your name" name="name" required maxLength={255} autoComplete="name" />
            <TextField label="Email" name="email" type="email" required maxLength={255} autoComplete="email" />
          </div>
          <TextField label="Subject" name="subject" required maxLength={500} />
          <TextArea label="Message" name="message" required rows={6} maxLength={10000} />
          <FormStatus status={status} />
          <button type="submit" disabled={sending} className="btn-green w-full sm:w-auto">{sending ? "Sending…" : "Send message"}</button>
        </form>
      </section>
    </>
  );
};

export default Contact;
