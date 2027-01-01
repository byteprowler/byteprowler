import { capturePortfolioEvent } from "@/lib/posthog";
import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import styles from "../../styles/v3.module.css";
import SeasonalPrint from "./SeasonalPrint";

const plates = [
  { name: "I", ink: "Key", color: "#f5efe3", offset: -1, drift: -.6 },
  { name: "II", ink: "Grain", color: "#9abaff", offset: .15, drift: .32 },
  { name: "III", ink: "Accent", color: "#edff84", offset: 1, drift: 1 },
];

const samples = Array.from({ length: 73 }, (_, index) => index * Math.PI / 36);
const initial = { register: 34, fold: 22, speed: 0, dragging: false };
const clamp = (number: number, low: number, high: number) => Math.min(high, Math.max(low, number));

function contours(register: number, fold: number, offset: number) {
  const separation = (register - 50) / 50 * offset;
  return Array.from({ length: 14 }, (_, line) => {
    const radius = 70 + line * 13.4;
    const points = samples.map((angle) => {
      const phase = angle + separation * .7;
      const twist = Math.sin(3 * phase + fold / 27) * (18 + radius * .16);
      const x = 480 + separation * 113 + Math.cos(phase) * (radius + twist) * 1.43
        + Math.sin(2 * phase) * (48 + fold * .35);
      const y = 214 + separation * 37 + Math.sin(phase) * (radius + twist) * .65
        + Math.cos(2 * phase + fold / 38) * (34 + fold * .34);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    return `M${points.join("L")}Z`;
  });
}

const impression = contours(50, 0, 0);

export function WorkImpression() {
  return (
    <svg className={styles.workPrint} viewBox="0 0 960 430" aria-hidden="true">
      {plates.map(({ name, color }, index) => (
        <g key={name} stroke={color} className={styles.workInk} data-layer={index}>
          {impression.filter((_, line) => line % 3 === index).map((path) => <path key={path} d={path} />)}
        </g>
      ))}
    </svg>
  );
}

type Gesture = { id: number; bounds: DOMRect; x: number; time: number; speed: number };

export default function RegistrationPress() {
  const [press, setPress] = useState(initial);
  const [plate, setPlate] = useState<string>();
  const [reverse, setReverse] = useState(false);
  const drag = useRef<Gesture | null>(null);
  const frame = useRef<number | null>(null);
  const { register, fold, speed, dragging } = press;
  const aligned = register === 50;
  const paths = useMemo(() => plates.map(({ offset }) => contours(register, fold, offset)), [register, fold]);

  useEffect(() => () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
  }, []);

  function move(event: PointerEvent<SVGSVGElement>, ending = false) {
    const gesture = drag.current;
    if (!gesture || gesture.id !== event.pointerId) return;
    const { left, top, width, height } = gesture.bounds;
    const position = clamp((event.clientX - left) / width * 100, 0, 100);
    const value = Math.abs(position - 50) <= 3 ? 50 : Math.round(position);
    const nextFold = Math.round(clamp((event.clientY - top) / height * 100 - 50, -50, 50));
    const elapsed = Math.max(8, event.timeStamp - gesture.time);
    const impulse = clamp((event.clientX - gesture.x) / width * 16000 / elapsed, -36, 36);
    const nextSpeed = ending || value === 50 ? 0 : gesture.speed * .35 * Math.exp(-elapsed / 100) + .65 * impulse;
    Object.assign(gesture, { x: event.clientX, time: event.timeStamp, speed: nextSpeed });
    if (ending) drag.current = null;
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      frame.current = null;
      setPress({ register: value, fold: nextFold, speed: nextSpeed, dragging: !ending });
    });
  }

  function cancel(event: PointerEvent<SVGSVGElement>) {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    if (frame.current !== null) {
      cancelAnimationFrame(frame.current);
      frame.current = null;
    }
    setPress((current) => ({ ...current, dragging: false, speed: 0 }));
  }

  function shift(horizontal: number, vertical: number) {
    setPress((current) => ({
      ...current,
      register: clamp(current.register + horizontal, 0, 100),
      fold: clamp(current.fold + vertical, -50, 50),
      speed: 0,
    }));
  }

  function reset() {
    setReverse(false);
    setPlate(undefined);
    setPress(initial);
  }

  return (
    <figure className={styles.press} aria-label="Three-plate press">
      <div className={styles.artwork} data-aligned={aligned} data-dragging={dragging} data-reverse={reverse}>
        <SeasonalPrint />
        <div className={styles.artLabel} aria-hidden="true"><span>FIG. 01</span><span>{reverse ? "REVERSE IMPRESSION" : "THREE-PLATE REGISTER"}</span></div>
        <svg
          aria-hidden="true"
          className={styles.plateGraphic}
          viewBox="0 0 960 430"
          preserveAspectRatio="none"
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0 || drag.current) return;
            drag.current = { id: event.pointerId, bounds: event.currentTarget.getBoundingClientRect(), x: event.clientX, time: event.timeStamp, speed: 0 };
            event.currentTarget.setPointerCapture(event.pointerId);
            move(event);
          }}
          onPointerMove={(event) => move(event)}
          onPointerUp={(event) => move(event, true)}
          onPointerCancel={cancel}
          onLostPointerCapture={cancel}
        >
          <path className={styles.graticule} d="M0 215H960 M480 0V430 M240 0V430 M720 0V430 M0 107H960 M0 322H960" />
          <path className={styles.guide} d={`M${register * 9.6} 0V430`} />
          <path className={styles.registerNotches} d="M466 12H494 M480 4V20 M466 418H494 M480 410V426" />
          {plates.map(({ name, color, drift }, index) => (
            <g key={name} className={styles.inkPlate} stroke={reverse ? ["#542a29", "#873c33", "#b74d3c"][index] : color}
              opacity={plate && plate !== name ? 0 : .9}
              style={{ transform: `translate(${speed * drift}px, ${speed * drift * .38}px)` }}>
              {paths[index].map((path, line) => <path key={line} d={path} strokeWidth={line % 4 === index ? 1.65 : .88} vectorEffect="non-scaling-stroke" />)}
            </g>
          ))}
        </svg>
        <div className={styles.pressSeal} aria-hidden="true">
          {reverse ? <span lang="ja">バイトプロウラー</span> : <span className={styles.mark} />}
        </div>
        <button type="button" className={styles.turn} aria-pressed={reverse} onClick={() => { if (!reverse) capturePortfolioEvent("sheet_reversed"); setReverse(!reverse); }}>Turn sheet <span aria-hidden="true">⤾</span></button>
      </div>
      <figcaption className={styles.controls}>
        <div className={styles.pressActions} role="group" aria-label="Position the ink plates">
          <button type="button" aria-label="Shift plates left" onClick={() => shift(-8, 0)}>←</button>
          <button type="button" aria-label="Shift plates right" onClick={() => shift(8, 0)}>→</button>
          <button type="button" aria-label="Fold up" onClick={() => shift(0, -12)}>↑</button>
          <button type="button" aria-label="Fold down" onClick={() => shift(0, 12)}>↓</button>
          <button type="button" onClick={() => { if (!aligned) capturePortfolioEvent("press_aligned"); setPress({ register: 50, fold: 0, speed: 0, dragging: false }); }}>Align</button>
          <button type="button" onClick={reset}>Reset</button>
        </div>
        <output role="status" className={styles.pressStatus} aria-live={dragging ? "off" : "polite"}>
          {aligned ? "In register" : `${register}% · fold ${fold}`}
        </output>
        <div className={styles.plates} role="group" aria-label="Isolate an ink plate">
          {plates.map(({ name, ink }) => <button type="button" key={name} aria-label={`Isolate plate ${name}, ${ink}`}
            aria-pressed={plate === name} onClick={() => setPlate(plate === name ? undefined : name)}>{name}</button>)}
        </div>
      </figcaption>
    </figure>
  );
}
