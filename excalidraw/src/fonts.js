// The sandbox blocks remote fonts. Install the local mapping before Excalidraw
// registers font faces during module initialization.
const fonts = import.meta.glob("../node_modules/@excalidraw/excalidraw/dist/prod/fonts/*/*.woff2", {
  eager: true,
  query: "?url",
  import: "default",
});
const sources = new Map(Object.entries(fonts).map(([path, url]) => [path.split("/").pop(), url]));
window.FontFace = class extends window.FontFace {
  constructor(family, source, descriptors) {
    const name = typeof source === "string" && source.match(/([^/()\s]+\.woff2)/)?.[1];
    super(family, sources.has(name) ? `url(${sources.get(name)})` : source, descriptors);
  }
};
