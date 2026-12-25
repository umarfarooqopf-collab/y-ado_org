import { useState, type FormEvent } from "react";
import { FormStatus, type Status } from "@/components/FormStatus";
import { TextField } from "@/components/Field";
import { apiPost, errorText } from "@/lib/api";

const AdminLogin = ({ onLogin }: { onLogin: (email: string) => void }) => {
  const [status, setStatus] = useState<Status | null>(null);
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    setBusy(true);
    setStatus(null);
    try {
      const r = await apiPost<{ admin: { email: string } }>("admin.php", { action: "login", email: d.get("email"), password: d.get("password") });
      onLogin(r.admin.email);
    } catch (err) {
      setStatus({ ok: false, text: errorText(err) });
      setBusy(false);
    }
  };
  return (
    <main className="flex min-h-screen items-center justify-center bg-secondary p-4">
      <form onSubmit={submit} className="w-full max-w-md space-y-5 rounded-lg bg-white p-7 ring-1 ring-border sm:p-9">
        <img src="/logo.png" alt="YADO" width={228} height={201} className="h-20 w-auto" />
        <h1 className="text-3xl text-primary">Admin login</h1>
        <TextField label="Email" name="email" type="email" required autoComplete="username" />
        <TextField label="Password" name="password" type="password" required autoComplete="current-password" />
        <FormStatus status={status} />
        <button type="submit" disabled={busy} className="btn-green w-full">{busy ? "Logging in…" : "Log in"}</button>
        <p><a href="/" className="link">Back to the website</a></p>
      </form>
    </main>
  );
};

export default AdminLogin;
