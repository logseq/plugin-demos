const Te = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class j extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const rt = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function i(e) {
  throw new j(e);
}
function k(e) {
  let t = 0;
  for (const r of e) {
    const n = r.codePointAt(0);
    n >= 55296 && n <= 57343 && i("Invalid_request"), t += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return t;
}
function d(e) {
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
    const p = Array.isArray(a), y = Object.getPrototypeOf(a);
    (p ? y !== Array.prototype : y !== Object.prototype && y !== null) && i("Invalid_request"), n.add(a);
    try {
      const v = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(v).some((A) => typeof A != "string") && i("Invalid_request"), p)
        return a.length > 4096 && i("Resource_limit"), Object.keys(v).length !== a.length + 1 && i("Invalid_request"), Array.from({ length: a.length }, (A, q) => {
          const T = v[String(q)];
          return (!T || !("value" in T)) && i("Invalid_request"), s(T.value, u + 1);
        });
      const _ = /* @__PURE__ */ Object.create(null);
      for (const A of Object.keys(v)) {
        const q = v[A];
        "value" in q || i("Invalid_request"), q.value !== void 0 && (_[o(A)] = s(q.value, u + 1));
      }
      return _;
    } finally {
      n.delete(a);
    }
  }
  return s(e, 0);
}
function f(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && i("Invalid_request"), e;
  if (typeof e == "string")
    return d(e), e.length || i("Invalid_request"), e;
  const t = d(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && i("Invalid_request"), { uuid: t.uuid };
}
function Oe(e) {
  if (e === void 0) return !1;
  const t = d(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && i("Invalid_request"), t.includeChildren === !0;
}
function nt(e) {
  typeof e != "string" && i("Invalid_request"), d(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || i("Invalid_request"), t;
}
function I(e) {
  return new Proxy(Object.freeze(e), {
    get(t, r, n) {
      if (r !== "then")
        return typeof r == "string" && !Object.prototype.hasOwnProperty.call(t, r) && i("Unsupported"), Reflect.get(t, r, n);
    }
  });
}
function We(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function de(e) {
  const t = d(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema"].includes(r) && i("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && i("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(r) || typeof n != "boolean") && i("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && i("Invalid_request"), t;
}
function V(e, t = !1) {
  const r = d(e);
  (!r || typeof r != "object" || Array.isArray(r)) && i("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && i("Resource_limit");
  for (const [o, s] of n)
    N(o), s === null ? t || i("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && i("Unsupported");
  return Object.fromEntries(n);
}
function it(e) {
  const t = d(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && i("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && i("Invalid_request"), r === "keepUUID" && n && i("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function ot(e) {
  const t = d(e);
  let r = 0, n = 0;
  const o = (s) => {
    ++r > 32 && i("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
    for (const u of Object.keys(s))
      (u === "uuid" || u === "customUUID") && i("Unsupported"), ["content", "properties", "children"].includes(u) || i("Invalid_request");
    typeof s.content != "string" && i("Invalid_request");
    const a = V(
      "properties" in s ? s.properties : {}
    );
    return n += Object.keys(a).length, n > 32 && i("Resource_limit"), "children" in s && !Array.isArray(s.children) && i("Invalid_request"), {
      content: x(s.content),
      properties: a,
      children: Array.isArray(s.children) ? s.children.map(o) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(o);
}
function Be(e) {
  const t = d(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && i("Invalid_request"), V("properties" in t ? t.properties : {});
}
function N(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && i("Invalid_request"), k(e) > 64 && i("Resource_limit"), e;
}
function x(e) {
  return typeof e != "string" && i("Invalid_request"), d(e);
}
function st(e, t, r = !1) {
  if (e === void 0) return;
  const n = d(e);
  (!n || typeof n != "object" || Array.isArray(n)) && i("Invalid_request");
  for (const [o, s] of Object.entries(n))
    t.includes(o) || i("Invalid_request"), r && typeof s != "boolean" && i("Invalid_request"), (!r || s !== !1) && i("Unsupported");
}
function at(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || i("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > Te.length || t.some((r) => !Te.includes(r)) || new Set(t).size !== t.length) && i("Invalid_request"), I({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let R = null, D = null, he = !1, $ = !1;
const M = /* @__PURE__ */ new Set(), be = [], L = [];
let me = 0;
function qe(e) {
  return M.add(e), Promise.prototype.then.call(
    e,
    () => M.delete(e),
    () => M.delete(e)
  ), e;
}
class ct extends Promise {
  then(t, r) {
    return qe(super.then(t, r));
  }
}
function c(e) {
  if (!R) return Promise.reject(new j("Invalid_request"));
  const t = e(R).catch((r) => {
    throw typeof r == "string" && rt.has(r) ? new j(r) : r;
  });
  return qe(t);
}
function lt(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new j("Unsupported")) : he ? e === void 0 ? Promise.resolve() : Promise.reject(new j("Unsupported")) : new ct(
    (t, r) => be.push({ callback: e, resolve: t, reject: r })
  );
}
const ut = 32, ft = 8192, dt = 2048;
let U = 0;
function gt(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(d(e));
  } catch (t) {
    if (t instanceof j) return `<${t.code}>`;
    throw t;
  }
}
function yt(e, t) {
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
function O(e, t) {
  if (L.length >= ut) {
    U++;
    return;
  }
  const r = yt(
    t.map(gt).join(" "),
    dt
  ), n = k(r);
  if (me + n > ft) {
    U++;
    return;
  }
  me += n, L.push({ level: e, text: r });
}
function Ue(e, ...t) {
  (typeof e != "string" || !e.length) && i("Invalid_request");
  const r = d({ query: e, inputs: t });
  return c(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function pt(e) {
  const t = d(e);
  (!t || typeof t.text != "string" || !t.text.length) && i("Invalid_request");
  for (const r of Object.keys(t)) r !== "text" && i("Unsupported");
  return c((r) => r.querySimple(t));
}
const Pe = /* @__PURE__ */ new Map(), ce = /* @__PURE__ */ new Map(), ne = /* @__PURE__ */ new Map();
function ht(e) {
  let t = "";
  for (const r of e) t += `${r.length}:${r}`;
  return t;
}
function bt(e) {
  return c(
    (t) => t.allocateCallback(
      (r, n) => J(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && i("Invalid_request"), t.slot));
}
function mt(e, t, r) {
  const n = ht(e);
  r.set(n, t);
  let o = ce.get(n);
  return o || (o = bt((s) => {
    const a = Pe.get(n);
    if (a) return a(s);
  }), ce.set(n, o)), o;
}
function Ve(e) {
  Pe.delete(e);
  const t = ce.get(e);
  return t ? (ce.delete(e), t) : null;
}
function Le(e) {
  e.length !== 0 && Promise.all(e).then((t) => c((r) => r.releaseCallbacks(t))).catch(
    (t) => O("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function vt(e, t) {
  const r = ne.get(e), n = [];
  for (const o of t.keys())
    if (!r || !r.has(o)) {
      const s = Ve(o);
      s && n.push(s);
    }
  Le(n);
}
function wt(e, t) {
  const r = [];
  for (const n of [...ne.get(e) ?? []])
    if (!t.has(n)) {
      const o = Ve(n);
      o && r.push(o);
    }
  for (const [n, o] of t) Pe.set(n, o);
  t.size === 0 ? ne.delete(e) : ne.set(e, new Set(t.keys())), Le(r);
}
async function ie(e, t, r, n) {
  if (t > 64 && i("Resource_limit"), e !== null && typeof e == "object" && F.has(e))
    return await ie(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await mt(r, e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return k(e) > 65536 && i("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || i("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && i("Resource_limit");
    const o = [];
    for (let s = 0; s < e.length; s++)
      o.push(await ie(e[s], t + 1, [...r, String(s)], n));
    return o;
  }
  if (typeof e == "object") {
    const o = Object.getPrototypeOf(e);
    o !== Object.prototype && o !== null && i("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e)) {
      k(a) > 128 && i("Resource_limit");
      const u = e[a];
      u !== void 0 && (s[a] = await ie(u, t + 1, [...r, a], n));
    }
    return s;
  }
  i("Invalid_request");
}
const je = /* @__PURE__ */ new Map();
let ve = !1, we = !1, ke = !1;
function Fe() {
  if (je.size !== 0) {
    if (!R) {
      ke = !0;
      return;
    }
    we = !0, !ve && (ve = !0, qe(Promise.resolve().then(kt)));
  }
}
async function xe(e, t) {
  const r = /* @__PURE__ */ new Map();
  try {
    const n = await ie(await t(), 0, [e], r);
    await c((o) => o.setUiTree(e, n)), wt(e, r);
  } catch (n) {
    throw vt(e, r), n;
  }
}
async function kt() {
  for (; we; ) {
    we = !1;
    for (const [e, t] of je)
      try {
        await xe(e, t);
      } catch (r) {
        O("error", [r instanceof Error ? r : String(r)]);
      }
  }
  ve = !1;
}
const F = /* @__PURE__ */ new WeakSet();
function It(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, Fe());
    }
  };
  return F.add(r), r;
}
function ge(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request"), k(e) > 64 && i("Resource_limit"), e;
}
function h(e, t) {
  for (const r of Object.keys(e))
    t.includes(r) || i("Invalid_request");
}
function g(e, t) {
  return Object.freeze({ type: e, ...t });
}
const l = I({
  text(e) {
    return typeof e == "string" ? g("text", { content: e }) : (h(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), g("text", e));
  },
  button(e) {
    return h(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && i("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && i("Invalid_request"), g("button", e);
  },
  input(e) {
    return h(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && i("Invalid_request"), g("text-input", e);
  },
  checkbox(e) {
    return h(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && i("Invalid_request"), g("checkbox", e);
  },
  link(e) {
    return h(e, ["label", "url"]), g("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? g("column", { children: e }) : (h(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), g("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? g("row", { children: e }) : (h(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !F.has(e.flexWrap) && i("Invalid_request"), g("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return g("grid", { columns: 1, children: e });
    h(e, ["columns", "gap", "padding", "children"]);
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && F.has(r)) && i("Invalid_request"), g("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return h(e, ["diameter", "fill", "stroke", "strokeWidth"]), g("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return h(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && i("Invalid_request"), g("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? g("overlay", { children: e }) : (h(e, ["alignment", "children"]), g("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return h(e, ["alignment", "child"]), g("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return h(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && i("Invalid_request"), g("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && F.has(t)) && i("Invalid_request"), g("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
  },
  divider() {
    return g("divider", {});
  },
  spacer(e) {
    return g("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return g("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? g("canvas", { children: e }) : (h(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "zoomEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || e.zoomEnabled !== void 0 && typeof e.zoomEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && i("Invalid_request"), g("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return h(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && i("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return h(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return h(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), g("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return h(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && i("Invalid_request"), g("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return h(e, ["tex", "display", "color", "fontSize"]), g("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? g("rich-text", { runs: e }) : (h(e, ["runs"]), g("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return h(e, ["key", "group", "child"]), g("drop-target", e);
  },
  dragSource(e) {
    h(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && i("Invalid_request");
    return g("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return h(e, ["uuid", "editable"]), g("block", e);
  }
});
function ee(e, t, r) {
  if (!$) return Promise.reject(new j("Unsupported"));
  typeof r != "function" && i("Invalid_request");
  const n = d(t);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && i("Invalid_request"), e === "shortcut" && typeof n.binding != "string" && i("Invalid_request");
  const o = {
    kind: e,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (o.icon = n.icon), typeof n.text == "string" && n.text.length > 0 && n.text.length <= 8 && (o.text = n.text), n.flip === !0 && (o.flip = !0), typeof n.binding == "string" && (o.binding = n.binding), c(
    (s) => s.registerChrome(
      d(o),
      (a, u) => J(a, async () => (await r(u), []))
    )
  );
}
function Ee(e) {
  const t = d(e);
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
const W = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, ze = {
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function S(e, t) {
  return typeof t != "function" && i("Invalid_request"), W[e].push(t), ze[e] ? Promise.resolve() : c(
    (r) => r.subscribeEvent(
      e,
      (n, o) => J(n, async () => {
        const s = d(o);
        for (const a of W[e]) await a(s);
        return [];
      })
    )
  ).then(
    () => {
      ze[e] = !0;
    },
    (r) => {
      const n = W[e].indexOf(t);
      throw n >= 0 && W[e].splice(n, 1), r;
    }
  );
}
const _t = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], At = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function Re(e) {
  const t = d(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  for (const u of Object.keys(r))
    ["url", "method", "headers", "body"].includes(u) || i("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && i("Invalid_request"), k(r.url) > 2048 && i("Resource_limit");
  const o = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  _t.includes(o) || i("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && i("Invalid_request");
    const u = Object.entries(r.headers);
    u.length > 32 && i("Resource_limit");
    const p = /* @__PURE__ */ new Set();
    for (const [y, v] of u) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(y) || k(y) > 64 || typeof v != "string" || /[\u0000-\u001f\u007f]/.test(v)) && i("Invalid_request"), k(v) > 2048 && i("Resource_limit");
      const _ = y.toLowerCase();
      (At.has(_) || p.has(_)) && i("Invalid_request"), p.add(_), s[y] = v;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && i("Invalid_request"), k(r.body) > 24 * 1024 && i("Resource_limit"));
  const a = { url: r.url, method: o, headers: s };
  return typeof r.body == "string" && (a.body = r.body), d(a);
}
function qt(e) {
  const t = d(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && i("Invalid_request"), I({
    status: r.status,
    headers: We(r.headers),
    body: r.body
  });
}
const Z = /* @__PURE__ */ new Map();
let H = null;
function Pt(e) {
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
async function jt(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = Z.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: We(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (Z.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (Z.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function xt() {
  if (!H) {
    const e = S(
      "network",
      (t) => jt(t)
    );
    H = e, e.catch(() => {
      H === e && (H = null);
    });
  }
  return H;
}
function St(e, t) {
  const r = d(t), n = ["key", "title", "width", "height", "chrome"];
  (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => !n.includes(s)) || typeof r.key != "string" || typeof r.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.title.length || r.width !== void 0 && (typeof r.width != "number" || r.width <= 0 || r.width > 1) || r.height !== void 0 && (typeof r.height != "number" || r.height <= 0 || r.height > 1) || r.chrome !== void 0 && r.chrome !== "framed" && r.chrome !== "frameless") && i("Invalid_request"), (k(r.key) > 64 || k(r.title) > 128) && i("Resource_limit");
  const o = { key: r.key, title: r.title, kind: e };
  return typeof r.width == "number" && (o.width = r.width), typeof r.height == "number" && (o.height = r.height), typeof r.chrome == "string" && (o.chrome = r.chrome), o;
}
async function ye(e, t, r) {
  r !== void 0 && typeof r != "function" && i("Invalid_request");
  const n = St(e, t), o = n.key;
  await c((s) => s.registerSurface(n)), r !== void 0 && (await xe(o, r), je.set(o, r));
}
function b(e, ...t) {
  const r = d([e, ...t]);
  return c((n) => n.graphSchema(r));
}
const te = /* @__PURE__ */ new Set();
function $e(e) {
  typeof e != "function" && i("Invalid_request"), (!D?.grantedCapabilities.includes("graph_read") || !D.grantedCapabilities.includes("db_query")) && i("Permission_denied"), W.db.length || S("db", async (r) => {
    for (const n of [...te])
      te.has(n) && await n(r);
  });
  const t = (r) => e(r);
  return te.add(t), () => {
    te.delete(t);
  };
}
const m = I({
  ready: lt,
  get baseInfo() {
    return D || i("Invalid_request"), D;
  },
  Editor: I({
    getAllTags: () => b("getAllTags"),
    getAllProperties: () => b("getAllProperties"),
    getTagsByName: (e) => b("getTagsByName", e),
    getTag: (e) => b("getTag", f(e)),
    getTagObjects: (e) => b("getTagObjects", f(e)),
    getProperty: (e) => b("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: r, ...n } = t;
      if (r === void 0)
        return b("createTag", e, n);
      const o = d(r);
      Array.isArray(o) || i("Invalid_request"), o.length > 32 && i("Resource_limit");
      for (const s of o)
        (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request"), N(s.name);
      return b("createTagWithProperties", e, n, o);
    },
    upsertProperty(e, t = {}, r = {}) {
      return b("upsertProperty", e, t, r);
    },
    removeProperty: (e) => b("removeProperty", e),
    addBlockTag(e, t) {
      return b("addBlockTag", f(e), f(t));
    },
    removeBlockTag(e, t) {
      return b("removeBlockTag", f(e), f(t));
    },
    addTagProperty(e, t) {
      return b("addTagProperty", f(e), f(t));
    },
    removeTagProperty(e, t) {
      return b("removeTagProperty", f(e), f(t));
    },
    addTagExtends(e, t) {
      return b("addTagExtends", f(e), f(t));
    },
    removeTagExtends(e, t) {
      return b("removeTagExtends", f(e), f(t));
    },
    setPropertyNodeTags(e, t) {
      return b("setPropertyNodeTags", f(e), t);
    },
    addPropertyValueChoices(e, t) {
      return b("addPropertyValueChoices", f(e), t.map(f));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return S("macro-render", e);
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
      const n = f(e), o = ot(t), s = it(r);
      return c((a) => a.insertBatchBlock(n, o, s));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = f(e), o = x(t), s = Be(r);
      return c(
        (a) => a.insertPageBlock(n, o, "prepend", s)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = f(e), o = x(t), s = Be(r);
      return c(
        (a) => a.insertPageBlock(n, o, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const r = f(e), n = V(t, !0);
      return c((o) => o.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = f(e), n = V(t);
      return c((o) => o.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = f(e), o = x(t), s = d(r);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      const { properties: a = {}, ...u } = s, p = V(a), y = de(u);
      return c(
        (v) => v.createBlockWithProperties(n, o, y, p)
      );
    },
    getCurrentPageBlocksTree() {
      return c((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return c((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = f(e), n = nt(t);
      return c((o) => o.getBlockProperty(r, n));
    },
    getPageProperties(e) {
      const t = f(e);
      return c((r) => r.getPageProperties(t));
    },
    getTodayPage() {
      return c((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && i("Unsupported"), c((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = f(e);
      return c((r) => r.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = f(e);
      return c((r) => r.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = f(e);
      return c((r) => r.removeBlock(t));
    },
    moveBlock(e, t, r = {}) {
      const n = f(e), o = f(t), s = d(r);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([a, u]) => !["before", "children"].includes(a) || typeof u != "boolean"
      ) || s.before && s.children) && i("Invalid_request"), c((a) => a.moveBlock(n, o, s));
    },
    createPage(e, t, r = {}) {
      const n = x(e), o = d(r);
      if (n.trim() || i("Invalid_request"), t !== void 0) {
        const s = d(t);
        (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request"), Object.keys(s).length && i("Unsupported");
      }
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      for (const [s, a] of Object.entries(o))
        s === "customUUID" ? (typeof a != "string" && i("Invalid_request"), de({ customUUID: a })) : s === "redirect" ? a !== !1 && i("Unsupported") : ["journal", "class", "schema"].includes(s) ? i("Unsupported") : i("Invalid_request");
      return c((s) => s.createPage(n, o));
    },
    renamePage(e, t) {
      const r = f(e), n = x(t);
      return n.trim() || i("Invalid_request"), c((o) => o.renamePage(r, n));
    },
    deletePage(e) {
      const t = f(e);
      return c((r) => r.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = f(e);
      return c((r) => r.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = f(e);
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
      const r = Oe(t), n = f(e);
      return c(
        (o) => r ? o.getBlockTree(n) : o.getBlock(n)
      );
    },
    getPage(e, t) {
      Oe(t) && i("Unsupported");
      const r = f(e);
      return c((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = f(e);
      return c((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = f(e), o = x(t), s = de(r);
      return c((a) => a.insertBlock(n, o, s));
    },
    updateBlock(e, t, r = {}) {
      const n = f(e), o = x(t), s = d(r);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      for (const u of Object.keys(s))
        u === "schema" && i("Unsupported"), u !== "properties" && i("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request"), Object.keys(a).length > 32 && i("Resource_limit");
      for (const [u, p] of Object.entries(a))
        N(u), p !== null && !["string", "number", "boolean"].includes(typeof p) && i("Unsupported");
      return c(
        (u) => u.updateBlock(
          n,
          o,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const o = f(e), s = N(t), a = d(r);
      if (a === null && i("Invalid_request"), Array.isArray(a) || n?.reset || n?.entityId) {
        const u = d(n ?? {});
        for (const [p, y] of Object.entries(u))
          (!["reset", "entityId"].includes(p) || typeof y != "boolean") && i("Invalid_request");
        return b(
          "assignProperty",
          o,
          s,
          Array.isArray(a) ? a : [a],
          u.reset ?? !1,
          u.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && i("Unsupported"), st(n, ["reset", "entityId"], !0), c((u) => u.upsertBlockProperty(o, s, a));
    },
    removeBlockProperty(e, t) {
      const r = f(e), n = N(t);
      return c((o) => o.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = f(e);
      return c((r) => r.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return ee("block-context-menu", e, t);
    }
  }),
  DB: I({
    onChanged: $e,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && i("Invalid_request"), $e(({ blocks: r, txData: n, txMeta: o }) => {
        const s = r.find((a) => a.uuid === e);
        if (s) return t(s, n, o);
      });
    },
    q: Ue,
    datascriptQuery: Ue,
    querySimple: pt
  }),
  state: It,
  ui: l,
  useSettingsSchema(e) {
    if (!$) return Promise.reject(new j("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && i("Invalid_request");
    const t = e.map((r) => {
      const n = d(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && i("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && i("Invalid_request"), n;
    });
    return c((r) => r.useSettingsSchema(t));
  },
  Settings: I({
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
      const r = d(t);
      return typeof r != "boolean" && typeof r != "number" && typeof r != "string" && i("Unsupported"), c((n) => n.updateSetting(e, r));
    }
  }),
  Network: I({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = Re(e);
      return qt(await c((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = Re(e), n = Pt(t);
      await xt();
      const o = d(await c((a) => a.networkFetchStream(r)));
      (!o || typeof o != "object" || Array.isArray(o) || typeof o.streamId != "number" || !Number.isInteger(
        o.streamId
      )) && i("Invalid_request");
      const s = o.streamId;
      return Z.set(s, n), I({
        streamId: s,
        async cancel() {
          Z.delete(s), await c((a) => a.networkCancelStream(s));
        }
      });
    }
  }),
  UI: I({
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
      const o = await c((a) => a.showToast(e, n)), s = d(o);
      return typeof s.key == "string" ? s.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return ye("panel", e, t);
    },
    async setTree(e, t) {
      const r = ge(e);
      await xe(r, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && i("Invalid_request"), ye("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && i("Invalid_request"), ye("popup", e, t);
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
      const r = ge(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await c((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = ge(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await c((n) => n.exportSurfaceSvg(r, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return S("key", e);
    }
  }),
  App: I({
    navigate(e) {
      return c((t) => t.navigate(Ee(e)));
    },
    openInSidebar(e) {
      return c((t) => t.openInSidebar(Ee(e)));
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
      return ee("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return ee("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return ee("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return S("settings", e);
    },
    onThemeModeChanged(e) {
      return S("theme", e);
    },
    onGraphChanged(e) {
      return S("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return S("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = d(await c((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request"), e;
    }
  }),
  Commands: I({
    registerEditorCommand(e, t) {
      if (!$) return Promise.reject(new j("Unsupported"));
      typeof t != "function" && i("Invalid_request");
      const r = d(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((o) => {
        const s = o.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && i("Invalid_request"), (k(r.key) > 64 || k(r.label) > 128) && i("Resource_limit");
      const n = { key: r.key, label: r.label };
      return c(
        (o) => o.registerEditorCommand(
          n,
          (s) => J(s, async () => {
            const a = await t();
            return d(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: m });
Object.defineProperty(globalThis, "console", {
  value: I({
    log: (...e) => O("info", e),
    info: (...e) => O("info", e),
    warn: (...e) => O("warn", e),
    error: (...e) => O("error", e),
    debug: (...e) => O("debug", e)
  })
});
async function Ze() {
  for (; ; ) {
    for (; M.size; ) await Promise.allSettled([...M]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), M.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function J(e, t) {
  R && i("Invalid_request"), R = e;
  try {
    const r = await t();
    return ke && (ke = !1, Fe()), await Ze(), r;
  } finally {
    try {
      for (; L.length; ) {
        const r = L.shift();
        await c((n) => n.log(r.level, r.text));
      }
      if (U) {
        const r = U;
        U = 0, await c(
          (n) => n.log("warn", `${r} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      L.length = 0, me = 0, U = 0, R = null;
    }
  }
}
async function Ht(e) {
  if ($ && i("Invalid_request"), he) return [];
  $ = !0;
  try {
    return await J(e, async () => {
      D = at(await c((r) => r.getPluginInfo())), he = !0;
      const t = [];
      for (const r of be.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const n = r.callback?.(D);
            return r.resolve(), n;
          }).then(
            () => r.resolve(),
            (n) => {
              throw r.reject(n), n;
            }
          )
        );
      return await Promise.all(t), await Ze(), [];
    });
  } catch (t) {
    for (const r of be.splice(0))
      r.reject(t);
    throw t;
  } finally {
    $ = !1;
  }
}
const Ie = 24, Me = 24, Ge = 96, E = 12, le = 6, Ct = 52, Ke = ["png", "jpg", "jpeg", "gif", "webp", "svg", "avif", "bmp", "ico", "heic", "heif", "jxl", "cr2"], Tt = "#f6f5f2", Ot = "#fffefd", Se = "#ddd8d0", _e = "#24211c", G = "#716a5e", De = { value: !1 };
let Qe = 1280, pe = 0, B = !1, ue = 0, oe = !1, se = !1, K = "";
const fe = m.state(!1), Q = m.state(""), P = m.state([]), C = m.state(""), ae = m.state("cozy"), X = m.state(Ie), w = m.state(null);
function Ae(e) {
  if (typeof e == "string") return e;
  if (Array.isArray(e)) return e.map(Ae).join("");
  if (e && typeof e == "object") {
    const t = e;
    for (const r of ["uuid", "value", "id"])
      if (typeof t[r] == "string") return t[r];
  }
  return String(e ?? "");
}
function z(e) {
  if (typeof e == "number" && Number.isFinite(e)) return e;
  if (typeof e == "string") {
    const t = Number(e);
    return Number.isFinite(t) ? t : 0;
  }
  if (e && typeof e == "object") {
    const t = e;
    if (typeof t.int64 == "string" || typeof t.int64 == "number") return z(t.int64);
    if (typeof t.value == "string" || typeof t.value == "number") return z(t.value);
  }
  return 0;
}
function re(e) {
  return typeof e == "string" ? e : String(e ?? "");
}
function Bt(e, t, r) {
  const o = e.trim().replace(/^!?\[[^\]]*\]\([^)]*\)\s*/g, "").replace(/[#*`\[\]]/g, "").trim();
  return o || `${t.slice(0, 8)}.${r}`;
}
function Ut(e) {
  return Ke.includes(e.toLowerCase());
}
function Xe(e, t) {
  if (!Array.isArray(e)) return [];
  if (e.length >= t && typeof e[2] == "string" && typeof e[5] == "string" && typeof e[6] == "string")
    return [e];
  const r = [];
  for (const n of e) r.push(...Xe(n, t));
  return r;
}
function Ye(e) {
  if (!Array.isArray(e)) return null;
  if (e.length === 2 && Array.isArray(e[0]) && typeof e[1] == "number")
    return { ids: e[0].filter((r) => typeof r == "number" && Number.isFinite(r)), count: e[1] };
  for (const t of e) {
    const r = Ye(t);
    if (r) return r;
  }
  return null;
}
function Et(e) {
  const t = e > 0 ? `[(> ?e ${Math.trunc(e)})]` : "";
  return `[:find (min ${Ge} ?e) (count ?e)
    :where
    [?asset-class :db/ident :logseq.class/Asset]
    [?e :block/tags ?asset-class]
    [?e :logseq.property.asset/type ?type]
    [(or ${Ke.map((r) => `(= ?type "${r}")`).join(" ")})]
    ${t}]`;
}
async function Y(e = !0, t = !1) {
  if (!oe) {
    oe = !0, fe.value = !0, Q.value && (Q.value = ""), e && (pe = 0, B = !1, ue = 0);
    try {
      const r = [], n = t || C.value.trim().length > 0;
      let o = e;
      for (; !B; ) {
        const s = Ye(await m.DB.datascriptQuery(Et(pe))), a = s?.ids ?? [];
        if (o && (ue = s?.count ?? 0, o = !1), B = a.length < Ge, !a.length) break;
        pe = Math.max(...a);
        const u = await m.DB.datascriptQuery(`[:find ?e ?uuid ?type ?width ?height ?pageTitle ?blockTitle ?externalUrl ?pageUuid ?created
        :in $ [?e ...]
        :where
        [?e :block/uuid ?uuid]
        [?e :logseq.property.asset/type ?type]
        [(get-else $ ?e :logseq.property.asset/width 0) ?width]
        [(get-else $ ?e :logseq.property.asset/height 0) ?height]
        [(get-else $ ?e :logseq.property.asset/external-url "") ?externalUrl]
        [(get-else $ ?e :block/title "") ?blockTitle]
        [(get-else $ ?e :block/created-at 0) ?created]
        [?e :block/page ?page]
        [?page :block/uuid ?pageUuid]
        [(get-else $ ?page :block/title "Untitled") ?pageTitle]]`, a), p = [];
        for (const y of Xe(u, 10)) {
          const v = z(y[0]), _ = Ae(y[1]), A = re(y[2]).toLowerCase();
          if (!v || !_ || !Ut(A)) continue;
          const q = z(y[3]), T = z(y[4]), Ce = re(y[7]).trim(), et = Ce || `asset:${_}.${A}`, tt = q > 0 && T > 0 ? q / T : 4 / 3;
          p.push({
            entity: v,
            id: _,
            url: et,
            type: A,
            width: q,
            height: T,
            aspect: tt,
            title: Bt(re(y[6]), _, A),
            pageTitle: re(y[5]) || "Untitled",
            pageUuid: Ae(y[8]),
            external: Ce.length > 0,
            createdAt: z(y[9])
          });
        }
        if (p.sort((y, v) => y.entity - v.entity), r.push(...p), !n) break;
      }
      P.value = e ? r : [...P.value, ...r];
    } catch (r) {
      Q.value = r instanceof Error ? r.message : String(r), e && (P.value = []);
    } finally {
      fe.value = !1, oe = !1, se && C.value.trim() && !B ? (se = !1, Y(!1, !0)) : se = !1;
    }
  }
}
function He() {
  K !== C.value && (C.value = K, w.value !== null && (w.value = null), X.value !== Ie && (X.value = Ie)), K.trim() && !B && (oe ? se = !0 : Y(!1, !0));
}
function Ne() {
  const e = C.value.trim().toLowerCase();
  return e ? P.value.filter(
    (t) => t.title.toLowerCase().includes(e) || t.pageTitle.toLowerCase().includes(e) || t.type.includes(e)
  ) : P.value;
}
function zt(e) {
  const t = Math.max(520, Math.round(Qe * 0.92) - 56), r = ae.value === "compact" ? 208 : 248, n = Math.max(2, Math.min(5, Math.floor((t + E) / (r + E)))), o = Math.floor((t - (n - 1) * E) / n), s = Array.from({ length: n }, () => []), a = Array.from({ length: n }, () => 0);
  return e.forEach((u) => {
    let p = 0;
    for (let y = 1; y < n; y += 1)
      a[y] < a[p] && (p = y);
    s[p].push(u), a[p] += Math.round((o - le * 2) / u.aspect) + Ct + le * 2 + E;
  }), { count: n, columnWidth: o, columns: s };
}
function Je(e) {
  return e.width > 0 && e.height > 0 ? `${e.width}×${e.height}` : e.external ? "external image" : e.type.toUpperCase();
}
function Rt(e, t = 30) {
  const r = Array.from(e);
  return r.length > t ? `${r.slice(0, t - 1).join("")}…` : e;
}
function $t(e, t, r) {
  const n = Math.max(80, r - le * 2);
  return l.column({
    gap: 4,
    padding: le,
    width: r,
    background: Ot,
    borderColor: Se,
    borderWidth: 1,
    cornerRadius: 14
  }, [
    l.image({ url: e.url, alt: e.title, width: n, height: Math.max(72, Math.round(n / e.aspect)) }),
    l.button({
      label: `${Rt(e.title, 18)} · ${Je(e)}`,
      variant: "ghost",
      onPress: () => {
        w.value = t;
      }
    })
  ]);
}
function Mt(e) {
  const t = w.value;
  if (t === null || !e[t]) return [];
  const r = e[t], n = Math.min(724, Math.max(240, Math.round(520 * r.aspect))), o = Math.max(160, Math.round(n / r.aspect)), s = l.column({
    gap: 12,
    padding: 18,
    width: 780,
    background: "#fffdf8",
    borderColor: Se,
    borderWidth: 1,
    cornerRadius: 18,
    shadow: !0
  }, [
    l.row({ main: "space-between", cross: "center" }, [
      l.column({ gap: 2 }, [
        l.text({ content: r.title, size: 18, weight: 750, color: _e, lineHeight: 22 }),
        l.text({ content: `${r.pageTitle} · ${Je(r)}`, size: 12, color: G, lineHeight: 16 })
      ]),
      l.button({ label: "Close image details", icon: "x", variant: "outline", onPress: () => {
        w.value = null;
      } })
    ]),
    l.align({
      alignment: "center",
      child: l.image({ url: r.url, alt: r.title, width: n, height: Math.min(520, o) })
    }),
    l.row({ main: "space-between", cross: "center" }, [
      l.text({ content: `${t + 1} of ${e.length}`, size: 11, color: G }),
      l.row({ gap: 8 }, [
        l.button({ label: "Previous", variant: "outline", onPress: () => {
          w.value = Math.max(0, t - 1);
        } }),
        l.button({ label: "Next", variant: "outline", onPress: () => {
          w.value = Math.min(e.length - 1, t + 1);
        } }),
        l.button({ label: "Open page", variant: "primary", onPress: () => {
          m.App.navigate({ kind: "page", uuid: r.pageUuid });
        } })
      ])
    ])
  ]);
  return [
    l.column({
      widthViewport: 0.92,
      heightViewport: 0.88,
      background: "#111827cc"
    }, []),
    l.column({
      widthViewport: 0.92,
      heightViewport: 0.88,
      main: "center",
      cross: "center"
    }, [s])
  ];
}
function Dt() {
  const e = ae.value === "cozy";
  return l.row({
    gap: 0,
    background: "#e9e4dc",
    cornerRadius: 10,
    padding: 2
  }, [
    l.button({ label: "Cozy", variant: e ? "primary" : "ghost", onPress: () => {
      ae.value = "cozy";
    } }),
    l.button({ label: "Compact", variant: e ? "ghost" : "primary", onPress: () => {
      ae.value = "compact";
    } })
  ]);
}
m.ready(async () => {
  try {
    const t = await m.App.getHostInfo();
    Qe = Math.max(800, Number(t?.viewport?.width ?? 1280) || 1280);
  } catch {
  }
  await m.UI.popup(
    { key: "main", title: "Image Waterfall", width: 0.92, height: 0.88, chrome: "framed" },
    () => {
      if (!De.value) return l.column({}, []);
      const t = Ne(), r = t.slice(0, X.value), n = zt(r), o = n.columns.map(
        (a) => l.column({ gap: E, width: n.columnWidth }, a.map((u) => {
          const p = t.indexOf(u);
          return $t(u, p, n.columnWidth);
        }))
      ), s = fe.value ? l.column({ main: "center", cross: "center", paddingVertical: 90, gap: 8 }, [
        l.text({ content: "Loading image assets…", size: 14, color: G })
      ]) : t.length === 0 ? l.column({ main: "center", cross: "center", paddingVertical: 80, gap: 8 }, [
        l.text({ content: C.value ? "No images match this filter." : "No image assets found in this graph.", size: 15, weight: 650, color: _e }),
        l.text({ content: C.value ? "Try a file name, source page, or image type." : "Upload an image asset in Logseq, then reopen the gallery.", size: 12, color: G })
      ]) : l.scroll(l.column({ gap: 16, padding: 18 }, [
        l.row({ gap: E, cross: "start" }, o),
        ...t.length > r.length || !B ? [
          l.row({ main: "center" }, [
            l.button({
              label: "Show more images",
              variant: "outline",
              onPress: () => {
                (async () => (X.value + Me > P.value.length && !B && await Y(!1), X.value += Me))();
              }
            })
          ])
        ] : []
      ]));
      return l.overlay([
        l.column({ gap: 0, background: Tt, widthViewport: 0.92, heightViewport: 0.88 }, [
          l.row({
            main: "space-between",
            cross: "center",
            gap: 14,
            paddingHorizontal: 18,
            paddingVertical: 12,
            background: "#fffdf8",
            borderColor: Se,
            borderWidth: 1
          }, [
            l.column({ gap: 1 }, [
              l.text({ content: "Image Waterfall", size: 17, weight: 750, color: _e, lineHeight: 21 }),
              l.text({ content: C.value ? `${t.length} of ${P.value.length} images` : ue > P.value.length ? `${P.value.length} of ${ue} images` : `${t.length} images`, size: 11, color: G, lineHeight: 14 })
            ]),
            l.row({ gap: 10, cross: "center" }, [
              l.column({ width: 280 }, [
                l.input({
                  value: K,
                  placeholder: "Filter by title, page, or type…",
                  onChange: (a) => {
                    K = String(a?.value ?? "");
                  },
                  onSubmit: He
                })
              ]),
              l.button({ label: "Apply", variant: "primary", onPress: He }),
              Dt(),
              l.button({ label: fe.value ? "Refreshing…" : "Refresh", variant: "outline", onPress: () => {
                Y();
              } })
            ])
          ]),
          Q.value ? l.column({ padding: 14 }, [l.text({ content: Q.value, color: "#b91c1c", size: 12 })]) : s
        ]),
        ...Mt(t)
      ]);
    }
  );
  const e = () => {
    De.value = !0, m.UI.setPopupVisible("main", !0), Y();
  };
  await m.App.registerToolbarItem(
    { key: "image-waterfall", label: "Open image waterfall", icon: "image" },
    e
  ), await m.App.registerCommandPalette(
    { key: "image-waterfall-open", label: "Open image waterfall" },
    e
  ), await m.UI.onKey((t) => {
    if (w.value === null) return;
    const r = Ne(), n = String(t?.key ?? "");
    n === "Escape" ? w.value = null : n === "ArrowLeft" ? w.value = Math.max(0, w.value - 1) : n === "ArrowRight" ? w.value = Math.min(r.length - 1, w.value + 1) : n === "Home" ? w.value = 0 : n === "End" && (w.value = Math.max(0, r.length - 1));
  });
});
export {
  Ht as run
};
