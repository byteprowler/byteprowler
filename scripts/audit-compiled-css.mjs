import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const features = {
  "color-mix": /color-mix\(/g,
  "oklch": /oklch\(/g,
  "registered properties": /@property\b/g,
  "relational selectors": /:has\(/g,
  "dynamic viewport units": /\d(?:dvh|svh)\b/g,
  "overflow clip": /overflow(?:-[xy])?:\s*clip\b/g,
};
const root = ".next/static";
const entries = await readdir(root, { recursive: true });
const css = entries.filter(name => name.endsWith(".css"));
if (!css.length) throw new Error("No compiled CSS found; run pnpm build first.");
for (const [label, pattern] of Object.entries(features)) {
  let count = 0;
  for (const file of css) {
    const source = await readFile(join(root, file), "utf8");
    count += [...source.matchAll(pattern)].length;
  }
  console.log(label + ": " + count);
}
console.log("Inventory only; declarations need fallback review and target-browser verification.");
