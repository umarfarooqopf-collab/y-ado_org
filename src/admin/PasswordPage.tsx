import { useFormSend } from "@/hooks/use-form-send";
import { FormStatus } from "@/components/FormStatus";
import { TextField } from "@/components/Field";
import { admin } from "./api";
import { PageTitle } from "./ui";

const PasswordPage = () => {
  const { sending, status, onSubmit } = useFormSend(async (d) => {
    if (d.get("new_password") !== d.get("repeat")) throw new Error("The two new passwords are not the same.");
    await admin("change_password", { current_password: d.get("current_password"), new_password: d.get("new_password") });
  }, "Your password was changed. Other devices were logged out.");
  return (
    <>
      <PageTitle title="Change password" />
      <form onSubmit={onSubmit} className="max-w-md space-y-5 rounded-lg bg-white p-6 ring-1 ring-border">
        <TextField label="Current password" name="current_password" type="password" required autoComplete="current-password" />
        <TextField label="New password" name="new_password" type="password" required minLength={10} autoComplete="new-password" hint="At least 10 characters." />
        <TextField label="New password again" name="repeat" type="password" required minLength={10} autoComplete="new-password" />
        <FormStatus status={status} />
        <button type="submit" disabled={sending} className="btn-green">{sending ? "Saving…" : "Change password"}</button>
      </form>
    </>
  );
};

export default PasswordPage;
