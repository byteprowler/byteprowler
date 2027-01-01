import { useState } from "react";
import styles from "@/styles/lab.module.css";

const origin = { x: .53, y: .46 };
const pigments = [
  { name: "Copper", paper: "#2b1427", color: "#ff624d", edge: "#ffdc87", dark: "#722a5e" },
  { name: "Ultramarine", paper: "#151b4f", color: "#7789ff", edge: "#f2aeff", dark: "#243aaf" },
  { name: "Sulphur", paper: "#142c26", color: "#afd96a", edge: "#f4ffad", dark: "#427e62" },
];
const clamp = (value: number) => Math.min(.96, Math.max(.04, value));

export default function Material() {
  const [light, setLight] = useState(origin);
  const [index, setIndex] = useState(0);
  const pigment = pigments[index];
  const rows = Array.from({ length: 80 }, (_, row) => {
    const y = row * 5.5 - 18;
    return Array.from({ length: 35 }, (_, column) => {
      const x = column * 20;
      const d = Math.hypot(x / 680 - light.x, y / 400 - light.y);
      const deflection = 23 * Math.sin(d * 17 + row * .17) * Math.exp(-d * 3.3);
      return `${column === 0 ? "M" : "L"}${x} ${(y + deflection + (x - 340) * (.08 - light.y * .19)).toFixed(1)}`;
    }).join("");
  }).join("");
  const step = (x: number, y: number) => setLight(current => ({ x: clamp(current.x + x), y: clamp(current.y + y) }));

  return <div className={styles.experiment}>
    <svg viewBox="0 0 680 400" role="img" aria-label={`Two warped gratings reflecting a movable light on ${pigment.name.toLowerCase()}`}
      className={`${styles.material} ${styles.dragSurface}`}
      preserveAspectRatio="none"
      onPointerDown={event => {
        event.currentTarget.setPointerCapture(event.pointerId);
        const rect = event.currentTarget.getBoundingClientRect();
        setLight({ x: clamp((event.clientX - rect.left) / rect.width), y: clamp((event.clientY - rect.top) / rect.height) });
      }}
      onPointerMove={event => {
        if (event.pointerType !== "mouse" && !event.currentTarget.hasPointerCapture(event.pointerId)) return;
        const rect = event.currentTarget.getBoundingClientRect();
        setLight({ x: clamp((event.clientX - rect.left) / rect.width), y: clamp((event.clientY - rect.top) / rect.height) });
      }}>
      <defs>
        <linearGradient id="material-edge" x2=".74" y2="1">
          <stop stopColor={pigment.dark} /><stop offset=".48" stopColor={pigment.color} /><stop offset="1" stopColor={pigment.edge} />
        </linearGradient>
        <radialGradient id="material-light" gradientUnits="userSpaceOnUse" cx={light.x * 680} cy={light.y * 400} r="290">
          <stop stopColor={pigment.edge} /><stop offset=".33" stopColor={pigment.color} /><stop offset="1" stopColor={pigment.paper} />
        </radialGradient>
        <pattern id="material-base" width="7" height="5.5" patternUnits="userSpaceOnUse">
          <path d="M0 2.7h7" stroke={pigment.edge} opacity=".55" strokeWidth="1.1" />
        </pattern>
        <clipPath id="material-cut"><path d="M10 60L592 12 669 89 638 336 147 395 21 340Z" /></clipPath>
      </defs>
      <rect width="680" height="400" fill={pigment.paper} />
      <g clipPath="url(#material-cut)">
        <rect width="680" height="400" fill="url(#material-light)" />
        <rect width="680" height="400" fill="url(#material-base)" />
        <path d={rows} stroke="url(#material-edge)" strokeWidth="2.1" fill="none" style={{ mixBlendMode: "difference" }} />
        <path d="M10 60L592 12 669 89 638 336 147 395 21 340Z" stroke={pigment.edge} strokeWidth="3" fill="none" />
      </g>
      <circle cx={light.x * 680} cy={light.y * 400} r="7" stroke={pigment.edge} fill="none" />
    </svg>
    <div className={styles.controls}>
      <div role="group" aria-label="Move reflected light" className={styles.buttons}>
        <button aria-label="Move light left" onClick={() => step(-.1, 0)}>←</button><button aria-label="Move light right" onClick={() => step(.1, 0)}>→</button>
        <button aria-label="Move light up" onClick={() => step(0, -.1)}>↑</button><button aria-label="Move light down" onClick={() => step(0, .1)}>↓</button>
      </div>
      <div role="group" aria-label="Material" className={styles.buttons}>
        {pigments.map((option, i) => <button key={option.name} aria-pressed={i === index} onClick={() => setIndex(i)}>{option.name}</button>)}
      </div>
      <button onClick={() => { setLight(origin); setIndex(0); }}>Reset</button>
    </div>
  </div>;
}
