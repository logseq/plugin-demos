import React, { useCallback, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Excalidraw, serializeAsJSON, restore, exportToBlob } from "@excalidraw/excalidraw";
import "@excalidraw/excalidraw/index.css";
import { createPlugin } from "../../shared/logseq-webview-sdk.js";
// excalidraw registers its fonts through the FontFace API with CDN
// urls; FontFace loads bypass fetch/service hooks, so the constructor
// itself is wrapped and every font file is inlined as a data url —
// the island is offline-self-contained either way.
const fontFiles = import.meta.glob("./fonts/*.woff2", { eager: true, query: "?url", import: "default" });
const fontByName = {};
for (const [path, url] of Object.entries(fontFiles)) {
  fontByName[path.slice(path.lastIndexOf("/") + 1)] = url;
}
const NativeFontFace = window.FontFace;
window.FontFace = class extends NativeFontFace {
  constructor(family, source, descriptors) {
    if (typeof source === "string") {
      const match = source.match(/([^/()\s]+\.woff2)/);
      if (match && fontByName[match[1]]) source = `url(${fontByName[match[1]]})`;
    }
    super(family, source, descriptors);
  }
};



const logseq = createPlugin("logseq-excalidraw");
const STORE_DIR = "whiteboards";
const EXT = ".excalidraw";

function entityField(entity, suffix) {
  if (!entity || typeof entity !== "object") return null;
  for (const key of Object.keys(entity)) {
    if (key === suffix || key.endsWith("/" + suffix)) return entity[key];
  }
  return null;
}

function nodeTextOf(entity) {
  if (!entity) return null;
  const title = entityField(entity, "title") || entityField(entity, "name");
  if (typeof title === "string" && title.trim()) return title.replace(/\s+/g, " ").trim().slice(0, 280);
  return null;
}

/* block-bound scenes arrive as a full asset-relative path in the
   scene query param (assets/<block-uuid>.<ext>); picker boards are bare
   names that live under whiteboards/ */
function scenePath(name) {
  return name.includes("/") || name.endsWith(EXT) ? name : `${STORE_DIR}/${name}${EXT}`;
}

const params = new URLSearchParams(window.location.search);
const boundScene = params.get("scene");
const boundCover = params.get("cover");

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1]);
    r.onerror = reject;
    r.readAsDataURL(blob);
  });
}

async function listScenes() {
  try {
    const entries = await logseq.listAssets(STORE_DIR);
    return (entries || []).filter((n) => n.endsWith(EXT)).map((n) => n.slice(0, -EXT.length));
  } catch (_) {
    return [];
  }
}

let counter = 0;
function nextId() {
  return "ls-" + Date.now().toString(36) + "-" + ++counter;
}

/* a logseq node card is a rectangle + centered text pair, both carrying
   customData.logseqNode so embeds survive scene round trips and can be
   re-resolved against the graph; the rectangle's link routes clicks
   through the bridge (onLinkOpen below) */
function cardElements({ uuid, kind, text, x, y }) {
  const w = 280;
  const h = 96;
  const rectId = nextId();
  const textId = nextId();
  const label = (kind === "page" ? "Page: " : "") + (text || "…");
  const lines = [];
  let rest = label;
  while (rest.length && lines.length < 4) {
    lines.push(rest.slice(0, 34));
    rest = rest.slice(34);
  }
  const content = lines.join("\n");
  const customData = { logseqNode: { uuid, kind } };
  const base = {
    angle: 0,
    strokeColor: "#8a919c",
    backgroundColor: "#ffffff",
    fillStyle: "solid",
    strokeWidth: 1,
    strokeStyle: "solid",
    roughness: 0,
    opacity: 100,
    groupIds: [],
    frameId: null,
    roundness: { type: 3 },
    seed: Math.floor(Math.random() * 2 ** 31),
    version: 1,
    versionNonce: Math.floor(Math.random() * 2 ** 31),
    isDeleted: false,
    boundElements: null,
    updated: Date.now(),
    link: null,
    locked: false,
  };
  return [
    {
      ...base,
      id: rectId,
      type: "rectangle",
      x,
      y,
      width: w,
      height: h,
      customData,
      link: `logseq://${kind}/${uuid}`,
    },
    {
      ...base,
      id: textId,
      type: "text",
      x: x + 12,
      y: y + 12,
      width: w - 24,
      height: h - 24,
      text: content,
      fontSize: 14,
      fontFamily: 1,
      textAlign: "left",
      verticalAlign: "top",
      baseline: 18,
      containerId: null,
      originalText: content,
      lineHeight: 1.25,
      strokeColor: "#1c1f24",
      customData,
    },
  ];
}

