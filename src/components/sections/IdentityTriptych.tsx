import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import styles from "@/styles/triptych.module.css";
import type { mountIdentityScene } from "@/components/identity/identityScene";

const pieces = [
  { name: "Practice", note: "Interaction, motion and frontend architecture", href: "/tech-arsenal", link: "Explore the tool atlas" },
  { name: "Journey", note: "From frontend foundations to fullstack expansion", href: "#roadmap", link: "Read the chapters" },
  { name: "Interests", note: "Anime, listening and activity outside the portfolio", href: "#anime", link: "Open the personal shelf" },
] as const;

export default function IdentityTriptych() {
  const [selected, setSelected] = useState<number | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ReturnType<typeof mountIdentityScene> | null>(null);
  const currentSelection = useRef<number | null>(null);
  const [permitted, setPermitted] = useState(false);
  const [lightweight, setLightweight] = useState(false);
  const [nearby, setNearby] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const enabled = permitted && nearby && !lightweight && !failed;

  useEffect(() => {
    const surface = stage.current;
    if (!surface || typeof IntersectionObserver === "undefined" || typeof ResizeObserver === "undefined") return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: EventTarget & { saveData?: boolean } }).connection;
    function update() {
      setPermitted(!preference.matches && !connection?.saveData && typeof WebGL2RenderingContext !== "undefined");
    }
    update();
    preference.addEventListener("change", update);
    connection?.addEventListener("change", update);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNearby(true);
        observer.disconnect();
      }
    }, { rootMargin: "160px" });
    observer.observe(surface);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", update);
      connection?.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    const target = canvas.current;
    if (!enabled || !target) return;
    let cancelled = false;
    void import("@/components/identity/identityScene").then(({ mountIdentityScene: mount }) => {
      if (cancelled) return;
      const controller = mount(target, index => setSelected(previous => previous === index ? null : index), setReady);
      scene.current = controller;
      controller.select(currentSelection.current);
    }).catch(() => { if (!cancelled) setFailed(true); });
    return () => {
      cancelled = true;
      scene.current?.dispose();
      scene.current = null;
      setReady(false);
    };
  }, [enabled]);

  useEffect(() => {
    currentSelection.current = selected;
    scene.current?.select(selected);
  }, [selected]);

  useEffect(() => {
    const surface = stage.current;
    if (!surface) return;
    let visible = true;
    function sync() {
      if (!surface) return;
      const awake = visible && !document.hidden;
      surface.toggleAttribute("data-suspended", !awake);
      if (!awake) {
        surface.style.removeProperty("--lean-x");
        surface.style.removeProperty("--lean-y");
      }
    }
    const observer = typeof IntersectionObserver === "undefined" ? undefined : new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer?.observe(surface);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  function choose(index: number) {
    setSelected(current => current === index ? null : index);
  }

  return <section className={styles.triptych} aria-labelledby="triptych-title">
    <div className={styles.mast}>
      <h2 id="triptych-title">Identity / Triptych</h2>
      <div className={styles.actions}>
        {ready && enabled && <button type="button" onClick={() => scene.current?.turn()}>Turn</button>}
        <button type="button" onClick={() => {
          scene.current?.assemble();
          setSelected(null);
        }}>Assemble</button>
      </div>
    </div>
    <div ref={stage} className={styles.stage} data-selected={selected ?? "none"} data-live={ready && enabled}
      onPointerMove={event => {
        const surface = event.currentTarget;
        if (ready || event.pointerType !== "mouse" || surface.hasAttribute("data-suspended") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const bounds = surface.getBoundingClientRect();
        surface.style.setProperty("--lean-x", String((event.clientX - bounds.left) / bounds.width - .5));
        surface.style.setProperty("--lean-y", String((event.clientY - bounds.top) / bounds.height - .5));
      }}
      onPointerLeave={event => {
        event.currentTarget.style.removeProperty("--lean-x");
        event.currentTarget.style.removeProperty("--lean-y");
      }}>
      <svg className={styles.sculpture} viewBox="0 0 560 390" aria-hidden="true">
        <g className={styles.practice} onClick={() => choose(0)}>
          <path fill="#172763" d="M71 171 102 188 102 318 71 302Z M102 188 263 101 263 144 139 211 139 294 102 318Z"/>
          <path fill="#7189ed" d="M71 171 232 84 263 101 102 188Z M139 264 229 215 251 228 139 289Z"/>
          <path fill="#263eac" d="M139 211 263 144 263 187 177 234 177 244 229 215 229 249 139 298Z"/>
          <path fill="#13214e" d="M229 215 251 228 251 263 139 324 139 298 229 249Z"/>
          <path fill="none" stroke="#a7b8ff" strokeWidth="1" d="M83 172 234 91 M108 193 253 115 M149 215v44"/>
        </g>
        <g className={styles.journey} onClick={() => choose(1)}>
          <path fill="#733022" d="M239 161 239 126 312 70 390 92 413 131 457 195 423 247 338 280 285 244 294 210 334 235 395 211 410 185 361 131 312 118Z"/>
          <path fill="#db795d" d="M239 126 312 70 390 92 368 120 313 104 239 161Z"/>
          <path fill="#a63f2a" d="M390 92 457 195 417 193 368 120Z"/>
          <path fill="#bd5339" d="M417 193 457 195 423 247 338 280 334 244 396 219Z"/>
          <path fill="#eb9a80" d="M285 244 294 210 334 244 338 280Z"/>
          <path fill="none" stroke="#f3af97" strokeWidth="1" d="M248 128 314 78 380 97 M424 201 407 225 346 250"/>
        </g>
        <g className={styles.interests} onClick={() => choose(2)}>
          <path fill="#515723" d="M176 292 228 314 329 285 376 323 485 298 453 329 369 351 323 315 220 343 176 321Z"/>
          <path fill="#e5eb75" d="M176 292 245 246 228 314Z M228 314 303 246 329 285Z M376 323 446 269 485 298Z"/>
          <path fill="#bdcc4e" d="M245 246 270 270 228 314Z M303 246 376 323 329 285Z M446 269 471 235 485 298Z"/>
          <path fill="#f0f392" d="M270 270 303 246 228 314Z M376 323 415 268 446 269Z M415 268 471 235 446 269Z"/>
          <path fill="none" stroke="#f7f8b6" strokeWidth="1" d="M184 293 240 255 M240 313 300 258 M384 320 420 276 443 275"/>
        </g>
      </svg>
      {enabled && <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />}
    </div>
    <div className={styles.labels} role="group" aria-label="Identity forms">
      {pieces.map(({ name, note, href, link }, index) => <div key={name} className={styles.label} data-focused={selected === index}>
        <button type="button" aria-pressed={selected === index} aria-controls={`triptych-note-${index}`} onClick={() => choose(index)}><span aria-hidden="true" />{name}</button>
        <p id={`triptych-note-${index}`}>{note}</p>
        <Link href={href} data-route-focus={index === 0 ? "identity-thread-link" : undefined}>{link} <span aria-hidden="true">↗</span></Link>
      </div>)}
    </div>
    <div className={styles.caption}>
      <p className={styles.selection} aria-live="polite">{selected === null ? "Forms assembled" : pieces[selected].name + " in focus. " + pieces[selected].note}</p>
      {permitted && !failed && <button type="button" aria-pressed={lightweight} onClick={() => setLightweight(previous => !previous)}>Lightweight view</button>}
    </div>
  </section>;
}
