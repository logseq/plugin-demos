import "./fonts.js";
import React, { useCallback, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { Excalidraw, hashElementsVersion, serializeAsJSON, restore, exportToBlob } from "@excalidraw/excalidraw";
import "@excalidraw/excalidraw/index.css";
import { createPlugin } from "../../shared/logseq-webview-sdk.js";
import { nodeTextOf, useWhiteboard, WhiteboardToolbar } from "../../shared/whiteboard-toolbar.jsx";

const logseq = createPlugin("logseq-excalidraw");

let counter = 0;
function nextId() {
  return "ls-" + Date.now().toString(36) + "-" + ++counter;
}

/* a logseq node card is a rectangle + centered text pair, both carrying
   customData.logseqNode so embeds survive scene round trips and can be
   re-resolved against the graph; the rectangle's link routes clicks
   through the bridge (onLinkOpen below) */
function wrapLabel(label) {
  const points = Array.from(label);
  const lines = [];
  for (let i = 0; i < points.length && i < 136; i += 34) {
    lines.push(points.slice(i, i + 34).join(""));
  }
  return lines.join("\n");
}

function cardElements({ uuid, kind, text, x, y }) {
  const w = 280;
  const h = 96;
  const rectId = nextId();
  const textId = nextId();
  const label = (kind === "page" ? "Page: " : "") + (text || "…");
  const content = wrapLabel(label);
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

function decode(data) {
  if (!Array.isArray(data.elements)) throw Error("Invalid Excalidraw board.");
  return restore(data, null, null, { repairBindings: true });
}

function App() {
  const apiRef = useRef(null);
  const previous = useRef(null);
  const model = useWhiteboard(
    logseq,
    ".excalidraw",
    decode,
    () => {
      const api = apiRef.current;
      return serializeAsJSON(api.getSceneElements(), api.getAppState(), api.getFiles(), "local");
    },
    () => {
      const api = apiRef.current;
      const elements = api.getSceneElements();
      return elements.length
        ? exportToBlob({
            elements,
            appState: { ...api.getAppState(), exportBackground: true },
            files: api.getFiles(),
            mimeType: "image/png",
          })
        : null;
    },
  );

  const insertNode = useCallback((uuid, kind, text) => {
    const api = apiRef.current;
    if (!api) return;
    const { width, height, scrollX, scrollY, zoom } = api.getAppState();
    const x = width / (2 * zoom.value) - scrollX - 140;
    const y = height / (2 * zoom.value) - scrollY - 48;
    api.updateScene({
      elements: [...api.getSceneElements(), ...cardElements({ uuid, kind, text, x, y })],
    });
  }, []);

  useEffect(() => {
    // refresh card texts when the graph changes: the uuid identity in
    // customData is stable, so re-resolve titles in place
    let off = null;
    logseq
      .onGraphChanged(async () => {
        const api = apiRef.current;
        if (!api) return;
        const elements = api.getSceneElements();
        const version = hashElementsVersion(elements);
        let changed = false;
        const next = [];
        for (const el of elements) {
          const node = el.customData && el.customData.logseqNode;
          if (el.type === "text" && node) {
            try {
              const block = await logseq.getBlock(node.uuid);
              const entity = block || (await logseq.getPage(node.uuid));
              const fresh = nodeTextOf(entity);
              const text = wrapLabel((node.kind === "page" ? "Page: " : "") + fresh);
              if (fresh && text !== el.text) {
                next.push({ ...el, text, originalText: text, version: el.version + 1 });
                changed = true;
                continue;
              }
            } catch (_) {}
          }
          next.push(el);
        }
        if (changed && apiRef.current === api && hashElementsVersion(api.getSceneElements()) === version)
          api.updateScene({ elements: next });
      })
      .then((unsub) => (off = unsub));
    return () => off && off();
  }, []);

  return (
    <div className="wb-shell">
      <WhiteboardToolbar model={model} insert={insertNode} />
      <div className="wb-canvas" inert={model.busy ? "" : undefined}>
        {model.board && (
          <Excalidraw
            key={model.board.name}
            initialData={model.board.data}
            excalidrawAPI={(api) => {
              apiRef.current = api;
            }}
            onChange={(elements, state, files) => {
              // Excalidraw also notifies on hover and host rerenders. Neither
              // may schedule a write or turn the save status back to unsaved.
              const version = [
                hashElementsVersion(elements),
                state.viewBackgroundColor,
                state.gridSize,
                Object.keys(files).length,
              ].join("|");
              const first = previous.current?.board !== model.board;
              const edited = first ? model.board.create : previous.current.version !== version;
              previous.current = { board: model.board, version };
              if (edited) model.changed();
            }}
            onLinkOpen={async (element, event) => {
              const match = element.link?.match(/^logseq:\/\/(block|page)\/(.+)$/);
              if (!match) return;
              event.preventDefault();
              if (!(await model.flush())) return;
              if (match[1] === "block") logseq.navigateBlock(match[2]);
              else logseq.navigatePage(match[2]);
            }}
          />
        )}
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
