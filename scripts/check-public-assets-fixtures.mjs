import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { scanPublicAssets } from "./check-public-assets.mjs";

test("flags unexpected public names without opening file contents", async () => {
  const root = await mkdtemp(join(tmpdir(), "public-assets-"));
  try {
    await mkdir(join(root, "projects"));
    await Promise.all([
      "projects/Listening History.zip", "database.sql", "backup.pdf", "fixture.key", "export.json",
      "projects/preview.webm", "resume.pdf", "poster.webp", "font.woff2", "google1ab91fb4cfeffaae.html",
    ].map(path => writeFile(join(root, path), "")));
    assert.deepEqual(await scanPublicAssets(root), [
      "backup.pdf", "database.sql", "export.json", "fixture.key", "projects/Listening History.zip",
    ]);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
