import { Combobox, Select } from "@/components/v3/Selection";
import { Button, Feedback } from "@/components/v3/Controls";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import IdentityFrame from "@/components/layout/IdentityFrame";
import SEO from "@/components/seo/SEO";
import { isCategoryMatch, normalizeCategory, techCategories, techStack, type TechCategoryId, type TechStatus } from "@/lib/content/techStack";
import { projects } from "@/lib/projects";
import styles from "@/styles/identity.module.css";

const categoryLabels: Record<ReturnType<typeof normalizeCategory> | "ALL_SYSTEMS", string> = {
  ALL_SYSTEMS: "All tools", FRONTEND_CORE: "Foundations", FRAMEWORKS: "Frameworks",
  STYLING_AND_MOTION: "Styling and motion", THREE_AND_WEBGL: "3D & WEBGL", BACKEND_AND_DATA: "Backend and data",
  SCRIPTING: "Scripting", DEVELOPMENT_TOOLS: "Development tools",
};
const statuses = ["ALL", "CORE", "ACTIVE", "LEARNING"] as const;
const normalizeTool = (name: string) => name.toLowerCase().replace(/\s+/g, "");

export default function TechArsenalPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<TechCategoryId>("ALL_SYSTEMS");
  const [status, setStatus] = useState<TechStatus | "ALL">("ALL");
  const selection = typeof router.query.tool === "string" ? router.query.tool : techStack[0].name;
  const searchRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLElement>(null);

  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey || (event.target instanceof HTMLElement && event.target.closest("input, select, textarea, [contenteditable]"))) return;
      event.preventDefault();
      searchRef.current?.focus();
    }
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);

  const filtered = techStack.filter(tool => {
    const group = normalizeCategory(tool.category);
    const searchable = [tool.name, tool.description, group, categoryLabels[group], tool.status, tool.nodeId, ...(tool.highlights ?? [])].join(" ").toLowerCase();
    return isCategoryMatch(tool.category, category) && (status === "ALL" || status === tool.status) && searchable.includes(query.toLowerCase().trim());
  });
  const chooseTool = (name: string, focusDetails = true) => {
    void router.replace({ pathname: "/tech-arsenal", query: { tool: name } }, undefined, { shallow: true, scroll: false })
      .then(changed => { if (changed && focusDetails) resultRef.current?.focus(); });
  };
  const tool = filtered.find(item => item.name === selection) ?? filtered[0];
  const usage = tool ? projects.filter(project => project.stack.some(name => normalizeTool(name) === normalizeTool(tool.name))) : [];
  const companions = tool ? [...new Set(usage.flatMap(project => project.stack).filter(name => normalizeTool(name) !== normalizeTool(tool.name)))] : [];
  const reset = () => {
    setQuery("");
    setCategory("ALL_SYSTEMS");
    setStatus("ALL");
    void router.replace("/tech-arsenal", undefined, { shallow: true, scroll: false });
  };

  return <>
    <SEO title="Tool Atlas | ByteProwler" description="Explore the tools Joshua Ogo uses, from frontend foundations to motion, APIs and data." url="/tech-arsenal" />
    <IdentityFrame>
      <section className={styles.atlas} aria-labelledby="atlas-title">
        <header className={styles.atlasHeader}>
          <p className={styles.eyebrow}>Capabilities</p>
          <h1 id="atlas-title" data-editorial="parts"><span data-line=""><span data-word="">Tool</span></span><br /><span data-line=""><span data-word="">atlas<span aria-hidden="true">.</span></span></span></h1>
          <p>Follow a tool into the projects where it appears and see what it works alongside.</p>
        </header>
        <div className={styles.filters}>
          <Combobox label="Find a tool" inputRef={searchRef} placeholder="e.g. React" query={query} setQuery={setQuery}
            value={selection} prefiltered options={filtered.map(item => ({ value: item.name, label: item.name }))}
            onChange={name => chooseTool(name, false)} />
          <Select label="Category" value={category} onChange={value => setCategory(value as TechCategoryId)}
            options={techCategories.map(entry => ({ value: entry.id, label: categoryLabels[entry.id === "ALL_SYSTEMS" ? entry.id : normalizeCategory(entry.id)] }))} />
          <Select label="Status" value={status} onChange={value => setStatus(value as TechStatus | "ALL")}
            options={statuses.map(value => ({ value, label: value === "ALL" ? "All statuses" : value[0] + value.slice(1).toLowerCase() }))} />
          <Button onClick={reset}>Reset</Button>
        </div>
        <div className={styles.atlasGrid}>
          <div className={styles.toolIndex}>
            <p className={styles.eyebrow} aria-live="polite">{filtered.length} {filtered.length === 1 ? "tool" : "tools"}</p>
            {techCategories.filter(entry => entry.id !== "ALL_SYSTEMS").map(entry => {
              const members = filtered.filter(item => isCategoryMatch(item.category, entry.id));
              if (!members.length) return null;
              return <section key={entry.id} className={styles.toolGroup} aria-label={categoryLabels[normalizeCategory(entry.id)]}>
                <h2>{categoryLabels[normalizeCategory(entry.id)]}</h2>
                <ul>{members.map(item => <li key={item.name}><button type="button" aria-pressed={item === tool} aria-controls="tool-inspector" onClick={() => chooseTool(item.name)}>{item.name} <span aria-hidden="true">↗</span></button></li>)}</ul>
              </section>;
            })}
          </div>
          <section id="tool-inspector" tabIndex={-1} ref={resultRef} className={styles.inspector} aria-label="Tool details">
            {tool ? <div key={tool.name} className={styles.toolLeaf}>
              <p className={styles.eyebrow}>{categoryLabels[normalizeCategory(tool.category)]} / {tool.status}</p>
              <h2>{tool.name}</h2>
              <p>{tool.description}</p>
              {!!tool.highlights?.length && <p>{tool.highlights.join(" · ")}</p>}
              {tool.documentationUrl && <a href={tool.documentationUrl}>Documentation ↗</a>}
              <div className={styles.toolConnections}>
                <h3>Portfolio projects</h3>
                {usage.length ? <ul>{usage.map(project => <li key={project.slug}><Link href={`/projects/${project.slug}`} data-route-focus={`atlas-project-${project.slug}`}>{project.title} ↗</Link></li>)}</ul> : <p>No project stack currently lists this tool.</p>}
                {!!companions.length && <><h3>Also used in these projects</h3><p>{companions.join(" · ")}</p></>}
              </div>
            </div> : <Feedback tone="empty">No tools match these filters.</Feedback>}
          </section>
        </div>
      </section>
    </IdentityFrame>
  </>;
}
