import { defineConfig } from "vite";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

// quickjs plugins bundle to a single ES module artifact: the portable
// runtime evaluates main.mjs in a QuickJS context with no module loader,
// no DOM and no network — every dependency must be inlined into one file,
// and the module's `run` export is the activation entry the host calls.
//
// The SDK lives in the logseq repo (libs/src/LSPlugin.quickjs.ts); point
// LOGSEQ_LIBS at that directory (default: a sibling logseq checkout).
export function createQuickjsConfig({ entry }) {
  const libsDir = process.env.LOGSEQ_LIBS
    ? path.resolve(process.env.LOGSEQ_LIBS)
    : fileURLToPath(new URL("../../logseq/libs", import.meta.url));
  const sdk = path.join(libsDir, "src/LSPlugin.quickjs.ts");
  const entryAbs = path.resolve(entry);
  const entryFile = path.resolve(".quickjs-entry.ts");
  fs.writeFileSync(
    entryFile,
    `import ${JSON.stringify(entryAbs)};\nexport { activate as run } from ${JSON.stringify(sdk)};\n`
  );
  return defineConfig({
    resolve: {
      alias: { "@logseq/libs": sdk },
    },
    build: {
      target: "es2020",
      sourcemap: false,
      minify: true,
      outDir: ".",
      emptyOutDir: false,
      lib: {
        entry: entryFile,
        formats: ["es"],
        fileName: () => "main.mjs",
      },
      rollupOptions: {
        output: { inlineDynamicImports: true },
      },
    },
  });
}
