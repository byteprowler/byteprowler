import { render, screen, act, cleanup } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import Colophon from "@/components/layout/Colophon";
import { copyrightYears, nextCopyrightUpdate } from "@/lib/content/portfolioEdition";

vi.mock("@/components/layout/Privacy", () => ({ openPrivacySettings: vi.fn() }));
afterEach(() => { cleanup(); vi.useRealTimers(); });

it.each([[2026, "2027"], [2027, "2027"], [2028, "2027–2028"], [2030, "2027–2030"], [2041, "2027–2041"]])(
  "formats the UTC copyright for %i", (year, expected) => {
    expect(copyrightYears(new Date(Date.UTC(year, 0, 1)))).toBe(expected);
  },
);

it("schedules only the first UTC year boundary that changes the displayed range", () => {
  expect(nextCopyrightUpdate(new Date("2026-12-31T23:59:59Z"))).toBe(Date.UTC(2028, 0, 1));
  expect(nextCopyrightUpdate(new Date("2029-01-01T00:00:01Z"))).toBe(Date.UTC(2030, 0, 1));
});

it("updates a mounted footer at UTC rollover and clears its timer on unmount", () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2027-12-31T23:59:59Z"));
  const { unmount } = render(<Colophon />);
  expect(screen.getByText("© 2027 BYTEPROWLER")).toBeVisible();
  act(() => vi.advanceTimersByTime(1000));
  expect(screen.getByText("© 2027–2028 BYTEPROWLER")).toBeVisible();
  expect(screen.getByText("Edition 003")).toBeVisible();
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});
