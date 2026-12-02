import { useId, type ComponentPropsWithRef, type CSSProperties, type ReactNode } from "react";
import styles from "@/styles/controls.module.css";

type ButtonProps = ComponentPropsWithRef<"button"> & {
  variant?: "primary" | "secondary" | "text" | "icon" | "subtle" | "destructive";
  pending?: boolean;
};
export function Button({ variant = "secondary", pending, disabled, className, type = "button", children, ...props }: ButtonProps) {
  return <button {...props} type={type} disabled={disabled || pending} aria-busy={pending || undefined}
    data-variant={variant} className={`${styles.button} ${className ?? ""}`}>
    <span className={styles.buttonLabel}>{children}</span>{pending && <span className={styles.loadingMark} aria-hidden="true" />}
  </button>;
}

export function ActionLink({ className, ...props }: ComponentPropsWithRef<"a">) {
  return <a {...props} className={`${styles.button} ${className ?? ""}`} data-variant="text" />;
}

type FieldParts = { id: string; invalid: boolean; describedBy?: string };
export function Field({ label, hint, error, valid, required, children }: {
  label: string; hint?: string; error?: string; valid?: boolean; required?: boolean; children: (parts: FieldParts) => ReactNode;
}) {
  const id = useId();
  const describedBy = [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ") || undefined;
  return <div className={styles.field} data-valid={valid || undefined}>
    <label htmlFor={id}>{label}{required && <span aria-hidden="true"> *</span>}</label>
    {children({ id, invalid: Boolean(error), describedBy })}
    {hint && <small id={`${id}-hint`}>{hint}</small>}
    {error && <small id={`${id}-error`} className={styles.error}>{error}</small>}
  </div>;
}

export function Input({ className, ...props }: ComponentPropsWithRef<"input">) {
  return <input {...props} className={`${styles.input} ${className ?? ""}`} />;
}
export function Textarea({ className, ...props }: ComponentPropsWithRef<"textarea">) {
  return <textarea {...props} className={`${styles.input} ${className ?? ""}`} />;
}
type ChoiceProps = Omit<ComponentPropsWithRef<"input">, "type" | "role" | "children"> & {
  label: string; description?: string; kind?: "checkbox" | "radio" | "switch";
};
export function Choice({ label, description, kind = "checkbox", className, ...props }: ChoiceProps) {
  const id = useId();
  return <div className={`${styles.choice} ${className ?? ""}`} data-kind={kind}>
    <input {...props} id={id} type={kind === "radio" ? "radio" : "checkbox"} role={kind === "switch" ? "switch" : undefined}
      aria-describedby={description ? `${id}-description` : props["aria-describedby"]} />
    <label htmlFor={id}>{label}</label>
    {description && <small id={`${id}-description`}>{description}</small>}
  </div>;
}
export function ChoiceGroup({ label, children }: { label: string; children: ReactNode }) {
  return <fieldset className={styles.group}><legend>{label}</legend>{children}</fieldset>;
}

export function Range({ label, value, onChange, ...props }: {
  label: string; value: number; onChange: (value: number) => void; min: number; max: number; step?: number; disabled?: boolean;
}) {
  const progress = (value - props.min) / (props.max - props.min || 1) * 100;
  return <Field label={label}>{({ id }) => <div className={styles.rangeLine}><input {...props} className={styles.range} id={id} type="range" value={value}
    style={{ "--range-progress": `${progress}%` } as CSSProperties}
    onChange={event => onChange(event.target.valueAsNumber)} /><output htmlFor={id}>{value}</output></div>}</Field>;
}

export function Feedback({ tone = "info", children, className }: {
  tone?: "info" | "success" | "warning" | "error" | "loading" | "empty" | "unavailable"; children?: ReactNode; className?: string;
}) {
  return <p className={`${styles.feedback} ${className ?? ""}`} role="status" data-tone={tone}>{children && <>
    <span aria-hidden="true">{tone === "success" ? "✓" : tone === "error" || tone === "warning" ? "!" : tone === "loading" ? "…" : "↳"}</span>{children}
  </>}</p>;
}

export function Notification({ children, dismiss }: { children: ReactNode; dismiss: () => void }) {
  return <aside className={styles.notification}><Feedback tone="success">{children}</Feedback>
    <Button variant="icon" aria-label="Dismiss notification" onClick={dismiss}>×</Button>
  </aside>;
}
