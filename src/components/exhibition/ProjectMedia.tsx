import { Button, Feedback } from "@/components/v3/Controls";
import Image from "next/image";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { Project } from "../../lib/content/projects";
import { mediaName, projectImage } from "./catalogue";
import styles from "../../styles/exhibition.module.css";

const playbackEvent = "byteprowler:project-play";

export default function ProjectMedia({ project, shared = true, editorial = false, eager = false, sizes = "(max-width: 760px) 92vw, 66vw" }: {
  project: Project;
  shared?: boolean;
  editorial?: boolean;
  eager?: boolean;
  sizes?: string;
}) {
  const recording = project.previewVideo;
  const fitting = project.mediaFit;
  const still = projectImage(project);
  const id = useId();
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const visible = useRef(true);
  const intent = useRef(false);
  const pointerPlayback = useRef(false);
  const attempt = useRef(0);
  const [loaded, setLoaded] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  const pause = useCallback(() => {
    intent.current = false;
    pointerPlayback.current = false;
    attempt.current += 1;
    if (video.current && !video.current.paused) video.current.pause();
    setPlaying(false);
    setPending(false);
  }, []);

  const play = useCallback(() => {
    const player = video.current;
    if (!player || !intent.current || !visible.current) return;
    const request = ++attempt.current;
    document.dispatchEvent(new CustomEvent(playbackEvent, { detail: id }));
    void player.play().catch(() => {
      if (request !== attempt.current) return;
      intent.current = false;
      setPlaying(false);
      setPending(false);
      setFailed(true);
    });
  }, [id]);

  function start(trigger: "pointer" | "focus" | "manual") {
    if (!still || !recording?.sources.length || !visible.current) return;
    if (intent.current) {
      if (trigger === "focus") pointerPlayback.current = false;
      return;
    }
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (trigger !== "manual" && (connection?.saveData || matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
    intent.current = true;
    pointerPlayback.current = trigger === "pointer";
    setPending(true);
    setFailed(false);
    if (failed) video.current?.load();
    if (loaded) play();
    else setLoaded(true);
  }

  useEffect(() => {
    if (loaded) play();
  }, [loaded, play]);

  useEffect(() => {
    const host = frame.current;
    if (!host || !recording?.sources.length) return;
    function otherPreview(event: Event) {
      if ((event as CustomEvent<string>).detail !== id) pause();
    }
    function hide() {
      if (document.hidden) pause();
    }
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting;
      if (!entry.isIntersecting) pause();
    });
    observer?.observe(host);
    document.addEventListener(playbackEvent, otherPreview);
    document.addEventListener("visibilitychange", hide);
    return () => {
      observer?.disconnect();
      document.removeEventListener(playbackEvent, otherPreview);
      document.removeEventListener("visibilitychange", hide);
      attempt.current += 1;
      host.querySelector("video")?.pause();
    };
  }, [id, pause, recording]);

  if (!still) return null;

  return (
    <figure className={styles.mediaFigure}>
      <div ref={frame} className={styles.mediaFrame}
        id={editorial ? `plate-${project.slug}` : undefined} data-editorial={editorial ? "plate" : undefined}
        data-playing={playing} data-shared-project={shared ? project.slug : undefined}
        style={{
          viewTransitionName: shared ? mediaName(project) : undefined,
          aspectRatio: fitting?.aspectRatio,
          background: fitting?.background,
        }}
        onPointerEnter={(event) => { if (event.pointerType === "mouse") start("pointer"); }}
        onPointerLeave={() => { if (pointerPlayback.current) pause(); }}>
        <Image src={still.src} alt={still.alt} fill sizes={sizes} loading={eager ? "eager" : "lazy"} className={styles.still}
          data-fit={fitting?.poster?.fit}
          style={{ objectFit: fitting?.poster?.fit, objectPosition: fitting?.poster?.position }} />
        {recording?.sources.length && loaded ? (
          <video ref={video} muted playsInline preload="none" loop={recording.loop}
            aria-label={`${project.title} screen recording`}
            style={{ background: fitting?.videoBackground, objectFit: fitting?.video?.fit, objectPosition: fitting?.video?.position }}
            onPlaying={() => { if (intent.current && visible.current) { setPlaying(true); setPending(false); } else pause(); }}
            onPause={() => setPlaying(false)}
            onEnded={pause}
            onError={() => { pause(); setFailed(true); }}>
            {recording.sources.map((source) => <source key={source.src} src={source.src} type={source.type} />)}
            {recording.captions?.map((track, index) => <track key={track.src} kind="captions" src={track.src} srcLang={track.lang} label={track.label} default={index === 0} />)}
          </video>
        ) : null}
      </div>
      {recording?.sources.length ? (
        <figcaption className={styles.playback} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) pause(); }}>
          <Button variant="secondary" onFocus={(event) => { if (event.currentTarget.matches(":focus-visible")) start("focus"); }}
            onClick={() => { if (intent.current) pause(); else start("manual"); }}>
            {playing ? "Pause recording" : pending ? "Cancel playback" : "Play recording"}
          </Button>
          {failed && <Feedback tone="error">Recording unavailable. You can retry.</Feedback>}
        </figcaption>
      ) : null}
    </figure>
  );
}
