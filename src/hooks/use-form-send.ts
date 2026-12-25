import { useState, type FormEvent } from "react";
import type { Status } from "@/components/FormStatus";
import { errorText } from "@/lib/api";

/**
 * Shared behaviour of all public forms: one request at a time, a clear
 * result message, and the form is emptied only after it was really saved.
 */
export function useFormSend(send: (data: FormData) => Promise<unknown>, thanks: string) {
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<Status | null>(null);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setSending(true);
    setStatus(null);
    try {
      await send(new FormData(form));
      form.reset();
      setStatus({ ok: true, text: thanks });
      return true;
    } catch (err) {
      setStatus({ ok: false, text: errorText(err) });
      return false;
    } finally {
      setSending(false);
    }
  };
  return { sending, status, setStatus, onSubmit };
}
