import { useEffect, useRef, useState } from "react";
import styles from "@/styles/lab.module.css";

type Letter = { x: number; y: number; vx: number; vy: number; glyph: string; index: number };
type Physics = { launch: (direction: number) => void; reset: () => void; setPaused: (value: boolean) => void };
const word = "BYTEPROWLER";
const colors = ["#202538", "#303fa1", "#9c342a"];

export default function Gravity() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const physics = useRef<Physics | null>(null);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const target = canvas.current;
    const context = target?.getContext("2d");
    if (!target || !context || typeof IntersectionObserver === "undefined" || typeof ResizeObserver === "undefined") return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let letters: Letter[] = [];
    let width = 1, height = 1, size = 32, radius = 16, frame = 0, last = 0;
    let visible = false, stopped = false, moving = false;
    let runtime = 0;
    let held: Letter | undefined;
    let pointer: number | undefined;

    function draw() {
      context!.clearRect(0, 0, width, height);
      context!.textAlign = "center";
      context!.textBaseline = "middle";
      context!.font = `900 ${size}px Arial, sans-serif`;
      letters.forEach(body => {
        context!.fillStyle = colors[body.index % colors.length];
        context!.fillText(body.glyph, body.x, body.y + size * .05);
      });
    }

    function arrange() {
      const columns = width < 560 ? 6 : word.length;
      const cell = width / (columns + 1);
      size = Math.min(cell * 1.05, 88);
      radius = size * .47;
      letters = [...word].map((glyph, index) => {
        const row = Math.floor(index / columns);
        const count = Math.min(columns, word.length - row * columns);
        return { glyph, index, x: width / 2 + (index % columns - (count - 1) / 2) * cell, y: height * .44 + row * (size + 12), vx: 0, vy: 0 };
      });
      held = undefined;
      moving = false;
      runtime = 0;
      draw();
    }

    function halt() {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
    }

    function wake() {
      if (!frame && moving && !stopped && visible && !document.hidden && !preference.matches) frame = requestAnimationFrame(tick);
    }

    function tick(now: number) {
      frame = 0;
      const step = Math.min((last ? now - last : 16.67) / 16.67, 1.5);
      last = now;
      runtime += step;
      for (const body of letters) {
        if (body === held) continue;
        body.vy += .48 * step;
        body.x += body.vx * step;
        body.y += body.vy * step;
        body.vx *= .987;
        if (body.x < radius || body.x > width - radius) {
          body.x = Math.max(radius, Math.min(width - radius, body.x));
          body.vx *= -.58;
        }
        if (body.y < radius || body.y > height - radius) {
          const floor = body.y > height - radius;
          body.y = floor ? height - radius : radius;
          body.vy = Math.abs(body.vy) < 1.3 && floor ? 0 : body.vy * -.45;
          if (floor) body.vx *= .82;
        }
      }
      for (let i = 0; i < letters.length; i++) for (let j = i + 1; j < letters.length; j++) {
        const a = letters[i], b = letters[j];
        const dx = b.x - a.x, dy = b.y - a.y;
        const distance = Math.hypot(dx, dy);
        if (!distance || distance >= 2 * radius) continue;
        const nx = dx / distance, ny = dy / distance;
        const overlap = radius - distance / 2;
        const speed = Math.max(0, ((a.vx - b.vx) * nx + (a.vy - b.vy) * ny) * .75);
        if (a !== held) { a.x -= nx * overlap; a.y -= ny * overlap; a.vx -= nx * speed; a.vy -= ny * speed; }
        if (b !== held) { b.x += nx * overlap; b.y += ny * overlap; b.vx += nx * speed; b.vy += ny * speed; }
      }
      draw();
      moving = runtime < 540 && letters.some(body => Math.abs(body.vx) + Math.abs(body.vy) > 1.4);
      wake();
    }

    function resize() {
      const box = target!.getBoundingClientRect();
      const dpr = Math.min(1.6, devicePixelRatio || 1);
      width = box.width;
      height = box.height;
      if (!width || !height) return;
      target!.width = Math.round(width * dpr);
      target!.height = Math.round(height * dpr);
      context!.setTransform(dpr, 0, 0, dpr, 0, 0);
      halt();
      arrange();
    }

    function coordinates(event: PointerEvent) {
      const box = target!.getBoundingClientRect();
      return { x: event.clientX - box.left, y: event.clientY - box.top };
    }

    function grab(event: PointerEvent) {
      if (stopped || pointer !== undefined) return;
      const { x, y } = coordinates(event);
      held = letters.find(body => Math.hypot(body.x - x, body.y - y) < radius * 1.3);
      if (!held) return;
      pointer = event.pointerId;
      held.vx = held.vy = 0;
      runtime = 0;
      target!.setPointerCapture(pointer);
    }

    function pull(event: PointerEvent) {
      if (!held || event.pointerId !== pointer || stopped) return;
      const { x, y } = coordinates(event);
      held.vx = Math.max(-25, Math.min(25, x - held.x));
      held.vy = Math.max(-25, Math.min(25, y - held.y));
      held.x = Math.max(radius, Math.min(width - radius, x));
      held.y = Math.max(radius, Math.min(height - radius, y));
      draw();
    }

    function release() {
      if (held) {
        held = undefined;
        moving = true;
        wake();
      }
      pointer = undefined;
    }

    function suspend() {
      if (!visible || document.hidden || preference.matches || stopped) halt();
      else wake();
    }

    const visibility = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; suspend(); });
    const resizeObserver = new ResizeObserver(resize);
    visibility.observe(target);
    resizeObserver.observe(target);
    document.addEventListener("visibilitychange", suspend);
    preference.addEventListener("change", suspend);
    target.addEventListener("pointerdown", grab);
    target.addEventListener("pointermove", pull);
    target.addEventListener("lostpointercapture", release);
    physics.current = {
      launch(direction) {
        if (stopped) return;
        runtime = 0;
        for (const body of letters) {
          if (preference.matches) {
            body.x = radius + ((body.index * 71 + direction * 29 + width) % (width - 2 * radius));
            body.y = height * (.22 + (body.index % 4) * .18);
          } else {
            body.vx = direction * (3 + body.index % 4) + (body.index - 5) * .9;
            body.vy = -5 - body.index % 5;
          }
        }
        draw();
        moving = true;
        wake();
      },
      setPaused(value) { stopped = value; suspend(); },
      reset() { halt(); arrange(); },
    };
    queueMicrotask(() => { if (physics.current) setReady(true); });
    return () => {
      halt();
      visibility.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", suspend);
      preference.removeEventListener("change", suspend);
      target.removeEventListener("pointerdown", grab);
      target.removeEventListener("pointermove", pull);
      target.removeEventListener("lostpointercapture", release);
      physics.current = null;
      target.width = target.height = 1;
    };
  }, []);

  return <div className={styles.experiment}>
    <div className={styles.case}>
      {!ready && <strong>BYTEPROWLER</strong>}
      <canvas ref={canvas} role="img" aria-label="Movable BYTEPROWLER letters in a typesetting tray" className={styles.dragSurface} data-ready={ready}>BYTEPROWLER</canvas>
    </div>
    <div className={styles.controls}>
      <button disabled={!ready || paused} onClick={() => physics.current?.launch(-1)}>Throw left</button>
      <button disabled={!ready || paused} onClick={() => physics.current?.launch(1)}>Throw right</button>
      <button disabled={!ready} aria-pressed={paused} onClick={() => { physics.current?.setPaused(!paused); setPaused(!paused); }}>{paused ? "Resume" : "Pause"}</button>
      <button disabled={!ready} onClick={() => physics.current?.reset()}>Reset</button>
    </div>
  </div>;
}
