import { useLayoutEffect, useRef } from "react";

// Keep completed sections still on Back, including when Next remounts a page.
const seen = new Set<string>();

export function useEditorialReveals(page: string) {
  const previous = useRef(page);

  useLayoutEffect(() => {
    const incoming = previous.current !== page;
    previous.current = page;
    if (!page || !window.IntersectionObserver || !window.matchMedia) return;
    const targets = document.querySelectorAll<HTMLElement>("[data-editorial]");
    const entered: Element[] = [];
    let active = true;

    function inView(target: Element) {
      const { top, bottom } = target.getBoundingClientRect();
      return bottom > 0 && top < window.innerHeight;
    }

    function finish(target: Element, animate: boolean) {
      const key = target.closest("footer") ? target.id : page + ":" + target.id;
      if (seen.has(key)) return;
      seen.add(key);
      if (animate) {
        target.setAttribute("data-entered", "");
        entered.push(target);
      }
    }

    let motion: MediaQueryList | undefined;
    let type: IntersectionObserver | undefined;
    let artwork: IntersectionObserver | undefined;

    function stop() {
      active = false;
      type?.disconnect();
      artwork?.disconnect();
      entered.forEach(target => target.removeAttribute("data-entered"));
    }

    try {
      motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
      if (!motion.matches || !motion.addEventListener) return;

      // IO is asynchronous. Give type a small lead, but never reset letters
      // already on screen after a jump, restored scroll or delayed callback.
      type = new IntersectionObserver((entries, observer) => {
        if (!active || !motion?.matches) return;
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          observer.unobserve(target);
          finish(target, !inView(target));
        }
      }, { rootMargin: "48px 0px" });

      artwork = new IntersectionObserver((entries, observer) => {
        if (!active || !motion?.matches) return;
        for (const { target, intersectionRatio } of entries) {
          if (intersectionRatio < 0.16) continue;
          observer.unobserve(target);
          finish(target, true);
        }
      }, { threshold: 0.16 });

      targets.forEach(target => {
        if (!target.matches("h1, h2, h3")) {
          artwork?.observe(target);
          return;
        }
        if (!window.ResizeObserver && target.querySelector("[data-lines]")) return;
        // Only a newly committed client route can start in-view type before paint.
        // Server HTML may have been readable for seconds before hydration.
        if (inView(target)) finish(target, incoming);
        else type?.observe(target);
      });
      motion.addEventListener("change", stop);
    } catch {
      stop();
      return;
    }
    return () => {
      motion?.removeEventListener("change", stop);
      stop();
    };
  }, [page]);
}
