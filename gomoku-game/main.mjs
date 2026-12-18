const Re = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class z extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const tt = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function o(e) {
  throw new z(e);
}
function B(e) {
  let t = 0;
  for (const r of e) {
    const n = r.codePointAt(0);
    n >= 55296 && n <= 57343 && o("Invalid_request"), t += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return t;
}
function d(e) {
  let t = 0, r = 0;
  const n = /* @__PURE__ */ new Set();
  function i(a) {
    const l = B(a);
    return r += l, (l > 32768 || r > 65536) && o("Resource_limit"), a;
  }
  function s(a, l) {
    if ((++t > 4096 || l > 16 || (r += 16) > 65536) && o("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return i(a);
    if (typeof a == "number")
      return Number.isFinite(a) || o("Invalid_request"), a;
    (typeof a != "object" || n.has(a)) && o("Invalid_request");
    const m = Array.isArray(a), h = Object.getPrototypeOf(a);
    (m ? h !== Array.prototype : h !== Object.prototype && h !== null) && o("Invalid_request"), n.add(a);
    try {
      const w = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(w).some((C) => typeof C != "string") && o("Invalid_request"), m)
        return a.length > 4096 && o("Resource_limit"), Object.keys(w).length !== a.length + 1 && o("Invalid_request"), Array.from({ length: a.length }, (C, T) => {
          const X = w[String(T)];
          return (!X || !("value" in X)) && o("Invalid_request"), s(X.value, l + 1);
        });
      const j = /* @__PURE__ */ Object.create(null);
      for (const C of Object.keys(w)) {
        const T = w[C];
        "value" in T || o("Invalid_request"), T.value !== void 0 && (j[i(C)] = s(T.value, l + 1));
      }
      return j;
    } finally {
      n.delete(a);
    }
  }
  return s(e, 0);
}
function u(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && o("Invalid_request"), e;
  if (typeof e == "string")
    return d(e), e.length || o("Invalid_request"), e;
  const t = d(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && o("Invalid_request"), { uuid: t.uuid };
}
function Ue(e) {
  if (e === void 0) return !1;
  const t = d(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function rt(e) {
  typeof e != "string" && o("Invalid_request"), d(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || o("Invalid_request"), t;
}
function O(e) {
  return new Proxy(Object.freeze(e), {
    get(t, r, n) {
      if (r !== "then")
        return typeof r == "string" && !Object.prototype.hasOwnProperty.call(t, r) && o("Unsupported"), Reflect.get(t, r, n);
    }
  });
}
function Ze(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function ve(e) {
  const t = d(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema"].includes(r) && o("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && o("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(r) || typeof n != "boolean") && o("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && o("Invalid_request"), t;
}
function ne(e, t = !1) {
  const r = d(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && o("Resource_limit");
  for (const [i, s] of n)
    te(i), s === null ? t || o("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && o("Unsupported");
  return Object.fromEntries(n);
}
function nt(e) {
  const t = d(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && o("Invalid_request"), r === "keepUUID" && n && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function ot(e) {
  const t = d(e);
  let r = 0, n = 0;
  const i = (s) => {
    ++r > 32 && o("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
    for (const l of Object.keys(s))
      (l === "uuid" || l === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(l) || o("Invalid_request");
    typeof s.content != "string" && o("Invalid_request");
    const a = ne(
      "properties" in s ? s.properties : {}
    );
    return n += Object.keys(a).length, n > 32 && o("Resource_limit"), "children" in s && !Array.isArray(s.children) && o("Invalid_request"), {
      content: D(s.content),
      properties: a,
      children: Array.isArray(s.children) ? s.children.map(i) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(i);
}
function ze(e) {
  const t = d(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && o("Invalid_request"), ne("properties" in t ? t.properties : {});
}
function te(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && o("Invalid_request"), B(e) > 64 && o("Resource_limit"), e;
}
function D(e) {
  return typeof e != "string" && o("Invalid_request"), d(e);
}
function it(e, t, r = !1) {
  if (e === void 0) return;
  const n = d(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  for (const [i, s] of Object.entries(n))
    t.includes(i) || o("Invalid_request"), r && typeof s != "boolean" && o("Invalid_request"), (!r || s !== !1) && o("Unsupported");
}
function st(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > Re.length || t.some((r) => !Re.includes(r)) || new Set(t).size !== t.length) && o("Invalid_request"), O({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let Z = null, Y = null, we = !1, F = !1;
const K = /* @__PURE__ */ new Set(), Ie = [], oe = [];
let _e = 0;
function xe(e) {
  return K.add(e), Promise.prototype.then.call(
    e,
    () => K.delete(e),
    () => K.delete(e)
  ), e;
}
class at extends Promise {
  then(t, r) {
    return xe(super.then(t, r));
  }
}
function c(e) {
  if (!Z) return Promise.reject(new z("Invalid_request"));
  const t = e(Z).catch((r) => {
    throw typeof r == "string" && tt.has(r) ? new z(r) : r;
  });
  return xe(t);
}
function ct(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new z("Unsupported")) : we ? e === void 0 ? Promise.resolve() : Promise.reject(new z("Unsupported")) : new at(
    (t, r) => Ie.push({ callback: e, resolve: t, reject: r })
  );
}
const lt = 32, ut = 8192, ft = 2048;
let G = 0;
function dt(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(d(e));
  } catch (t) {
    if (t instanceof z) return `<${t.code}>`;
    throw t;
  }
}
function yt(e, t) {
  let r = 0, n = "";
  for (const i of e) {
    const s = i.codePointAt(0);
    if (s >= 55296 && s <= 57343) continue;
    const a = s < 128 ? 1 : s < 2048 ? 2 : s < 65536 ? 3 : 4;
    if (r + a > t) break;
    n += i, r += a;
  }
  return n;
}
function N(e, t) {
  if (oe.length >= lt) {
    G++;
    return;
  }
  const r = yt(
    t.map(dt).join(" "),
    ft
  ), n = B(r);
  if (_e + n > ut) {
    G++;
    return;
  }
  _e += n, oe.push({ level: e, text: r });
}
function De(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const r = d({ query: e, inputs: t });
  return c(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function gt(e) {
  const t = d(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const r of Object.keys(t)) r !== "text" && o("Unsupported");
  return c((r) => r.querySimple(t));
}
const Se = /* @__PURE__ */ new Map(), he = /* @__PURE__ */ new Map(), ye = /* @__PURE__ */ new Map();
function ht(e) {
  let t = "";
  for (const r of e) t += `${r.length}:${r}`;
  return t;
}
function pt(e) {
  return c(
    (t) => t.allocateCallback(
      (r, n) => ae(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function vt(e, t, r) {
  const n = ht(e);
  r.set(n, t);
  let i = he.get(n);
  return i || (i = pt((s) => {
    const a = Se.get(n);
    if (a) return a(s);
  }), he.set(n, i)), i;
}
function Fe(e) {
  Se.delete(e);
  const t = he.get(e);
  return t ? (he.delete(e), t) : null;
}
function Ke(e) {
  e.length !== 0 && Promise.all(e).then((t) => c((r) => r.releaseCallbacks(t))).catch(
    (t) => N("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function mt(e, t) {
  const r = ye.get(e), n = [];
  for (const i of t.keys())
    if (!r || !r.has(i)) {
      const s = Fe(i);
      s && n.push(s);
    }
  Ke(n);
}
function bt(e, t) {
  const r = [];
  for (const n of [...ye.get(e) ?? []])
    if (!t.has(n)) {
      const i = Fe(n);
      i && r.push(i);
    }
  for (const [n, i] of t) Se.set(n, i);
  t.size === 0 ? ye.delete(e) : ye.set(e, new Set(t.keys())), Ke(r);
}
async function ge(e, t, r, n) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && ie.has(e))
    return await ge(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await vt(r, e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return B(e) > 65536 && o("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || o("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && o("Resource_limit");
    const i = [];
    for (let s = 0; s < e.length; s++)
      i.push(await ge(e[s], t + 1, [...r, String(s)], n));
    return i;
  }
  if (typeof e == "object") {
    const i = Object.getPrototypeOf(e);
    i !== Object.prototype && i !== null && o("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e)) {
      B(a) > 128 && o("Resource_limit");
      const l = e[a];
      l !== void 0 && (s[a] = await ge(l, t + 1, [...r, a], n));
    }
    return s;
  }
  o("Invalid_request");
}
const Be = /* @__PURE__ */ new Map();
let Ae = !1, qe = !1, Pe = !1;
function Ye() {
  if (Be.size !== 0) {
    if (!Z) {
      Pe = !0;
      return;
    }
    qe = !0, !Ae && (Ae = !0, xe(Promise.resolve().then(kt)));
  }
}
async function Ce(e, t) {
  const r = /* @__PURE__ */ new Map();
  try {
    const n = await ge(await t(), 0, [e], r);
    await c((i) => i.setUiTree(e, n)), bt(e, r);
  } catch (n) {
    throw mt(e, r), n;
  }
}
async function kt() {
  for (; qe; ) {
    qe = !1;
    for (const [e, t] of Be)
      try {
        await Ce(e, t);
      } catch (r) {
        N("error", [r instanceof Error ? r : String(r)]);
      }
  }
  Ae = !1;
}
const ie = /* @__PURE__ */ new WeakSet();
function wt(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, Ye());
    }
  };
  return ie.add(r), r;
}
function me(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), B(e) > 64 && o("Resource_limit"), e;
}
function k(e, t) {
  for (const r of Object.keys(e))
    t.includes(r) || o("Invalid_request");
}
function p(e, t) {
  return Object.freeze({ type: e, ...t });
}
const y = O({
  text(e) {
    return typeof e == "string" ? p("text", { content: e }) : (k(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), p("text", e));
  },
  button(e) {
    return k(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && o("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && o("Invalid_request"), p("button", e);
  },
  input(e) {
    return k(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && o("Invalid_request"), p("text-input", e);
  },
  checkbox(e) {
    return k(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && o("Invalid_request"), p("checkbox", e);
  },
  link(e) {
    return k(e, ["label", "url"]), p("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? p("column", { children: e }) : (k(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), p("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? p("row", { children: e }) : (k(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !ie.has(e.flexWrap) && o("Invalid_request"), p("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return p("grid", { columns: 1, children: e });
    k(e, ["columns", "gap", "padding", "children"]);
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && ie.has(r)) && o("Invalid_request"), p("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return k(e, ["diameter", "fill", "stroke", "strokeWidth"]), p("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return k(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && o("Invalid_request"), p("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? p("overlay", { children: e }) : (k(e, ["alignment", "children"]), p("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return k(e, ["alignment", "child"]), p("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return k(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && o("Invalid_request"), p("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && ie.has(t)) && o("Invalid_request"), p("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
  },
  divider() {
    return p("divider", {});
  },
  spacer(e) {
    return p("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return p("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? p("canvas", { children: e }) : (k(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && o("Invalid_request"), p("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return k(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && o("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return k(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return k(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), p("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return k(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && o("Invalid_request"), p("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return k(e, ["tex", "display", "color", "fontSize"]), p("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? p("rich-text", { runs: e }) : (k(e, ["runs"]), p("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return k(e, ["key", "group", "child"]), p("drop-target", e);
  },
  dragSource(e) {
    k(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && o("Invalid_request");
    return p("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return k(e, ["uuid", "editable"]), p("block", e);
  }
});
function ue(e, t, r) {
  if (!F) return Promise.reject(new z("Unsupported"));
  typeof r != "function" && o("Invalid_request");
  const n = d(t);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && o("Invalid_request"), e === "shortcut" && typeof n.binding != "string" && o("Invalid_request");
  const i = {
    kind: e,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (i.icon = n.icon), typeof n.text == "string" && n.text.length > 0 && n.text.length <= 8 && (i.text = n.text), n.flip === !0 && (i.flip = !0), typeof n.binding == "string" && (i.binding = n.binding), c(
    (s) => s.registerChrome(
      d(i),
      (a, l) => ae(a, async () => (await r(l), []))
    )
  );
}
function Me(e) {
  const t = d(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t.kind, n = Object.keys(t);
  if (r === "page") {
    const i = t.title, s = t.uuid;
    if (typeof i == "string" && i.length > 0 && n.length === 2)
      return { kind: r, title: i };
    if (typeof s == "string" && n.length === 2) return { kind: r, uuid: s };
    o("Invalid_request");
  }
  if (r === "block") {
    const i = t.uuid;
    if (typeof i == "string" && n.length === 2) return { kind: r, uuid: i };
    o("Invalid_request");
  }
  if (r === "journal") {
    const i = t.date;
    if (typeof i == "string" && n.length === 2 && /^\d{4}-\d{2}-\d{2}$/.test(i))
      return { kind: r, date: i };
    o("Invalid_request");
  }
  o("Invalid_request");
}
const re = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, Ne = {
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function M(e, t) {
  return typeof t != "function" && o("Invalid_request"), re[e].push(t), Ne[e] ? Promise.resolve() : c(
    (r) => r.subscribeEvent(
      e,
      (n, i) => ae(n, async () => {
        const s = d(i);
        for (const a of re[e]) await a(s);
        return [];
      })
    )
  ).then(
    () => {
      Ne[e] = !0;
    },
    (r) => {
      const n = re[e].indexOf(t);
      throw n >= 0 && re[e].splice(n, 1), r;
    }
  );
}
const It = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], _t = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function We(e) {
  const t = d(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t;
  for (const l of Object.keys(r))
    ["url", "method", "headers", "body"].includes(l) || o("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && o("Invalid_request"), B(r.url) > 2048 && o("Resource_limit");
  const i = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  It.includes(i) || o("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && o("Invalid_request");
    const l = Object.entries(r.headers);
    l.length > 32 && o("Resource_limit");
    const m = /* @__PURE__ */ new Set();
    for (const [h, w] of l) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(h) || B(h) > 64 || typeof w != "string" || /[\u0000-\u001f\u007f]/.test(w)) && o("Invalid_request"), B(w) > 2048 && o("Resource_limit");
      const j = h.toLowerCase();
      (_t.has(j) || m.has(j)) && o("Invalid_request"), m.add(j), s[h] = w;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && o("Invalid_request"), B(r.body) > 24 * 1024 && o("Resource_limit"));
  const a = { url: r.url, method: i, headers: s };
  return typeof r.body == "string" && (a.body = r.body), d(a);
}
function At(e) {
  const t = d(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && o("Invalid_request"), O({
    status: r.status,
    headers: Ze(r.headers),
    body: r.body
  });
}
const se = /* @__PURE__ */ new Map();
let Q = null;
function qt(e) {
  if (e === void 0) return {};
  (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request");
  const t = e, r = {};
  for (const n of Object.keys(t)) {
    ["onResponse", "onChunk", "onDone", "onError"].includes(n) || o("Invalid_request");
    const i = t[n];
    typeof i != "function" && o("Invalid_request"), n === "onResponse" ? r.onResponse = i : n === "onChunk" ? r.onChunk = i : n === "onDone" ? r.onDone = i : r.onError = i;
  }
  return r;
}
async function Pt(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = se.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Ze(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (se.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (se.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function jt() {
  if (!Q) {
    const e = M(
      "network",
      (t) => Pt(t)
    );
    Q = e, e.catch(() => {
      Q === e && (Q = null);
    });
  }
  return Q;
}
function xt(e, t) {
  const r = d(t), n = ["key", "title", "width", "height", "chrome"];
  (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => !n.includes(s)) || typeof r.key != "string" || typeof r.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.title.length || r.width !== void 0 && (typeof r.width != "number" || r.width <= 0 || r.width > 1) || r.height !== void 0 && (typeof r.height != "number" || r.height <= 0 || r.height > 1) || r.chrome !== void 0 && r.chrome !== "framed" && r.chrome !== "frameless") && o("Invalid_request"), (B(r.key) > 64 || B(r.title) > 128) && o("Resource_limit");
  const i = { key: r.key, title: r.title, kind: e };
  return typeof r.width == "number" && (i.width = r.width), typeof r.height == "number" && (i.height = r.height), typeof r.chrome == "string" && (i.chrome = r.chrome), i;
}
async function be(e, t, r) {
  r !== void 0 && typeof r != "function" && o("Invalid_request");
  const n = xt(e, t), i = n.key;
  await c((s) => s.registerSurface(n)), r !== void 0 && (await Ce(i, r), Be.set(i, r));
}
function A(e, ...t) {
  const r = d([e, ...t]);
  return c((n) => n.graphSchema(r));
}
const fe = /* @__PURE__ */ new Set();
function He(e) {
  typeof e != "function" && o("Invalid_request"), (!Y?.grantedCapabilities.includes("graph_read") || !Y.grantedCapabilities.includes("db_query")) && o("Permission_denied"), re.db.length || M("db", async (r) => {
    for (const n of [...fe])
      fe.has(n) && await n(r);
  });
  const t = (r) => e(r);
  return fe.add(t), () => {
    fe.delete(t);
  };
}
const P = O({
  ready: ct,
  get baseInfo() {
    return Y || o("Invalid_request"), Y;
  },
  Editor: O({
    getAllTags: () => A("getAllTags"),
    getAllProperties: () => A("getAllProperties"),
    getTagsByName: (e) => A("getTagsByName", e),
    getTag: (e) => A("getTag", u(e)),
    getTagObjects: (e) => A("getTagObjects", u(e)),
    getProperty: (e) => A("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: r, ...n } = t;
      if (r === void 0)
        return A("createTag", e, n);
      const i = d(r);
      Array.isArray(i) || o("Invalid_request"), i.length > 32 && o("Resource_limit");
      for (const s of i)
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), te(s.name);
      return A("createTagWithProperties", e, n, i);
    },
    upsertProperty(e, t = {}, r = {}) {
      return A("upsertProperty", e, t, r);
    },
    removeProperty: (e) => A("removeProperty", e),
    addBlockTag(e, t) {
      return A("addBlockTag", u(e), u(t));
    },
    removeBlockTag(e, t) {
      return A("removeBlockTag", u(e), u(t));
    },
    addTagProperty(e, t) {
      return A("addTagProperty", u(e), u(t));
    },
    removeTagProperty(e, t) {
      return A("removeTagProperty", u(e), u(t));
    },
    addTagExtends(e, t) {
      return A("addTagExtends", u(e), u(t));
    },
    removeTagExtends(e, t) {
      return A("removeTagExtends", u(e), u(t));
    },
    setPropertyNodeTags(e, t) {
      return A("setPropertyNodeTags", u(e), t);
    },
    addPropertyValueChoices(e, t) {
      return A("addPropertyValueChoices", u(e), t.map(u));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return M("macro-render", e);
    },
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(e) {
      (e === null || typeof e != "object") && o("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await c((r) => r.setBulletThreading(t));
    },
    insertBatchBlock(e, t, r = {}) {
      const n = u(e), i = ot(t), s = nt(r);
      return c((a) => a.insertBatchBlock(n, i, s));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = u(e), i = D(t), s = ze(r);
      return c(
        (a) => a.insertPageBlock(n, i, "prepend", s)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = u(e), i = D(t), s = ze(r);
      return c(
        (a) => a.insertPageBlock(n, i, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const r = u(e), n = ne(t, !0);
      return c((i) => i.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = u(e), n = ne(t);
      return c((i) => i.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = u(e), i = D(t), s = d(r);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      const { properties: a = {}, ...l } = s, m = ne(a), h = ve(l);
      return c(
        (w) => w.createBlockWithProperties(n, i, h, m)
      );
    },
    getCurrentPageBlocksTree() {
      return c((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return c((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = u(e), n = rt(t);
      return c((i) => i.getBlockProperty(r, n));
    },
    getPageProperties(e) {
      const t = u(e);
      return c((r) => r.getPageProperties(t));
    },
    getTodayPage() {
      return c((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && o("Unsupported"), c((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = u(e);
      return c((r) => r.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = u(e);
      return c((r) => r.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = u(e);
      return c((r) => r.removeBlock(t));
    },
    moveBlock(e, t, r = {}) {
      const n = u(e), i = u(t), s = d(r);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([a, l]) => !["before", "children"].includes(a) || typeof l != "boolean"
      ) || s.before && s.children) && o("Invalid_request"), c((a) => a.moveBlock(n, i, s));
    },
    createPage(e, t, r = {}) {
      const n = D(e), i = d(r);
      if (n.trim() || o("Invalid_request"), t !== void 0) {
        const s = d(t);
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Object.keys(s).length && o("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const [s, a] of Object.entries(i))
        s === "customUUID" ? (typeof a != "string" && o("Invalid_request"), ve({ customUUID: a })) : s === "redirect" ? a !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(s) ? o("Unsupported") : o("Invalid_request");
      return c((s) => s.createPage(n, i));
    },
    renamePage(e, t) {
      const r = u(e), n = D(t);
      return n.trim() || o("Invalid_request"), c((i) => i.renamePage(r, n));
    },
    deletePage(e) {
      const t = u(e);
      return c((r) => r.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = u(e);
      return c((r) => r.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = u(e);
      return c((r) => r.getSiblingBlock("next", t));
    },
    async checkEditing() {
      return (await c((e) => e.getEditingState()))?.blockUuid ?? !1;
    },
    async getEditingBlockContent() {
      return (await c((e) => e.getEditingState()))?.text ?? null;
    },
    getCurrentBlock: () => c((e) => e.getCurrentBlock()),
    getCurrentPage: () => c((e) => e.getCurrentPage()),
    getBlock(e, t) {
      const r = Ue(t), n = u(e);
      return c(
        (i) => r ? i.getBlockTree(n) : i.getBlock(n)
      );
    },
    getPage(e, t) {
      Ue(t) && o("Unsupported");
      const r = u(e);
      return c((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = u(e);
      return c((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = u(e), i = D(t), s = ve(r);
      return c((a) => a.insertBlock(n, i, s));
    },
    updateBlock(e, t, r = {}) {
      const n = u(e), i = D(t), s = d(r);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      for (const l of Object.keys(s))
        l === "schema" && o("Unsupported"), l !== "properties" && o("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && o("Invalid_request"), Object.keys(a).length > 32 && o("Resource_limit");
      for (const [l, m] of Object.entries(a))
        te(l), m !== null && !["string", "number", "boolean"].includes(typeof m) && o("Unsupported");
      return c(
        (l) => l.updateBlock(
          n,
          i,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const i = u(e), s = te(t), a = d(r);
      if (a === null && o("Invalid_request"), Array.isArray(a) || n?.reset || n?.entityId) {
        const l = d(n ?? {});
        for (const [m, h] of Object.entries(l))
          (!["reset", "entityId"].includes(m) || typeof h != "boolean") && o("Invalid_request");
        return A(
          "assignProperty",
          i,
          s,
          Array.isArray(a) ? a : [a],
          l.reset ?? !1,
          l.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && o("Unsupported"), it(n, ["reset", "entityId"], !0), c((l) => l.upsertBlockProperty(i, s, a));
    },
    removeBlockProperty(e, t) {
      const r = u(e), n = te(t);
      return c((i) => i.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = u(e);
      return c((r) => r.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return ue("block-context-menu", e, t);
    }
  }),
  DB: O({
    onChanged: He,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), He(({ blocks: r, txData: n, txMeta: i }) => {
        const s = r.find((a) => a.uuid === e);
        if (s) return t(s, n, i);
      });
    },
    q: De,
    datascriptQuery: De,
    querySimple: gt
  }),
  state: wt,
  ui: y,
  useSettingsSchema(e) {
    if (!F) return Promise.reject(new z("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((r) => {
      const n = d(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && o("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && o("Invalid_request"), n;
    });
    return c((r) => r.useSettingsSchema(t));
  },
  Settings: O({
    async all() {
      const e = await c((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    },
    async get(e) {
      const t = await c((n) => n.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
      const r = t;
      return Object.prototype.hasOwnProperty.call(r, e) ? r[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request");
      const r = d(t);
      return typeof r != "boolean" && typeof r != "number" && typeof r != "string" && o("Unsupported"), c((n) => n.updateSetting(e, r));
    }
  }),
  Network: O({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = We(e);
      return At(await c((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = We(e), n = qt(t);
      await jt();
      const i = d(await c((a) => a.networkFetchStream(r)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && o("Invalid_request");
      const s = i.streamId;
      return se.set(s, n), O({
        streamId: s,
        async cancel() {
          se.delete(s), await c((a) => a.networkCancelStream(s));
        }
      });
    }
  }),
  UI: O({
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(e) {
      typeof e != "string" && o("Invalid_request"), await c((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, r) {
      const n = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(n)) && o("Invalid_request");
      const i = await c((a) => a.showToast(e, n)), s = d(i);
      return typeof s.key == "string" ? s.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return be("panel", e, t);
    },
    async setTree(e, t) {
      const r = me(e);
      await Ce(r, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && o("Invalid_request"), be("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && o("Invalid_request"), be("popup", e, t);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(e, t) {
      (typeof e != "string" || typeof t != "boolean") && o("Invalid_request"), await c((r) => r.setSurfaceVisible(e, t));
    },
    /* Anchor a popup surface to a viewport rect. Passing null clears the
       explicit anchor and restores the surface's normal toolbar/cover
       placement. The rect is input geometry, not a layout channel. */
    async setPopupAnchor(e, t) {
      if (typeof e != "string" && o("Invalid_request"), t !== null) {
        (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
        for (const r of ["x", "y", "width", "height"])
          (typeof t[r] != "number" || !Number.isFinite(t[r])) && o("Invalid_request");
        (t.width < 0 || t.height < 0) && o("Invalid_request");
      }
      await c((r) => r.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const r = me(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await c((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = me(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await c((n) => n.exportSurfaceSvg(r, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return M("key", e);
    }
  }),
  App: O({
    navigate(e) {
      return c((t) => t.navigate(Me(e)));
    },
    openInSidebar(e) {
      return c((t) => t.openInSidebar(Me(e)));
    },
    /* Browser-style navigation history. These are the portable equivalent
       of Logseq's go/backward and go/forward command invocations. */
    navigateBack() {
      return c((e) => e.navigateBack());
    },
    navigateForward() {
      return c((e) => e.navigateForward());
    },
    /* Chrome contributions are activation-time registrations, same
       lifecycle as editor commands: the callback slot is stashed by the
       host and fired when the toolbar item is clicked or the shortcut
       is pressed. Icons are semantic names from the host icon set, not
       arbitrary assets; `text` substitutes a short text glyph for the
       vector icon (mutually exclusive with `icon`), and `flip` mirrors
       the icon horizontally for contributions whose original asset was
       CSS-flipped. Shortcut bindings follow the modifiers+key
       grammar and lose to host-reserved bindings. */
    registerToolbarItem(e, t) {
      return ue("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return ue("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return ue("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return M("settings", e);
    },
    onThemeModeChanged(e) {
      return M("theme", e);
    },
    onGraphChanged(e) {
      return M("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return M("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = d(await c((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    }
  }),
  Commands: O({
    registerEditorCommand(e, t) {
      if (!F) return Promise.reject(new z("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const r = d(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((i) => {
        const s = i.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && o("Invalid_request"), (B(r.key) > 64 || B(r.label) > 128) && o("Resource_limit");
      const n = { key: r.key, label: r.label };
      return c(
        (i) => i.registerEditorCommand(
          n,
          (s) => ae(s, async () => {
            const a = await t();
            return d(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: P });
Object.defineProperty(globalThis, "console", {
  value: O({
    log: (...e) => N("info", e),
    info: (...e) => N("info", e),
    warn: (...e) => N("warn", e),
    error: (...e) => N("error", e),
    debug: (...e) => N("debug", e)
  })
});
async function Xe() {
  for (; ; ) {
    for (; K.size; ) await Promise.allSettled([...K]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), K.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function ae(e, t) {
  Z && o("Invalid_request"), Z = e;
  try {
    const r = await t();
    return Pe && (Pe = !1, Ye()), await Xe(), r;
  } finally {
    try {
      for (; oe.length; ) {
        const r = oe.shift();
        await c((n) => n.log(r.level, r.text));
      }
      if (G) {
        const r = G;
        G = 0, await c(
          (n) => n.log("warn", `${r} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      oe.length = 0, _e = 0, G = 0, Z = null;
    }
  }
}
async function Ut(e) {
  if (F && o("Invalid_request"), we) return [];
  F = !0;
  try {
    return await ae(e, async () => {
      Y = st(await c((r) => r.getPluginInfo())), we = !0;
      const t = [];
      for (const r of Ie.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const n = r.callback?.(Y);
            return r.resolve(), n;
          }).then(
            () => r.resolve(),
            (n) => {
              throw r.reject(n), n;
            }
          )
        );
      return await Promise.all(t), await Xe(), [];
    });
  } catch (t) {
    for (const r of Ie.splice(0))
      r.reject(t);
    throw t;
  } finally {
    F = !1;
  }
}
const q = 15, V = q * q, R = 34, S = 28, je = R * (q - 1), L = je + S * 2, U = 0, x = 1, W = 2, de = "#e2e8f0", J = "#94a3b8", St = "#0f172a", Bt = "#334155", Ct = "#d3a557", Ot = "#7c4a21", $e = "#5f3517", ke = "#38bdf8", Le = "#f43f5e";
function ee(e) {
  return e === x ? "Black" : "White";
}
function Tt(e) {
  return e === x ? W : x;
}
function Ve(e) {
  const t = Math.floor(e / q), r = e % q;
  return `${String.fromCharCode(65 + r)}${t + 1}`;
}
function Oe(e, t) {
  return e >= 0 && e < q && t >= 0 && t < q;
}
function Qe(e, t, r) {
  const n = Math.floor(t / q), i = t % q, s = [[1, 0], [0, 1], [1, 1], [1, -1]];
  for (const [a, l] of s) {
    const m = [t];
    for (const h of [-1, 1])
      for (let w = 1; w < q; w += 1) {
        const j = n + a * w * h, C = i + l * w * h;
        if (!Oe(j, C)) break;
        const T = j * q + C;
        if (e[T] !== r) break;
        h < 0 ? m.unshift(T) : m.push(T);
      }
    if (m.length >= 5) return m;
  }
  return null;
}
function Et(e, t, r, n, i, s) {
  let a = 1, l = 0;
  for (const m of [-1, 1])
    for (let h = 1; h < 5; h += 1) {
      const w = t + n * h * m, j = r + i * h * m;
      if (!Oe(w, j)) break;
      const C = e[w * q + j];
      if (C === s) a += 1;
      else {
        C === U && (l += 1);
        break;
      }
    }
  return a >= 5 ? 1e6 : a === 4 && l === 2 ? 9e4 : a === 4 && l === 1 ? 12e3 : a === 3 && l === 2 ? 4200 : a === 3 && l === 1 ? 700 : a === 2 && l === 2 ? 240 : a === 2 && l === 1 ? 60 : a * 4 + l;
}
function Ge(e, t, r) {
  const n = Math.floor(t / q), i = t % q, s = [[1, 0], [0, 1], [1, 1], [1, -1]];
  let a = 0;
  e[t] = r;
  for (const [m, h] of s) a += Et(e, n, i, m, h, r);
  e[t] = U;
  const l = 18 - Math.hypot(n - 7, i - 7);
  return a + l;
}
function Rt(e) {
  const t = [];
  for (let i = 0; i < V; i += 1) e[i] === U && t.push(i);
  if (!t.length) return -1;
  if (e[112] === U) return 112;
  for (const i of [W, x])
    for (const s of t) {
      e[s] = i;
      const a = Qe(e, s, i) !== null;
      if (e[s] = U, a) return s;
    }
  let r = t[0], n = -1;
  for (const i of t) {
    const s = Ge(e, i, W) * 1.08 + Ge(e, i, x);
    s > n && (n = s, r = i);
  }
  return r;
}
P.ready(async () => {
  const e = P.state(Array(V).fill(U)), t = P.state([]), r = P.state(x), n = P.state(0), i = P.state([]), s = P.state(-1), a = P.state("ai"), l = P.state("Your move as Black. Click an intersection to begin."), m = P.state(0), h = { scale: 1, offsetX: 0, offsetY: 0 };
  function w(g = n.value, f = r.value) {
    g === 3 ? l.value = "Draw. Start a new game to play again." : g ? l.value = `${ee(g)} wins. Review the line or start a new game.` : a.value === "ai" ? l.value = f === x ? "Your move as Black." : "Computer is moving as White." : l.value = `${ee(f)} to move.`;
  }
  function j(g, f, I) {
    I[g] = f;
    const _ = Qe(I, g, f);
    return t.value = [...t.value, g], _ ? (n.value = f, i.value = _) : t.value.length === V ? (n.value = 3, i.value = []) : r.value = Tt(f), _;
  }
  function C(g) {
    if (n.value || e.value[g] !== U || a.value === "ai" && r.value !== x) return;
    const f = e.value.slice();
    if (j(g, r.value, f), !n.value && a.value === "ai") {
      const I = Rt(f);
      I >= 0 && j(I, W, f);
    }
    e.value = f, s.value = -1, w();
  }
  function T(g = a.value) {
    a.value = g, e.value = Array(V).fill(U), t.value = [], r.value = x, n.value = 0, i.value = [], s.value = -1, l.value = g === "ai" ? "Your move as Black. Click an intersection to begin." : "Black to move. Click an intersection to place a stone.";
  }
  function X() {
    if (!t.value.length) {
      l.value = "There is no move to undo.";
      return;
    }
    const g = a.value === "ai" && t.value.length >= 2 ? 2 : 1, f = t.value.slice(0, Math.max(0, t.value.length - g)), I = Array(V).fill(U);
    for (let _ = 0; _ < f.length; _ += 1)
      I[f[_]] = _ % 2 === 0 ? x : W;
    e.value = I, t.value = f, n.value = 0, i.value = [], r.value = f.length % 2 === 0 ? x : W, l.value = `Undid ${g === 2 ? "the last round" : "the last move"}. ${ee(r.value)} to move.`;
  }
  async function Je() {
    try {
      const f = (await P.App.getHostInfo())?.viewport, I = typeof f?.width == "number" && f.width > 0 ? f.width : 1150, _ = typeof f?.height == "number" && f.height > 0 ? f.height : 760, H = Math.max(300, I - 330), v = Math.max(300, _ - 16), b = Math.max(0.48, Math.min(1.08, Math.min(H / L, v / L)));
      h.scale = b, h.offsetX = 12 + Math.max(0, (H - L * b) / 2), h.offsetY = 8 + Math.max(0, (v - L * b) / 2);
    } catch {
      h.scale = 0.9, h.offsetX = 20, h.offsetY = 8;
    }
    m.value += 1;
  }
  function ce(g) {
    return {
      x: S + g % q * R,
      y: S + Math.floor(g / q) * R
    };
  }
  function et(g) {
    const f = g;
    if (!f || typeof f.x != "number" || typeof f.y != "number") return -1;
    const I = Math.round((f.x - S) / R), _ = Math.round((f.y - S) / R);
    if (!Oe(_, I)) return -1;
    const H = S + I * R, v = S + _ * R;
    return Math.hypot(f.x - H, f.y - v) <= R * 0.48 ? _ * q + I : -1;
  }
  function le(g, f, I = "outline", _ = g) {
    return y.button({
      label: _,
      variant: I,
      onPress: f,
      children: [
        y.row({ paddingHorizontal: 11, paddingVertical: 7, main: "center", cross: "center" }, [
          y.text({ content: g, size: 12, weight: I === "primary" ? 700 : 550 })
        ])
      ]
    });
  }
  function pe(g, f) {
    return y.row({ main: "space-between", cross: "center" }, [
      y.text({ content: g, size: 12, color: J }),
      y.text({ content: f, size: 12, weight: 650, color: de })
    ]);
  }
  await P.UI.popup({ key: "main", title: "Gomoku", width: 1, height: 1, chrome: "frameless" }, () => {
    m.value;
    const g = [
      y.positioned({
        key: "board-surface",
        x: 0,
        y: 0,
        child: y.column({ width: L, height: L, background: Ct, borderColor: Ot, borderWidth: 2, cornerRadius: 12 }, [])
      })
    ], f = [];
    for (let v = 0; v < q; v += 1) {
      const b = S + v * R;
      f.push({ type: "move", x: S, y: b }, { type: "line", x: S + je, y: b }), f.push({ type: "move", x: b, y: S }, { type: "line", x: b, y: S + je });
    }
    g.push(y.path({ key: "grid", x: 0, y: 0, commands: f, stroke: $e, strokeWidth: 1 }));
    for (const v of [3, 7, 11])
      for (const b of [3, 7, 11]) {
        const E = S + b * R, $ = S + v * R;
        g.push(y.positioned({
          key: `hoshi-${v}-${b}`,
          x: E - 3,
          y: $ - 3,
          child: y.circle({ diameter: 6, fill: $e })
        }));
      }
    const I = new Set(i.value);
    for (let v = 0; v < V; v += 1) {
      const b = e.value[v];
      if (b === U) continue;
      const E = ce(v), $ = t.value.length > 0 && t.value[t.value.length - 1] === v, Ee = I.has(v);
      g.push(y.positioned({
        key: `stone-${v}`,
        x: E.x - 14,
        y: E.y - 14,
        child: y.circle({
          diameter: 28,
          fill: b === x ? "#111827" : "#f8fafc",
          stroke: Ee ? Le : $ ? ke : b === x ? "#020617" : "#64748b",
          strokeWidth: Ee || $ ? 3 : 1
        })
      }));
    }
    if (s.value >= 0 && e.value[s.value] === U && !n.value) {
      const v = ce(s.value);
      g.push(y.positioned({
        key: "hover-preview",
        x: v.x - 13,
        y: v.y - 13,
        child: y.circle({
          diameter: 26,
          fill: r.value === x ? "#11182755" : "#f8fafc66",
          stroke: ke,
          strokeWidth: 2
        })
      }));
    }
    if (i.value.length >= 5) {
      const v = ce(i.value[0]), b = ce(i.value[i.value.length - 1]);
      g.push(y.path({
        key: "win-line",
        x: 0,
        y: 0,
        commands: [{ type: "move", x: v.x, y: v.y }, { type: "line", x: b.x, y: b.y }],
        stroke: Le,
        strokeWidth: 5
      }));
    }
    const _ = t.value.slice(-6).reverse().map((v, b) => {
      const E = t.value.length - b, $ = E % 2 === 1 ? x : W;
      return y.row({ gap: 8, main: "space-between" }, [
        y.text({ content: `${E}. ${ee($)}`, size: 12, color: de }),
        y.text({ content: Ve(v), size: 12, weight: 650, color: J, mono: !0 })
      ]);
    }), H = y.column({ gap: 12, padding: 16, width: 272, background: St, borderColor: Bt, borderWidth: 1, cornerRadius: 16 }, [
      y.row({ main: "space-between", cross: "center" }, [
        y.text({ content: "Gomoku", size: 21, weight: 750, color: de }),
        y.text({ content: a.value === "ai" ? "vs computer" : "two players", size: 11, color: ke })
      ]),
      y.text({ content: l.value, size: 13, color: n.value ? "#fda4af" : de, lineHeight: 19 }),
      y.column({ gap: 7 }, [
        pe("Turn", n.value ? "Finished" : ee(r.value)),
        pe("Moves", String(t.value.length)),
        pe("Last move", t.value.length ? Ve(t.value[t.value.length - 1]) : "—")
      ]),
      y.row({ gap: 8, flexWrap: !0 }, [
        le("New game", () => T(), "primary"),
        le("Undo", X, "outline"),
        le(a.value === "ai" ? "Two players" : "Vs computer", () => T(a.value === "ai" ? "local" : "ai"), "outline", "Switch game mode")
      ]),
      y.column({ gap: 7 }, [
        y.text({ content: "Latest moves", size: 11, weight: 700, color: J }),
        ..._.length ? _ : [y.text({ content: "No stones yet.", size: 12, color: J })]
      ]),
      y.text({ content: "First unbroken line of five stones wins. Click an empty intersection; the blue ring previews placement.", size: 11, color: J, lineHeight: 16 }),
      le("Close", () => void P.UI.setPopupVisible("main", !1), "outline", "Close Gomoku")
    ]);
    return y.overlay([
      y.canvas({
        children: g,
        background: "#1f2937",
        offsetX: h.offsetX,
        offsetY: h.offsetY,
        scale: h.scale,
        onPointer: (v) => {
          const b = v, E = et(v);
          b?.type === "move" ? s.value !== E && (s.value = E) : b?.type === "up" && E >= 0 && C(E);
        }
      }),
      y.align({ alignment: "top-trailing", child: y.column({ padding: 18 }, [H]) })
    ]);
  });
  async function Te() {
    await Je(), await P.UI.setPopupVisible("main", !0);
  }
  await P.App.registerToolbarItem(
    { key: "gomoku-game", label: "Open Gomoku", icon: "grid-3x3" },
    Te
  ), await P.App.registerCommandPalette(
    { key: "gomoku-game-open", label: "Gomoku: open game" },
    Te
  );
});
export {
  Ut as run
};
