import {
  DirectionalLight, Group, HemisphereLight, MathUtils, PerspectiveCamera,
  Raycaster, Scene, Vector2, Vector3, WebGLRenderer,
} from "three";
import { createIdentityForms } from "./sculptureGeometry";

const offsets = [
  new Vector3(-.62, .24, .55), new Vector3(.55, .4, .48), new Vector3(.24, -.5, .55),
];

export function mountIdentityScene(
  canvas: HTMLCanvasElement,
  onSelect: (index: number) => void,
  onReady: (ready: boolean) => void,
) {
  const creationTime = performance.now();
  const coarse = matchMedia("(pointer: coarse)");
  const context = canvas.getContext("webgl2", {
    alpha: true, antialias: false, powerPreference: "low-power",
  });
  if (!context) throw new Error("WebGL 2 unavailable");
  const renderer = new WebGLRenderer({ canvas, context, alpha: true });
  const scene = new Scene();
  const group = new Group();
  const camera = new PerspectiveCamera(33, 1, .1, 25);
  const forms = createIdentityForms();
  const resting = forms.map(form => ({ position: form.position.clone(), roll: form.rotation.z }));
  for (const form of forms) form.material.emissiveIntensity = 0;
  group.add(...forms);
  scene.add(group, new HemisphereLight("#fff7e7", "#bfc6dc", 1.9));
  const key = new DirectionalLight("#fff8eb", 2.45);
  key.position.set(-3, 5, 5);
  const fill = new DirectionalLight("#edf0ff", .85);
  fill.position.set(4, 1, -3);
  scene.add(key, fill);

  const ray = new Raycaster();
  const pointer = new Vector2();
  const shift = new Vector3();
  const target = new Vector3();
  const orientation = new Vector2(.05, -.12);
  const lean = new Vector2();
  let selection: number | null = null;
  let hover = -1;
  let frame = 0;
  let previous = 0;
  let qualityCap = Infinity;
  let slowFrames = 0;
  let visible = false;
  let lost = false;
  let needsReady = true;
  let needsMetrics = true;
  let drag: { id: number; x: number; y: number; moved: boolean; velocity: number } | undefined;

  group.rotation.set(orientation.x, orientation.y, 0);
  const active = () => visible && !document.hidden && !lost;
  function request() {
    if (active() && !frame) frame = requestAnimationFrame(draw);
  }

  function draw(now: number) {
    frame = 0;
    if (!active()) return;
    const interval = previous ? now - previous : 1000 / 60;
    const step = 1 - Math.exp(-13 * Math.min(interval / 1000, .12));
    slowFrames = interval > 45 ? slowFrames + 1 : 0;
    if (slowFrames === 3 && renderer.getPixelRatio() > .75) {
      qualityCap = renderer.getPixelRatio() > 1 ? 1 : .75;
      size(false);
    }
    previous = now;
    let moving = false;
    function approach(current: number, end: number) {
      if (Math.abs(current - end) < .001) return end;
      moving = true;
      return MathUtils.lerp(current, end, step);
    }
    group.rotation.x = approach(group.rotation.x, orientation.x + lean.x);
    group.rotation.y = approach(group.rotation.y, orientation.y + lean.y);
    for (const [index, form] of forms.entries()) {
      const picked = selection === index;
      const rest = resting[index];
      target.copy(rest.position);
      if (picked) target.add(offsets[index]);
      else if (selection !== null) target.addScaledVector(shift.copy(offsets[selection]), -.13);
      form.position.set(approach(form.position.x, target.x), approach(form.position.y, target.y), approach(form.position.z, target.z));
      form.rotation.z = approach(form.rotation.z, rest.roll + (picked ? (index === 1 ? -.13 : .11) : 0));
      form.material.emissive.set(form.material.color);
      form.material.emissiveIntensity = approach(form.material.emissiveIntensity, picked ? .15 : hover === index ? .09 : 0);
    }

    renderer.render(scene, camera);
    if (needsMetrics) {
      canvas.dataset.drawCalls = String(renderer.info.render.calls);
      canvas.dataset.triangles = String(renderer.info.render.triangles);
      canvas.dataset.vertices = String(forms.reduce((sum, form) => sum + form.geometry.attributes.position.count, 0));
      needsMetrics = false;
    }
    if (needsReady) {
      canvas.dataset.firstFrameMs = (performance.now() - creationTime).toFixed(1);
      needsReady = false;
      onReady(true);
    }
    if (moving) request();
    else previous = 0;
  }

  function size(schedule = true) {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height || lost) return;
    const cap = coarse.matches || width < 460 ? 1.25 : 1.6;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap, qualityCap));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.set(0, .22, Math.max(7.6, 10.4 / camera.aspect));
    camera.lookAt(0, .07, 0);
    camera.updateProjectionMatrix();
    canvas.dataset.dpr = String(renderer.getPixelRatio());
    if (schedule) request();
  }

  const resizeScene = () => size();

  function sync() {
    if (active()) request();
    else {
      cancelAnimationFrame(frame);
      frame = previous = 0;
      drag = undefined;
      lean.set(0, 0);
      hover = -1;
      canvas.removeAttribute("data-over-piece");
      canvas.removeAttribute("data-dragging");
    }
  }

  function hit(event: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, 1 - (event.clientY - rect.top) / rect.height * 2);
    ray.setFromCamera(pointer, camera);
    const match = ray.intersectObjects(forms, false)[0];
    return match ? forms.indexOf(match.object as typeof forms[number]) : -1;
  }

  function down(event: PointerEvent) {
    if (!active() || drag || event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false, velocity: 0 };
    canvas.setPointerCapture(event.pointerId);
  }

  function move(event: PointerEvent) {
    if (!active()) return;
    if (drag?.id === event.pointerId) {
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < 5) return;
      drag.moved = true;
      canvas.setAttribute("data-dragging", "");
      const speed = event.pointerType === "touch" ? .009 : .006;
      orientation.set(MathUtils.clamp(orientation.x + dy * speed, -.45, .52), orientation.y + dx * speed);
      drag.velocity = MathUtils.clamp(dx * speed * .65, -.16, .16);
      drag.x = event.clientX;
      drag.y = event.clientY;
    } else if (!drag && event.pointerType === "mouse") {
      hover = hit(event);
      canvas.toggleAttribute("data-over-piece", hover >= 0);
      lean.set(pointer.y * -.08, pointer.x * .13);
    }
    request();
  }

  function up(event: PointerEvent) {
    if (drag?.id !== event.pointerId) return;
    if (event.type === "pointerup") {
      if (drag.moved) orientation.y += drag.velocity;
      else {
        const index = hit(event);
        if (index >= 0) onSelect(index);
      }
    }
    drag = undefined;
    canvas.removeAttribute("data-dragging");
    request();
  }

  function leave() {
    lean.set(0, 0);
    hover = -1;
    canvas.removeAttribute("data-over-piece");
    request();
  }

  function contextLost(event: Event) {
    event.preventDefault();
    lost = true;
    needsReady = needsMetrics = true;
    sync();
    onReady(false);
  }

  function contextRestored() {
    lost = false;
    size();
    sync();
  }

  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  intersection.observe(canvas);
  const resize = new ResizeObserver(resizeScene);
  resize.observe(canvas);
  coarse.addEventListener("change", resizeScene);
  document.addEventListener("visibilitychange", sync);
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("lostpointercapture", up);
  canvas.addEventListener("pointerleave", leave);
  canvas.addEventListener("webglcontextlost", contextLost);
  canvas.addEventListener("webglcontextrestored", contextRestored);
  size();

  return {
    select(index: number | null) { selection = index; request(); },
    turn() { orientation.y += .48; request(); },
    assemble() {
      selection = null;
      orientation.set(.05, -.12 + Math.round((orientation.y + .12) / (2 * Math.PI)) * 2 * Math.PI);
      request();
    },
    dispose() {
      cancelAnimationFrame(frame);
      intersection.disconnect();
      resize.disconnect();
      coarse.removeEventListener("change", resizeScene);
      document.removeEventListener("visibilitychange", sync);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("lostpointercapture", up);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("webglcontextlost", contextLost);
      canvas.removeEventListener("webglcontextrestored", contextRestored);
      for (const form of forms) {
        form.geometry.dispose();
        form.material.dispose();
      }
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
