import { useState, type FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import { FormStatus, type Status } from "@/components/FormStatus";
import { TextField } from "@/components/Field";
import { useVolunteerAuth } from "@/contexts/VolunteerAuthContext";
import { useTitle } from "@/lib/site";

const VolunteerLogin = () => {
  useTitle("Volunteer login");
  const { login, volunteer, loading } = useVolunteerAuth();
  const [status, setStatus] = useState<Status | null>(null);
  const [busy, setBusy] = useState(false);
  if (loading) return <div className="min-h-[60vh]" aria-busy="true" />;
  if (volunteer) return <Navigate to="/volunteer/dashboard" replace />;

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    setBusy(true);
    setStatus(null);
    const r = await login(String(d.get("email")), String(d.get("password")));
    if (!r.success) setStatus({ ok: false, text: r.error ?? "Login failed." });
    setBusy(false);
  };
  return (
    <form onSubmit={submit} className="wrap !max-w-md space-y-5 py-16 md:py-24">
      <h1 className="text-4xl text-primary">Volunteer login</h1>
      <TextField label="Email" name="email" type="email" required autoComplete="username" />
      <TextField label="Password" name="password" type="password" required autoComplete="current-password" />
      <FormStatus status={status} />
      <button type="submit" disabled={busy} className="btn-green w-full">{busy ? "Logging in…" : "Log in"}</button>
      <p>Accounts are created by YADO after an application is approved. <Link to="/volunteer/register" className="link">Apply to volunteer</Link></p>
    </form>
  );
};

export default VolunteerLogin;
