import { useEffect, useRef } from "react";
import styles from "@/styles/lab.module.css";

const center = 210;
const contours = Array.from({ length: 25 }, (_, i) => ({
  rx: 52 + i * 4.8, ry: 150 - i * 3.5, angle: i * 7.5,
}));

function limit(x: number, y: number, radius: number) {
  const magnitude = Math.hypot(x, y);
  const factor = magnitude > radius ? radius / magnitude : 1;
  return { x: x * factor, y: y * factor };
}

export default function OrbitalEmblem() {
  const svg = useRef<SVGSVGElement>(null);
  const field = useRef<SVGGElement>(null);
  const handle = useRef<SVGGElement>(null);

  useEffect(() => {
    const art = svg.current!;
    const point = handle.current!;
    const lines = Array.from(field.current!.querySelectorAll("ellipse"));
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = !("IntersectionObserver" in window);
    let activePointer: number | undefined;
    let target = { x: 0, y: 0 };
    let position = { x: 0, y: 0 };
    let velocity = { x: 0, y: 0 };
    let frame = 0;
    let previous = 0;
    let elapsed = 0;

    function draw(time: number) {
      const motion = preference.matches ? 0 : 1;
      point.setAttribute("transform", `translate(${position.x} ${position.y})`);
      lines.forEach((line, index) => {
        const base = contours[index];
        const phase = index * .61;
        const wave = Math.sin(time * (.22 + index * .007) + phase) - Math.sin(phase);
        const breath = Math.sin(time * (.46 - index * .008) + phase) - Math.sin(phase);
        const influence = .22 + .52 * (1 - index / lines.length);
        const x = center + position.x * influence;
        const y = center + position.y * influence;
        const angle = base.angle + wave * 3.8 * motion + (position.x - position.y) * influence * .18;
        line.setAttribute("cx", String(x));
        line.setAttribute("cy", String(y));
        line.setAttribute("rx", String(base.rx + breath * 3.4 * motion + position.x * influence * .18));
        line.setAttribute("ry", String(base.ry - breath * 2.8 * motion + position.y * influence * .18));
        line.setAttribute("transform", `rotate(${angle} ${x} ${y})`);
      });
    }

    function tick(now: number) {
      const dt = previous ? Math.min((now - previous) / 1000, .032) : 0;
      previous = now;
      elapsed += dt;
      for (const axis of ["x", "y"] as const) {
        velocity[axis] += ((target[axis] - position[axis]) * 96 - velocity[axis] * 13) * dt;
        position[axis] += velocity[axis] * dt;
      }
      draw(elapsed);
      frame = requestAnimationFrame(tick);
    }

    function sync() {
      const animate = visible && !document.hidden && !preference.matches;
      if (!animate && frame) {
        cancelAnimationFrame(frame);
        frame = previous = 0;
      }
      if (animate && !frame) frame = requestAnimationFrame(tick);
    }

    function aim(x: number, y: number) {
      target = { x, y };
      if (preference.matches) {
        position = target;
        velocity = { x: 0, y: 0 };
        draw(0);
      }
    }

    function move(event: PointerEvent) {
      if (activePointer !== undefined ? event.pointerId !== activePointer : event.pointerType !== "mouse" || preference.matches) return;
      const rect = art.getBoundingClientRect();
      const x = (event.clientX - rect.left) * 420 / rect.width - center;
      const y = (event.clientY - rect.top) * 420 / rect.height - center;
      const next = activePointer === undefined
        ? limit(x * .16, y * .16, 19)
        : limit(x, y, 68);
      aim(next.x, next.y);
    }

    function grab(event: PointerEvent) {
      if (activePointer !== undefined || event.button !== 0) return;
      activePointer = event.pointerId;
      point.setPointerCapture(event.pointerId);
      move(event);
    }

    // SVG hit targets can still yield the gesture to page scrolling in Chromium.
    function keepTouchDrag(event: TouchEvent) {
      event.preventDefault();
    }

    function release(event: PointerEvent) {
      if (event.pointerId !== activePointer) return;
      activePointer = undefined;
      aim(0, 0);
    }

    function leave() {
      if (activePointer === undefined) aim(0, 0);
    }

    function key(event: KeyboardEvent) {
      const offsets: Record<string, [number, number]> = {
        ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12],
      };
      if (event.key === "Escape") aim(0, 0);
      else if (Object.hasOwn(offsets, event.key)) {
        const [x, y] = offsets[event.key];
        const next = limit(target.x + x, target.y + y, 68);
        aim(next.x, next.y);
      } else return;
      event.preventDefault();
    }

    function changePreference() {
      if (preference.matches) aim(activePointer === undefined ? 0 : target.x, activePointer === undefined ? 0 : target.y);
      sync();
    }

    const observer = "IntersectionObserver" in window ? new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }) : undefined;
    observer?.observe(art);
    document.addEventListener("visibilitychange", sync);
    preference.addEventListener("change", changePreference);
    art.addEventListener("pointermove", move);
    art.addEventListener("pointerleave", leave);
    point.addEventListener("pointerdown", grab);
    point.addEventListener("touchstart", keepTouchDrag, { passive: false });
    point.addEventListener("lostpointercapture", release);
    point.addEventListener("pointerup", release);
    point.addEventListener("pointercancel", release);
    point.addEventListener("keydown", key);
    point.addEventListener("blur", leave);
    sync();

    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      document.removeEventListener("visibilitychange", sync);
      preference.removeEventListener("change", changePreference);
      art.removeEventListener("pointermove", move);
      art.removeEventListener("pointerleave", leave);
      point.removeEventListener("pointerdown", grab);
      point.removeEventListener("touchstart", keepTouchDrag);
      point.removeEventListener("lostpointercapture", release);
      point.removeEventListener("pointerup", release);
      point.removeEventListener("pointercancel", release);
      point.removeEventListener("keydown", key);
      point.removeEventListener("blur", leave);
    };
  }, []);

  return <svg ref={svg} viewBox="0 0 420 420" className={styles.emblem} role="group" aria-label="Orbital artwork">
    <g ref={field} className={styles.orbits} aria-hidden="true">
      {contours.map(({ rx, ry, angle }) => <ellipse key={angle} cx={center} cy={center} rx={rx} ry={ry}
        transform={`rotate(${angle} ${center} ${center})`} fill="none" stroke="currentColor" strokeWidth="1" />)}
    </g>
    <g ref={handle} className={styles.orbitHandle} tabIndex={0} role="group"
      aria-label="Orbital center. Drag or use arrow keys to bend the contours. Escape resets.">
      <circle cx={center} cy={center} r="60" fill="transparent" />
      <circle cx={center} cy={center} r="16" fill="currentColor" />
    </g>
  </svg>;
}
