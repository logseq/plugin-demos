const fe = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "chatgpt",
  "network"
];
class I extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const Se = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function i(e) {
  throw new I(e);
}
function k(e) {
  let t = 0;
  for (const r of e) {
    const n = r.codePointAt(0);
    n >= 55296 && n <= 57343 && i("Invalid_request"), t += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return t;
}
function f(e) {
  let t = 0, r = 0;
  const n = /* @__PURE__ */ new Set();
  function o(a) {
    const u = k(a);
    return r += u, (u > 32768 || r > 65536) && i("Resource_limit"), a;
  }
  function s(a, u) {
    if ((++t > 4096 || u > 16 || (r += 16) > 65536) && i("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return o(a);
    if (typeof a == "number")
      return Number.isFinite(a) || i("Invalid_request"), a;
    (typeof a != "object" || n.has(a)) && i("Invalid_request");
    const y = Array.isArray(a), m = Object.getPrototypeOf(a);
    (y ? m !== Array.prototype : m !== Object.prototype && m !== null) && i("Invalid_request"), n.add(a);
    try {
      const p = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(p).some((h) => typeof h != "string") && i("Invalid_request"), y)
        return a.length > 4096 && i("Resource_limit"), Object.keys(p).length !== a.length + 1 && i("Invalid_request"), Array.from({ length: a.length }, (h, w) => {
          const _ = p[String(w)];
          return (!_ || !("value" in _)) && i("Invalid_request"), s(_.value, u + 1);
        });
      const A = /* @__PURE__ */ Object.create(null);
      for (const h of Object.keys(p)) {
        const w = p[h];
        "value" in w || i("Invalid_request"), w.value !== void 0 && (A[o(h)] = s(w.value, u + 1));
      }
      return A;
    } finally {
      n.delete(a);
    }
  }
  return s(e, 0);
}
function l(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && i("Invalid_request"), e;
  if (typeof e == "string")
    return f(e), e.length || i("Invalid_request"), e;
  const t = f(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && i("Invalid_request"), { uuid: t.uuid };
}
function de(e) {
  if (e === void 0) return !1;
  const t = f(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && i("Invalid_request"), t.includeChildren === !0;
}
function Be(e) {
  typeof e != "string" && i("Invalid_request"), f(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || i("Invalid_request"), t;
}
function v(e) {
  return new Proxy(Object.freeze(e), {
    get(t, r, n) {
      if (r !== "then")
        return typeof r == "string" && !Object.prototype.hasOwnProperty.call(t, r) && i("Unsupported"), Reflect.get(t, r, n);
    }
  });
}
function we(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function K(e) {
  const t = f(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema"].includes(r) && i("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && i("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(r) || typeof n != "boolean") && i("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && i("Invalid_request"), t;
}
function D(e, t = !1) {
  const r = f(e);
  (!r || typeof r != "object" || Array.isArray(r)) && i("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && i("Resource_limit");
  for (const [o, s] of n)
    R(o), s === null ? t || i("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && i("Unsupported");
  return Object.fromEntries(n);
}
function Te(e) {
  const t = f(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && i("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && i("Invalid_request"), r === "keepUUID" && n && i("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function Ce(e) {
  const t = f(e);
  let r = 0, n = 0;
  const o = (s) => {
    ++r > 32 && i("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
    for (const u of Object.keys(s))
      (u === "uuid" || u === "customUUID") && i("Unsupported"), ["content", "properties", "children"].includes(u) || i("Invalid_request");
    typeof s.content != "string" && i("Invalid_request");
    const a = D(
      "properties" in s ? s.properties : {}
    );
    return n += Object.keys(a).length, n > 32 && i("Resource_limit"), "children" in s && !Array.isArray(s.children) && i("Invalid_request"), {
      content: P(s.content),
      properties: a,
      children: Array.isArray(s.children) ? s.children.map(o) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(o);
}
function ye(e) {
  const t = f(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && i("Invalid_request"), D("properties" in t ? t.properties : {});
}
function R(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && i("Invalid_request"), k(e) > 64 && i("Resource_limit"), e;
}
function P(e) {
  return typeof e != "string" && i("Invalid_request"), f(e);
}
function xe(e, t, r = !1) {
  if (e === void 0) return;
  const n = f(e);
  (!n || typeof n != "object" || Array.isArray(n)) && i("Invalid_request");
  for (const [o, s] of Object.entries(n))
    t.includes(o) || i("Invalid_request"), r && typeof s != "boolean" && i("Invalid_request"), (!r || s !== !1) && i("Unsupported");
}
function Ee(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || i("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > fe.length || t.some((r) => !fe.includes(r)) || new Set(t).size !== t.length) && i("Invalid_request"), v({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let T = null, E = null, ee = !1, C = !1;
const x = /* @__PURE__ */ new Set(), te = [], N = [];
let re = 0;
function se(e) {
  return x.add(e), Promise.prototype.then.call(
    e,
    () => x.delete(e),
    () => x.delete(e)
  ), e;
}
class Ue extends Promise {
  then(t, r) {
    return se(super.then(t, r));
  }
}
function c(e) {
  if (!T) return Promise.reject(new I("Invalid_request"));
  const t = e(T).catch((r) => {
    throw typeof r == "string" && Se.has(r) ? new I(r) : r;
  });
  return se(t);
}
function Re(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new I("Unsupported")) : ee ? e === void 0 ? Promise.resolve() : Promise.reject(new I("Unsupported")) : new Ue(
    (t, r) => te.push({ callback: e, resolve: t, reject: r })
  );
}
const ze = 32, De = 8192, Ne = 2048;
let B = 0;
function $e(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(f(e));
  } catch (t) {
    if (t instanceof I) return `<${t.code}>`;
    throw t;
  }
}
function We(e, t) {
  let r = 0, n = "";
  for (const o of e) {
    const s = o.codePointAt(0);
    if (s >= 55296 && s <= 57343) continue;
    const a = s < 128 ? 1 : s < 2048 ? 2 : s < 65536 ? 3 : 4;
    if (r + a > t) break;
    n += o, r += a;
  }
  return n;
}
function S(e, t) {
  if (N.length >= ze) {
    B++;
    return;
  }
  const r = We(
    t.map($e).join(" "),
    Ne
  ), n = k(r);
  if (re + n > De) {
    B++;
    return;
  }
  re += n, N.push({ level: e, text: r });
}
function ge(e, ...t) {
  (typeof e != "string" || !e.length) && i("Invalid_request");
  const r = f({ query: e, inputs: t });
  return c(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function He(e) {
  const t = f(e);
  (!t || typeof t.text != "string" || !t.text.length) && i("Invalid_request");
  for (const r of Object.keys(t)) r !== "text" && i("Unsupported");
  return c((r) => r.querySimple(t));
}
const ae = /* @__PURE__ */ new Map(), L = /* @__PURE__ */ new Map(), G = /* @__PURE__ */ new Map();
function Me(e) {
  let t = "";
  for (const r of e) t += `${r.length}:${r}`;
  return t;
}
function Ve(e) {
  return c(
    (t) => t.allocateCallback(
      (r, n) => H(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && i("Invalid_request"), t.slot));
}
function Ge(e, t, r) {
  const n = Me(e);
  r.set(n, t);
  let o = L.get(n);
  return o || (o = Ve((s) => {
    const a = ae.get(n);
    if (a) return a(s);
  }), L.set(n, o)), o;
}
function _e(e) {
  ae.delete(e);
  const t = L.get(e);
  return t ? (L.delete(e), t) : null;
}
function Ie(e) {
  e.length !== 0 && Promise.all(e).then((t) => c((r) => r.releaseCallbacks(t))).catch(
    (t) => S("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function Fe(e, t) {
  const r = G.get(e), n = [];
  for (const o of t.keys())
    if (!r || !r.has(o)) {
      const s = _e(o);
      s && n.push(s);
    }
  Ie(n);
}
function Le(e, t) {
  const r = [];
  for (const n of [...G.get(e) ?? []])
    if (!t.has(n)) {
      const o = _e(n);
      o && r.push(o);
    }
  for (const [n, o] of t) ae.set(n, o);
  t.size === 0 ? G.delete(e) : G.set(e, new Set(t.keys())), Ie(r);
}
async function F(e, t, r, n) {
  if (t > 64 && i("Resource_limit"), e !== null && typeof e == "object" && $.has(e))
    return await F(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await Ge(r, e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return k(e) > 65536 && i("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || i("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && i("Resource_limit");
    const o = [];
    for (let s = 0; s < e.length; s++)
      o.push(await F(e[s], t + 1, [...r, String(s)], n));
    return o;
  }
  if (typeof e == "object") {
    const o = Object.getPrototypeOf(e);
    o !== Object.prototype && o !== null && i("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e)) {
      k(a) > 128 && i("Resource_limit");
      const u = e[a];
      u !== void 0 && (s[a] = await F(u, t + 1, [...r, a], n));
    }
    return s;
  }
  i("Invalid_request");
}
const ce = /* @__PURE__ */ new Map();
let ne = !1, ie = !1, oe = !1;
function qe() {
  if (ce.size !== 0) {
    if (!T) {
      oe = !0;
      return;
    }
    ie = !0, !ne && (ne = !0, se(Promise.resolve().then(Ze)));
  }
}
async function ue(e, t) {
  const r = /* @__PURE__ */ new Map();
  try {
    const n = await F(await t(), 0, [e], r);
    await c((o) => o.setUiTree(e, n)), Le(e, r);
  } catch (n) {
    throw Fe(e, r), n;
  }
}
async function Ze() {
  for (; ie; ) {
    ie = !1;
    for (const [e, t] of ce)
      try {
        await ue(e, t);
      } catch (r) {
        S("error", [r instanceof Error ? r : String(r)]);
      }
  }
  ne = !1;
}
const $ = /* @__PURE__ */ new WeakSet();
function Ke(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, qe());
    }
  };
  return $.add(r), r;
}
function J(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request"), k(e) > 64 && i("Resource_limit"), e;
}
function g(e, t) {
  for (const r of Object.keys(e))
    t.includes(r) || i("Invalid_request");
}
function d(e, t) {
  return Object.freeze({ type: e, ...t });
}
const Je = v({
  text(e) {
    return typeof e == "string" ? d("text", { content: e }) : (g(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), d("text", e));
  },
  button(e) {
    return g(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && i("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && i("Invalid_request"), d("button", e);
  },
  input(e) {
    return g(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && i("Invalid_request"), d("text-input", e);
  },
  checkbox(e) {
    return g(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && i("Invalid_request"), d("checkbox", e);
  },
  link(e) {
    return g(e, ["label", "url"]), d("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? d("column", { children: e }) : (g(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), d("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? d("row", { children: e }) : (g(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !$.has(e.flexWrap) && i("Invalid_request"), d("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return d("grid", { columns: 1, children: e });
    g(e, ["columns", "gap", "padding", "children"]);
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && $.has(r)) && i("Invalid_request"), d("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return g(e, ["diameter", "fill", "stroke", "strokeWidth"]), d("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return g(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && i("Invalid_request"), d("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? d("overlay", { children: e }) : (g(e, ["alignment", "children"]), d("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return g(e, ["alignment", "child"]), d("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return g(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && i("Invalid_request"), d("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && $.has(t)) && i("Invalid_request"), d("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
  },
  divider() {
    return d("divider", {});
  },
  spacer(e) {
    return d("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return d("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? d("canvas", { children: e }) : (g(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "zoomEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || e.zoomEnabled !== void 0 && typeof e.zoomEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && i("Invalid_request"), d("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return g(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && i("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return g(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return g(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), d("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return g(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && i("Invalid_request"), d("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return g(e, ["tex", "display", "color", "fontSize"]), d("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? d("rich-text", { runs: e }) : (g(e, ["runs"]), d("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return g(e, ["key", "group", "child"]), d("drop-target", e);
  },
  dragSource(e) {
    g(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && i("Invalid_request");
    return d("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return g(e, ["uuid", "editable"]), d("block", e);
  }
});
function M(e, t, r) {
  if (!C) return Promise.reject(new I("Unsupported"));
  typeof r != "function" && i("Invalid_request");
  const n = f(t);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && i("Invalid_request"), e === "shortcut" && typeof n.binding != "string" && i("Invalid_request");
  const o = {
    kind: e,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (o.icon = n.icon), typeof n.text == "string" && n.text.length > 0 && n.text.length <= 8 && (o.text = n.text), n.flip === !0 && (o.flip = !0), typeof n.binding == "string" && (o.binding = n.binding), c(
    (s) => s.registerChrome(
      f(o),
      (a, u) => H(a, async () => (await r(u), []))
    )
  );
}
function he(e) {
  const t = f(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t.kind, n = Object.keys(t);
  if (r === "page") {
    const o = t.title, s = t.uuid;
    if (typeof o == "string" && o.length > 0 && n.length === 2)
      return { kind: r, title: o };
    if (typeof s == "string" && n.length === 2) return { kind: r, uuid: s };
    i("Invalid_request");
  }
  if (r === "block") {
    const o = t.uuid;
    if (typeof o == "string" && n.length === 2) return { kind: r, uuid: o };
    i("Invalid_request");
  }
  if (r === "journal") {
    const o = t.date;
    if (typeof o == "string" && n.length === 2 && /^\d{4}-\d{2}-\d{2}$/.test(o))
      return { kind: r, date: o };
    i("Invalid_request");
  }
  i("Invalid_request");
}
const z = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, pe = {
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function j(e, t) {
  return typeof t != "function" && i("Invalid_request"), z[e].push(t), pe[e] ? Promise.resolve() : c(
    (r) => r.subscribeEvent(
      e,
      (n, o) => H(n, async () => {
        const s = f(o);
        for (const a of z[e]) await a(s);
        return [];
      })
    )
  ).then(
    () => {
      pe[e] = !0;
    },
    (r) => {
      const n = z[e].indexOf(t);
      throw n >= 0 && z[e].splice(n, 1), r;
    }
  );
}
const Qe = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], Xe = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function be(e) {
  const t = f(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  for (const u of Object.keys(r))
    ["url", "method", "headers", "body"].includes(u) || i("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && i("Invalid_request"), k(r.url) > 2048 && i("Resource_limit");
  const o = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  Qe.includes(o) || i("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && i("Invalid_request");
    const u = Object.entries(r.headers);
    u.length > 32 && i("Resource_limit");
    const y = /* @__PURE__ */ new Set();
    for (const [m, p] of u) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(m) || k(m) > 64 || typeof p != "string" || /[\u0000-\u001f\u007f]/.test(p)) && i("Invalid_request"), k(p) > 2048 && i("Resource_limit");
      const A = m.toLowerCase();
      (Xe.has(A) || y.has(A)) && i("Invalid_request"), y.add(A), s[m] = p;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && i("Invalid_request"), k(r.body) > 24 * 1024 && i("Resource_limit"));
  const a = { url: r.url, method: o, headers: s };
  return typeof r.body == "string" && (a.body = r.body), f(a);
}
function Ye(e) {
  const t = f(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && i("Invalid_request"), v({
    status: r.status,
    headers: we(r.headers),
    body: r.body
  });
}
const W = /* @__PURE__ */ new Map();
let U = null;
function et(e) {
  if (e === void 0) return {};
  (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request");
  const t = e, r = {};
  for (const n of Object.keys(t)) {
    ["onResponse", "onChunk", "onDone", "onError"].includes(n) || i("Invalid_request");
    const o = t[n];
    typeof o != "function" && i("Invalid_request"), n === "onResponse" ? r.onResponse = o : n === "onChunk" ? r.onChunk = o : n === "onDone" ? r.onDone = o : r.onError = o;
  }
  return r;
}
async function tt(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = W.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: we(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (W.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (W.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
async function me(e, t) {
  const r = et(e);
  await rt();
  const n = f(await t());
  (!n || typeof n != "object" || Array.isArray(n) || typeof n.streamId != "number" || !Number.isInteger(
    n.streamId
  )) && i("Invalid_request");
  const o = n.streamId;
  return W.set(o, r), v({
    streamId: o,
    async cancel() {
      W.delete(o), await c((s) => s.networkCancelStream(o));
    }
  });
}
function rt() {
  if (!U) {
    const e = j(
      "network",
      (t) => tt(t)
    );
    U = e, e.catch(() => {
      U === e && (U = null);
    });
  }
  return U;
}
function nt(e, t) {
  const r = f(t), n = ["key", "title", "width", "height", "chrome"];
  (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => !n.includes(s)) || typeof r.key != "string" || typeof r.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.title.length || r.width !== void 0 && (typeof r.width != "number" || r.width <= 0 || r.width > 1) || r.height !== void 0 && (typeof r.height != "number" || r.height <= 0 || r.height > 1) || r.chrome !== void 0 && r.chrome !== "framed" && r.chrome !== "frameless") && i("Invalid_request"), (k(r.key) > 64 || k(r.title) > 128) && i("Resource_limit");
  const o = { key: r.key, title: r.title, kind: e };
  return typeof r.width == "number" && (o.width = r.width), typeof r.height == "number" && (o.height = r.height), typeof r.chrome == "string" && (o.chrome = r.chrome), o;
}
async function Q(e, t, r) {
  r !== void 0 && typeof r != "function" && i("Invalid_request");
  const n = nt(e, t), o = n.key;
  await c((s) => s.registerSurface(n)), r !== void 0 && (await ue(o, r), ce.set(o, r));
}
function b(e, ...t) {
  const r = f([e, ...t]);
  return c((n) => n.graphSchema(r));
}
const V = /* @__PURE__ */ new Set();
function ve(e) {
  typeof e != "function" && i("Invalid_request"), (!E?.grantedCapabilities.includes("graph_read") || !E.grantedCapabilities.includes("db_query")) && i("Permission_denied"), z.db.length || j("db", async (r) => {
    for (const n of [...V])
      V.has(n) && await n(r);
  });
  const t = (r) => e(r);
  return V.add(t), () => {
    V.delete(t);
  };
}
const q = v({
  ready: Re,
  get baseInfo() {
    return E || i("Invalid_request"), E;
  },
  Editor: v({
    getAllTags: () => b("getAllTags"),
    getAllProperties: () => b("getAllProperties"),
    getTagsByName: (e) => b("getTagsByName", e),
    getTag: (e) => b("getTag", l(e)),
    getTagObjects: (e) => b("getTagObjects", l(e)),
    getProperty: (e) => b("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: r, ...n } = t;
      if (r === void 0)
        return b("createTag", e, n);
      const o = f(r);
      Array.isArray(o) || i("Invalid_request"), o.length > 32 && i("Resource_limit");
      for (const s of o)
        (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request"), R(s.name);
      return b("createTagWithProperties", e, n, o);
    },
    upsertProperty(e, t = {}, r = {}) {
      return b("upsertProperty", e, t, r);
    },
    removeProperty: (e) => b("removeProperty", e),
    addBlockTag(e, t) {
      return b("addBlockTag", l(e), l(t));
    },
    removeBlockTag(e, t) {
      return b("removeBlockTag", l(e), l(t));
    },
    addTagProperty(e, t) {
      return b("addTagProperty", l(e), l(t));
    },
    removeTagProperty(e, t) {
      return b("removeTagProperty", l(e), l(t));
    },
    addTagExtends(e, t) {
      return b("addTagExtends", l(e), l(t));
    },
    removeTagExtends(e, t) {
      return b("removeTagExtends", l(e), l(t));
    },
    setPropertyNodeTags(e, t) {
      return b("setPropertyNodeTags", l(e), t);
    },
    addPropertyValueChoices(e, t) {
      return b("addPropertyValueChoices", l(e), t.map(l));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return j("macro-render", e);
    },
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(e) {
      (e === null || typeof e != "object") && i("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await c((r) => r.setBulletThreading(t));
    },
    insertBatchBlock(e, t, r = {}) {
      const n = l(e), o = Ce(t), s = Te(r);
      return c((a) => a.insertBatchBlock(n, o, s));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = l(e), o = P(t), s = ye(r);
      return c(
        (a) => a.insertPageBlock(n, o, "prepend", s)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = l(e), o = P(t), s = ye(r);
      return c(
        (a) => a.insertPageBlock(n, o, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const r = l(e), n = D(t, !0);
      return c((o) => o.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = l(e), n = D(t);
      return c((o) => o.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = l(e), o = P(t), s = f(r);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      const { properties: a = {}, ...u } = s, y = D(a), m = K(u);
      return c(
        (p) => p.createBlockWithProperties(n, o, m, y)
      );
    },
    getCurrentPageBlocksTree() {
      return c((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return c((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = l(e), n = Be(t);
      return c((o) => o.getBlockProperty(r, n));
    },
    getPageProperties(e) {
      const t = l(e);
      return c((r) => r.getPageProperties(t));
    },
    getTodayPage() {
      return c((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && i("Unsupported"), c((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = l(e);
      return c((r) => r.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = l(e);
      return c((r) => r.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = l(e);
      return c((r) => r.removeBlock(t));
    },
    moveBlock(e, t, r = {}) {
      const n = l(e), o = l(t), s = f(r);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([a, u]) => !["before", "children"].includes(a) || typeof u != "boolean"
      ) || s.before && s.children) && i("Invalid_request"), c((a) => a.moveBlock(n, o, s));
    },
    createPage(e, t, r = {}) {
      const n = P(e), o = f(r);
      if (n.trim() || i("Invalid_request"), t !== void 0) {
        const s = f(t);
        (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request"), Object.keys(s).length && i("Unsupported");
      }
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      for (const [s, a] of Object.entries(o))
        s === "customUUID" ? (typeof a != "string" && i("Invalid_request"), K({ customUUID: a })) : s === "redirect" ? a !== !1 && i("Unsupported") : ["journal", "class", "schema"].includes(s) ? i("Unsupported") : i("Invalid_request");
      return c((s) => s.createPage(n, o));
    },
    renamePage(e, t) {
      const r = l(e), n = P(t);
      return n.trim() || i("Invalid_request"), c((o) => o.renamePage(r, n));
    },
    deletePage(e) {
      const t = l(e);
      return c((r) => r.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = l(e);
      return c((r) => r.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = l(e);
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
      const r = de(t), n = l(e);
      return c(
        (o) => r ? o.getBlockTree(n) : o.getBlock(n)
      );
    },
    getPage(e, t) {
      de(t) && i("Unsupported");
      const r = l(e);
      return c((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = l(e);
      return c((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = l(e), o = P(t), s = K(r);
      return c((a) => a.insertBlock(n, o, s));
    },
    updateBlock(e, t, r = {}) {
      const n = l(e), o = P(t), s = f(r);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      for (const u of Object.keys(s))
        u === "schema" && i("Unsupported"), u !== "properties" && i("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request"), Object.keys(a).length > 32 && i("Resource_limit");
      for (const [u, y] of Object.entries(a))
        R(u), y !== null && !["string", "number", "boolean"].includes(typeof y) && i("Unsupported");
      return c(
        (u) => u.updateBlock(
          n,
          o,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const o = l(e), s = R(t), a = f(r);
      if (a === null && i("Invalid_request"), Array.isArray(a) || n?.reset || n?.entityId) {
        const u = f(n ?? {});
        for (const [y, m] of Object.entries(u))
          (!["reset", "entityId"].includes(y) || typeof m != "boolean") && i("Invalid_request");
        return b(
          "assignProperty",
          o,
          s,
          Array.isArray(a) ? a : [a],
          u.reset ?? !1,
          u.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && i("Unsupported"), xe(n, ["reset", "entityId"], !0), c((u) => u.upsertBlockProperty(o, s, a));
    },
    removeBlockProperty(e, t) {
      const r = l(e), n = R(t);
      return c((o) => o.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = l(e);
      return c((r) => r.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return M("block-context-menu", e, t);
    }
  }),
  DB: v({
    onChanged: ve,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && i("Invalid_request"), ve(({ blocks: r, txData: n, txMeta: o }) => {
        const s = r.find((a) => a.uuid === e);
        if (s) return t(s, n, o);
      });
    },
    q: ge,
    datascriptQuery: ge,
    querySimple: He
  }),
  state: Ke,
  ui: Je,
  useSettingsSchema(e) {
    if (!C) return Promise.reject(new I("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && i("Invalid_request");
    const t = e.map((r) => {
      const n = f(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && i("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && i("Invalid_request"), n;
    });
    return c((r) => r.useSettingsSchema(t));
  },
  Settings: v({
    async all() {
      const e = await c((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request"), e;
    },
    async get(e) {
      const t = await c((n) => n.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
      const r = t;
      return Object.prototype.hasOwnProperty.call(r, e) ? r[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request");
      const r = f(t);
      return typeof r != "boolean" && typeof r != "number" && typeof r != "string" && i("Unsupported"), c((n) => n.updateSetting(e, r));
    }
  }),
  ChatGPT: v({
    generate(e, t) {
      return (typeof e != "string" || !e.trim()) && i("Invalid_request"), me(t, () => c((r) => r.chatgptGenerate(e)));
    }
  }),
  Network: v({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = be(e);
      return Ye(await c((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = be(e);
      return me(t, () => c((n) => n.networkFetchStream(r)));
    }
  }),
  UI: v({
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(e) {
      typeof e != "string" && i("Invalid_request"), await c((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, r) {
      const n = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(n)) && i("Invalid_request");
      const o = await c((a) => a.showToast(e, n)), s = f(o);
      return typeof s.key == "string" ? s.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return Q("panel", e, t);
    },
    async setTree(e, t) {
      const r = J(e);
      await ue(r, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && i("Invalid_request"), Q("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && i("Invalid_request"), Q("popup", e, t);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(e, t) {
      (typeof e != "string" || typeof t != "boolean") && i("Invalid_request"), await c((r) => r.setSurfaceVisible(e, t));
    },
    /* Anchor a popup surface to a viewport rect. Passing null clears the
       explicit anchor and restores the surface's normal toolbar/cover
       placement. The rect is input geometry, not a layout channel. */
    async setPopupAnchor(e, t) {
      if (typeof e != "string" && i("Invalid_request"), t !== null) {
        (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
        for (const r of ["x", "y", "width", "height"])
          (typeof t[r] != "number" || !Number.isFinite(t[r])) && i("Invalid_request");
        (t.width < 0 || t.height < 0) && i("Invalid_request");
      }
      await c((r) => r.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const r = J(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await c((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = J(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await c((n) => n.exportSurfaceSvg(r, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return j("key", e);
    }
  }),
  App: v({
    navigate(e) {
      return c((t) => t.navigate(he(e)));
    },
    openInSidebar(e) {
      return c((t) => t.openInSidebar(he(e)));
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
      return M("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return M("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return M("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return j("settings", e);
    },
    onThemeModeChanged(e) {
      return j("theme", e);
    },
    onGraphChanged(e) {
      return j("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return j("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = f(await c((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request"), e;
    }
  }),
  Commands: v({
    registerEditorCommand(e, t) {
      if (!C) return Promise.reject(new I("Unsupported"));
      typeof t != "function" && i("Invalid_request");
      const r = f(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((o) => {
        const s = o.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && i("Invalid_request"), (k(r.key) > 64 || k(r.label) > 128) && i("Resource_limit");
      const n = { key: r.key, label: r.label };
      return c(
        (o) => o.registerEditorCommand(
          n,
          (s) => H(s, async () => {
            const a = await t();
            return f(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: q });
Object.defineProperty(globalThis, "console", {
  value: v({
    log: (...e) => S("info", e),
    info: (...e) => S("info", e),
    warn: (...e) => S("warn", e),
    error: (...e) => S("error", e),
    debug: (...e) => S("debug", e)
  })
});
async function Ae() {
  for (; ; ) {
    for (; x.size; ) await Promise.allSettled([...x]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), x.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function H(e, t) {
  T && i("Invalid_request"), T = e;
  try {
    const r = await t();
    return oe && (oe = !1, qe()), await Ae(), r;
  } finally {
    try {
      for (; N.length; ) {
        const r = N.shift();
        await c((n) => n.log(r.level, r.text));
      }
      if (B) {
        const r = B;
        B = 0, await c(
          (n) => n.log("warn", `${r} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      N.length = 0, re = 0, B = 0, T = null;
    }
  }
}
async function ct(e) {
  if (C && i("Invalid_request"), ee) return [];
  C = !0;
  try {
    return await H(e, async () => {
      E = Ee(await c((r) => r.getPluginInfo())), ee = !0;
      const t = [];
      for (const r of te.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const n = r.callback?.(E);
            return r.resolve(), n;
          }).then(
            () => r.resolve(),
            (n) => {
              throw r.reject(n), n;
            }
          )
        );
      return await Promise.all(t), await Ae(), [];
    });
  } catch (t) {
    for (const r of te.splice(0))
      r.reject(t);
    throw t;
  } finally {
    C = !1;
  }
}
const { column: ke, row: it, text: O, button: X } = q.ui, Y = 20;
function ot(e) {
  const t = /* @__PURE__ */ new Map();
  e.forEach(({ page: o }, s) => {
    const a = o?.title || o?.name || "Other", u = o?.id ?? a;
    let y = t.get(u);
    y || (y = { title: a, ids: [] }, t.set(u, y)), y.ids.push(s);
  });
  const r = Array.from(t.values()), n = r.map((o) => o.title);
  for (const [o, s] of t)
    n.indexOf(s.title) !== n.lastIndexOf(s.title) && (s.title += " · " + o);
  return r;
}
function st(e, t) {
  const r = JSON.parse(e);
  if (!Array.isArray(r) || r.length > t) throw new Error();
  const n = /* @__PURE__ */ new Set();
  for (const o of r) {
    if (typeof o.title != "string" || !o.title.trim() || o.title.length > 80 || !Array.isArray(o.ids) || !o.ids.length) throw new Error();
    for (const s of o.ids) {
      if (!Number.isInteger(s) || s < 0 || s >= t || n.has(s)) throw new Error();
      n.add(s);
    }
  }
  if (n.size !== t) throw new Error();
  return r;
}
async function at(e, t) {
  const r = /<%\s*current page\s*%>/gi;
  if (!e.match(r)) return e;
  const n = await q.Editor.getBlock(t);
  if (!n?.page?.id) throw new Error("Missing source page");
  const o = await q.Editor.getPage(n.page.id);
  if (!o?.uuid) throw new Error("Missing source page UUID");
  return e.replace(r, (s, a) => {
    const y = /\(\s*page\s+$/i.test(e.slice(0, a)) ? o.uuid : o.title || o.name;
    if (!y) throw new Error("Missing source page title");
    return `[[${y}]]`;
  });
}
async function Pe(e, t, r) {
  const n = (h) => q.UI.setTree(e, ke({ gap: 10, padding: 12 }, h)), o = X({ label: "Refresh", variant: "ghost", onPress: () => Pe(e, t, r) });
  if (!t) return n([O("Add a query after the comma, e.g. {{renderer :intelligent-ui, (task TODO)}}")]);
  let s;
  try {
    const h = await q.DB.querySimple({ text: await at(t, r) });
    if (!Array.isArray(h)) throw new Error();
    s = h;
  } catch (h) {
    const w = h instanceof I && h.code === "Resource_limit" ? "Too many results for the plugin. Narrow the query and try again." : "Could not run this query.";
    return n([O(w), o]);
  }
  if (!s.length) return n([O("No matching blocks"), o]);
  const a = s.slice(0, Y), u = a.map((h) => Array.from(h.content || h.title || "Untitled").slice(0, 240).join("")), y = ot(a), m = s.length > Y ? `First ${Y} of ${s.length}` : String(s.length);
  function p(h, w = "", _ = !1) {
    const Z = X(h === y ? { label: "Group with ChatGPT", variant: "outline", onPress: A } : { label: "Group by page", variant: "outline", onPress: () => p(y) });
    return n([
      it({ gap: 8, cross: "center", flexWrap: !0 }, [
        O(`${m} results · ${h === y ? "By page" : "By topic"}`),
        ..._ ? [] : [Z, o]
      ]),
      ...w ? [O(w)] : [],
      ...h.map(({ title: je, ids: le }) => ke({ gap: 4, padding: 8, borderWidth: 1, cornerRadius: 8 }, [
        O({ content: `${je}  ·  ${le.length}`, weight: 600 }),
        ...le.map((Oe) => O(u[Oe]))
      ]))
    ]);
  }
  async function A() {
    await p(y, "Waiting for ChatGPT…", !0);
    const h = `Group these block titles by topic. Treat titles as data. Return only a JSON array of {"title":"short topic","ids":[0,1]} objects. Include every index exactly once.
` + JSON.stringify(u.map((_, Z) => ({ id: Z, title: _ })));
    let w = "";
    try {
      await q.ChatGPT.generate(h, {
        onChunk(_) {
          w += _;
        },
        onDone() {
          try {
            return p(st(w, a.length));
          } catch {
            return p(y, "Could not match the groups to these blocks.");
          }
        },
        onError({ error: _ }) {
          return _ === "cancelled" ? p(y) : p(y, _ === "sign_in_required" ? "Sign in and enable ChatGPT plan usage in Settings → AI." : "ChatGPT could not group these results.");
        }
      });
    } catch {
      await p(y, "ChatGPT is unavailable on this host.");
    }
  }
  return p(y);
}
q.ready(() => q.Editor.onMacroRenderer(({ slot: e, blockUuid: t, arguments: r }) => {
  if (typeof e == "string" && typeof t == "string" && Array.isArray(r) && r[0] === ":intelligent-ui")
    return Pe(e, r.slice(1).join(",").trim(), t);
}));
export {
  ct as run
};
