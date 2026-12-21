import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("production homepage includes visible essential hero content before hydration", () => {
  const html = readFileSync(".next/server/pages/index.html", "utf8");
  const hero = html.match(/<section[^>]*id="home"[\s\S]*?<\/section>/)?.[0];
  assert.ok(hero, "Missing server-rendered hero");
  assert.match(hero, /<h1[^>]*aria-label="Byteprowler"/);
  assert.doesNotMatch(hero, /style="[^"]*\bopacity:\s*0(?:[;"\s])/);
  assert.doesNotMatch(html, /aria-label="Byteprowler system boot sequence"/);
});
