// After ./build-webview.sh run node --test shared/whiteboard.browser.mjs.
// Use installed Chrome. Playwright can come from either sibling checkout.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { test } from "node:test";

const require = createRequire(import.meta.url);
const { chromium } = require(
  require.resolve("playwright", {
    paths: [process.cwd(), new URL("../../logseq/", import.meta.url).pathname],
  }),
);

const shell = `<!doctype html><body style="margin:0">
<iframe sandbox="allow-scripts" src="/board" style="border:none;width:100vw;height:100vh"></iframe>
<script>
window.addEventListener("message", async ({source, data}) => {
  if (data.type === "request") source.postMessage(await window.request(data), "*")
})
</script>`;

for (const [id, ext] of [
  ["tldraw", ".tldr"],
  ["excalidraw", ".excalidraw"],
]) {
  test(id + " supports keyboard insertion, safe switches and bound previews", { timeout: 30000 }, async (t) => {
    const browser = await chromium.launch({ channel: "chrome" });
    t.after(() => browser.close());
    const app = await browser.newPage({ viewport: { width: 1180, height: 730 } });
    app.setDefaultTimeout(5000);
    const store = new Map();
    const page = { uuid: "c870e4ab-9fb3-4da5-a79d-507525bfb05f", title: "Project alpha" };
    const errors = [];
    let readOnly = false;
    let writes = 0;
    const navigated = Promise.withResolvers();
    app.on("pageerror", (e) => errors.push(e.message));
    app.on("console", (m) => {
      if (m.type() === "error" && /Loading the font/.test(m.text())) errors.push(m.text());
    });
    await app.exposeFunction("request", ({ id, op, payload }) => {
      let ok = true,
        value = null;
      if (op === 32) value = [page, { uuid: "second", title: "Beta" }];
      if (op === 4 || op === 6) value = page;
      if (op === 52) value = [...store.keys()].map((name) => name.split("/").pop());
      if (op === 51) value = store.get(payload[0]) ?? null;
      if (op === 41) navigated.resolve(payload[0]);
      if (op === 50) {
        writes++;
        if (readOnly) {
          ok = false;
          value = "Read only";
        } else store.set(payload[0], { data: payload[2], encoding: payload[1] });
      }
      return { ns: "logseq-plugin", type: "reply", id, ok, value };
    });
    const html = await readFile(new URL("../" + id + "/dist/index.html", import.meta.url));
    await app.route("**/*", (route) => {
      const url = route.request().url();
      if (url === "http://localhost/") return route.fulfill({ contentType: "text/html", body: shell });
      if (url === "http://localhost/bound")
        return route.fulfill({
          contentType: "text/html",
          body: shell.replace("/board", "/board?scene=asset" + ext + "&amp;cover=asset.png"),
        });
      if (url.startsWith("http://localhost/board")) return route.fulfill({ contentType: "text/html", body: html });
      return route.abort();
    });
    await app.goto("http://localhost/");
    const frame = app.frames()[1];
    const button = (name) => frame.getByRole("button", { name, exact: true });
    const option = (name) => frame.getByRole("option", { name, exact: true });
    const input = frame.getByRole("combobox");
    const saved = () => frame.locator('.wb-status:text-is("Saved")').waitFor();
    await frame.locator(".wb-canvas canvas, .wb-canvas .tl-container").first().waitFor();
    await button("Insert page").click();
    await input.fill("missing");
    await frame.getByText("No matching pages").waitFor();
    await input.fill("alpha");
    // An occluded desktop WebView can suspend animation frames while the
    // editor still accepts input. Persistence must not wait for a paint.
    if (id === "tldraw") {
      await frame.evaluate(() => {
        const raf = window.requestAnimationFrame.bind(window);
        const pending = [];
        window.requestAnimationFrame = cb => pending.push(cb);
        window.resumeFrames = () => {
          window.requestAnimationFrame = raf;
          pending.forEach(cb => raf(cb));
        };
      });
      await input.press("Enter");
      await frame.waitForFunction(() => document.querySelector(".wb-status")?.textContent.trim() === "Saved", null, { polling: 50 });
      await frame.evaluate(() => window.resumeFrames());
    } else {
      await input.press("Enter");
      await frame.locator('.wb-status:text-is("Unsaved")').waitFor();
      await frame.evaluate(() => window.dispatchEvent(new Event("pagehide")));
      await saved();
    }
    assert.ok(store.get("whiteboards/untitled" + ext).data.includes("Project alpha"));
    await button("New board").click();
    const field = frame.getByRole("textbox", { name: "Board name" });
    await field.fill("../x");
    await field.press("Enter");
    await frame.locator(".wb-picker [role=alert]").waitFor();
    await field.fill("Plan");
    await field.press("Enter");
    await button("Plan").waitFor();
    await saved();
    assert.equal(writes, 2, "save notifications must not trigger extra writes");
    readOnly = true;
    await button("Insert page").click();
    await button("Current page").click();
    await frame.locator('.wb-status:text-is("Unsaved")').waitFor();
    await button("Plan").click();
    await option("untitled").click();
    await button("Retry save").waitFor();
    assert.ok(await button("Plan").isVisible());
    readOnly = false;
    await app.keyboard.press("Escape");
    await button("Retry save").click();
    await saved();
    assert.ok(store.get("whiteboards/Plan" + ext).data.includes("Project alpha"));
    await app.setViewportSize({ width: 320, height: 550 });
    await button("Plan").click();
    await option("untitled").waitFor();
    assert.ok(await frame.evaluate(() => document.querySelector(".wb-toolbar").scrollWidth <= innerWidth));
    await input.press("ArrowDown");
    await input.press("Enter");
    await button("untitled").waitFor();
    await button("Insert page").click();
    await input.press("Escape");
    assert.equal(await frame.evaluate(() => document.activeElement.textContent.trim()), "Insert page");
    await app.setViewportSize({ width: 1180, height: 730 });
    await app.goto("http://localhost/bound");
    const bound = app.frames()[1];
    await bound.locator(".wb-canvas canvas, .wb-canvas .tl-container").first().waitFor();
    await bound.getByRole("button", { name: "Insert page" }).click();
    await bound.getByRole("button", { name: "Current page" }).click();
    await bound.locator('.wb-status:text-is("Unsaved")').waitFor();
    const flushed = await app.evaluate(() => new Promise(resolve => {
      const board = document.querySelector("iframe").contentWindow;
      window.addEventListener("message", ({ source, data }) => {
        if (source === board && data.ns === "logseq-plugin" && data.type === "flushed") resolve(data.ok);
      });
      board.postMessage({ ns: "logseq-plugin", type: "flush" }, "*");
    }));
    assert.equal(flushed, true);
    await bound.locator('.wb-status:text-is("Saved")').waitFor();
    assert.ok(store.get("asset" + ext).data.includes("Project alpha"));
    assert.equal(store.get("asset.png").encoding, "base64");
    assert.match(store.get("asset.png").data, /^iVBOR/);
    if (id === "tldraw") {
      await bound.getByText("Project alpha", { exact: true }).dblclick();
      assert.deepEqual(await navigated.promise, { kind: "page", uuid: page.uuid });
    }
    assert.deepEqual(errors, []);
  });
}
