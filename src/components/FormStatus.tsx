import { useEffect, useRef } from "react";
import { CircleAlert, CircleCheck } from "lucide-react";

export interface Status { ok: boolean; text: string }

/** Clear message next to the form, announced to screen readers and scrolled into view. */
export const FormStatus = ({ status }: { status: Status | null }) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (status) ref.current?.scrollIntoView({ block: "nearest" });
  }, [status]);
  if (!status) return null;
  const Icon = status.ok ? CircleCheck : CircleAlert;
  return (
    <div
      ref={ref}
      role={status.ok ? "status" : "alert"}
      className={`flex items-start gap-3 rounded-lg p-4 font-medium ${status.ok ? "bg-leaf/10 text-primary" : "bg-accent/10 text-accent"}`}
    >
      <Icon className="mt-0.5 shrink-0" size={22} aria-hidden="true" />
      <p>{status.text}</p>
    </div>
  );
};

/** Hidden field that only bots fill in. The server ignores those messages. */
export const BotTrap = () => (
  <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
    <label>
      Leave this empty
      <input type="text" name="website" tabIndex={-1} autoComplete="off" />
    </label>
  </div>
);
