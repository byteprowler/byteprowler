// Keep the trial's immutable home page off the SSR path. Only use the HTML
// generated in this build, so the client, its data and the asset hashes agree.
import { readFile, writeFile } from "node:fs/promises";

const page = await readFile(".next/server/pages/index.html", "utf8");
const build = (await readFile(".next/BUILD_ID", "utf8")).trim();
if (!page.includes(build) || !page.includes("Email disabled for this trial")) {
  throw new Error("Expected a trial prerender from the current Next.js build");
}
await writeFile(".open-next/assets/index.html", page, { flag: "wx" });