const btnStyle = {
  background: "#fff",
  border: "1px solid #d5dae1",
  borderRadius: 6,
  padding: "4px 8px",
  fontSize: 12,
  cursor: "pointer",
};

const panelStyle = {
  position: "absolute",
  top: 44,
  right: 8,
  zIndex: 401,
  background: "#fff",
  border: "1px solid #d5dae1",
  borderRadius: 8,
  padding: 6,
  minWidth: 180,
  maxHeight: 300,
  overflowY: "auto",
  boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
  fontFamily: "system-ui, sans-serif",
};

function App() {
  const apiRef = useRef(null);
  const [docName, setDocName] = useState(boundScene || "untitled");
  const [scenes, setScenes] = useState([]);
  const [status, setStatus] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pageQuery, setPageQuery] = useState("");
  const [pageResults, setPageResults] = useState([]);
  const saveTimer = useRef(null);
  const loadedRef = useRef(false);
  const sceneRef = useRef({ elements: [], appState: {}, files: {} });

  const refreshScenes = useCallback(async () => {
    setScenes(await listScenes());
  }, []);

  useEffect(() => {
    refreshScenes();
  }, [refreshScenes]);

  const saveNow = useCallback(async () => {
    if (!loadedRef.current) return;
    try {
      const { elements, appState, files } = sceneRef.current;
      const json = serializeAsJSON(elements, appState, files, "local");
      await logseq.writeAsset(scenePath(docName), json);
      if (boundCover && docName === boundScene) {
        try {
          /* onChange keeps soft-deleted elements — exportToBlob draws them
             unless filtered, while a cleared board must empty the cover
             rather than leave the previous png in place */
          const visible = elements.filter((el) => !el.isDeleted);
          if (!visible.length) {
            await logseq.writeAsset(boundCover, "", "base64");
          } else {
            const blob = await exportToBlob({
              elements: visible,
              appState: { ...appState, exportBackground: true },
              files,
              mimeType: "image/png",
            });
            await logseq.writeAsset(boundCover, await blobToBase64(blob), "base64");
          }
        } catch (e) {
          /* cover export is best-effort — the scene itself is already saved */
        }
      }
      setStatus("saved " + new Date().toLocaleTimeString());
    } catch (e) {
      setStatus("save failed: " + e.message);
    }
  }, [docName]);

  const scheduleSave = useCallback(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(saveNow, 800);
  }, [saveNow]);

  const openScene = useCallback(async (name) => {
    const api = apiRef.current;
    if (!api) return;
    loadedRef.current = false;
    try {
      const file = await logseq.readAsset(scenePath(name));
      if (file && file.data) {
        const parsed = JSON.parse(file.data);
        const restored = restore(parsed, null, null, { repair: true });
        api.updateScene({
          elements: restored.elements || [],
          appState: {},
        });
        if (restored.files && api.addFiles) {
          const files = Object.values(restored.files);
          if (files.length) api.addFiles(files);
        }
      } else {
        api.updateScene({ elements: [], appState: {} });
      }
      setDocName(name);
      setStatus("");
      loadedRef.current = true;
    } catch (e) {
      setStatus("open failed: " + e.message);
    }
  }, []);

  const insertNode = useCallback((uuid, kind, text) => {
    const api = apiRef.current;
    if (!api) return;
    const { width, height } = api.getAppState();
    const x = (width || 800) / 2 - 140;
    const y = (height || 600) / 2 - 48;
    api.updateScene({
      elements: [
        ...api.getSceneElements(),
        ...cardElements({ uuid, kind, text, x, y }),
      ],
    });
  }, []);

  const insertCurrentPage = useCallback(async () => {
    try {
      const page = await logseq.getCurrentPage();
      const uuid = entityField(page, "uuid");
      const title = nodeTextOf(page) || "page";
      if (uuid) insertNode(uuid, "page", title);
      else setStatus("no current page");
    } catch (e) {
      setStatus("insert failed: " + e.message);
    }
  }, [insertNode]);

  useEffect(() => {
    let cancelled = false;
    const q = pageQuery.trim().toLowerCase();
    if (!q) {
      setPageResults([]);
      return;
    }
    (async () => {
      try {
        const pages = await logseq.getAllPages();
        if (cancelled) return;
        const matches = (pages || [])
          .map((p) => ({ uuid: entityField(p, "uuid"), title: nodeTextOf(p) }))
          .filter((p) => p.uuid && p.title && p.title.toLowerCase().includes(q))
          .slice(0, 8);
        setPageResults(matches);
      } catch (_) {}
    })();
    return () => {
      cancelled = true;
    };
  }, [pageQuery]);

  useEffect(() => {
    // refresh card texts when the graph changes: the uuid identity in
    // customData is stable, so re-resolve titles in place
    let off = null;
    logseq.onGraphChanged(async () => {
      const api = apiRef.current;
      if (!api || !loadedRef.current) return;
      const elements = api.getSceneElements();
      let changed = false;
      const next = [];
      for (const el of elements) {
        const node = el.customData && el.customData.logseqNode;
        if (el.type === "text" && node) {
          try {
            const block = await logseq.getBlock(node.uuid);
            const entity = block || (await logseq.getPage(node.uuid));
            const fresh = nodeTextOf(entity);
            if (fresh && el.text && !el.text.startsWith((node.kind === "page" ? "Page: " : "") + fresh.slice(0, 20))) {
              const label = (node.kind === "page" ? "Page: " : "") + fresh;
              const lines = [];
              let rest = label;
              while (rest.length && lines.length < 4) {
                lines.push(rest.slice(0, 34));
                rest = rest.slice(34);
              }
              next.push({ ...el, text: lines.join("\n"), originalText: lines.join("\n") });
              changed = true;
              continue;
            }
          } catch (_) {}
        }
        next.push(el);
      }
      if (changed) api.updateScene({ elements: next });
    }).then((unsub) => (off = unsub));
    return () => off && off();
  }, []);

  useEffect(() => {
    const flush = () => { saveNow(); };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", flush);
    };
  }, [saveNow]);

  async function saveNowIfNeeded() {
    if (saveTimer.current) {
      clearTimeout(saveTimer.current);
      saveTimer.current = null;
    }
    await saveNow();
  }

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <Excalidraw
        excalidrawAPI={(api) => {
          if (!apiRef.current) {
            apiRef.current = api;
            openScene(boundScene || "untitled");
          }
        }}
        onChange={(elements, appState, files) => {
          sceneRef.current = { elements, appState, files };
          if (loadedRef.current) scheduleSave();
        }}
        onLinkOpen={(element, event) => {
          const link = element.link || "";
          const match = link.match(/^logseq:\/\/(block|page)\/(.+)$/);
          if (match) {
            /* only intercept the logseq scheme: excalidraw's own
               link-to-element navigation needs the default path, and
               the window.open fallback must not run for links the
               bridge handles (the sandbox blocks it noisily) */
            event.preventDefault();
            if (match[1] === "block") logseq.navigateBlock(match[2]);
            else logseq.navigatePage(match[2]);
          }
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 8,
          right: 8,
          zIndex: 400,
          display: "flex",
          gap: 6,
          alignItems: "center",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <button onClick={() => setPickerOpen((v) => !v)} style={btnStyle}>
          {docName}
        </button>
        <button
          onClick={async () => {
            // window.prompt is blocked inside the sandboxed island —
            // auto-name instead; rename arrives with the document picker
            let n = scenes.length + 1;
            while (scenes.includes("board-" + n)) n += 1;
            const name = "board-" + n;
            await saveNowIfNeeded();
            openScene(name);
            refreshScenes();
          }}
          style={btnStyle}
        >
          + new
        </button>
        <button onClick={insertCurrentPage} style={btnStyle} title="Insert the current Logseq page as a card">
          + current page
        </button>
        <input
          value={pageQuery}
          onChange={(e) => setPageQuery(e.target.value)}
          placeholder="search pages…"
          style={{ ...btnStyle, width: 140 }}
        />
        {status && <span style={{ fontSize: 11, color: "#8a919c" }}>{status}</span>}
      </div>
      {pickerOpen && (
        <div style={panelStyle}>
          {scenes.length === 0 && <div style={{ fontSize: 12, color: "#8a919c" }}>no saved whiteboards</div>}
          {scenes.map((name) => (
            <div
              key={name}
              onClick={async () => {
                await saveNowIfNeeded();
                openScene(name);
                setPickerOpen(false);
              }}
              style={{ padding: "4px 6px", cursor: "pointer", borderRadius: 4, fontSize: 13 }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "#eef1f5")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
            >
              {name}
            </div>
          ))}
        </div>
      )}
      {pageResults.length > 0 && (
        <div style={{ ...panelStyle, top: 44 }}>
          {pageResults.map((p) => (
            <div
              key={p.uuid}
              onClick={() => {
                insertNode(p.uuid, "page", p.title);
                setPageQuery("");
                setPageResults([]);
              }}
              style={{ padding: "4px 6px", cursor: "pointer", borderRadius: 4, fontSize: 13 }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "#eef1f5")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
            >
              {p.title}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
