import React, { useCallback, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Tldraw, ShapeUtil, HTMLContainer, Rectangle2d, getSnapshot, createShapeId, exportToBlob } from "tldraw";
import "tldraw/tldraw.css";
import { nodeTextOf, useWhiteboard, WhiteboardToolbar } from "../../shared/whiteboard-toolbar.jsx";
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
      '<svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" fill="none">' + el.outerHTML + "</svg>";
    out[el.id] = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svg)));
  }
  return out;
})();
const assetUrls = getAssetUrlsByImport();
for (const name of Object.keys(assetUrls.icons)) {
  if (iconDataUrls[name]) assetUrls.icons[name] = iconDataUrls[name];
}

const logseq = createPlugin("logseq-tldraw");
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

const flushBeforeNavigate = new WeakMap();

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

  // The default HTML exporter reads an iframe document that an opaque
  // sandbox cannot access. Draw the label and title directly into the SVG.
  toSvg(shape) {
    const { w, h, kind, initialText } = shape.props;
    const columns = Math.max(1, Math.floor((w - 20) / 8));
    const chars = Array.from(initialText);
    const rows = Math.max(1, Math.min(3, Math.floor((h - 26) / 18)));
    return (
      <svg width={w} height={h} fontFamily="system-ui, sans-serif">
        <rect x="1" y="1" width={w - 2} height={h - 2} rx="8" fill="#fff" stroke="#c9ced6" />
        <text x="10" y="19" fontSize="10" fill="#526273">
          {kind === "page" ? "LOGSEQ PAGE" : "LOGSEQ BLOCK"}
        </text>
        {Array.from({ length: rows }, (_, i) => (
          <text key={i} x="10" y={39 + i * 18} fontSize="13" fill="#1c1f24">
            {chars.slice(i * columns, (i + 1) * columns).join("")}
          </text>
        ))}
      </svg>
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
    flushBeforeNavigate
      .get(this.editor)?.()
      .then((ok) => {
        if (!ok) return;
        if (kind === "page") logseq.navigatePage(uuid);
        else logseq.navigateBlock(uuid);
      });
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

function decode(data) {
  if (!data.document?.store && !data.store) throw Error("Invalid tldraw board.");
  return data;
}

// Store listeners are batched on animation frames. WebKit may suspend them
// while a native pane is obscured, so record edits at the document boundary.
function watchDocument(editor, changed) {
  const disposers = [];
  const edit = (_, source) => {
    if (source === "user") changed();
  };
  for (const type of editor.store.scopedTypes.document) {
    disposers.push(
      editor.sideEffects.registerAfterCreateHandler(type, edit),
      editor.sideEffects.registerAfterChangeHandler(type, (_, record, source) => edit(record, source)),
      editor.sideEffects.registerAfterDeleteHandler(type, edit),
    );
  }
  return () => disposers.forEach(dispose => dispose());
}

function App() {
  const editorRef = useRef(null);
  const model = useWhiteboard(
    logseq,
    ".tldr",
    decode,
    () => JSON.stringify(getSnapshot(editorRef.current.store)),
    () => {
      const editor = editorRef.current;
      const ids = [...editor.getCurrentPageShapeIds()];
      return ids.length
        ? exportToBlob({
            editor,
            ids,
            format: "png",
            opts: { background: true, scale: 0.5, padding: 16 },
          })
        : null;
    },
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

  return (
    <div className="wb-shell">
      <WhiteboardToolbar model={model} insert={insertNode} />
      <div className="wb-canvas" inert={model.busy ? "" : undefined}>
        {model.board && (
          <Tldraw
            key={model.board.name}
            assetUrls={assetUrls}
            shapeUtils={[LogseqNodeShapeUtil]}
            snapshot={model.board.data}
            onMount={(editor) => {
              editorRef.current = editor;
              flushBeforeNavigate.set(editor, model.flush);
              if (model.board.create) model.changed();
              return watchDocument(editor, model.changed);
            }}
          />
        )}
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
