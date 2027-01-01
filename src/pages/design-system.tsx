import { Combobox, Select } from "@/components/v3/Selection";
import { useState } from "react";
import type { GetServerSideProps } from "next";
import SEO from "@/components/seo/SEO";
import { ActionLink, Button, Choice, ChoiceGroup, Feedback, Field, Input, Notification, Range, Textarea } from "@/components/v3/Controls";
import { Accordion, Tabs } from "@/components/v3/Disclosure";
import { Modal, Popover, Tooltip } from "@/components/v3/Overlays";
import styles from "@/styles/showcase.module.css";

const options = [
  { value: "paper", label: "Paper", group: "Editorial" },
  { value: "ink", label: "Ink", group: "Editorial" },
  { value: "clay", label: "Clay", group: "Studio" },
  { value: "foil", label: "Foil", group: "Studio", disabled: true },
];

export const getServerSideProps: GetServerSideProps = async () => process.env.NODE_ENV === "development"
  ? { props: {} } : { notFound: true };

export default function DesignSystem() {
  const [palette, setPalette] = useState("paper");
  const [overlay, setOverlay] = useState<"dialog" | "drawer" | "confirm" | null>(null);
  const [amount, setAmount] = useState(3);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("paper");
  const [invalid, setInvalid] = useState(false);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState(false);
  return <>
    <SEO title="Component specimens | ByteProwler" description="Development-only component specimens." noindex />
    <main className={styles.showcase} data-control-palette={palette}>
      <header className={styles.header}><p>BYTEPROWLER / DEVELOPMENT</p><h1>Component<br />specimens.</h1>
        <Select label="Chapter palette" options={options.slice(0,3)} value={palette} onChange={setPalette} />
      </header>
      <section aria-labelledby="actions-title">
        <h2 id="actions-title">Actions</h2>
        <div className={styles.line}>
          <Button variant="primary" onClick={() => setNotice(true)}>Post sample</Button>
          <Button onClick={() => setPending(!pending)}>{pending ? "Clear loading" : "Show loading"}</Button>
          <Button pending={pending}>{pending ? "Loading sample" : "Ready"}</Button>
          <Button disabled>Disabled</Button>
          <Button variant="subtle" onClick={() => setNotice(false)}>Clear notice</Button>
          <Button variant="destructive" onClick={() => setOverlay("confirm")}>Discard sample</Button>
          <ActionLink href="#overlays-title">Overlay specimens ↓</ActionLink>
        </div>
        {notice && <Notification dismiss={() => setNotice(false)}>Sample posted.</Notification>}
      </section>
      <section aria-labelledby="fields-title">
        <h2 id="fields-title">Fields and selections</h2>
        <div className={styles.grid}>
          <div className={styles.stack}>
            <Field label="Sample email" hint="Use a fictional address." error={invalid ? "Enter a valid address." : undefined} required>{({ id, describedBy, invalid }) =>
              <Input id={id} type="email" required aria-invalid={invalid || undefined} aria-describedby={describedBy} placeholder="sample@example.test" />}</Field>
            <Field label="Sample note">{({ id }) => <Textarea id={id} rows={3} />}</Field>
            <Field label="Batch number" valid>{({ id }) => <Input id={id} type="number" min={1} defaultValue={3} />}</Field>
            <Field label="Reference copy">{({ id }) => <Input id={id} value="Specimen III" readOnly />}</Field>
            <Button onClick={() => setInvalid(!invalid)}>Toggle validation</Button>
          </div>
          <Combobox label="Searchable selection" options={options} value={selected} onChange={setSelected} query={query} setQuery={setQuery} />
          <div className={styles.stack}>
            <ChoiceGroup label="Sample preferences">
              <Choice kind="switch" label="Analytics sample" description="This fixture starts off." />
              <Choice kind="switch" label="Replay sample" />
              <Choice label="Include notes" defaultChecked />
              <Choice label="Locked selection" disabled />
            </ChoiceGroup>
            <ChoiceGroup label="Print size"><Choice kind="radio" label="Small" name="size" defaultChecked /><Choice kind="radio" label="Large" name="size" /></ChoiceGroup>
            <Range label="Impression count" min={1} max={9} step={1} value={amount} onChange={setAmount} />
          </div>
        </div>
      </section>
      <section aria-labelledby="overlays-title">
        <h2 id="overlays-title">Overlays and reading</h2>
        <div className={styles.line}>
          <Button onClick={() => setOverlay("dialog")}>Open dialog</Button>
          <Button onClick={() => setOverlay("drawer")}>Open drawer</Button>
          <Popover label="Sample actions"><Button onClick={() => setNotice(true)}>Post from actions</Button></Popover>
          <Tooltip label="Specimen help" text="All examples use local fixture values." />
        </div>
        <div className={styles.grid}>
          <Tabs label="Paper notes" entries={[{ label: "Stock", content: "Uncoated paper." }, { label: "Pigment", content: "A solid layer of ink." }]} />
          <Accordion title="Show construction notes">Start with a native control and add a layer of feedback.</Accordion>
          <div className={styles.stack}><Feedback tone="warning">This is a warning specimen.</Feedback><Feedback tone="loading">Loading a local sample…</Feedback><Feedback tone="empty">No samples match.</Feedback><Feedback tone="unavailable">The sample source is unavailable.</Feedback></div>
        </div>
      </section>
      <Modal open={Boolean(overlay)} variant={overlay ?? "dialog"} title={overlay === "confirm" ? "Discard this sample?" : overlay === "drawer" ? "Sample drawer" : "Sample dialog"}
        onClose={() => setOverlay(null)}>
        <p>These controls use fixture state for this page.</p>
        <Button variant={overlay === "confirm" ? "destructive" : "secondary"} onClick={() => { if (overlay === "confirm") setNotice(false); setOverlay(null); }}>{overlay === "confirm" ? "Discard" : "Done"}</Button>
      </Modal>
    </main>
  </>;
}
