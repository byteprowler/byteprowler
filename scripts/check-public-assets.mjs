import { readdir } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const allowedExtensions = /\.(?:avif|gif|ico|jpe?g|png|svg|webp|pdf|mp4|webm|vtt|woff2?|ttf|otf)$/i;
const allowedExceptions = new Set(["google1ab91fb4cfeffaae.html"]);
const suspiciousName = /(?:streaming[ _.-]+history|(?:^|[ _./-])(?:backup|dump|export|credentials?|private[ _.-]+key)(?:[ _./-]|$))/i;

export async function scanPublicAssets(root, prefix = "") {
  const entries = await readdir(resolve(root, prefix), { withFileTypes: true });
  const unexpected = [];
  for (const entry of entries) {
    const path = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory() && !suspiciousName.test(path)) {
      unexpected.push(...await scanPublicAssets(root, path));
    } else if (!entry.isFile() || suspiciousName.test(path) ||
               (!allowedExtensions.test(path) && !allowedExceptions.has(path))) {
      unexpected.push(path);
    }
  }
  return unexpected.sort();
}

if (process.argv[1] && resolve(fileURLToPath(import.meta.url)).toLowerCase() === resolve(process.argv[1]).toLowerCase()) {
  const unexpected = await scanPublicAssets(resolve("public"));
  if (unexpected.length) {
    console.error("Unexpected public asset paths:", unexpected);
    process.exitCode = 1;
  } else {
    console.log("Public asset filename and type check passed.");
  }
}
