import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

// single-file bundle: sandboxed iframes have an opaque origin, so every
// subresource request would be a CORS failure; inlining the whole app
// into one HTML document sidesteps that and also works from file:// or
// custom protocol handlers on native hosts
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  resolve: { dedupe: ["react", "react-dom"] },
  base: "./",
  build: {
    outDir: "dist",
    sourcemap: false,
    chunkSizeWarningLimit: 8192,
  },
});
