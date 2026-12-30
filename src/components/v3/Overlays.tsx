import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode, type Ref } from "react";
import { Button } from "./Controls";
import { NativeDisclosure } from "./Disclosure";
import styles from "@/styles/controls.module.css";

export function Modal({ open, onClose, title, labelledBy, describedBy, children, variant = "dialog", contentRef, className, palette, lockScroll = true }: {
  open: boolean; onClose: () => void; title?: string; labelledBy?: string; describedBy?: string; children: ReactNode;
  variant?: "dialog" | "drawer" | "confirm"; contentRef?: Ref<HTMLDivElement>; className?: string; palette?: "paper" | "ink" | "clay"; lockScroll?: boolean;
}) {
  const id = useId();
  const ref = useRef<HTMLDialogElement>(null);
  const closeTimer = useRef<number>(0);
  function dismiss() {
    const dialog = ref.current;
    if (!dialog || matchMedia("(prefers-reduced-motion: reduce)").matches) { onClose(); return; }
    if (closeTimer.current) return;
    dialog.dataset.closing = "true";
    const delay = parseFloat(getComputedStyle(dialog).getPropertyValue("--bp-response")) || 150;
    closeTimer.current = window.setTimeout(() => { closeTimer.current = 0; onClose(); }, delay);
  }
  useEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog || typeof dialog.showModal !== "function") return;
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    dialog.showModal();
    if (lockScroll) document.body.style.overflow = "hidden";
    return () => {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = 0;
      if (dialog.open) dialog.close();
      if (lockScroll) document.body.style.overflow = overflow;
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true });
    };
  }, [open, lockScroll]);

  return open ? <dialog ref={ref} className={`${styles.modal} ${className ?? ""}`} data-variant={variant}
    role={variant === "confirm" ? "alertdialog" : undefined} data-control-palette={palette}
    aria-modal="true" aria-labelledby={labelledBy ?? id} aria-describedby={describedBy}
    onCancel={event => { event.preventDefault(); dismiss(); }}
    onClick={event => { if (event.target === event.currentTarget) dismiss(); }}>
    <div className={styles.modalBody} ref={contentRef}>
      {title && <div className={styles.modalTitle}><h2 id={id}>{title}</h2><Button variant="icon" aria-label="Close" onClick={dismiss}>×</Button></div>}
      {children}
    </div>
  </dialog> : null;
}

const subscribePopoverSupport = () => () => {};
const supportsPopover = () => typeof HTMLElement !== "undefined" && typeof HTMLElement.prototype.showPopover === "function";
const serverPopoverSupport = () => false;

export function Popover({ label, children }: { label: string; children: ReactNode }) {
  const id = useId();
  const nativePopover = useSyncExternalStore(subscribePopoverSupport, supportsPopover, serverPopoverSupport);
  if (!nativePopover) return <NativeDisclosure className={styles.popoverHost} title={label}
    summaryProps={{ className: styles.button, "data-variant": "secondary" }}>
    <div className={styles.popover} role="group" aria-label={label}>{children}</div>
  </NativeDisclosure>;
  return <div className={styles.popoverHost}>
    <Button popoverTarget={id}>{label}</Button>
    <div id={id} popover="auto" className={styles.popover} role="group" aria-label={label}>
      {children}
      <Button variant="text" popoverTarget={id} popoverTargetAction="hide">Close</Button>
    </div>
  </div>;
}

export function Tooltip({ label, text }: { label: string; text: string }) {
  const id = useId();
  const [dismissed, setDismissed] = useState(false);
  return <div className={styles.tooltip} data-dismissed={dismissed} onPointerEnter={() => setDismissed(false)}>
    <Button variant="icon" aria-label={label} aria-describedby={id} onFocus={() => setDismissed(false)}
      onClick={() => setDismissed(false)} onKeyDown={event => { if (event.key === "Escape") setDismissed(true); }}>?</Button>
    <span role="tooltip" id={id}>{text}</span>
  </div>;
}
