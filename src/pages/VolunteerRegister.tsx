import { Link } from "react-router-dom";
import PageHeader from "@/components/PageHeader";
import { BotTrap, FormStatus } from "@/components/FormStatus";
import { TextArea, TextField } from "@/components/Field";
import { useFormSend } from "@/hooks/use-form-send";
import { apiPostForm } from "@/lib/api";
import { useTitle } from "@/lib/site";

const VolunteerRegister = () => {
  useTitle("Become a volunteer");
  const { sending, status, onSubmit } = useFormSend(async (d) => {
    const cv = d.get("cv");
    if (cv instanceof File) {
      if (!cv.size) d.delete("cv");
      else if (cv.size > 10 * 1024 * 1024) throw new Error("The CV is too large. The limit is 10 MB.");
    }
    await apiPostForm("volunteer_apply.php", d);
  }, "Your application was sent. Our team will review it and contact you by email.");

  return (
    <>
      <PageHeader title="Become a volunteer" text="Join our work for youth and peaceful communities." />
      <div className="section wrap grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
        <section>
          <h2 className="h-section">Why volunteer</h2>
          <dl className="mt-6 space-y-6 text-lg">
            <div><dt className="font-display text-2xl font-bold text-primary">Make an impact</dt><dd>Contribute directly to youth development and peacebuilding in your community.</dd></div>
            <div><dt className="font-display text-2xl font-bold text-primary">Develop skills</dt><dd>Gain experience in project management, community engagement and leadership.</dd></div>
            <div><dt className="font-display text-2xl font-bold text-primary">Build a network</dt><dd>Meet people who care about the same things and stay connected.</dd></div>
          </dl>
          <p className="mt-8">Already have an account? <Link to="/volunteer/login" className="link">Volunteer login</Link></p>
        </section>
        <form onSubmit={onSubmit} className="relative space-y-5">
          <h2 className="text-3xl text-primary">Volunteer application</h2>
          <BotTrap />
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="Full name" name="name" required maxLength={255} autoComplete="name" />
            <TextField label="Email" name="email" type="email" required maxLength={255} autoComplete="email" />
            <TextField label="Phone" name="phone" type="tel" maxLength={30} autoComplete="tel" />
            <TextField label="City and district" name="address" maxLength={500} />
          </div>
          <TextArea label="Skills and experience" name="skills" rows={3} maxLength={5000} />
          <TextArea label="Why do you want to volunteer with YADO?" name="motivation" required rows={5} maxLength={10000} />
          <TextField label="CV" name="cv" type="file" accept=".pdf,.doc,.docx,.txt,.rtf,.png,.jpg,.jpeg" hint="PDF, Word, text or image, up to 10 MB. Only seen by YADO staff." />
          <FormStatus status={status} />
          <button type="submit" disabled={sending} className="btn-green w-full sm:w-auto">{sending ? "Sending…" : "Send application"}</button>
        </form>
      </div>
    </>
  );
};

export default VolunteerRegister;
