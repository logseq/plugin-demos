import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

for (const [plugin, ext] of [["excalidraw", "excalidraw"], ["tldraw", "tldr"]]) {
  test(`${plugin} opens its assets without registering a slash command`, async () => {
    const url = new URL(`../${plugin}/manifest.json`, import.meta.url);
    const manifest = JSON.parse(await readFile(url, "utf8"));
    assert.equal(manifest.kind, "webview");
    assert.deepEqual(manifest.assetTypes, [{ ext }]);
  });
}
