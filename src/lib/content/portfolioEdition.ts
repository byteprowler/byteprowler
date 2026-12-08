export const portfolioEdition = {
  identifier: "003",
  launchYear: 2027,
} as const;

export function copyrightYears(date: Date, launchYear: number = portfolioEdition.launchYear): string {
  const year = date.getUTCFullYear();
  return year > launchYear ? `${launchYear}–${year}` : String(launchYear);
}

export function nextCopyrightUpdate(date: Date, launchYear: number = portfolioEdition.launchYear): number {
  return Date.UTC(Math.max(date.getUTCFullYear(), launchYear) + 1, 0, 1);
}
