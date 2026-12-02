import { useRef, useState } from "react";
import styles from "@/styles/lab.module.css";

type Point = [number, number, number];
type Face = { vertices: Point[]; fin: number; shade: number };
const inks = [
  ["#ff845f", "#9c342a", "#ffbd91", "#502826"],
  ["#c2dd93", "#567849", "#e2f2b4", "#2c4839"],
  ["#9eb7ff", "#4e65ae", "#cedaff", "#313e7c"],
];

function buildFins() {
  const faces: Face[] = [];
  for (let fin = 0; fin < 3; fin++) {
    const stations = Array.from({ length: 19 }, (_, step) => {
      const t = step / 18;
      const a = fin * Math.PI * 2 / 3 + t * 2.8;
      const outer = 105 + 49 * Math.sin(Math.PI * t) + 21 * t;
      const inner = 46 + 48 * t;
      const height = 52 * Math.cos(Math.PI * t) + 17 * Math.sin(a * 3);
      return [[inner, -10], [outer, 11], [outer, -8], [inner, -29]].map(([radius, offset]): Point =>
        [radius * Math.cos(a), height + offset, radius * Math.sin(a)]);
    });
    stations.slice(1).forEach((end, index) => {
      const start = stations[index];
      for (let shade = 0; shade < 4; shade++) {
        const next = (shade + 1) % 4;
        faces.push({ fin, shade, vertices: [start[shade], end[shade], end[next], start[next]] });
      }
    });
    faces.push({ fin, shade: 2, vertices: stations[0] }, { fin, shade: 2, vertices: stations[18] });
  }
  return faces;
}

const fins = buildFins();
const initial = { yaw: -.45, pitch: .54 };
const limit = (value: number) => Math.min(1.35, Math.max(-1.35, value));

export default function Artefact() {
  const [angle, setAngle] = useState(initial);
  const [spread, setSpread] = useState(false);
  const [section, setSection] = useState(false);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const cy = Math.cos(angle.yaw), sy = Math.sin(angle.yaw);
  const cx = Math.cos(angle.pitch), sx = Math.sin(angle.pitch);
  const projected = fins.map(face => {
    const a = face.fin * Math.PI * 2 / 3 + 1.35;
    const gap = spread ? 50 : 0;
    const points = face.vertices.map(([x, y, z]) => {
      x += gap * Math.cos(a);
      z += gap * Math.sin(a);
      const u = x * cy - z * sy, w = x * sy + z * cy;
      const v = y * cx - w * sx, depth = y * sx + w * cx;
      const lens = 570 / (570 - depth);
      return [280 + u * lens, 205 + v * lens, depth];
    });
    return { face, depth: points.reduce((sum, p) => sum + p[2], 0) / points.length, coordinates: points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ") };
  }).sort((a, b) => a.depth - b.depth);

  function turn(yaw: number, pitch: number) {
    setAngle(current => ({ yaw: current.yaw + yaw, pitch: limit(current.pitch + pitch) }));
  }

  return <div className={styles.experiment}>
    <div className={styles.artefact}>
      <svg viewBox="0 0 560 410" role="img" aria-label="Three swept interlocking fins projected in perspective"
        className={styles.dragSurface}
        onPointerDown={event => {
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { x: event.clientX, y: event.clientY };
        }}
        onPointerMove={event => {
          if (!drag.current) return;
          turn((event.clientX - drag.current.x) * .012, (event.clientY - drag.current.y) * .012);
          drag.current = { x: event.clientX, y: event.clientY };
        }}
        onLostPointerCapture={() => { drag.current = null; }}>
        <ellipse cx="280" cy="246" rx="224" ry="113" stroke="#666d7a" fill="none" strokeDasharray="3 6" />
        <path d="M40 246h480M280 35v340" stroke="#666d7a" strokeDasharray="3 6" />
        {projected.map(({face, coordinates}, index) => <polygon key={index} points={coordinates}
          fill={section ? "none" : inks[face.fin][face.shade]} stroke={section ? inks[face.fin][0] : "#182034"} strokeWidth=".75" />)}
      </svg>
    </div>
    <div className={styles.controls}>
      <div role="group" aria-label="Turn sculpture" className={styles.buttons}>
        <button onClick={() => turn(-.25, 0)} aria-label="Turn left">←</button><button onClick={() => turn(.25, 0)} aria-label="Turn right">→</button>
        <button onClick={() => turn(0, -.22)} aria-label="Tilt up">↑</button><button onClick={() => turn(0, .22)} aria-label="Tilt down">↓</button>
      </div>
      <button onClick={() => setSpread(value => !value)} aria-pressed={spread}>Separate fins</button>
      <button className={styles.specimen} onClick={() => setSection(value => !value)} aria-pressed={section} aria-label="Specimen III, show or hide construction lines">Ⅲ</button>
      <button onClick={() => { setAngle(initial); setSpread(false); setSection(false); }}>Reset</button>
    </div>
  </div>;
}
