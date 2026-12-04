import React, { useCallback, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Tldraw,
  ShapeUtil,
  HTMLContainer,
  Rectangle2d,
  getSnapshot,
  loadSnapshot,
  createShapeId,
  exportToBlob,
} from "tldraw";
import "tldraw/tldraw.css";
import { createPlugin } from "../../shared/logseq-webview-sdk.js";
import { getAssetUrlsByImport } from "@tldraw/assets/imports.vite";
import iconSpriteRaw from "@tldraw/assets/icons/icon/0_merged.svg?raw";

// Sandboxed islands have an opaque origin, so the merged svg sprite can
// never resolve through the network layer; split it in-memory into one
// data-url svg per icon id instead.
const iconDataUrls = (() => {
  const doc = new DOMParser().parseFromString(iconSpriteRaw, "image/svg+xml");
  const out = {};
  for (const el of doc.documentElement.children) {
    if (!el.id) continue;
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" fill="none">' +
      el.outerHTML +
      "</svg>";
    out[el.id] = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svg)));
  }
  return out;
})();
const assetUrls = getAssetUrlsByImport();
for (const name of Object.keys(assetUrls.icons)) {
  if (iconDataUrls[name]) assetUrls.icons[name] = iconDataUrls[name];
}

const logseq = createPlugin("logseq-tldraw");
const STORE_DIR = "whiteboards";
const EXT = ".tldr";

/* ---------- logseq entity helpers ---------- */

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
  if (typeof title === "string" && title.trim()) {
    // db titles can be markdown-ish; strip the heaviest noise for the card
    return title.replace(/\s+/g, " ").trim().slice(0, 280);
  }
  return null;
}

async function fetchNodeText(uuid) {
  try {
    const block = await logseq.getBlock(uuid);
    if (block) {
      const text = nodeTextOf(block);
      if (text) return { kind: "block", text };
    }
  } catch (_) {}
  try {
    const page = await logseq.getPage(uuid);
    if (page) {
      const text = nodeTextOf(page);
      if (text) return { kind: "page", text };
    }
  } catch (_) {}
  return null;
}

/* set by the mounted App — the shape util is a static class with no
   access to component state, so the debounced-save flush reaches it
   through here */
let flushBeforeNavigate = null;
let editSeq = 0;
let savedSeq = -1;

/* ---------- logseq-node shape ---------- */

class LogseqNodeShapeUtil extends ShapeUtil {
  static type = "logseq-node";

  getDefaultProps() {
    return { w: 280, h: 96, uuid: "", kind: "block", initialText: "" };
  }

  getGeometry(shape) {
    return new Rectangle2d({
      width: shape.props.w,
      height: shape.props.h,
      isFilled: true,
    });
  }

  component(shape) {
    return (
      <HTMLContainer style={{ pointerEvents: "all" }}>
        <LogseqNodeCard shape={shape} />
      </HTMLContainer>
    );
  }

  indicator(shape) {
    return <rect width={shape.props.w} height={shape.props.h} rx={8} />;
  }

  canResize() {
    return true;
  }

  onResize(shape, info) {
    return {
      props: {
        w: Math.max(160, info.scaleX * shape.props.w),
        h: Math.max(56, info.scaleY * shape.props.h),
      },
    };
  }

  onDoubleClick(shape) {
    const { uuid, kind } = shape.props;
    if (!uuid) return;
    const navigate = () =>
      kind === "page" ? logseq.navigatePage(uuid) : logseq.navigateBlock(uuid);
    if (!flushBeforeNavigate) {
      navigate();
      return;
    }
    // flush before leaving: only navigate once the scene write landed —
    // navigating away on a failed save would silently drop the last edits.
    // an edit landing after the flushed snapshot was captured bumps
    // editSeq past savedSeq, so flush again until the write is current
    const flushUntilCurrent = () => {
      flushBeforeNavigate().then((ok) => {
        if (!ok) return;
        if (savedSeq === editSeq) navigate();
        else flushUntilCurrent();
      });
    };
    flushUntilCurrent();
  }
}

