// Keep the trial's immutable home page off the SSR path. Only use the HTML
// generated in this build, so the client, its data and the asset hashes agree.
import { readFile, writeFile } from "node:fs/promises";

const page = await readFile(".next/server/pages/index.html", "utf8");
const build = (await readFile(".next/BUILD_ID", "utf8")).trim();
if (!page.includes(build) || !page.includes('id="contact"')) {
  throw new Error("Expected the contact section in the current Next.js prerender");
}
await writeFile(".open-next/assets/index.html", page, { flag: "wx" });
