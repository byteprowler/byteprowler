import { useId, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { Button } from "./Controls";
import styles from "@/styles/controls.module.css";

type DisclosureProps = Omit<ComponentPropsWithoutRef<"details">, "title"> & { title: ReactNode };

// The browser owns open, keyboard activation and exclusive name groups.
export function NativeDisclosure({ title, children, className, summaryProps, ...props }: DisclosureProps & {
  summaryProps?: ComponentPropsWithoutRef<"summary"> & { "data-variant"?: string };
}) {
  return <details {...props} className={`${styles.fold} ${className ?? ""}`}>
    <summary {...summaryProps}>{title}</summary>
    <div className={styles.foldBody}>{children}</div>
  </details>;
}

export function Accordion({ className, ...props }: DisclosureProps) {
  return <NativeDisclosure {...props} className={`${styles.disclosure} ${className ?? ""}`} />;
}

export function Tabs({ label, entries }: { label: string; entries: readonly { label: string; content: ReactNode }[] }) {
  const id = useId();
  const [active, setActive] = useState(0);
  return <div className={styles.tabs}>
    <div role="tablist" aria-label={label}>
      {entries.map((entry, index) => <Button key={entry.label} role="tab" variant="text" id={`${id}-tab-${index}`}
        aria-selected={index === active} aria-controls={`${id}-panel-${index}`} tabIndex={index === active ? 0 : -1}
        onClick={() => setActive(index)} onKeyDown={event => {
          const last = entries.length - 1;
          const next = event.key === "ArrowRight" ? (index + 1) % entries.length : event.key === "ArrowLeft"
            ? (index + last) % entries.length : event.key === "Home" ? 0 : event.key === "End" ? last : undefined;
          if (next === undefined) return;
          event.preventDefault();
          setActive(next);
          document.getElementById(`${id}-tab-${next}`)?.focus();
        }}>{entry.label}</Button>)}
    </div>
    {entries.map((entry, index) => <div key={entry.label} role="tabpanel" id={`${id}-panel-${index}`}
      aria-labelledby={`${id}-tab-${index}`} tabIndex={0} hidden={index !== active}>{entry.content}</div>)}
  </div>;
}
