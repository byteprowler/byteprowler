import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import TrackCard from "../../components/ui/TrackCard";
import type { LastFmTrack } from "../../lib/lastfm";
import type { ListeningTrack } from "../../lib/music";

describe("TrackCard Component", () => {
  const sampleTrack: LastFmTrack = {
    id: "sample-1",
    title: "Midnight City",
    artist: "M83",
    album: "Hurry Up, We're Dreaming",
    url: "https://www.last.fm/music/M83/_/Midnight+City",
    nowPlaying: false,
    playedAt: new Date().toISOString(),
  };

  it("renders track title, artist, and album name", () => {
    render(<TrackCard track={sampleTrack} />);

    expect(screen.getByText(/Midnight City/i)).toBeInTheDocument();
    expect(screen.getByText(/M83/i)).toBeInTheDocument();
    expect(screen.getByText(/Hurry Up, We're Dreaming/i)).toBeInTheDocument();
  });

  it("displays NOW_PLAYING badge when nowPlaying is true", () => {
    const playingTrack: LastFmTrack = { ...sampleTrack, nowPlaying: true };
    render(<TrackCard track={playingTrack} />);

    expect(screen.getByText(/NOW_PLAYING/i)).toBeInTheDocument();
  });

  it("provides proper aria-label for accessibility", () => {
    render(<TrackCard track={sampleTrack} />);

    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("aria-label", "Open Midnight City by M83 on Last.fm");
  });

  it("renders ListenBrainz tracks with a service profile fallback", () => {
    const listenBrainzTrack: ListeningTrack = {
      id: "listen-1",
      title: "Weird Fishes/Arpeggi",
      artist: "Radiohead",
      album: "In Rainbows",
      isPlaying: true,
    };

    render(
      <TrackCard
        track={listenBrainzTrack}
        provider="listenbrainz"
        profileUrl="https://listenbrainz.org/user/byteprowler/"
      />,
    );

    expect(screen.getByText("LB")).toBeInTheDocument();
    expect(screen.getByText("NOW_PLAYING")).toBeInTheDocument();
    expect(screen.getByRole("link")).toHaveAttribute("href", "https://listenbrainz.org/user/byteprowler/");
    expect(screen.getByRole("link")).toHaveAttribute(
      "aria-label",
      "Open Weird Fishes/Arpeggi by Radiohead on ListenBrainz",
    );
  });
});
