const ke = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class B extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const Ke = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function o(e) {
  throw new B(e);
}
function x(e) {
  let t = 0;
  for (const n of e) {
    const r = n.codePointAt(0);
    r >= 55296 && r <= 57343 && o("Invalid_request"), t += r < 128 ? 1 : r < 2048 ? 2 : r < 65536 ? 3 : 4;
  }
  return t;
}
function y(e) {
  let t = 0, n = 0;
  const r = /* @__PURE__ */ new Set();
  function i(a) {
    const d = x(a);
    return n += d, (d > 32768 || n > 65536) && o("Resource_limit"), a;
  }
  function s(a, d) {
    if ((++t > 4096 || d > 16 || (n += 16) > 65536) && o("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return i(a);
    if (typeof a == "number")
      return Number.isFinite(a) || o("Invalid_request"), a;
    (typeof a != "object" || r.has(a)) && o("Invalid_request");
    const b = Array.isArray(a), m = Object.getPrototypeOf(a);
    (b ? m !== Array.prototype : m !== Object.prototype && m !== null) && o("Invalid_request"), r.add(a);
    try {
      const A = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(A).some((S) => typeof S != "string") && o("Invalid_request"), b)
        return a.length > 4096 && o("Resource_limit"), Object.keys(A).length !== a.length + 1 && o("Invalid_request"), Array.from({ length: a.length }, (S, v) => {
          const j = A[String(v)];
          return (!j || !("value" in j)) && o("Invalid_request"), s(j.value, d + 1);
        });
      const q = /* @__PURE__ */ Object.create(null);
      for (const S of Object.keys(A)) {
        const v = A[S];
        "value" in v || o("Invalid_request"), v.value !== void 0 && (q[i(S)] = s(v.value, d + 1));
      }
      return q;
    } finally {
      r.delete(a);
    }
  }
  return s(e, 0);
}
function g(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && o("Invalid_request"), e;
  if (typeof e == "string")
    return y(e), e.length || o("Invalid_request"), e;
  const t = y(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && o("Invalid_request"), { uuid: t.uuid };
}
function we(e) {
  if (e === void 0) return !1;
  const t = y(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function Fe(e) {
  typeof e != "string" && o("Invalid_request"), y(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || o("Invalid_request"), t;
}
function O(e) {
  return new Proxy(Object.freeze(e), {
    get(t, n, r) {
      if (n !== "then")
        return typeof n == "string" && !Object.prototype.hasOwnProperty.call(t, n) && o("Unsupported"), Reflect.get(t, n, r);
    }
  });
}
function je(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function se(e) {
  const t = y(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    ["properties", "schema"].includes(n) && o("Unsupported"), n === "customUUID" ? (typeof r != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      r
    )) && o("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(n) || typeof r != "boolean") && o("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && o("Invalid_request"), t;
}
function L(e, t = !1) {
  const n = y(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  const r = Object.entries(n);
  r.length > 32 && o("Resource_limit");
  for (const [i, s] of r)
    V(i), s === null ? t || o("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && o("Unsupported");
  return Object.fromEntries(r);
}
function Ze(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    (n === "uuid" || n === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof r != "boolean") && o("Invalid_request"), n === "keepUUID" && r && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function Xe(e) {
  const t = y(e);
  let n = 0, r = 0;
  const i = (s) => {
    ++n > 32 && o("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
    for (const d of Object.keys(s))
      (d === "uuid" || d === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(d) || o("Invalid_request");
    typeof s.content != "string" && o("Invalid_request");
    const a = L(
      "properties" in s ? s.properties : {}
    );
    return r += Object.keys(a).length, r > 32 && o("Resource_limit"), "children" in s && !Array.isArray(s.children) && o("Invalid_request"), {
      content: C(s.content),
      properties: a,
      children: Array.isArray(s.children) ? s.children.map(i) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(i);
}
function _e(e) {
  const t = y(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "properties")) && o("Invalid_request"), L("properties" in t ? t.properties : {});
}
function V(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && o("Invalid_request"), x(e) > 64 && o("Resource_limit"), e;
}
function C(e) {
  return typeof e != "string" && o("Invalid_request"), y(e);
}
function Ge(e, t, n = !1) {
  if (e === void 0) return;
  const r = y(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  for (const [i, s] of Object.entries(r))
    t.includes(i) || o("Invalid_request"), n && typeof s != "boolean" && o("Invalid_request"), (!n || s !== !1) && o("Unsupported");
}
function Qe(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > ke.length || t.some((n) => !ke.includes(n)) || new Set(t).size !== t.length) && o("Invalid_request"), O({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let $ = null, M = null, ce = !1, R = !1;
const D = /* @__PURE__ */ new Set(), ue = [], K = [];
let fe = 0;
function he(e) {
  return D.add(e), Promise.prototype.then.call(
    e,
    () => D.delete(e),
    () => D.delete(e)
  ), e;
}
class Ye extends Promise {
  then(t, n) {
    return he(super.then(t, n));
  }
}
function u(e) {
  if (!$) return Promise.reject(new B("Invalid_request"));
  const t = e($).catch((n) => {
    throw typeof n == "string" && Ke.has(n) ? new B(n) : n;
  });
  return he(t);
}
function Je(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new B("Unsupported")) : ce ? e === void 0 ? Promise.resolve() : Promise.reject(new B("Unsupported")) : new Ye(
    (t, n) => ue.push({ callback: e, resolve: t, reject: n })
  );
}
const et = 32, tt = 8192, nt = 2048;
let z = 0;
function rt(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(y(e));
  } catch (t) {
    if (t instanceof B) return `<${t.code}>`;
    throw t;
  }
}
function it(e, t) {
  let n = 0, r = "";
  for (const i of e) {
    const s = i.codePointAt(0);
    if (s >= 55296 && s <= 57343) continue;
    const a = s < 128 ? 1 : s < 2048 ? 2 : s < 65536 ? 3 : 4;
    if (n + a > t) break;
    r += i, n += a;
  }
  return r;
}
function E(e, t) {
  if (K.length >= et) {
    z++;
    return;
  }
  const n = it(
    t.map(rt).join(" "),
    nt
  ), r = x(n);
  if (fe + r > tt) {
    z++;
    return;
  }
  fe += r, K.push({ level: e, text: n });
}
function Ie(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const n = y({ query: e, inputs: t });
  return u(
    (r) => r.datascriptQuery(n.query, n.inputs)
  );
}
function ot(e) {
  const t = y(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const n of Object.keys(t)) n !== "text" && o("Unsupported");
  return u((n) => n.querySimple(t));
}
const me = /* @__PURE__ */ new Map(), ne = /* @__PURE__ */ new Map(), ee = /* @__PURE__ */ new Map();
function st(e) {
  let t = "";
  for (const n of e) t += `${n.length}:${n}`;
  return t;
}
function at(e) {
  return u(
    (t) => t.allocateCallback(
      (n, r) => X(n, async () => (await e(r ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function lt(e, t, n) {
  const r = st(e);
  n.set(r, t);
  let i = ne.get(r);
  return i || (i = at((s) => {
    const a = me.get(r);
    if (a) return a(s);
  }), ne.set(r, i)), i;
}
function Oe(e) {
  me.delete(e);
  const t = ne.get(e);
  return t ? (ne.delete(e), t) : null;
}
function Be(e) {
  e.length !== 0 && Promise.all(e).then((t) => u((n) => n.releaseCallbacks(t))).catch(
    (t) => E("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function ct(e, t) {
  const n = ee.get(e), r = [];
  for (const i of t.keys())
    if (!n || !n.has(i)) {
      const s = Oe(i);
      s && r.push(s);
    }
  Be(r);
}
function ut(e, t) {
  const n = [];
  for (const r of [...ee.get(e) ?? []])
    if (!t.has(r)) {
      const i = Oe(r);
      i && n.push(i);
    }
  for (const [r, i] of t) me.set(r, i);
  t.size === 0 ? ee.delete(e) : ee.set(e, new Set(t.keys())), Be(n);
}
async function te(e, t, n, r) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && F.has(e))
    return await te(e.value, t, n, r);
  if (typeof e == "function")
    return { slot: await lt(n, e, r) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return x(e) > 65536 && o("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || o("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && o("Resource_limit");
    const i = [];
    for (let s = 0; s < e.length; s++)
      i.push(await te(e[s], t + 1, [...n, String(s)], r));
    return i;
  }
  if (typeof e == "object") {
    const i = Object.getPrototypeOf(e);
    i !== Object.prototype && i !== null && o("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e)) {
      x(a) > 128 && o("Resource_limit");
      const d = e[a];
      d !== void 0 && (s[a] = await te(d, t + 1, [...n, a], r));
    }
    return s;
  }
  o("Invalid_request");
}
const be = /* @__PURE__ */ new Map();
let de = !1, ge = !1, ye = !1;
function Ce() {
  if (be.size !== 0) {
    if (!$) {
      ye = !0;
      return;
    }
    ge = !0, !de && (de = !0, he(Promise.resolve().then(ft)));
  }
}
async function ve(e, t) {
  const n = /* @__PURE__ */ new Map();
  try {
    const r = await te(await t(), 0, [e], n);
    await u((i) => i.setUiTree(e, r)), ut(e, n);
  } catch (r) {
    throw ct(e, n), r;
  }
}
async function ft() {
  for (; ge; ) {
    ge = !1;
    for (const [e, t] of be)
      try {
        await ve(e, t);
      } catch (n) {
        E("error", [n instanceof Error ? n : String(n)]);
      }
  }
  de = !1;
}
const F = /* @__PURE__ */ new WeakSet();
function dt(e) {
  let t = e;
  const n = {
    get value() {
      return t;
    },
    set value(r) {
      Object.is(r, t) || (t = r, Ce());
    }
  };
  return F.add(n), n;
}
function ae(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), x(e) > 64 && o("Resource_limit"), e;
}
function _(e, t) {
  for (const n of Object.keys(e))
    t.includes(n) || o("Invalid_request");
}
function p(e, t) {
  return Object.freeze({ type: e, ...t });
}
const f = O({
  text(e) {
    return typeof e == "string" ? p("text", { content: e }) : (_(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), p("text", e));
  },
  button(e) {
    return _(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && o("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && o("Invalid_request"), p("button", e);
  },
  input(e) {
    return _(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && o("Invalid_request"), p("text-input", e);
  },
  checkbox(e) {
    return _(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && o("Invalid_request"), p("checkbox", e);
  },
  link(e) {
    return _(e, ["label", "url"]), p("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? p("column", { children: e }) : (_(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), p("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? p("row", { children: e }) : (_(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !F.has(e.flexWrap) && o("Invalid_request"), p("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return p("grid", { columns: 1, children: e });
    _(e, ["columns", "gap", "padding", "children"]);
    const n = e.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && F.has(n)) && o("Invalid_request"), p("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return _(e, ["diameter", "fill", "stroke", "strokeWidth"]), p("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return _(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && o("Invalid_request"), p("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? p("overlay", { children: e }) : (_(e, ["alignment", "children"]), p("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return _(e, ["alignment", "child"]), p("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return _(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && o("Invalid_request"), p("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && F.has(t)) && o("Invalid_request"), p("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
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
    return Array.isArray(e) ? p("canvas", { children: e }) : (_(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && o("Invalid_request"), p("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return _(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && o("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return _(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return _(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), p("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return _(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && o("Invalid_request"), p("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return _(e, ["tex", "display", "color", "fontSize"]), p("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? p("rich-text", { runs: e }) : (_(e, ["runs"]), p("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return _(e, ["key", "group", "child"]), p("drop-target", e);
  },
  dragSource(e) {
    _(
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
    return _(e, ["uuid", "editable"]), p("block", e);
  }
});
function Y(e, t, n) {
  if (!R) return Promise.reject(new B("Unsupported"));
  typeof n != "function" && o("Invalid_request");
  const r = y(t);
  (!r || typeof r.key != "string" || typeof r.label != "string" || !r.key.length || !r.label.length || r.key.length > 64 || r.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(r.key)) && o("Invalid_request"), e === "shortcut" && typeof r.binding != "string" && o("Invalid_request");
  const i = {
    kind: e,
    key: r.key,
    label: r.label
  };
  return typeof r.icon == "string" && (i.icon = r.icon), typeof r.text == "string" && r.text.length > 0 && r.text.length <= 8 && (i.text = r.text), r.flip === !0 && (i.flip = !0), typeof r.binding == "string" && (i.binding = r.binding), u(
    (s) => s.registerChrome(
      y(i),
      (a, d) => X(a, async () => (await n(d), []))
    )
  );
}
function Ae(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t.kind, r = Object.keys(t);
  if (n === "page") {
    const i = t.title, s = t.uuid;
    if (typeof i == "string" && i.length > 0 && r.length === 2)
      return { kind: n, title: i };
    if (typeof s == "string" && r.length === 2) return { kind: n, uuid: s };
    o("Invalid_request");
  }
  if (n === "block") {
    const i = t.uuid;
    if (typeof i == "string" && r.length === 2) return { kind: n, uuid: i };
    o("Invalid_request");
  }
  if (n === "journal") {
    const i = t.date;
    if (typeof i == "string" && r.length === 2 && /^\d{4}-\d{2}-\d{2}$/.test(i))
      return { kind: n, date: i };
    o("Invalid_request");
  }
  o("Invalid_request");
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
}, Pe = {
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function T(e, t) {
  return typeof t != "function" && o("Invalid_request"), W[e].push(t), Pe[e] ? Promise.resolve() : u(
    (n) => n.subscribeEvent(
      e,
      (r, i) => X(r, async () => {
        const s = y(i);
        for (const a of W[e]) await a(s);
        return [];
      })
    )
  ).then(
    () => {
      Pe[e] = !0;
    },
    (n) => {
      const r = W[e].indexOf(t);
      throw r >= 0 && W[e].splice(r, 1), n;
    }
  );
}
const gt = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], yt = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function qe(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  for (const d of Object.keys(n))
    ["url", "method", "headers", "body"].includes(d) || o("Invalid_request");
  const r = typeof n.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(n.url)?.[1] : void 0;
  (typeof n.url != "string" || r === void 0 || r.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(r)) && o("Invalid_request"), x(n.url) > 2048 && o("Resource_limit");
  const i = n.method === void 0 ? "GET" : String(n.method).toUpperCase();
  gt.includes(i) || o("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (n.headers !== void 0) {
    (!n.headers || typeof n.headers != "object" || Array.isArray(n.headers)) && o("Invalid_request");
    const d = Object.entries(n.headers);
    d.length > 32 && o("Resource_limit");
    const b = /* @__PURE__ */ new Set();
    for (const [m, A] of d) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(m) || x(m) > 64 || typeof A != "string" || /[\u0000-\u001f\u007f]/.test(A)) && o("Invalid_request"), x(A) > 2048 && o("Resource_limit");
      const q = m.toLowerCase();
      (yt.has(q) || b.has(q)) && o("Invalid_request"), b.add(q), s[m] = A;
    }
  }
  n.body !== void 0 && (typeof n.body != "string" && o("Invalid_request"), x(n.body) > 24 * 1024 && o("Resource_limit"));
  const a = { url: n.url, method: i, headers: s };
  return typeof n.body == "string" && (a.body = n.body), y(a);
}
function pt(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  return (typeof n.status != "number" || !Number.isInteger(n.status) || !n.headers || typeof n.headers != "object" || Array.isArray(n.headers) || typeof n.body != "string") && o("Invalid_request"), O({
    status: n.status,
    headers: je(n.headers),
    body: n.body
  });
}
const Z = /* @__PURE__ */ new Map();
let H = null;
function ht(e) {
  if (e === void 0) return {};
  (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request");
  const t = e, n = {};
  for (const r of Object.keys(t)) {
    ["onResponse", "onChunk", "onDone", "onError"].includes(r) || o("Invalid_request");
    const i = t[r];
    typeof i != "function" && o("Invalid_request"), r === "onResponse" ? n.onResponse = i : r === "onChunk" ? n.onChunk = i : r === "onDone" ? n.onDone = i : n.onError = i;
  }
  return n;
}
async function mt(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const n = Z.get(t);
  if (!n) return;
  const r = e.type;
  r === "response" && n.onResponse ? await n.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: je(
      e.headers || {}
    )
  }) : r === "chunk" && n.onChunk ? await n.onChunk(typeof e.chunk == "string" ? e.chunk : "") : r === "done" ? (Z.delete(t), n.onDone && await n.onDone({ truncated: e.truncated === !0 })) : r === "error" && (Z.delete(t), n.onError && await n.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function bt() {
  if (!H) {
    const e = T(
      "network",
      (t) => mt(t)
    );
    H = e, e.catch(() => {
      H === e && (H = null);
    });
  }
  return H;
}
function vt(e, t) {
  const n = y(t), r = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((s) => !r.includes(s)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && o("Invalid_request"), (x(n.key) > 64 || x(n.title) > 128) && o("Resource_limit");
  const i = { key: n.key, title: n.title, kind: e };
  return typeof n.width == "number" && (i.width = n.width), typeof n.height == "number" && (i.height = n.height), typeof n.chrome == "string" && (i.chrome = n.chrome), i;
}
async function le(e, t, n) {
  n !== void 0 && typeof n != "function" && o("Invalid_request");
  const r = vt(e, t), i = r.key;
  await u((s) => s.registerSurface(r)), n !== void 0 && (await ve(i, n), be.set(i, n));
}
function P(e, ...t) {
  const n = y([e, ...t]);
  return u((r) => r.graphSchema(n));
}
const J = /* @__PURE__ */ new Set();
function xe(e) {
  typeof e != "function" && o("Invalid_request"), (!M?.grantedCapabilities.includes("graph_read") || !M.grantedCapabilities.includes("db_query")) && o("Permission_denied"), W.db.length || T("db", async (n) => {
    for (const r of [...J])
      J.has(r) && await r(n);
  });
  const t = (n) => e(n);
  return J.add(t), () => {
    J.delete(t);
  };
}
const h = O({
  ready: Je,
  get baseInfo() {
    return M || o("Invalid_request"), M;
  },
  Editor: O({
    getAllTags: () => P("getAllTags"),
    getAllProperties: () => P("getAllProperties"),
    getTagsByName: (e) => P("getTagsByName", e),
    getTag: (e) => P("getTag", g(e)),
    getTagObjects: (e) => P("getTagObjects", g(e)),
    getProperty: (e) => P("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: n, ...r } = t;
      if (n === void 0)
        return P("createTag", e, r);
      const i = y(n);
      Array.isArray(i) || o("Invalid_request"), i.length > 32 && o("Resource_limit");
      for (const s of i)
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), V(s.name);
      return P("createTagWithProperties", e, r, i);
    },
    upsertProperty(e, t = {}, n = {}) {
      return P("upsertProperty", e, t, n);
    },
    removeProperty: (e) => P("removeProperty", e),
    addBlockTag(e, t) {
      return P("addBlockTag", g(e), g(t));
    },
    removeBlockTag(e, t) {
      return P("removeBlockTag", g(e), g(t));
    },
    addTagProperty(e, t) {
      return P("addTagProperty", g(e), g(t));
    },
    removeTagProperty(e, t) {
      return P("removeTagProperty", g(e), g(t));
    },
    addTagExtends(e, t) {
      return P("addTagExtends", g(e), g(t));
    },
    removeTagExtends(e, t) {
      return P("removeTagExtends", g(e), g(t));
    },
    setPropertyNodeTags(e, t) {
      return P("setPropertyNodeTags", g(e), t);
    },
    addPropertyValueChoices(e, t) {
      return P("addPropertyValueChoices", g(e), t.map(g));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return T("macro-render", e);
    },
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(e) {
      (e === null || typeof e != "object") && o("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await u((n) => n.setBulletThreading(t));
    },
    insertBatchBlock(e, t, n = {}) {
      const r = g(e), i = Xe(t), s = Ze(n);
      return u((a) => a.insertBatchBlock(r, i, s));
    },
    prependBlockInPage(e, t, n = {}) {
      const r = g(e), i = C(t), s = _e(n);
      return u(
        (a) => a.insertPageBlock(r, i, "prepend", s)
      );
    },
    appendBlockInPage(e, t, n = {}) {
      const r = g(e), i = C(t), s = _e(n);
      return u(
        (a) => a.insertPageBlock(r, i, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const n = g(e), r = L(t, !0);
      return u((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const n = g(e), r = L(t);
      return u((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    createBlock(e, t, n = {}) {
      const r = g(e), i = C(t), s = y(n);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      const { properties: a = {}, ...d } = s, b = L(a), m = se(d);
      return u(
        (A) => A.createBlockWithProperties(r, i, m, b)
      );
    },
    getCurrentPageBlocksTree() {
      return u((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return u((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const n = g(e), r = Fe(t);
      return u((i) => i.getBlockProperty(n, r));
    },
    getPageProperties(e) {
      const t = g(e);
      return u((n) => n.getPageProperties(t));
    },
    getTodayPage() {
      return u((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && o("Unsupported"), u((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = g(e);
      return u((n) => n.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = g(e);
      return u((n) => n.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = g(e);
      return u((n) => n.removeBlock(t));
    },
    moveBlock(e, t, n = {}) {
      const r = g(e), i = g(t), s = y(n);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([a, d]) => !["before", "children"].includes(a) || typeof d != "boolean"
      ) || s.before && s.children) && o("Invalid_request"), u((a) => a.moveBlock(r, i, s));
    },
    createPage(e, t, n = {}) {
      const r = C(e), i = y(n);
      if (r.trim() || o("Invalid_request"), t !== void 0) {
        const s = y(t);
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Object.keys(s).length && o("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const [s, a] of Object.entries(i))
        s === "customUUID" ? (typeof a != "string" && o("Invalid_request"), se({ customUUID: a })) : s === "redirect" ? a !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(s) ? o("Unsupported") : o("Invalid_request");
      return u((s) => s.createPage(r, i));
    },
    renamePage(e, t) {
      const n = g(e), r = C(t);
      return r.trim() || o("Invalid_request"), u((i) => i.renamePage(n, r));
    },
    deletePage(e) {
      const t = g(e);
      return u((n) => n.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = g(e);
      return u((n) => n.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = g(e);
      return u((n) => n.getSiblingBlock("next", t));
    },
    async checkEditing() {
      return (await u((e) => e.getEditingState()))?.blockUuid ?? !1;
    },
    async getEditingBlockContent() {
      return (await u((e) => e.getEditingState()))?.text ?? null;
    },
    getCurrentBlock: () => u((e) => e.getCurrentBlock()),
    getCurrentPage: () => u((e) => e.getCurrentPage()),
    getBlock(e, t) {
      const n = we(t), r = g(e);
      return u(
        (i) => n ? i.getBlockTree(r) : i.getBlock(r)
      );
    },
    getPage(e, t) {
      we(t) && o("Unsupported");
      const n = g(e);
      return u((r) => r.getPage(n));
    },
    getBlockProperties(e) {
      const t = g(e);
      return u((n) => n.getBlockProperties(t));
    },
    insertBlock(e, t, n) {
      const r = g(e), i = C(t), s = se(n);
      return u((a) => a.insertBlock(r, i, s));
    },
    updateBlock(e, t, n = {}) {
      const r = g(e), i = C(t), s = y(n);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      for (const d of Object.keys(s))
        d === "schema" && o("Unsupported"), d !== "properties" && o("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && o("Invalid_request"), Object.keys(a).length > 32 && o("Resource_limit");
      for (const [d, b] of Object.entries(a))
        V(d), b !== null && !["string", "number", "boolean"].includes(typeof b) && o("Unsupported");
      return u(
        (d) => d.updateBlock(
          r,
          i,
          a
        )
      );
    },
    upsertBlockProperty(e, t, n, r) {
      const i = g(e), s = V(t), a = y(n);
      if (a === null && o("Invalid_request"), Array.isArray(a) || r?.reset || r?.entityId) {
        const d = y(r ?? {});
        for (const [b, m] of Object.entries(d))
          (!["reset", "entityId"].includes(b) || typeof m != "boolean") && o("Invalid_request");
        return P(
          "assignProperty",
          i,
          s,
          Array.isArray(a) ? a : [a],
          d.reset ?? !1,
          d.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && o("Unsupported"), Ge(r, ["reset", "entityId"], !0), u((d) => d.upsertBlockProperty(i, s, a));
    },
    removeBlockProperty(e, t) {
      const n = g(e), r = V(t);
      return u((i) => i.removeBlockProperty(n, r));
    },
    getPageLinkedReferences(e) {
      const t = g(e);
      return u((n) => n.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return Y("block-context-menu", e, t);
    }
  }),
  DB: O({
    onChanged: xe,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), xe(({ blocks: n, txData: r, txMeta: i }) => {
        const s = n.find((a) => a.uuid === e);
        if (s) return t(s, r, i);
      });
    },
    q: Ie,
    datascriptQuery: Ie,
    querySimple: ot
  }),
  state: dt,
  ui: f,
  useSettingsSchema(e) {
    if (!R) return Promise.reject(new B("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((n) => {
      const r = y(n);
      return (!r || typeof r != "object" || Array.isArray(r) || typeof r.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !["boolean", "number", "string", "enum"].includes(String(r.type))) && o("Invalid_request"), r.type === "enum" && !Array.isArray(r.choices) && o("Invalid_request"), r;
    });
    return u((n) => n.useSettingsSchema(t));
  },
  Settings: O({
    async all() {
      const e = await u((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    },
    async get(e) {
      const t = await u((r) => r.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
      const n = t;
      return Object.prototype.hasOwnProperty.call(n, e) ? n[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request");
      const n = y(t);
      return typeof n != "boolean" && typeof n != "number" && typeof n != "string" && o("Unsupported"), u((r) => r.updateSetting(e, n));
    }
  }),
  Network: O({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = qe(e);
      return pt(await u((n) => n.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const n = qe(e), r = ht(t);
      await bt();
      const i = y(await u((a) => a.networkFetchStream(n)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && o("Invalid_request");
      const s = i.streamId;
      return Z.set(s, r), O({
        streamId: s,
        async cancel() {
          Z.delete(s), await u((a) => a.networkCancelStream(s));
        }
      });
    }
  }),
  UI: O({
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(e) {
      typeof e != "string" && o("Invalid_request"), await u((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, n) {
      const r = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(r)) && o("Invalid_request");
      const i = await u((a) => a.showToast(e, r)), s = y(i);
      return typeof s.key == "string" ? s.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return le("panel", e, t);
    },
    async setTree(e, t) {
      const n = ae(e);
      await ve(n, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && o("Invalid_request"), le("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && o("Invalid_request"), le("popup", e, t);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(e, t) {
      (typeof e != "string" || typeof t != "boolean") && o("Invalid_request"), await u((n) => n.setSurfaceVisible(e, t));
    },
    /* Anchor a popup surface to a viewport rect. Passing null clears the
       explicit anchor and restores the surface's normal toolbar/cover
       placement. The rect is input geometry, not a layout channel. */
    async setPopupAnchor(e, t) {
      if (typeof e != "string" && o("Invalid_request"), t !== null) {
        (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
        for (const n of ["x", "y", "width", "height"])
          (typeof t[n] != "number" || !Number.isFinite(t[n])) && o("Invalid_request");
        (t.width < 0 || t.height < 0) && o("Invalid_request");
      }
      await u((n) => n.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const n = ae(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await u((r) => r.exportSurfacePng(n, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const n = ae(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await u((r) => r.exportSurfaceSvg(n, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return T("key", e);
    }
  }),
  App: O({
    navigate(e) {
      return u((t) => t.navigate(Ae(e)));
    },
    openInSidebar(e) {
      return u((t) => t.openInSidebar(Ae(e)));
    },
    /* Browser-style navigation history. These are the portable equivalent
       of Logseq's go/backward and go/forward command invocations. */
    navigateBack() {
      return u((e) => e.navigateBack());
    },
    navigateForward() {
      return u((e) => e.navigateForward());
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
      return Y("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return Y("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return Y("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return T("settings", e);
    },
    onThemeModeChanged(e) {
      return T("theme", e);
    },
    onGraphChanged(e) {
      return T("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return T("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = y(await u((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    }
  }),
  Commands: O({
    registerEditorCommand(e, t) {
      if (!R) return Promise.reject(new B("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const n = y(e);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((i) => {
        const s = i.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && o("Invalid_request"), (x(n.key) > 64 || x(n.label) > 128) && o("Resource_limit");
      const r = { key: n.key, label: n.label };
      return u(
        (i) => i.registerEditorCommand(
          r,
          (s) => X(s, async () => {
            const a = await t();
            return y(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: h });
Object.defineProperty(globalThis, "console", {
  value: O({
    log: (...e) => E("info", e),
    info: (...e) => E("info", e),
    warn: (...e) => E("warn", e),
    error: (...e) => E("error", e),
    debug: (...e) => E("debug", e)
  })
});
async function Te() {
  for (; ; ) {
    for (; D.size; ) await Promise.allSettled([...D]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), D.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function X(e, t) {
  $ && o("Invalid_request"), $ = e;
  try {
    const n = await t();
    return ye && (ye = !1, Ce()), await Te(), n;
  } finally {
    try {
      for (; K.length; ) {
        const n = K.shift();
        await u((r) => r.log(n.level, n.text));
      }
      if (z) {
        const n = z;
        z = 0, await u(
          (r) => r.log("warn", `${n} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      K.length = 0, fe = 0, z = 0, $ = null;
    }
  }
}
async function Ut(e) {
  if (R && o("Invalid_request"), ce) return [];
  R = !0;
  try {
    return await X(e, async () => {
      M = Qe(await u((n) => n.getPluginInfo())), ce = !0;
      const t = [];
      for (const n of ue.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const r = n.callback?.(M);
            return n.resolve(), r;
          }).then(
            () => n.resolve(),
            (r) => {
              throw n.reject(r), r;
            }
          )
        );
      return await Promise.all(t), await Te(), [];
    });
  } catch (t) {
    for (const n of ue.splice(0))
      n.reject(t);
    throw t;
  } finally {
    R = !1;
  }
}
const kt = {
  light: {
    key: "light",
    background: "#f8fafc",
    foreground: "#0f172a",
    muted: "#475569",
    subtle: "#cbd5e1",
    accent: "#2563eb",
    panel: "#ffffff"
  },
  dark: {
    key: "dark",
    background: "#020617",
    foreground: "#f8fafc",
    muted: "#94a3b8",
    subtle: "#334155",
    accent: "#60a5fa",
    panel: "#0f172a"
  }
}, wt = /!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/, _t = /\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, It = /\$\$([\s\S]+?)\$\$/, At = /(?<![$\\])\$(?!\s)([^$\n]+?)(?<!\s)\$(?![\d$])/, Pt = /\.(mp4|webm|mov|m4v|mp3|wav|ogg|m4a)(\?.*)?$/i, qt = /\.(mp4|webm|mov|m4v)(\?.*)?$/i, xt = /\.(mp3|wav|ogg|m4a)(\?.*)?$/i, pe = 24, St = 3;
function Ee(e) {
  const t = [];
  return e.replace(/`([^`]*)`/g, (i, s) => (t.push(String(s)), `${t.length - 1}`)).replace(_t, "$1").replace(/\[\[([^\]|]*)\|([^\]]*)\]\]/g, "$2").replace(/\[\[([^\]]*)\]\]/g, "$1").replace(/\(\(([^)]*)\)\)/g, "$1").replace(/(\*\*|__)(.*?)\1/g, "$2").replace(/(\*|_)(.*?)\1/g, "$2").replace(/~~(.*?)~~/g, "$1").replace(/==(.*?)==/g, "$1").replace(/`([^`]*)`/g, "$1").trim().replace(/\u0001(\d+)\u0001/g, (i, s) => t[Number(s)] ?? "");
}
function Ue(e) {
  const t = [];
  let n = !1, r = !1;
  for (const i of e.split(`
`)) {
    if (/^```/.test(i.trim())) {
      r || t.push(i), n = !n;
      continue;
    }
    if (r) {
      /:END:/.test(i) && (r = !1);
      continue;
    }
    if (!n && /:LOGBOOK:/.test(i)) {
      r = !0;
      continue;
    }
    !n && /^\s*collapsed::/.test(i) || !n && /^\s*[A-Za-z0-9_.-]+::\s*/.test(i) || t.push(i);
  }
  return t.join(`
`).trim();
}
function jt(e) {
  const t = e.trim().replace(/^`+|`+$/g, "");
  return /^https?:\/\//i.test(t) || t.startsWith("asset:") ? t : t.startsWith("../assets/") ? `asset:${t.slice(10)}` : t.startsWith("assets/") ? `asset:${t.slice(7)}` : null;
}
function Ot(e) {
  const t = /^(#{1,6})\s+/.exec(e);
  return t ? t[1].length : 0;
}
function ze(e) {
  return e.replace(/^#{1,6}\s+/, "").trim();
}
function $e(e, t) {
  const r = Ue(String(e.content ?? "")).split(`
`).map((s) => s.trim()).find(Boolean) ?? "";
  return Ee(ze(r)) || t;
}
function Re(e) {
  const t = String(e.content ?? "").toLowerCase(), n = e.properties ?? {};
  for (const r of Object.keys(n)) {
    const i = r.toLowerCase();
    if ((i.endsWith("visibility") || i.endsWith("hidden")) && n[r] === "hidden") return !0;
  }
  return /(?:data|slide)-visibility::\s*hidden/i.test(t);
}
function Bt(e) {
  const t = e, n = t[":logseq.property.node/display-type"] ?? t.displayType;
  return typeof n == "string" ? n : null;
}
function Ct(e) {
  const t = [];
  let n = null;
  for (const r of e) {
    const i = (r.match(/\$\$/g) ?? []).length;
    if (n) {
      n.push(r), i % 2 === 1 && (t.push(n.join(`
`)), n = null);
      continue;
    }
    i % 2 === 1 ? n = [r] : t.push(r);
  }
  return n && t.push(...n), t;
}
function Tt(e, t, n) {
  let r = !1, i = [];
  const s = () => {
    i.length && n.push({ kind: "code", text: i.join(`
`), depth: t }), i = [];
  }, a = (b, m) => {
    const A = Ee(m);
    A && n.push({
      kind: "text",
      text: ze(A),
      depth: t,
      heading: Ot(b),
      quote: /^\s*>\s?/.test(b)
    });
  }, d = (b) => {
    let m = b;
    for (; m; ) {
      const A = wt.exec(m), q = It.exec(m), S = At.exec(m);
      let v = null;
      if (A && (v = { kind: "image", match: A, display: !1 }), q && (!v || q.index < v.match.index) && (v = { kind: "math", match: q, display: !0 }), S && (!v || S.index < v.match.index) && (v = { kind: "math", match: S, display: !1 }), !v) {
        a(b, m);
        return;
      }
      if (a(b, m.slice(0, v.match.index)), v.kind === "image") {
        const j = jt(v.match[2]);
        if (j && Pt.test(j)) {
          const G = qt.test(j) ? "video" : xt.test(j) ? "audio" : null;
          G && n.push({ kind: "media", url: j, mediaKind: G, depth: t });
        } else j ? n.push({ kind: "image", url: j, alt: v.match[1] || "slide image", depth: t }) : a(b, v.match[0]);
      } else
        n.push({
          kind: "math",
          tex: String(v.match[1] ?? "").trim(),
          display: v.display,
          depth: t
        });
      m = m.slice(v.match.index + v.match[0].length);
    }
  };
  for (const b of e) {
    const m = b.trimEnd();
    if (/^```/.test(m.trim())) {
      r && s(), r = !r;
      continue;
    }
    if (r) {
      i.push(m);
      continue;
    }
    d(m);
  }
  r && s();
}
function De(e, t, n) {
  if (n.length >= pe || Re(e)) return;
  const r = Ue(String(e.content ?? ""));
  if (Bt(e) === "math") {
    const i = r.trim();
    i && n.push({ kind: "math", tex: i, display: !0, depth: t });
  } else r && Tt(Ct(r.split(`
`)), t, n);
  if (!(e.collapsed || t >= St))
    for (const i of e.children ?? []) {
      if (n.length >= pe) return;
      De(i, t + 1, n);
    }
}
function Et(e, t) {
  if (Re(e)) return null;
  const n = [];
  for (const r of e.children ?? []) De(r, 0, n);
  return {
    key: e.uuid ?? `slide-${t}`,
    title: $e(e, `Slide ${t + 1}`),
    sourceUuid: e.uuid,
    blocks: n
  };
}
function Se(e) {
  return e.reduce((t, n) => t + (n.kind === "code" ? n.text.split(`
`).length : 1), 0);
}
h.ready(async () => {
  await h.useSettingsSchema([
    {
      key: "themeMode",
      type: "enum",
      title: "Presentation theme",
      description: "Follow Logseq, or force a light/dark stage.",
      default: "auto",
      choices: ["auto", "light", "dark"]
    },
    {
      key: "includeTitleSlide",
      type: "boolean",
      title: "Include title slide",
      description: "Start every deck with the current page title.",
      default: !0
    },
    {
      key: "largeType",
      type: "boolean",
      title: "Large presentation type",
      description: "Use larger body text for projectors and small screens.",
      default: !1
    }
  ]);
  const e = h.state([]), t = h.state(0), n = h.state(!1), r = h.state(""), i = h.state(!1), s = h.state(!1), a = h.state(!1), d = h.state("Untitled deck"), b = h.state("auto"), m = h.state(!0), A = h.state(!1), q = h.state(!1);
  async function S() {
    const l = await h.Settings.all(), c = String(l.themeMode ?? "auto");
    b.value = c === "light" || c === "dark" ? c : "auto", m.value = l.includeTitleSlide !== !1, A.value = l.largeType === !0;
  }
  async function v() {
    try {
      const c = (await h.App.getHostInfo()).preferences;
      q.value = c?.themeMode === "dark";
    } catch {
      q.value = !1;
    }
  }
  function j() {
    const l = b.value === "auto" ? q.value ? "dark" : "light" : b.value;
    return kt[l];
  }
  async function G(l) {
    n.value = !0, r.value = "", i.value = !1, s.value = !1, a.value = !1;
    try {
      let c = [], k = "Untitled deck";
      if (l) {
        const w = await h.Editor.getBlock(l, { includeChildren: !0 });
        c = w?.children ?? [], k = w ? `${$e(w, "Block deck")} — block deck` : "Block deck";
      } else {
        const w = await h.Editor.getCurrentPage();
        k = String(w?.originalName ?? w?.title ?? w?.name ?? "Untitled deck"), c = await h.Editor.getCurrentPageBlocksTree();
      }
      const I = [];
      !l && m.value && I.push({ key: "cover", title: k, blocks: [], cover: !0 });
      for (const w of c) {
        const U = Et(w, I.length);
        U && I.push(U);
      }
      e.value = I, d.value = k, t.value = 0, I.length === 0 && (r.value = "No visible blocks are available for a deck.");
    } catch (c) {
      e.value = [], r.value = c instanceof Error ? c.message : String(c);
    } finally {
      n.value = !1;
    }
  }
  function Q(l) {
    const c = Math.max(0, e.value.length - 1);
    t.value = Math.max(0, Math.min(c, l));
  }
  function re() {
    Q(t.value + 1);
  }
  function ie() {
    Q(t.value - 1);
  }
  async function N(l, c = !1) {
    await S(), await G(l), c && await h.UI.setPopupVisible("main", !0);
  }
  function oe() {
    h.UI.setPopupVisible("main", !1);
  }
  h.UI.onKey((l) => {
    if (l.ctrl || l.meta || l.alt) return;
    const c = l.key;
    c === "q" ? oe() : c === "b" || c === "." ? s.value = !s.value : c === "o" ? i.value = !i.value : c === "?" ? a.value = !a.value : i.value ? c === "ArrowRight" || c === "n" || c === " " ? re() : c === "ArrowLeft" || c === "p" ? ie() : c === "Enter" && (i.value = !1) : c === "ArrowRight" || c === "ArrowDown" || c === "PageDown" || c === " " || c === "n" ? re() : c === "ArrowLeft" || c === "ArrowUp" || c === "PageUp" || c === "p" ? ie() : c === "Home" ? Q(0) : c === "End" && Q(e.value.length - 1);
  });
  function Me(l, c, k) {
    const I = [44, 38, 32, 28, 24, 22], w = l.heading ? I[l.heading - 1] : k, U = l.depth > 0 && !l.heading ? `${"  ".repeat(Math.min(l.depth, 3))}• ` : "";
    return f.text({
      content: `${U}${l.text}`,
      size: w,
      weight: l.heading ? 650 : l.depth === 0 ? 500 : 400,
      color: l.quote ? c.muted : c.foreground,
      lineHeight: Math.round(w * 1.34)
    });
  }
  function Ne(l, c, k) {
    return l.kind === "text" ? Me(l, c, k) : l.kind === "code" ? f.column({
      gap: 2,
      padding: 12,
      maxWidth: 860,
      background: c.panel,
      borderColor: c.subtle,
      borderWidth: 1,
      cornerRadius: 10
    }, l.text.split(`
`).slice(0, 14).map(
      (I) => f.text({ content: I || " ", mono: !0, size: Math.max(14, k - 5), color: c.foreground, lineHeight: 20 })
    )) : l.kind === "image" ? f.image({ url: l.url, alt: l.alt, maxWidth: 760, maxHeight: 430 }) : l.kind === "media" ? f.media({ kind: l.mediaKind, url: l.url, width: l.mediaKind === "video" ? 760 : 520, height: l.mediaKind === "video" ? 420 : 54 }) : f.math({ tex: l.tex, display: l.display, color: c.foreground, fontSize: k + 4 });
  }
  function He(l, c) {
    const k = Se(l.blocks), I = (A.value ? 28 : 24) + (k <= 5 ? 4 : k <= 10 ? 0 : k <= 16 ? -3 : -6), w = [];
    if (l.cover)
      w.push(f.text({ content: l.title, size: 58, weight: 750, color: c.foreground, align: "center", lineHeight: 70 })), w.push(f.text({ content: `${e.value.length - 1} content slides`, size: 18, color: c.muted, align: "center" }));
    else if (w.push(f.text({ content: l.title, size: 42, weight: 720, color: c.foreground, lineHeight: 52 })), l.blocks.length === 0)
      w.push(f.text({ content: "No nested content", size: I, color: c.muted }));
    else {
      for (const U of l.blocks) w.push(Ne(U, c, I));
      l.blocks.length >= pe && w.push(f.text({ content: "…", size: I + 4, color: c.muted }));
    }
    return f.column({ gap: l.cover ? 18 : 16, widthViewport: 0.84, maxWidth: 980, cross: l.cover ? "center" : "start", main: "center" }, w);
  }
  function Ve(l) {
    const c = Math.max(1, e.value.length), k = c <= 1 ? 1 : (t.value + 1) / c;
    return f.column({ gap: 4, widthViewport: 0.84 }, [
      f.progress(k),
      f.row({ main: "space-between" }, [
        f.text({ content: d.value, size: 12, color: l.muted }),
        f.text({ content: `${t.value + 1} / ${e.value.length}`, size: 12, color: l.muted })
      ])
    ]);
  }
  function We(l) {
    const c = e.value.map((k, I) => {
      const w = I === t.value;
      return f.button({
        label: `Open slide ${I + 1}: ${k.title}`,
        variant: w ? "primary" : "outline",
        onPress: () => {
          t.value = I, i.value = !1;
        },
        children: [f.column({ gap: 8, padding: 10, width: 220, height: 118, main: "space-between" }, [
          f.text({ content: String(I + 1).padStart(2, "0"), size: 12, weight: 700, color: w ? "#ffffff" : l.accent }),
          f.text({ content: k.title, size: 17, weight: 650, color: w ? "#ffffff" : l.foreground, lineHeight: 23 }),
          f.text({ content: k.cover ? "Cover" : `${Se(k.blocks)} elements`, size: 11, color: w ? "#e0edff" : l.muted })
        ])]
      });
    });
    return f.column({ gap: 18, padding: 28, widthViewport: 1, heightViewport: 1, background: l.background }, [
      f.row({ main: "space-between", cross: "center", widthViewport: 0.9 }, [
        f.column({ gap: 2 }, [
          f.text({ content: "Slide overview", size: 26, weight: 720, color: l.foreground }),
          f.text({ content: "Choose a slide. Press O to return to the stage.", size: 13, color: l.muted })
        ]),
        f.button({ label: "Back to stage", variant: "outline", onPress: () => {
          i.value = !1;
        } })
      ]),
      f.scroll(f.grid({ columns: 4, gap: 14, padding: 2 }, c))
    ]);
  }
  function Le(l) {
    const c = [
      ["Space / → / N", "Next slide"],
      ["← / P", "Previous slide"],
      ["Home / End", "First or last slide"],
      ["O", "Slide overview"],
      ["B or .", "Blackout pause"],
      ["Q", "End presentation"],
      ["?", "Toggle this help"]
    ];
    return f.column({ gap: 12, padding: 22, width: 430, background: l.panel, borderColor: l.subtle, borderWidth: 1, cornerRadius: 14, shadow: !0 }, [
      f.text({ content: "Presentation controls", size: 21, weight: 720, color: l.foreground }),
      ...c.map(
        ([k, I]) => f.row({ main: "space-between", gap: 16 }, [
          f.text({ content: k, mono: !0, size: 13, weight: 650, color: l.accent }),
          f.text({ content: I, size: 13, color: l.foreground })
        ])
      ),
      f.button({ label: "Close help", variant: "outline", onPress: () => {
        a.value = !1;
      } })
    ]);
  }
  await h.UI.popup({ key: "main", title: "Slides", width: 1, height: 1, chrome: "frameless" }, () => {
    const l = j();
    if (n.value)
      return f.column({ widthViewport: 1, heightViewport: 1, background: l.background, main: "center", cross: "center" }, [
        f.text({ content: "Preparing deck…", size: 20, color: l.muted })
      ]);
    if (r.value)
      return f.column({ widthViewport: 1, heightViewport: 1, background: l.background, main: "center", cross: "center", gap: 14 }, [
        f.text({ content: "Could not create the deck", size: 28, weight: 700, color: l.foreground }),
        f.text({ content: r.value, size: 15, color: l.muted }),
        f.button({ label: "Close", variant: "outline", onPress: oe })
      ]);
    if (s.value)
      return f.overlay({ alignment: "center", children: [
        f.column({ widthViewport: 1, heightViewport: 1, background: "#000000" }, []),
        f.align({ alignment: "bottom-trailing", child: f.column({ padding: 22 }, [
          f.button({ label: "Resume", variant: "outline", onPress: () => {
            s.value = !1;
          } })
        ]) })
      ] });
    if (i.value) return We(l);
    const c = e.value[t.value], k = c ? He(c, l) : f.text({ content: "This page has no slides.", size: 22, color: l.muted }), I = f.row({ gap: 6, padding: 14 }, [
      f.button({ label: "←", variant: "ghost", onPress: ie }),
      f.button({ label: "→", variant: "ghost", onPress: re }),
      f.button({ label: "Overview", variant: "ghost", onPress: () => {
        i.value = !0;
      } }),
      f.button({ label: "Blackout", variant: "ghost", onPress: () => {
        s.value = !0;
      } }),
      f.button({ label: "?", variant: "ghost", onPress: () => {
        a.value = !a.value;
      } }),
      f.button({ label: "Quit", variant: "ghost", onPress: oe })
    ]);
    return f.overlay({ alignment: "center", children: [
      f.column({ widthViewport: 1, heightViewport: 1, background: l.background, main: "center", cross: "center" }, [k]),
      f.align({ alignment: "bottom", child: f.column({ paddingVertical: 12, cross: "center" }, [Ve(l)]) }),
      f.align({ alignment: "top-leading", child: I }),
      ...a.value ? [f.align({ alignment: "center", child: Le(l) })] : []
    ] });
  }), await h.App.registerToolbarItem(
    { key: "slide-present", label: "Present page as slides", icon: "presentation" },
    () => void N()
  ), await h.App.registerShortcut(
    { key: "slide-open", label: "Present page as slides", binding: "ctrl+alt+s" },
    () => N(void 0, !0)
  ), await h.App.registerCommandPalette(
    { key: "slide-palette", label: "Slides: present current page" },
    () => N(void 0, !0)
  ), await h.Commands.registerEditorCommand(
    { key: "slide-present-page", label: "Slides: present page" },
    () => (N(void 0, !0), [])
  ), await h.Editor.registerBlockContextMenuItem(
    { key: "slide-present-block", label: "Present block as slides" },
    (l) => {
      const c = typeof l?.blockUuid == "string" ? l.blockUuid : void 0;
      N(c, !0);
    }
  ), await S(), await v(), h.App.onSettingsChanged(() => S()), h.App.onThemeModeChanged(() => v());
});
export {
  Ut as run
};
