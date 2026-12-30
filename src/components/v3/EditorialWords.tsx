import { Fragment, useLayoutEffect, useRef, useState, type CSSProperties } from "react";

// Group the browser's own line breaks. The initial HTML wraps normally even without JS.
export default function EditorialWords({ children }: { children: string }) {
  const text = useRef<HTMLSpanElement>(null);
  const [starts, setStarts] = useState([0]);
  const words = children.split(" ");

  useLayoutEffect(() => {
    const block = text.current;
    if (!block || !window.ResizeObserver) return;
    let width = 0;

    function measure() {
      if (!block || !block.clientWidth) return;
      // Read natural wrapping, including after font replacement or rotation.
      block.setAttribute("data-measuring", "");
      const breaks: number[] = [];
      const lineHeight = parseFloat(getComputedStyle(block).lineHeight);
      let splitWord = false;
      let top: number | undefined;
      block.querySelectorAll<HTMLElement>("[data-word]").forEach((word, index) => {
        if (word.offsetHeight > lineHeight + 1) splitWord = true;
        if (word.offsetTop !== top) {
          breaks.push(index);
          top = word.offsetTop;
        }
      });
      block.removeAttribute("data-measuring");
      // A new line can remount words. Finish the old entrance before regrouping.
      if (width) block.closest("[data-entered]")?.removeAttribute("data-entered");
      // At extreme zoom a single word can wrap. Leave its natural lines static.
      block.toggleAttribute("data-static", splitWord);
      setStarts(previous => previous.length === breaks.length && previous.every((start, i) => start === breaks[i])
        ? previous : breaks);
      width = block.clientWidth;
    }

    let resize: ResizeObserver | undefined;
    try {
      measure();
      resize = new ResizeObserver(() => {
        if (block.clientWidth !== width) measure();
      });
      resize.observe(block);
      document.fonts?.addEventListener("loadingdone", measure);
    } catch {
      resize?.disconnect();
      block.removeAttribute("data-measuring");
      block.setAttribute("data-static", "");
      return;
    }
    return () => {
      resize?.disconnect();
      document.fonts?.removeEventListener("loadingdone", measure);
    };
  }, [children]);

  return <span ref={text} data-lines="">
    {starts.map((start, line) => (
      <Fragment key={start}>
        {line > 0 && " "}
        <span data-line="">
          {words.slice(start, starts[line + 1]).map((word, index) => (
            <Fragment key={index}>
              {index > 0 && " "}
              <span data-word="" style={{ "--word-index": Math.min(start + index, 3) } as CSSProperties}>{word}</span>
            </Fragment>
          ))}
        </span>
      </Fragment>
    ))}
  </span>;
}
