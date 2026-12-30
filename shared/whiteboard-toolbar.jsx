import React, { useEffect, useRef, useState } from "react";
import "./whiteboard-toolbar.css";

const params = new URLSearchParams(window.location.search);
const boundScene = params.get("scene");
const boundCover = params.get("cover");
const initial = boundScene || "untitled";

export function entityField(entity, suffix) {
  if (!entity) return null;
  const key = Object.keys(entity).find((k) => k === suffix || k.endsWith("/" + suffix));
  return key && entity[key];
}

export function nodeTextOf(entity) {
  const title = entityField(entity, "title") || entityField(entity, "name");
  return typeof title === "string" ? Array.from(title.trim().replace(/\s+/g, " ")).slice(0, 280).join("") : "";
}

function encodeCover(blob) {
  if (!blob) return "";
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

// A single writer drains edits that arrive during an asset write. Keep the
// current canvas mounted until saving and decoding its replacement both succeed.
export function useWhiteboard(logseq, ext, decode, snapshot, cover) {
  const [board, setBoard] = useState(null);
  const [status, setStatus] = useState("Opening…");
  const [busy, setBusy] = useState(false);
  const boardRef = useRef(null);
  const opening = useRef(false);
  const dirty = useRef(false);
  const writer = useRef(null);
  const timer = useRef(null);

  function path(name) {
    return name === boundScene && (name.includes("/") || name.endsWith(ext)) ? name : "whiteboards/" + name + ext;
  }

  async function write() {
    while (dirty.current) {
      dirty.current = false;
      setStatus("Saving…");
      const name = boardRef.current.name;
      try {
        await logseq.writeAsset(path(name), snapshot());
      } catch {
        dirty.current = true;
        setStatus("Save failed");
        return false;
      }
      if (boundCover && name === boundScene) {
        try {
          await logseq.writeAsset(boundCover, await encodeCover(await cover()), "base64");
        } catch {
          setStatus("Saved without preview");
          continue;
        }
      }
      setStatus("Saved");
    }
    return true;
  }

  function flush() {
    clearTimeout(timer.current);
    if (!writer.current)
      writer.current = write().finally(() => {
        writer.current = null;
      });
    return writer.current;
  }

  function changed() {
    if (!boardRef.current) return;
    dirty.current = true;
    setStatus("Unsaved");
    clearTimeout(timer.current);
    timer.current = setTimeout(flush, 800);
  }

  async function open(name, create = false) {
    if (opening.current) return;
    if (name === boardRef.current?.name) {
      if (create) throw Error("This board is already open.");
      return;
    }
    opening.current = true;
    setBusy(true);
    try {
      if (!(await flush())) throw Error("Save the current board before switching.");
      const file = await logseq.readAsset(path(name));
      if (create && file) throw Error("A board with this name already exists.");
      if (!create && boardRef.current && !file) throw Error("Board not found. Reopen the list to refresh it.");
      let data;
      if (file?.data) {
        try {
          data = decode(JSON.parse(file.data));
        } catch {
          throw Error("This board could not be read. Check the original file.");
        }
      }
      if (dirty.current && !(await flush())) throw Error("Save the current board before switching.");
      const next = { name, data, create };
      boardRef.current = next;
      setBoard(next);
      setStatus(file ? "Saved" : "");
    } finally {
      opening.current = false;
      setBusy(false);
    }
  }

  function start() {
    open(initial).catch(() => setStatus("Open failed"));
  }

  useEffect(() => {
    start();
    const hide = () => {
      if (document.hidden) flush();
    };
    // A native pane can disappear before pagehide runs. Keep its asset
    // bridge alive until the last scene and any bound preview are written.
    const beforeClose = async ({ source, data }) => {
      if (source !== window.parent || data?.ns !== "logseq-plugin" || data.type !== "flush") return;
      const ok = await flush();
      window.parent.postMessage({ ns: "logseq-plugin", type: "flushed", ok }, "*");
    };
    window.addEventListener("message", beforeClose);
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", hide);
    return () => {
      clearTimeout(timer.current);
      window.removeEventListener("message", beforeClose);
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);

  return { logseq, board, ext, busy, status, changed, open, flush, start };
}

const icons = {
  board: "M3 4h18v16H3z M9 4v16 M9 11h12",
  chevron: "m7 10 5 5 5-5",
  add: "M5 12h14 M12 5v14",
  page: "M6 3h8l5 5v13H6z M14 3v6h5 M9 13h7 M9 17h5",
  check: "m5 12 5 5 9-10",
};

function Icon({ name }) {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={icons[name]} />
    </svg>
  );
}

function Picker({ mode, model, insert, close }) {
  const { logseq, board, open, ext, busy } = model;
  const pages = mode === "pages";
  const creating = mode === "new";
  const [items, setItems] = useState(null);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [pending, setPending] = useState(false);
  const field = useRef(null);

  useEffect(() => {
    field.current.focus();
    if (creating) return;
    let disposed = false;
    const load = pages ? logseq.getAllPages() : logseq.listAssets("whiteboards");
    load
      .then((rows) => {
        if (disposed) return;
        const choices = pages
          ? rows
              .map((row) => ({ id: entityField(row, "uuid"), label: nodeTextOf(row) }))
              .filter((p) => p.id && p.label)
          : rows
              .filter((name) => name.endsWith(ext))
              .map((name) => ({ id: name, label: name.slice(0, -ext.length) }));
        if (boundScene && !pages && !choices.some((item) => item.label === boundScene)) {
          choices.unshift({ id: boundScene, label: boundScene });
        }
        setItems(choices.sort((a, b) => a.label.localeCompare(b.label)));
      })
      .catch(() => {
        if (!disposed) setError(pages ? "Could not load pages." : "Could not load boards.");
      });
    return () => {
      disposed = true;
    };
  }, [retry]);

  const search = query.trim().toLowerCase();
  const results = items?.filter((item) => item.label.toLowerCase().includes(search)) || [];
  const matches = results.slice(0, 60);
  const active = matches[index];
  useEffect(() => {
    document.getElementById("wb-item-" + index)?.scrollIntoView({ block: "nearest" });
  }, [index]);

  async function choose(item) {
    if (pending || busy) return;
    setPending(true);
    setError("");
    try {
      if (creating) {
        const name = query.trim();
        if (!/^[\w.-]+$/.test(name) || /^\.+$/.test(name) || name.endsWith(ext) || name.length > 128 - ext.length)
          throw Error(
            "Use a short name with letters A–Z, numbers, dots, hyphens or underscores. Omit the extension.",
          );
        await open(name, true);
      } else if (pages) {
        await insert(item.id, "page", item.label);
      } else {
        await open(item.label);
      }
      close();
    } catch (e) {
      setError(e.message);
      field.current?.focus();
    } finally {
      setPending(false);
    }
  }

  async function currentPage() {
    setPending(true);
    setError("");
    try {
      const page = await logseq.getCurrentPage();
      if (!field.current) return;
      const id = entityField(page, "uuid");
      if (!id) return setError("No current page. Choose a page below.");
      await choose({ id, label: nodeTextOf(page) || "Page" });
    } catch {
      setError("Could not read the current page.");
    } finally {
      setPending(false);
    }
  }

  const label = creating ? "Board name" : pages ? "Search pages" : "Search boards";
  return (
    <div className="wb-picker" role="group" aria-label={label}>
      <label htmlFor="wb-query">{creating ? "New board" : pages ? "Insert a page card" : "Switch board"}</label>
      <input
        id="wb-query"
        ref={field}
        readOnly={pending}
        value={query}
        placeholder={creating ? "e.g. Roadmap" : label}
        aria-label={label}
        autoComplete="off"
        onChange={(e) => {
          setQuery(e.target.value);
          setIndex(0);
          if (creating || items) setError("");
        }}
        {...(!creating && {
          role: "combobox",
          "aria-expanded": true,
          "aria-autocomplete": "list",
          "aria-controls": "wb-choices",
          "aria-activedescendant": active ? "wb-item-" + index : undefined,
        })}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return;
          if (e.key === "Enter" && (creating || active)) {
            e.preventDefault();
            choose(active);
          } else if (matches.length && ["ArrowDown", "ArrowUp"].includes(e.key)) {
            e.preventDefault();
            setIndex((index + (e.key === "ArrowDown" ? 1 : -1) + matches.length) % matches.length);
          }
        }}
      />
      {error && <div role="alert">{error}</div>}
      {!creating && !items && error && (
        <button
          onClick={() => {
            setError("");
            setRetry(retry + 1);
          }}
        >
          Retry
        </button>
      )}
      {creating ? (
        <div className="wb-actions">
          <button onClick={close}>Cancel</button>
          <button className="wb-primary" disabled={pending} onClick={() => choose()}>
            Create board
          </button>
        </div>
      ) : (
        <>
          {pages && (
            <button disabled={pending} onClick={currentPage}>
              <Icon name="page" />
              Current page
            </button>
          )}
          {!error && !matches.length && (
            <div role="status">
              {!items
                ? "Loading…"
                : search
                  ? pages
                    ? "No matching pages"
                    : "No matching boards"
                  : pages
                    ? "No pages yet"
                    : "No saved boards yet"}
            </div>
          )}
          {results.length > matches.length && (
            <div role="status">Showing 60 of {results.length}. Type to narrow the list.</div>
          )}
          <div id="wb-choices" role="listbox" aria-label={pages ? "Pages" : "Boards"}>
            {matches.map((item, i) => (
              <div
                key={item.id}
                role="option"
                id={"wb-item-" + i}
                aria-selected={i === index}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(item)}
              >
                <span>{item.label}</span>
                {!pages && board.name === item.label && <Icon name="check" />}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function WhiteboardToolbar({ model, insert }) {
  const { status, board, busy, flush, start } = model;
  const root = useRef(null);
  const trigger = useRef(null);
  const [mode, setMode] = useState(null);
  function close() {
    setMode(null);
    trigger.current?.focus();
  }
  useEffect(() => {
    if (!mode) return;
    const outside = (event) => {
      if (!root.current.contains(event.target)) setMode(null);
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [mode]);
  const toggle = (key) => ({
    disabled: !board || busy,
    "aria-expanded": mode === key,
    onClick: (event) => {
      trigger.current = event.currentTarget;
      setMode(key === mode ? null : key);
    },
  });
  return (
    <div
      ref={root}
      className="wb-toolbar"
      role="group"
      aria-label="Whiteboard controls"
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "Escape") close();
      }}
    >
      <button {...toggle("boards")} className="wb-name" title={board?.name}>
        <Icon name="board" />
        <span>{board?.name || initial}</span>
        <Icon name="chevron" />
      </button>
      <button {...toggle("new")} aria-label="New board" title="New board">
        <Icon name="add" />
        <span>New board</span>
      </button>
      <button {...toggle("pages")} aria-label="Insert page" className="wb-insert">
        <Icon name="page" />
        Insert page
      </button>
      <div className="wb-status" role="status">
        {status === "Saved" && <Icon name="check" />}
        {status}
        {status === "Save failed" && <button onClick={flush}>Retry save</button>}
        {status === "Open failed" && <button onClick={start}>Retry open</button>}
      </div>
      {mode && <Picker key={mode} mode={mode} model={model} insert={insert} close={close} />}
    </div>
  );
}
