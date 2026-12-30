import { expect, it } from "vitest";
import { seasonAt } from "@/lib/season";

it.each([
  ["2026-12-23T22:59:59Z", "off"],
  ["2026-12-23T23:00:00Z", "snow"],
  ["2026-12-31T22:59:59Z", "snow"],
  ["2026-12-31T23:00:00Z", "fireworks"],
  ["2027-01-01T23:00:00Z", "snow"],
  ["2027-01-03T22:59:59Z", "snow"],
  ["2027-01-03T23:00:00Z", "off"],
  ["2027-12-24T00:00:00Z", "snow"],
])("selects the Lagos print for %s", (instant, expected) => {
  expect(seasonAt(new Date(instant))).toBe(expected);
});
