const Ae = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class x extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const Xe = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function i(e) {
  throw new x(e);
}
function I(e) {
  let t = 0;
  for (const r of e) {
    const n = r.codePointAt(0);
    n >= 55296 && n <= 57343 && i("Invalid_request"), t += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return t;
}
function y(e) {
  let t = 0, r = 0;
  const n = /* @__PURE__ */ new Set();
  function o(a) {
    const d = I(a);
    return r += d, (d > 32768 || r > 65536) && i("Resource_limit"), a;
  }
  function s(a, d) {
    if ((++t > 4096 || d > 16 || (r += 16) > 65536) && i("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return o(a);
    if (typeof a == "number")
      return Number.isFinite(a) || i("Invalid_request"), a;
    (typeof a != "object" || n.has(a)) && i("Invalid_request");
    const k = Array.isArray(a), _ = Object.getPrototypeOf(a);
    (k ? _ !== Array.prototype : _ !== Object.prototype && _ !== null) && i("Invalid_request"), n.add(a);
    try {
      const w = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(w).some((T) => typeof T != "string") && i("Invalid_request"), k)
        return a.length > 4096 && i("Resource_limit"), Object.keys(w).length !== a.length + 1 && i("Invalid_request"), Array.from({ length: a.length }, (T, B) => {
          const q = w[String(B)];
          return (!q || !("value" in q)) && i("Invalid_request"), s(q.value, d + 1);
        });
      const S = /* @__PURE__ */ Object.create(null);
      for (const T of Object.keys(w)) {
        const B = w[T];
        "value" in B || i("Invalid_request"), B.value !== void 0 && (S[o(T)] = s(B.value, d + 1));
      }
      return S;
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
    return y(e), e.length || i("Invalid_request"), e;
  const t = y(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && i("Invalid_request"), { uuid: t.uuid };
}
function Se(e) {
  if (e === void 0) return !1;
  const t = y(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && i("Invalid_request"), t.includeChildren === !0;
}
function et(e) {
  typeof e != "string" && i("Invalid_request"), y(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || i("Invalid_request"), t;
}
function P(e) {
  return new Proxy(Object.freeze(e), {
    get(t, r, n) {
      if (r !== "then")
        return typeof r == "string" && !Object.prototype.hasOwnProperty.call(t, r) && i("Unsupported"), Reflect.get(t, r, n);
    }
  });
}
function Ee(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function le(e) {
  const t = y(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema"].includes(r) && i("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && i("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(r) || typeof n != "boolean") && i("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && i("Invalid_request"), t;
}
function K(e, t = !1) {
  const r = y(e);
  (!r || typeof r != "object" || Array.isArray(r)) && i("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && i("Resource_limit");
  for (const [o, s] of n)
    L(o), s === null ? t || i("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && i("Unsupported");
  return Object.fromEntries(n);
}
function tt(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && i("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && i("Invalid_request"), r === "keepUUID" && n && i("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function rt(e) {
  const t = y(e);
  let r = 0, n = 0;
  const o = (s) => {
    ++r > 32 && i("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
    for (const d of Object.keys(s))
      (d === "uuid" || d === "customUUID") && i("Unsupported"), ["content", "properties", "children"].includes(d) || i("Invalid_request");
    typeof s.content != "string" && i("Invalid_request");
    const a = K(
      "properties" in s ? s.properties : {}
    );
    return n += Object.keys(a).length, n > 32 && i("Resource_limit"), "children" in s && !Array.isArray(s.children) && i("Invalid_request"), {
      content: O(s.content),
      properties: a,
      children: Array.isArray(s.children) ? s.children.map(o) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(o);
}
function je(e) {
  const t = y(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && i("Invalid_request"), K("properties" in t ? t.properties : {});
}
function L(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && i("Invalid_request"), I(e) > 64 && i("Resource_limit"), e;
}
function O(e) {
  return typeof e != "string" && i("Invalid_request"), y(e);
}
function nt(e, t, r = !1) {
  if (e === void 0) return;
  const n = y(e);
  (!n || typeof n != "object" || Array.isArray(n)) && i("Invalid_request");
  for (const [o, s] of Object.entries(n))
    t.includes(o) || i("Invalid_request"), r && typeof s != "boolean" && i("Invalid_request"), (!r || s !== !1) && i("Unsupported");
}
function it(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || i("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > Ae.length || t.some((r) => !Ae.includes(r)) || new Set(t).size !== t.length) && i("Invalid_request"), P({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let E = null, $ = null, ye = !1, M = !1;
const N = /* @__PURE__ */ new Set(), ge = [], Z = [];
let pe = 0;
function ve(e) {
  return N.add(e), Promise.prototype.then.call(
    e,
    () => N.delete(e),
    () => N.delete(e)
  ), e;
}
class ot extends Promise {
  then(t, r) {
    return ve(super.then(t, r));
  }
}
function c(e) {
  if (!E) return Promise.reject(new x("Invalid_request"));
  const t = e(E).catch((r) => {
    throw typeof r == "string" && Xe.has(r) ? new x(r) : r;
  });
  return ve(t);
}
function st(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new x("Unsupported")) : ye ? e === void 0 ? Promise.resolve() : Promise.reject(new x("Unsupported")) : new ot(
    (t, r) => ge.push({ callback: e, resolve: t, reject: r })
  );
}
const at = 32, ct = 8192, lt = 2048;
let z = 0;
function ut(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(y(e));
  } catch (t) {
    if (t instanceof x) return `<${t.code}>`;
    throw t;
  }
}
function ft(e, t) {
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
function U(e, t) {
  if (Z.length >= at) {
    z++;
    return;
  }
  const r = ft(
    t.map(ut).join(" "),
    lt
  ), n = I(r);
  if (pe + n > ct) {
    z++;
    return;
  }
  pe += n, Z.push({ level: e, text: r });
}
function xe(e, ...t) {
  (typeof e != "string" || !e.length) && i("Invalid_request");
  const r = y({ query: e, inputs: t });
  return c(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function dt(e) {
  const t = y(e);
  (!t || typeof t.text != "string" || !t.text.length) && i("Invalid_request");
  for (const r of Object.keys(t)) r !== "text" && i("Unsupported");
  return c((r) => r.querySimple(t));
}
const ke = /* @__PURE__ */ new Map(), oe = /* @__PURE__ */ new Map(), ne = /* @__PURE__ */ new Map();
function yt(e) {
  let t = "";
  for (const r of e) t += `${r.length}:${r}`;
  return t;
}
function gt(e) {
  return c(
    (t) => t.allocateCallback(
      (r, n) => J(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && i("Invalid_request"), t.slot));
}
function pt(e, t, r) {
  const n = yt(e);
  r.set(n, t);
  let o = oe.get(n);
  return o || (o = gt((s) => {
    const a = ke.get(n);
    if (a) return a(s);
  }), oe.set(n, o)), o;
}
function Me(e) {
  ke.delete(e);
  const t = oe.get(e);
  return t ? (oe.delete(e), t) : null;
}
function Ne(e) {
  e.length !== 0 && Promise.all(e).then((t) => c((r) => r.releaseCallbacks(t))).catch(
    (t) => U("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function ht(e, t) {
  const r = ne.get(e), n = [];
  for (const o of t.keys())
    if (!r || !r.has(o)) {
      const s = Me(o);
      s && n.push(s);
    }
  Ne(n);
}
function mt(e, t) {
  const r = [];
  for (const n of [...ne.get(e) ?? []])
    if (!t.has(n)) {
      const o = Me(n);
      o && r.push(o);
    }
  for (const [n, o] of t) ke.set(n, o);
  t.size === 0 ? ne.delete(e) : ne.set(e, new Set(t.keys())), Ne(r);
}
async function ie(e, t, r, n) {
  if (t > 64 && i("Resource_limit"), e !== null && typeof e == "object" && G.has(e))
    return await ie(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await pt(r, e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return I(e) > 65536 && i("Resource_limit"), e;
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
      I(a) > 128 && i("Resource_limit");
      const d = e[a];
      d !== void 0 && (s[a] = await ie(d, t + 1, [...r, a], n));
    }
    return s;
  }
  i("Invalid_request");
}
const we = /* @__PURE__ */ new Map();
let he = !1, me = !1, be = !1;
function $e() {
  if (we.size !== 0) {
    if (!E) {
      be = !0;
      return;
    }
    me = !0, !he && (he = !0, ve(Promise.resolve().then(bt)));
  }
}
async function _e(e, t) {
  const r = /* @__PURE__ */ new Map();
  try {
    const n = await ie(await t(), 0, [e], r);
    await c((o) => o.setUiTree(e, n)), mt(e, r);
  } catch (n) {
    throw ht(e, r), n;
  }
}
async function bt() {
  for (; me; ) {
    me = !1;
    for (const [e, t] of we)
      try {
        await _e(e, t);
      } catch (r) {
        U("error", [r instanceof Error ? r : String(r)]);
      }
  }
  he = !1;
}
const G = /* @__PURE__ */ new WeakSet();
function vt(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, $e());
    }
  };
  return G.add(r), r;
}
function ue(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request"), I(e) > 64 && i("Resource_limit"), e;
}
function m(e, t) {
  for (const r of Object.keys(e))
    t.includes(r) || i("Invalid_request");
}
function p(e, t) {
  return Object.freeze({ type: e, ...t });
}
const u = P({
  text(e) {
    return typeof e == "string" ? p("text", { content: e }) : (m(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), p("text", e));
  },
  button(e) {
    return m(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && i("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && i("Invalid_request"), p("button", e);
  },
  input(e) {
    return m(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && i("Invalid_request"), p("text-input", e);
  },
  checkbox(e) {
    return m(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && i("Invalid_request"), p("checkbox", e);
  },
  link(e) {
    return m(e, ["label", "url"]), p("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? p("column", { children: e }) : (m(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), p("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? p("row", { children: e }) : (m(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !G.has(e.flexWrap) && i("Invalid_request"), p("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return p("grid", { columns: 1, children: e });
    m(e, ["columns", "gap", "padding", "children"]);
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && G.has(r)) && i("Invalid_request"), p("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return m(e, ["diameter", "fill", "stroke", "strokeWidth"]), p("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return m(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && i("Invalid_request"), p("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? p("overlay", { children: e }) : (m(e, ["alignment", "children"]), p("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return m(e, ["alignment", "child"]), p("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return m(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && i("Invalid_request"), p("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && G.has(t)) && i("Invalid_request"), p("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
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
    return Array.isArray(e) ? p("canvas", { children: e }) : (m(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && i("Invalid_request"), p("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return m(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && i("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return m(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return m(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), p("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return m(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && i("Invalid_request"), p("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return m(e, ["tex", "display", "color", "fontSize"]), p("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? p("rich-text", { runs: e }) : (m(e, ["runs"]), p("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return m(e, ["key", "group", "child"]), p("drop-target", e);
  },
  dragSource(e) {
    m(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && i("Invalid_request");
    return p("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return m(e, ["uuid", "editable"]), p("block", e);
  }
});
function te(e, t, r) {
  if (!M) return Promise.reject(new x("Unsupported"));
  typeof r != "function" && i("Invalid_request");
  const n = y(t);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && i("Invalid_request"), e === "shortcut" && typeof n.binding != "string" && i("Invalid_request");
  const o = {
    kind: e,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (o.icon = n.icon), typeof n.text == "string" && n.text.length > 0 && n.text.length <= 8 && (o.text = n.text), n.flip === !0 && (o.flip = !0), typeof n.binding == "string" && (o.binding = n.binding), c(
    (s) => s.registerChrome(
      y(o),
      (a, d) => J(a, async () => (await r(d), []))
    )
  );
}
function Oe(e) {
  const t = y(e);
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
const F = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, Ce = {
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function C(e, t) {
  return typeof t != "function" && i("Invalid_request"), F[e].push(t), Ce[e] ? Promise.resolve() : c(
    (r) => r.subscribeEvent(
      e,
      (n, o) => J(n, async () => {
        const s = y(o);
        for (const a of F[e]) await a(s);
        return [];
      })
    )
  ).then(
    () => {
      Ce[e] = !0;
    },
    (r) => {
      const n = F[e].indexOf(t);
      throw n >= 0 && F[e].splice(n, 1), r;
    }
  );
}
const kt = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], wt = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function Te(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  for (const d of Object.keys(r))
    ["url", "method", "headers", "body"].includes(d) || i("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && i("Invalid_request"), I(r.url) > 2048 && i("Resource_limit");
  const o = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  kt.includes(o) || i("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && i("Invalid_request");
    const d = Object.entries(r.headers);
    d.length > 32 && i("Resource_limit");
    const k = /* @__PURE__ */ new Set();
    for (const [_, w] of d) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(_) || I(_) > 64 || typeof w != "string" || /[\u0000-\u001f\u007f]/.test(w)) && i("Invalid_request"), I(w) > 2048 && i("Resource_limit");
      const S = _.toLowerCase();
      (wt.has(S) || k.has(S)) && i("Invalid_request"), k.add(S), s[_] = w;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && i("Invalid_request"), I(r.body) > 24 * 1024 && i("Resource_limit"));
  const a = { url: r.url, method: o, headers: s };
  return typeof r.body == "string" && (a.body = r.body), y(a);
}
function _t(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && i("Invalid_request"), P({
    status: r.status,
    headers: Ee(r.headers),
    body: r.body
  });
}
const Y = /* @__PURE__ */ new Map();
let W = null;
function It(e) {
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
async function Pt(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = Y.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Ee(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (Y.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (Y.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function qt() {
  if (!W) {
    const e = C(
      "network",
      (t) => Pt(t)
    );
    W = e, e.catch(() => {
      W === e && (W = null);
    });
  }
  return W;
}
function At(e, t) {
  const r = y(t), n = ["key", "title", "width", "height", "chrome"];
  (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => !n.includes(s)) || typeof r.key != "string" || typeof r.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.title.length || r.width !== void 0 && (typeof r.width != "number" || r.width <= 0 || r.width > 1) || r.height !== void 0 && (typeof r.height != "number" || r.height <= 0 || r.height > 1) || r.chrome !== void 0 && r.chrome !== "framed" && r.chrome !== "frameless") && i("Invalid_request"), (I(r.key) > 64 || I(r.title) > 128) && i("Resource_limit");
  const o = { key: r.key, title: r.title, kind: e };
  return typeof r.width == "number" && (o.width = r.width), typeof r.height == "number" && (o.height = r.height), typeof r.chrome == "string" && (o.chrome = r.chrome), o;
}
async function fe(e, t, r) {
  r !== void 0 && typeof r != "function" && i("Invalid_request");
  const n = At(e, t), o = n.key;
  await c((s) => s.registerSurface(n)), r !== void 0 && (await _e(o, r), we.set(o, r));
}
function v(e, ...t) {
  const r = y([e, ...t]);
  return c((n) => n.graphSchema(r));
}
const re = /* @__PURE__ */ new Set();
function Be(e) {
  typeof e != "function" && i("Invalid_request"), (!$?.grantedCapabilities.includes("graph_read") || !$.grantedCapabilities.includes("db_query")) && i("Permission_denied"), F.db.length || C("db", async (r) => {
    for (const n of [...re])
      re.has(n) && await n(r);
  });
  const t = (r) => e(r);
  return re.add(t), () => {
    re.delete(t);
  };
}
const b = P({
  ready: st,
  get baseInfo() {
    return $ || i("Invalid_request"), $;
  },
  Editor: P({
    getAllTags: () => v("getAllTags"),
    getAllProperties: () => v("getAllProperties"),
    getTagsByName: (e) => v("getTagsByName", e),
    getTag: (e) => v("getTag", f(e)),
    getTagObjects: (e) => v("getTagObjects", f(e)),
    getProperty: (e) => v("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: r, ...n } = t;
      if (r === void 0)
        return v("createTag", e, n);
      const o = y(r);
      Array.isArray(o) || i("Invalid_request"), o.length > 32 && i("Resource_limit");
      for (const s of o)
        (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request"), L(s.name);
      return v("createTagWithProperties", e, n, o);
    },
    upsertProperty(e, t = {}, r = {}) {
      return v("upsertProperty", e, t, r);
    },
    removeProperty: (e) => v("removeProperty", e),
    addBlockTag(e, t) {
      return v("addBlockTag", f(e), f(t));
    },
    removeBlockTag(e, t) {
      return v("removeBlockTag", f(e), f(t));
    },
    addTagProperty(e, t) {
      return v("addTagProperty", f(e), f(t));
    },
    removeTagProperty(e, t) {
      return v("removeTagProperty", f(e), f(t));
    },
    addTagExtends(e, t) {
      return v("addTagExtends", f(e), f(t));
    },
    removeTagExtends(e, t) {
      return v("removeTagExtends", f(e), f(t));
    },
    setPropertyNodeTags(e, t) {
      return v("setPropertyNodeTags", f(e), t);
    },
    addPropertyValueChoices(e, t) {
      return v("addPropertyValueChoices", f(e), t.map(f));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return C("macro-render", e);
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
      const n = f(e), o = rt(t), s = tt(r);
      return c((a) => a.insertBatchBlock(n, o, s));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = f(e), o = O(t), s = je(r);
      return c(
        (a) => a.insertPageBlock(n, o, "prepend", s)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = f(e), o = O(t), s = je(r);
      return c(
        (a) => a.insertPageBlock(n, o, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const r = f(e), n = K(t, !0);
      return c((o) => o.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = f(e), n = K(t);
      return c((o) => o.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = f(e), o = O(t), s = y(r);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      const { properties: a = {}, ...d } = s, k = K(a), _ = le(d);
      return c(
        (w) => w.createBlockWithProperties(n, o, _, k)
      );
    },
    getCurrentPageBlocksTree() {
      return c((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return c((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = f(e), n = et(t);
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
      const n = f(e), o = f(t), s = y(r);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([a, d]) => !["before", "children"].includes(a) || typeof d != "boolean"
      ) || s.before && s.children) && i("Invalid_request"), c((a) => a.moveBlock(n, o, s));
    },
    createPage(e, t, r = {}) {
      const n = O(e), o = y(r);
      if (n.trim() || i("Invalid_request"), t !== void 0) {
        const s = y(t);
        (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request"), Object.keys(s).length && i("Unsupported");
      }
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      for (const [s, a] of Object.entries(o))
        s === "customUUID" ? (typeof a != "string" && i("Invalid_request"), le({ customUUID: a })) : s === "redirect" ? a !== !1 && i("Unsupported") : ["journal", "class", "schema"].includes(s) ? i("Unsupported") : i("Invalid_request");
      return c((s) => s.createPage(n, o));
    },
    renamePage(e, t) {
      const r = f(e), n = O(t);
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
      const r = Se(t), n = f(e);
      return c(
        (o) => r ? o.getBlockTree(n) : o.getBlock(n)
      );
    },
    getPage(e, t) {
      Se(t) && i("Unsupported");
      const r = f(e);
      return c((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = f(e);
      return c((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = f(e), o = O(t), s = le(r);
      return c((a) => a.insertBlock(n, o, s));
    },
    updateBlock(e, t, r = {}) {
      const n = f(e), o = O(t), s = y(r);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      for (const d of Object.keys(s))
        d === "schema" && i("Unsupported"), d !== "properties" && i("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request"), Object.keys(a).length > 32 && i("Resource_limit");
      for (const [d, k] of Object.entries(a))
        L(d), k !== null && !["string", "number", "boolean"].includes(typeof k) && i("Unsupported");
      return c(
        (d) => d.updateBlock(
          n,
          o,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const o = f(e), s = L(t), a = y(r);
      if (a === null && i("Invalid_request"), Array.isArray(a) || n?.reset || n?.entityId) {
        const d = y(n ?? {});
        for (const [k, _] of Object.entries(d))
          (!["reset", "entityId"].includes(k) || typeof _ != "boolean") && i("Invalid_request");
        return v(
          "assignProperty",
          o,
          s,
          Array.isArray(a) ? a : [a],
          d.reset ?? !1,
          d.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && i("Unsupported"), nt(n, ["reset", "entityId"], !0), c((d) => d.upsertBlockProperty(o, s, a));
    },
    removeBlockProperty(e, t) {
      const r = f(e), n = L(t);
      return c((o) => o.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = f(e);
      return c((r) => r.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return te("block-context-menu", e, t);
    }
  }),
  DB: P({
    onChanged: Be,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && i("Invalid_request"), Be(({ blocks: r, txData: n, txMeta: o }) => {
        const s = r.find((a) => a.uuid === e);
        if (s) return t(s, n, o);
      });
    },
    q: xe,
    datascriptQuery: xe,
    querySimple: dt
  }),
  state: vt,
  ui: u,
  useSettingsSchema(e) {
    if (!M) return Promise.reject(new x("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && i("Invalid_request");
    const t = e.map((r) => {
      const n = y(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && i("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && i("Invalid_request"), n;
    });
    return c((r) => r.useSettingsSchema(t));
  },
  Settings: P({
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
      const r = y(t);
      return typeof r != "boolean" && typeof r != "number" && typeof r != "string" && i("Unsupported"), c((n) => n.updateSetting(e, r));
    }
  }),
  Network: P({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = Te(e);
      return _t(await c((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = Te(e), n = It(t);
      await qt();
      const o = y(await c((a) => a.networkFetchStream(r)));
      (!o || typeof o != "object" || Array.isArray(o) || typeof o.streamId != "number" || !Number.isInteger(
        o.streamId
      )) && i("Invalid_request");
      const s = o.streamId;
      return Y.set(s, n), P({
        streamId: s,
        async cancel() {
          Y.delete(s), await c((a) => a.networkCancelStream(s));
        }
      });
    }
  }),
  UI: P({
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
      const o = await c((a) => a.showToast(e, n)), s = y(o);
      return typeof s.key == "string" ? s.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return fe("panel", e, t);
    },
    async setTree(e, t) {
      const r = ue(e);
      await _e(r, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && i("Invalid_request"), fe("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && i("Invalid_request"), fe("popup", e, t);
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
      const r = ue(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await c((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = ue(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await c((n) => n.exportSurfaceSvg(r, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return C("key", e);
    }
  }),
  App: P({
    navigate(e) {
      return c((t) => t.navigate(Oe(e)));
    },
    openInSidebar(e) {
      return c((t) => t.openInSidebar(Oe(e)));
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
      return te("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return te("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return te("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return C("settings", e);
    },
    onThemeModeChanged(e) {
      return C("theme", e);
    },
    onGraphChanged(e) {
      return C("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return C("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = y(await c((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request"), e;
    }
  }),
  Commands: P({
    registerEditorCommand(e, t) {
      if (!M) return Promise.reject(new x("Unsupported"));
      typeof t != "function" && i("Invalid_request");
      const r = y(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((o) => {
        const s = o.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && i("Invalid_request"), (I(r.key) > 64 || I(r.label) > 128) && i("Resource_limit");
      const n = { key: r.key, label: r.label };
      return c(
        (o) => o.registerEditorCommand(
          n,
          (s) => J(s, async () => {
            const a = await t();
            return y(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: b });
Object.defineProperty(globalThis, "console", {
  value: P({
    log: (...e) => U("info", e),
    info: (...e) => U("info", e),
    warn: (...e) => U("warn", e),
    error: (...e) => U("error", e),
    debug: (...e) => U("debug", e)
  })
});
async function He() {
  for (; ; ) {
    for (; N.size; ) await Promise.allSettled([...N]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), N.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function J(e, t) {
  E && i("Invalid_request"), E = e;
  try {
    const r = await t();
    return be && (be = !1, $e()), await He(), r;
  } finally {
    try {
      for (; Z.length; ) {
        const r = Z.shift();
        await c((n) => n.log(r.level, r.text));
      }
      if (z) {
        const r = z;
        z = 0, await c(
          (n) => n.log("warn", `${r} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      Z.length = 0, pe = 0, z = 0, E = null;
    }
  }
}
async function xt(e) {
  if (M && i("Invalid_request"), ye) return [];
  M = !0;
  try {
    return await J(e, async () => {
      $ = it(await c((r) => r.getPluginInfo())), ye = !0;
      const t = [];
      for (const r of ge.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const n = r.callback?.($);
            return r.resolve(), n;
          }).then(
            () => r.resolve(),
            (n) => {
              throw r.reject(n), n;
            }
          )
        );
      return await Promise.all(t), await He(), [];
    });
  } catch (t) {
    for (const r of ge.splice(0))
      r.reject(t);
    throw t;
  } finally {
    M = !1;
  }
}
const St = "#e2e8f0", Ue = "#94a3b8", Re = "#1db954";
function A(e) {
  return typeof e == "string" ? e : "";
}
function R(e, t) {
  const r = Array.from(e);
  return r.length > t ? `${r.slice(0, t - 1).join("")}…` : e;
}
function ze(e) {
  const t = Math.max(0, Math.floor(e / 1e3)), r = Math.floor(t / 60), n = t % 60;
  return `${r}:${n.toString().padStart(2, "0")}`;
}
function De(e) {
  return (e?.artists ?? []).map((t) => A(t.name)).filter(Boolean).join(", ");
}
function Ve(e) {
  const t = e?.album?.images ?? [];
  return A(t[0]?.url ?? t[1]?.url);
}
function de(e) {
  const t = e?.item;
  return {
    trackName: A(t?.name) || "Nothing playing",
    artists: De(t) || "Open Spotify on a device, then refresh.",
    album: A(t?.album?.name),
    imageUrl: Ve(t),
    previewUrl: A(t?.preview_url),
    isPlaying: e?.is_playing === !0,
    progressMs: e?.progress_ms ?? 0,
    durationMs: t?.duration_ms ?? 0,
    deviceName: A(e?.device?.name) || "No active device",
    volume: e?.device?.volume_percent ?? 50,
    empty: !t
  };
}
function jt(e) {
  return {
    name: A(e.name),
    artists: De(e),
    uri: A(e.uri),
    imageUrl: Ve(e)
  };
}
b.ready(async () => {
  await b.useSettingsSchema([
    {
      key: "accessToken",
      type: "string",
      title: "Spotify access token",
      description: "User access token with user-read-playback-state and user-modify-playback-state scopes. Manually issued tokens expire."
    },
    {
      key: "apiBase",
      type: "string",
      title: "API base URL",
      default: "https://api.spotify.com/v1",
      description: "Spotify Web API base URL. Custom local test endpoints do not receive the Spotify token."
    }
  ]);
  const e = b.state(de(null)), t = b.state("Connect a Spotify token to control an active device."), r = b.state(!1), n = b.state(!1), o = b.state(""), s = b.state(!1), a = b.state([]), d = b.state(!1), k = b.state(!0);
  function _() {
    return St;
  }
  function w() {
    return Ue;
  }
  function S() {
    return "#1e293b";
  }
  function T() {
    return "#fca5a5";
  }
  async function B() {
    const l = await b.Settings.all(), h = A(l.accessToken).trim(), g = (A(l.apiBase).trim() || "https://api.spotify.com/v1").replace(/\/+$/, "");
    if (d.value = !h, !h) throw new Error("Paste a Spotify user access token in the plugin settings, then refresh.");
    return { token: h, base: g };
  }
  async function q(l, h = "GET", g) {
    const { token: D, base: V } = await B(), j = await b.Network.fetch({
      url: `${V}${l}`,
      method: h,
      headers: {
        /* A saved Spotify credential is scoped to Spotify's origin. Custom
           loopback endpoints are for local protocol testing and must not
           receive the production bearer token. */
        ...V === "https://api.spotify.com/v1" ? { Authorization: `Bearer ${D}` } : {},
        "Content-Type": "application/json"
      },
      ...g === void 0 ? {} : { body: JSON.stringify(g) }
    });
    if (j.status === 204) return null;
    let ee = null;
    try {
      ee = j.body ? JSON.parse(j.body) : null;
    } catch {
      ee = null;
    }
    if (j.status === 401) throw new Error("The Spotify token is invalid or expired. Replace it in the plugin settings.");
    if (j.status === 403) throw new Error("Spotify rejected the request. Premium playback scopes and an active device are required.");
    if (j.status === 404) throw new Error("No active Spotify device was found. Open Spotify on a device, then refresh.");
    if (j.status < 200 || j.status >= 300)
      throw new Error(A(ee?.error?.message) || `Spotify request failed with status ${j.status}.`);
    return ee;
  }
  async function Ie() {
    if (!r.value) {
      r.value = !0;
      try {
        const l = await q("/me/player");
        e.value = de(l), t.value = l?.item ? `${l.is_playing ? "Playing" : "Paused"} on ${e.value.deviceName}` : "No active playback. Open Spotify on a device, then refresh.";
      } catch (l) {
        t.value = l instanceof Error ? l.message : String(l);
      } finally {
        r.value = !1;
      }
    }
  }
  async function Q(l, h) {
    if (!n.value) {
      n.value = !0;
      try {
        await h();
        const g = await q("/me/player");
        e.value = de(g), t.value = `${l} — ${e.value.isPlaying ? "playing" : "paused"} on ${e.value.deviceName}`;
      } catch (g) {
        t.value = g instanceof Error ? g.message : String(g);
      } finally {
        n.value = !1;
      }
    }
  }
  const We = () => Q(
    e.value.isPlaying ? "Paused" : "Playing",
    () => q(e.value.isPlaying ? "/me/player/pause" : "/me/player/play", "PUT", {})
  ), Le = () => Q("Next track", () => q("/me/player/next", "POST")), Fe = () => Q("Previous track", () => q("/me/player/previous", "POST"));
  let Pe = -1, X = null, se = !1;
  function Ke(l) {
    X = Math.max(0, Math.min(100, Math.round(l))), !se && (se = !0, (async () => {
      for (; X !== null; ) {
        const h = X;
        X = null;
        try {
          await q(`/me/player/volume?volume_percent=${encodeURIComponent(String(h))}`, "PUT"), t.value = `Volume ${h}% on ${e.value.deviceName}`;
        } catch (g) {
          t.value = g instanceof Error ? g.message : String(g);
        }
      }
      se = !1;
    })());
  }
  function Ze(l) {
    const h = l;
    if (typeof h.value != "number") return;
    const g = Math.max(0, Math.min(100, Math.round(h.value * 20) * 5));
    e.value = { ...e.value, volume: g }, g !== Pe && (Pe = g, Ke(g));
  }
  async function qe() {
    const l = o.value.trim();
    if (!(!l || s.value)) {
      s.value = !0;
      try {
        const h = await q(`/search?q=${encodeURIComponent(l)}&type=track&limit=4`);
        a.value = (h?.tracks?.items ?? []).slice(0, 3).map(jt).filter((g) => g.uri), t.value = a.value.length ? `Found ${a.value.length} tracks.` : "No matching tracks.";
      } catch (h) {
        t.value = h instanceof Error ? h.message : String(h);
      } finally {
        s.value = !1;
      }
    }
  }
  async function Ge(l) {
    await Q(
      `Playing “${R(l.name, 32)}”`,
      () => q("/me/player/play", "PUT", { uris: [l.uri] })
    );
  }
  function H(l, h, g = "outline", D = l) {
    return u.button({
      label: D,
      variant: g,
      onPress: h,
      children: [
        u.row({ paddingHorizontal: 12, paddingVertical: 8, main: "center", cross: "center" }, [
          u.text({ content: l, size: 13, weight: g === "primary" ? 650 : 550 })
        ])
      ]
    });
  }
  function ae(l, h, g = !1, D = l) {
    const V = g ? 58 : 42;
    return u.button({
      label: D,
      variant: "ghost",
      onPress: h,
      children: [
        u.column({
          width: V,
          height: V,
          main: "center",
          cross: "center",
          background: g ? "#f8fafc" : "#ffffff10",
          borderColor: g ? "#f8fafc" : "#ffffff22",
          borderWidth: 1,
          cornerRadius: g ? 29 : 21
        }, [
          u.text({
            content: n.value && g ? "…" : { previous: "‹", play: "▶", pause: "Ⅱ", next: "›" }[l],
            size: g ? 24 : 17,
            weight: 750,
            color: g ? "#020617" : "#e2e8f0",
            lineHeight: g ? 28 : 20
          })
        ])
      ]
    });
  }
  function Ye(l) {
    return u.column({ widthViewport: 0.34 }, [u.progress(l)]);
  }
  function Je() {
    const l = e.value, h = l.durationMs > 0 ? Math.max(0, Math.min(1, l.progressMs / l.durationMs)) : 0;
    return u.column({ gap: 13, padding: 16, background: "#07111f", borderColor: "#1e3a5f", borderWidth: 1, cornerRadius: 22, shadow: !0 }, [
      u.row({ gap: 15, cross: "center" }, [
        l.imageUrl ? u.image({ url: l.imageUrl, alt: l.album || "Album artwork", width: 148, height: 148 }) : u.column({ width: 148, height: 148, background: "#102a43", cornerRadius: 16, main: "center", cross: "center" }, [
          u.text({ content: "♪", size: 54, color: "#7dd3fc" })
        ]),
        u.column({ gap: 7, shrink: 1, main: "center" }, [
          u.row({ gap: 6, cross: "center" }, [
            u.circle({ diameter: 7, fill: l.isPlaying ? Re : "#64748b" }),
            u.text({ content: l.isPlaying ? "PLAYING NOW" : l.empty ? "SPOTIFY REMOTE" : "PAUSED", size: 10, weight: 800, color: l.isPlaying ? Re : "#94a3b8", lineHeight: 13 })
          ]),
          u.text({ content: R(l.trackName, 34), size: 26, weight: 800, color: "#f8fafc", lineHeight: 29 }),
          u.text({ content: R(l.artists, 48), size: 14, weight: 550, color: l.empty ? Ue : "#cbd5e1", lineHeight: 19 }),
          u.text({ content: l.album ? R(l.album, 48) : "Open Spotify on a device, then refresh.", size: 11, color: "#7f8ea3", lineHeight: 15 }),
          u.text({ content: l.deviceName, size: 10, weight: 650, color: "#38bdf8", lineHeight: 13 })
        ])
      ]),
      u.column({ gap: 5 }, [
        u.row({ main: "space-between", cross: "center" }, [
          u.text({ content: ze(l.progressMs), size: 10, color: "#7f8ea3" }),
          u.text({ content: ze(l.durationMs), size: 10, color: "#7f8ea3" })
        ]),
        Ye(h)
      ]),
      u.row({ gap: 18, main: "center", cross: "center" }, [
        ae("previous", Fe, !1, "Previous track"),
        ae(l.isPlaying ? "pause" : "play", We, !0, "Play or pause"),
        ae("next", Le, !1, "Next track")
      ]),
      u.row({ gap: 10, main: "center", cross: "center" }, [
        u.text({ content: "Volume", size: 10, weight: 650, color: "#7f8ea3" }),
        u.slider({ value: Math.max(0, Math.min(1, l.volume / 100)), label: "Volume", onChange: Ze }),
        u.text({ content: `${l.volume}%`, size: 10, color: "#cbd5e1" })
      ])
    ]);
  }
  function Qe(l) {
    return u.row({ gap: 10, main: "space-between", cross: "center", paddingVertical: 8, paddingHorizontal: 10, background: "#111c2f", borderColor: S(), borderWidth: 1, cornerRadius: 12 }, [
      u.row({ gap: 10, cross: "center", shrink: 1 }, [
        l.imageUrl ? u.image({ url: l.imageUrl, alt: l.name, width: 38, height: 38 }) : u.column({ width: 38, height: 38, background: "#1e293b", cornerRadius: 8 }, []),
        u.column({ gap: 6, shrink: 1 }, [
          u.text({ content: R(l.name, 34), size: 13, weight: 650, color: _(), lineHeight: 15 }),
          u.text({ content: R(l.artists, 40), size: 11, color: w(), lineHeight: 13 })
        ])
      ]),
      H("Play", () => void Ge(l), "outline", "Play track")
    ]);
  }
  await b.UI.popup({ key: "main", title: "Spotify Player", width: 0.48, height: 0.7, chrome: "frameless" }, () => u.column({ gap: 11, padding: 12, heightViewport: 0.7, background: "#020617", borderColor: "#1e293b", borderWidth: 1, cornerRadius: 22, shadow: !0 }, [
    Je(),
    u.row({ gap: 10, main: "space-between", cross: "center" }, [
      u.column({ shrink: 1 }, [
        u.text({ content: t.value, size: 12, color: d.value ? T() : w(), lineHeight: 17 })
      ]),
      u.row({ gap: 7, cross: "center" }, [
        H(r.value ? "Refreshing…" : "Refresh", () => void Ie(), "outline", "Refresh"),
        H(k.value ? "Hide search" : "Search", () => {
          k.value = !k.value;
        }, k.value ? "outline" : "primary", "Toggle search"),
        H("Close", () => void b.UI.setPopupVisible("main", !1), "outline", "Close Spotify player")
      ])
    ]),
    ...k.value ? [u.column({ gap: 10, padding: 12, background: "#0f172a", borderColor: S(), borderWidth: 1, cornerRadius: 16 }, [
      u.row({ main: "space-between", cross: "center" }, [
        u.text({ content: "PLAY A TRACK", size: 10, weight: 750, color: w() }),
        u.text({ content: `${a.value.length}/3`, size: 10, color: w() })
      ]),
      u.row({ gap: 8, cross: "end" }, [
        u.column({ widthViewport: 0.27 }, [
          u.input({
            value: o,
            placeholder: "Search Spotify tracks…",
            onChange: (l) => {
              o.value = String(l?.value ?? "");
            },
            onSubmit: () => void qe()
          })
        ]),
        H(s.value ? "Searching…" : "Search", () => void qe(), "primary", "Search")
      ]),
      ...a.value.length ? [u.column({ gap: 8 }, a.value.map(Qe))] : [
        u.column({ height: 72, main: "center", cross: "center", gap: 5 }, [
          u.text({ content: s.value ? "Searching Spotify…" : "Search results will appear here.", size: 13, weight: 600, color: _() }),
          u.text({ content: "Pick a result to start it on the active Spotify device.", size: 11, color: w() })
        ])
      ]
    ])] : [],
    u.text({
      content: "Controls the active Spotify device. Manual tokens expire.",
      size: 11,
      color: "#64748b",
      lineHeight: 16
    })
  ]));
  async function ce() {
    await b.UI.setPopupVisible("main", !0), await Ie();
  }
  await b.App.registerToolbarItem(
    { key: "spotify-player", label: "Open Spotify player", icon: "music" },
    ce
  ), await b.App.registerShortcut(
    { key: "spotify-player-open", label: "Open Spotify player", binding: "ctrl+alt+m" },
    ce
  ), await b.App.registerCommandPalette(
    { key: "spotify-player-palette", label: "Spotify Player: open mini-player" },
    ce
  );
});
export {
  xt as run
};
