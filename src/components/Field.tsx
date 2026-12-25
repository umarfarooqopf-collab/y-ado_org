import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";
import { useId } from "react";
import { cn } from "@/lib/utils";

const box = "w-full rounded-lg border border-input bg-white px-4 text-foreground placeholder:text-muted-foreground/70";

const Label = ({ id, label, required, hint }: { id: string; label: string; required?: boolean; hint?: ReactNode }) => (
  <label htmlFor={id} className="mb-1.5 block font-semibold">
    {label} {!required && <span className="font-normal text-muted-foreground">(optional)</span>}
    {hint && <span className="block text-base font-normal text-muted-foreground">{hint}</span>}
  </label>
);

type InputProps = InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: ReactNode };
export const TextField = ({ label, hint, className, ...p }: InputProps) => {
  const id = useId();
  return (
    <div className={className}>
      <Label id={id} label={label} required={p.required} hint={hint} />
      <input id={id} {...p} className={cn(box, p.type === "file" ? "py-3 file:mr-4 file:rounded file:border-0 file:bg-secondary file:px-3 file:py-1.5 file:font-semibold file:text-primary" : "h-12")} />
    </div>
  );
};

type AreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; hint?: ReactNode };
export const TextArea = ({ label, hint, className, ...p }: AreaProps) => {
  const id = useId();
  return (
    <div className={className}>
      <Label id={id} label={label} required={p.required} hint={hint} />
      <textarea id={id} rows={5} {...p} className={cn(box, "py-3")} />
    </div>
  );
};
