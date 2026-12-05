import { createElement } from "react";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import ProjectMedia from "../../components/exhibition/ProjectMedia";
import { getProjectBySlug } from "../../lib/content/projects";

vi.mock("../../styles/exhibition.module.css", () => ({ default: {} }));
vi.mock("next/image", () => ({
  default: ({ src, alt, style, "data-fit": fit }: { src: string; alt: string; style?: React.CSSProperties; "data-fit"?: string }) => createElement("img", { src, alt, style, "data-fit": fit }),
}));

const project = getProjectBySlug("de-clothing")!;
const recorded = {
  ...project,
  previewVideo: {
    sources: [{ src: "/test-fixtures/recording.mp4", type: "video/mp4" as const }],
    captions: [{ src: "/test-fixtures/subtitles.vtt", lang: "en", label: "English" }],
    loop: true,
  },
};

afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

function mediaMocks(reducedMotion = false) {
  vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: reducedMotion }));
  let observe: IntersectionObserverCallback | undefined;
  vi.stubGlobal("IntersectionObserver", class {
    constructor(callback: IntersectionObserverCallback) { observe = callback; }
    observe() {}
    disconnect() {}
  });
  vi.spyOn(HTMLMediaElement.prototype, "paused", "get").mockReturnValue(false);
  const pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => undefined);
  const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
  return {
    play, pause,
    leaveViewport() { if (observe) observe([{ isIntersecting: false } as IntersectionObserverEntry], {} as IntersectionObserver); },
  };
}

describe("project media", () => {
  it("offers the genuine IGNIS recording with the project cover as its still", () => {
    const ignis = getProjectBySlug("ignis")!;
    const { container } = render(<ProjectMedia project={ignis} />);
    expect(ignis.previewVideo?.poster).toBeUndefined();
    expect(screen.getByRole("img")).toHaveAttribute("data-fit", "contain");
    expect(screen.getByRole("img")).toHaveStyle({ objectFit: "contain" });
    expect(screen.getByRole("img", { name: ignis.coverImage!.alt })).toHaveAttribute("src", "/projects/ignis/poster.webp");
    expect(screen.getByRole("button", { name: "Play recording" })).toBeInTheDocument();
    expect(container.querySelector("video")).toBeNull();
  });
  it("uses independent poster and video settings in one shared frame", async () => {
    mediaMocks();
    const { container } = render(<ProjectMedia project={{
      ...recorded, mediaFit: {
        poster: { fit: "contain", position: "bottom left" },
        video: { fit: "cover", position: "top" },
        aspectRatio: 1.25, background: "#101523",
      },
    }} />);
    const frame = container.querySelector("[data-shared-project]") as HTMLElement;
    expect(frame.style.aspectRatio).toBe("1.25 / 1");
    expect(screen.getByRole("img")).toHaveStyle({ objectFit: "contain", objectPosition: "bottom left" });
    fireEvent.click(screen.getByRole("button", { name: "Play recording" }));
    await waitFor(() => expect(frame.querySelector("video")).toHaveStyle({ objectFit: "cover", objectPosition: "top" }));
  });

  it("uses authored stills with no video element or playback control for projects without a recording", () => {
    const { container } = render(<ProjectMedia project={project} />);
    expect(screen.getByRole("img", { name: project.coverImage!.alt })).toBeInTheDocument();
    expect(container.querySelector("video")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("loads sources after explicit intent and pauses a muted inline player when offscreen", async () => {
    const { play, pause, leaveViewport } = mediaMocks();
    const { container } = render(<ProjectMedia project={recorded} />);
    expect(container.querySelector("video")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Play recording" }));
    await waitFor(() => expect(play).toHaveBeenCalledOnce());
    const player = container.querySelector("video")!;
    expect(player.muted).toBe(true);
    expect(player.playsInline).toBe(true);
    expect(player.loop).toBe(true);
    expect(player.querySelector("source")).toHaveAttribute("src", "/test-fixtures/recording.mp4");
    expect(player.querySelector("track")).toHaveAttribute("kind", "captions");
    fireEvent.playing(player);
    expect(screen.getByRole("button", { name: "Pause recording" })).toBeInTheDocument();
    act(leaveViewport);
    expect(pause).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "Play recording" })).toBeInTheDocument();
  });

  it("keeps automatic playback disabled under reduced motion and handles a rejected manual start", async () => {
    const { play } = mediaMocks(true);
    play.mockRejectedValueOnce(new Error("Autoplay rejected"));
    const { container } = render(<ProjectMedia project={recorded} />);
    const playerButton = screen.getByRole("button", { name: "Play recording" });
    vi.spyOn(playerButton, "matches").mockReturnValue(true);
    fireEvent.focus(playerButton);
    expect(play).not.toHaveBeenCalled();
    fireEvent.click(playerButton);
    await screen.findByRole("status");
    expect(container.querySelector("[data-playing]")).toHaveAttribute("data-playing", "false");
    expect(screen.getByRole("img", { name: project.coverImage!.alt })).toBeInTheDocument();
  });

  it("does not cancel a keyboard-owned preview when the pointer leaves the image", async () => {
    const { play, pause } = mediaMocks();
    const { container } = render(<ProjectMedia project={recorded} />);
    const button = screen.getByRole("button", { name: "Play recording" });
    vi.spyOn(button, "matches").mockReturnValue(true);
    fireEvent.focus(button);
    await waitFor(() => expect(play).toHaveBeenCalledOnce());
    fireEvent.pointerLeave(container.querySelector("[data-playing]")!);
    expect(pause).not.toHaveBeenCalled();
    fireEvent.blur(button);
    expect(pause).toHaveBeenCalledOnce();
  });

  it("pauses the currently playing preview when another preview begins", async () => {
    const { play, pause } = mediaMocks();
    const { container } = render(<><ProjectMedia project={recorded} />
      <ProjectMedia project={{ ...recorded, slug: "second-preview" }} /></>);
    const [first, second] = screen.getAllByRole("button", { name: "Play recording" });
    fireEvent.click(first);
    await waitFor(() => expect(play).toHaveBeenCalledTimes(1));
    fireEvent.playing(container.querySelector("video")!);
    fireEvent.click(second);
    await waitFor(() => expect(play).toHaveBeenCalledTimes(2));
    expect(pause).toHaveBeenCalledOnce();
  });
});
