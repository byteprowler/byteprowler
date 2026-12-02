import { useEffect, useId, useRef, useState, type KeyboardEvent, type Ref } from "react";
import { Field, Input } from "./Controls";
import styles from "@/styles/selection.module.css";

export type Option = { value: string; label: string; disabled?: boolean; group?: string };
type Props = { label: string; options: readonly Option[]; value: string; onChange: (value: string) => void; disabled?: boolean };
type Search = { query: string; setQuery: (value: string) => void; inputRef?: Ref<HTMLInputElement>; placeholder?: string; prefiltered?: boolean };
const normalize = (value: string) => value.trim().toLocaleLowerCase();

export function Select(props: Props) { return <Selection {...props} />; }
export function Combobox(props: Props & Search) { return <Selection {...props} search={props} />; }

function Selection({ label, options, value, onChange, disabled, search }: Props & { search?: Search }) {
  const list = useId();
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const anchor = useRef<HTMLElement | null>(null);
  const typeahead = useRef({ text: "", at: 0 });
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState<string>();
  const matches = search && !search.prefiltered ? options.filter(option => normalize(option.label).includes(normalize(search.query))) : options;
  const groups = [...new Set(matches.map(item => item.group))];
  const ordered = groups.flatMap(group => matches.filter(item => item.group === group));
  const enabled = ordered.filter(item => !item.disabled);
  const active = enabled.find(item => item.value === highlight);
  const selected = options.find(item => item.value === value);
  const optionId = (option: Option) => `${list}-${encodeURIComponent(option.value)}`;

  useEffect(() => {
    if (!open) return;
    const target = anchor.current;
    const popup = panel.current;
    if (!target || !popup) return;
    function position() {
      const box = target!.getBoundingClientRect();
      const viewport = window.visualViewport;
      const top = viewport?.offsetTop ?? 0;
      const bottom = top + (viewport?.height ?? innerHeight);
      const width = viewport?.width ?? document.documentElement.clientWidth;
      const below = bottom - box.bottom - 12;
      const above = box.top - top - 12;
      const flip = below < 236 && above > below;
      const maxHeight = Math.max(44, Math.min(330, flip ? above : below));
      popup!.style.setProperty("--panel-width", `${Math.min(Math.max(box.width, 250), width - 24)}px`);
      popup!.style.setProperty("--panel-left", `${Math.max(12, Math.min(box.left, width - Math.max(box.width, 250) - 12))}px`);
      popup!.style.setProperty("--panel-height", `${maxHeight}px`);
      popup!.style.setProperty("--panel-top", flip ? "auto" : `${box.bottom + 6}px`);
      popup!.style.setProperty("--panel-bottom", flip ? `${innerHeight - box.top + 6}px` : "auto");
      popup!.dataset.side = flip ? "above" : "below";
    }
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    }
    position();
    document.addEventListener("pointerdown", outside);
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, true);
    window.visualViewport?.addEventListener("resize", position);
    return () => {
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position, true);
      window.visualViewport?.removeEventListener("resize", position);
    };
  }, [open]);

  useEffect(() => {
    if (!open || !active || !panel.current) return;
    const item = document.getElementById(`${list}-${encodeURIComponent(active.value)}`);
    if (!item) return;
    const bounds = panel.current.getBoundingClientRect();
    const row = item.getBoundingClientRect();
    if (row.bottom > bounds.bottom) panel.current.scrollTop += row.bottom - bounds.bottom;
    else if (row.top < bounds.top) panel.current.scrollTop -= bounds.top - row.top;
  }, [open, highlight, active, list]);

  function reveal(end = false) {
    setOpen(true);
    setHighlight(enabled.find(item => item.value === value)?.value ?? (end ? enabled.at(-1)?.value : enabled[0]?.value));
  }

  function choose(option: Option) {
    if (option.disabled) return;
    setOpen(false);
    if (search) search.setQuery(option.label);
    onChange(option.value);
    anchor.current?.focus();
  }

  function key(event: KeyboardEvent<HTMLElement>) {
    if (disabled) return;
    if (event.key === "Tab") { setOpen(false); return; }
    if (event.key === "Escape" && open) {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp" || (!search && (event.key === "Home" || event.key === "End"))) {
      event.preventDefault();
      if (!open) { reveal(event.key === "ArrowUp" || event.key === "End"); return; }
      const index = enabled.findIndex(item => item.value === highlight);
      const next = event.key === "Home" ? 0 : event.key === "End" ? enabled.length - 1
        : event.key === "ArrowDown" ? Math.min(index + 1, enabled.length - 1) : index < 0 ? enabled.length - 1 : Math.max(0, index - 1);
      setHighlight(enabled[next]?.value);
      return;
    }
    if (event.key === "Enter" || (!search && event.key === " ")) {
      if (search && !open) return;
      event.preventDefault();
      if (!open) reveal(); else if (active) choose(active);
      return;
    }
    if (!search && event.key.length === 1 && !event.altKey && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      const now = event.timeStamp;
      const letter = normalize(event.key);
      const previous = now - typeahead.current.at < 650 ? typeahead.current.text : "";
      const phrase = previous === letter ? letter : previous + letter;
      typeahead.current = { text: phrase, at: now };
      const index = enabled.findIndex(item => item.value === (open ? highlight : value));
      const candidates = phrase.length > 1 ? enabled : [...enabled.slice(index + 1), ...enabled.slice(0, index + 1)];
      const match = candidates.find(item => normalize(item.label).startsWith(phrase));
      if (match) { setOpen(true); setHighlight(match.value); }
    }
  }

  const attributes = {
    role: "combobox", "aria-expanded": open, "aria-controls": list, "aria-haspopup": "listbox" as const,
    "aria-activedescendant": open && active ? optionId(active) : undefined,
    onKeyDown: key, disabled,
  };
  const renderRow = (option: Option) => <div key={option.value} id={optionId(option)} role="option"
    aria-selected={option.value === value} aria-disabled={option.disabled || undefined}
    data-active={option.value === active?.value} className={styles.option}
    onPointerMove={event => { if (event.pointerType === "mouse" && !option.disabled) setHighlight(option.value); }}
    onMouseDown={event => event.preventDefault()} onClick={() => choose(option)}>
    <span>{option.label}</span><span aria-hidden="true">{option.value === value ? "✓" : "·"}</span>
  </div>;

  return <div ref={root} className={styles.host} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
    <Field label={label}>{({ id }) => search ? <div className={styles.searchFrame}>
      <Input {...attributes} id={id} type="text" aria-autocomplete="list" autoComplete="off" placeholder={search.placeholder} value={search.query}
        ref={node => {
          anchor.current = node;
          if (typeof search.inputRef === "function") search.inputRef(node);
          else if (search.inputRef) search.inputRef.current = node;
        }}
        onClick={() => { if (!open) reveal(); }}
        onChange={event => { search.setQuery(event.target.value); setHighlight(undefined); setOpen(true); }} />
      {search.query && <button type="button" aria-label={`Clear ${label.toLowerCase()}`} className={styles.clear}
        onClick={() => { search.setQuery(""); setHighlight(undefined); setOpen(true); anchor.current?.focus(); }}>×</button>}
    </div> : <button {...attributes} id={id} type="button" className={styles.trigger}
      ref={node => { anchor.current = node; }} onClick={() => { if (open) setOpen(false); else reveal(); }}>
      <span>{selected?.label ?? "Choose…"}</span><span aria-hidden="true" className={styles.chevron} />
    </button>}</Field>
    <div ref={panel} id={list} role="listbox" aria-label={`${label} options`} aria-hidden={!open} data-open={open} className={styles.panel}>
      {groups.map(group => group ? <div role="group" aria-label={group} key={group}>
        <div className={styles.group} aria-hidden="true">{group}</div>{ordered.filter(item => item.group === group).map(renderRow)}
      </div> : ordered.filter(item => !item.group).map(renderRow))}
      {!matches.length && <div className={styles.empty} role="status">No options match.</div>}
    </div>
  </div>;
}