function LogseqNodeCard({ shape }) {
  const { uuid, kind, initialText } = shape.props;
  const [text, setText] = useState(initialText || "…");
  const [missing, setMissing] = useState(false);

  const refresh = useCallback(async () => {
    const result = await fetchNodeText(uuid);
    if (result) {
      setText(result.text);
      setMissing(false);
    } else {
      setMissing(true);
    }
  }, [uuid]);

  useEffect(() => {
    refresh();
    let off = null;
    logseq.onGraphChanged(() => refresh()).then((unsub) => (off = unsub));
    return () => off && off();
  }, [refresh]);

  return (
    <div
      title="Double-click to open in Logseq"
      style={{
        width: "100%",
        height: "100%",
        boxSizing: "border-box",
        borderRadius: 8,
        border: "1px solid var(--color-muted-2, #c9ced6)",
        background: "var(--color-panel, #ffffff)",
        padding: "8px 10px",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        gap: 4,
        cursor: "pointer",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <div
        style={{
          fontSize: 10,
          letterSpacing: 0.6,
          textTransform: "uppercase",
          color: missing ? "#c33" : "#8a919c",
          display: "flex",
          alignItems: "center",
          gap: 4,
        }}
      >
        <span>{missing ? "missing" : kind === "page" ? "Logseq page" : "Logseq block"}</span>
      </div>
      <div
        style={{
          fontSize: 13,
          lineHeight: "18px",
          color: "#1c1f24",
          overflow: "hidden",
          display: "-webkit-box",
          WebkitLineClamp: 3,
          WebkitBoxOrient: "vertical",
          wordBreak: "break-word",
        }}
      >
        {missing ? "node not found" : text}
      </div>
    </div>
  );
}

/* ---------- document persistence ---------- */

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

/* ---------- app ---------- */

function App() {
  const editorRef = useRef(null);
  const initialDoc = boundScene || "untitled";
  const [docName, setDocName] = useState(initialDoc);
  const docNameRef = useRef(initialDoc);
  const [scenes, setScenes] = useState([]);
  const [status, setStatus] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pageQuery, setPageQuery] = useState("");
  const [pageResults, setPageResults] = useState([]);
  const saveTimer = useRef(null);
  const loadedRef = useRef(false);

  const refreshScenes = useCallback(async () => {
    setScenes(await listScenes());
  }, []);

  useEffect(() => {
    refreshScenes();
  }, [refreshScenes]);

  const saveNow = useCallback(async () => {
    const editor = editorRef.current;
    if (!editor || !loadedRef.current) return;
    const seq = editSeq;
    try {
      const snapshot = getSnapshot(editor.store);
      await logseq.writeAsset(scenePath(docNameRef.current), JSON.stringify(snapshot));
      if (boundCover && docNameRef.current === boundScene) {
        try {
          const ids = [...editor.getCurrentPageShapeIds()];
          if (!ids.length) {
            /* an emptied board must not keep the previous cover — write an
               empty file so the preview clears instead of going stale */
            await logseq.writeAsset(boundCover, "", "base64");
          } else {
            const blob = await exportToBlob({
              editor,
              ids,
              format: "png",
              opts: { background: true, scale: 0.5, padding: 16 },
            });
            await logseq.writeAsset(boundCover, await blobToBase64(blob), "base64");
          }
        } catch (e) {
          /* cover export is best-effort — the scene itself is already saved */
        }
      }
      savedSeq = seq;
      setStatus("saved " + new Date().toLocaleTimeString());
      return true;
    } catch (e) {
      setStatus("save failed: " + e.message);
      return false;
    }
  }, [docName]);

  useEffect(() => {
    flushBeforeNavigate = saveNow;
    return () => {
      flushBeforeNavigate = null;
    };
  }, [saveNow]);

  const scheduleSave = useCallback(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(saveNow, 800);
  }, [saveNow]);

  const openScene = useCallback(
    async (name) => {
      const editor = editorRef.current;
      if (!editor) return;
      loadedRef.current = false;
      try {
        const file = await logseq.readAsset(scenePath(name));
        editor.store.mergeRemoteChanges(() => {
          editor.selectNone();
          const all = editor.getCurrentPageShapeIds();
          if (all.size) editor.deleteShapes([...all]);
          if (file && file.data) {
            loadSnapshot(editor.store, JSON.parse(file.data));
          }
        });
        docNameRef.current = name;
      setDocName(name);
        setStatus("");
      loadedRef.current = true;
      } catch (e) {
        setStatus("open failed: " + e.message);
      }
    },
    []
  );

  const insertNode = useCallback((uuid, kind, text) => {
    const editor = editorRef.current;
    if (!editor) return;
    const center = editor.getViewportScreenCenter();
    const point = editor.screenToPage(center);
    editor.createShape({
      id: createShapeId(),
      type: "logseq-node",
      x: point.x - 140,
      y: point.y - 48,
      props: { uuid, kind, initialText: text || "" },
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
    // page search for the insert picker — client-filtered all-pages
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

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <Tldraw
        assetUrls={assetUrls}
        shapeUtils={[LogseqNodeShapeUtil]}
        onMount={(editor) => {
          window.__editor = editor;
          editorRef.current = editor;
          openScene(docName);
          editor.store.listen(
            (entry) => {
              if (entry.source !== "user") return;
              editSeq += 1;
              scheduleSave();
            },
            { scope: "document", source: "user" }
          );
        }}
      />
      {/* host bridge chrome: document picker + node insertion */}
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
            const name = prompt("New whiteboard name", "untitled-" + (scenes.length + 1));
            if (name && /^[\w.-]+$/.test(name)) {
              await saveNowIfNeeded();
              openScene(name);
              refreshScenes();
            }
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

  useEffect(() => {
    // sandboxed islands vanish without warning when the host navigates —
    // flush the debounced save on any hide signal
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

createRoot(document.getElementById("root")).render(<App />);
