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
const et = /* @__PURE__ */ new Set([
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
    const f = I(a);
    return r += f, (f > 32768 || r > 65536) && i("Resource_limit"), a;
  }
  function s(a, f) {
    if ((++t > 4096 || f > 16 || (r += 16) > 65536) && i("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return o(a);
    if (typeof a == "number")
      return Number.isFinite(a) || i("Invalid_request"), a;
    (typeof a != "object" || n.has(a)) && i("Invalid_request");
    const w = Array.isArray(a), _ = Object.getPrototypeOf(a);
    (w ? _ !== Array.prototype : _ !== Object.prototype && _ !== null) && i("Invalid_request"), n.add(a);
    try {
      const k = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(k).some((C) => typeof C != "string") && i("Invalid_request"), w)
        return a.length > 4096 && i("Resource_limit"), Object.keys(k).length !== a.length + 1 && i("Invalid_request"), Array.from({ length: a.length }, (C, B) => {
          const q = k[String(B)];
          return (!q || !("value" in q)) && i("Invalid_request"), s(q.value, f + 1);
        });
      const S = /* @__PURE__ */ Object.create(null);
      for (const C of Object.keys(k)) {
        const B = k[C];
        "value" in B || i("Invalid_request"), B.value !== void 0 && (S[o(C)] = s(B.value, f + 1));
      }
      return S;
    } finally {
      n.delete(a);
    }
  }
  return s(e, 0);
}
function d(e) {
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
function tt(e) {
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
function Me(e) {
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
function F(e, t = !1) {
  const r = y(e);
  (!r || typeof r != "object" || Array.isArray(r)) && i("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && i("Resource_limit");
  for (const [o, s] of n)
    W(o), s === null ? t || i("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && i("Unsupported");
  return Object.fromEntries(n);
}
function rt(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && i("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && i("Invalid_request"), r === "keepUUID" && n && i("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function nt(e) {
  const t = y(e);
  let r = 0, n = 0;
  const o = (s) => {
    ++r > 32 && i("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
    for (const f of Object.keys(s))
      (f === "uuid" || f === "customUUID") && i("Unsupported"), ["content", "properties", "children"].includes(f) || i("Invalid_request");
    typeof s.content != "string" && i("Invalid_request");
    const a = F(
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
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && i("Invalid_request"), F("properties" in t ? t.properties : {});
}
function W(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && i("Invalid_request"), I(e) > 64 && i("Resource_limit"), e;
}
function O(e) {
  return typeof e != "string" && i("Invalid_request"), y(e);
}
function it(e, t, r = !1) {
  if (e === void 0) return;
  const n = y(e);
  (!n || typeof n != "object" || Array.isArray(n)) && i("Invalid_request");
  for (const [o, s] of Object.entries(n))
    t.includes(o) || i("Invalid_request"), r && typeof s != "boolean" && i("Invalid_request"), (!r || s !== !1) && i("Unsupported");
}
function ot(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || i("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > Ae.length || t.some((r) => !Ae.includes(r)) || new Set(t).size !== t.length) && i("Invalid_request"), P({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let z = null, $ = null, ye = !1, M = !1;
const N = /* @__PURE__ */ new Set(), ge = [], K = [];
let pe = 0;
function be(e) {
  return N.add(e), Promise.prototype.then.call(
    e,
    () => N.delete(e),
    () => N.delete(e)
  ), e;
}
class st extends Promise {
  then(t, r) {
    return be(super.then(t, r));
  }
}
function l(e) {
  if (!z) return Promise.reject(new x("Invalid_request"));
  const t = e(z).catch((r) => {
    throw typeof r == "string" && et.has(r) ? new x(r) : r;
  });
  return be(t);
}
function at(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new x("Unsupported")) : ye ? e === void 0 ? Promise.resolve() : Promise.reject(new x("Unsupported")) : new st(
    (t, r) => ge.push({ callback: e, resolve: t, reject: r })
  );
}
const ct = 32, lt = 8192, ut = 2048;
let E = 0;
function ft(e) {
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
function dt(e, t) {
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
  if (K.length >= ct) {
    E++;
    return;
  }
  const r = dt(
    t.map(ft).join(" "),
    ut
  ), n = I(r);
  if (pe + n > lt) {
    E++;
    return;
  }
  pe += n, K.push({ level: e, text: r });
}
function xe(e, ...t) {
  (typeof e != "string" || !e.length) && i("Invalid_request");
  const r = y({ query: e, inputs: t });
  return l(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function yt(e) {
  const t = y(e);
  (!t || typeof t.text != "string" || !t.text.length) && i("Invalid_request");
  for (const r of Object.keys(t)) r !== "text" && i("Unsupported");
  return l((r) => r.querySimple(t));
}
const ke = /* @__PURE__ */ new Map(), ie = /* @__PURE__ */ new Map(), re = /* @__PURE__ */ new Map();
function gt(e) {
  let t = "";
  for (const r of e) t += `${r.length}:${r}`;
  return t;
}
function pt(e) {
  return l(
    (t) => t.allocateCallback(
      (r, n) => Y(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && i("Invalid_request"), t.slot));
}
function ht(e, t, r) {
  const n = gt(e);
  r.set(n, t);
  let o = ie.get(n);
  return o || (o = pt((s) => {
    const a = ke.get(n);
    if (a) return a(s);
  }), ie.set(n, o)), o;
}
function Ne(e) {
  ke.delete(e);
  const t = ie.get(e);
  return t ? (ie.delete(e), t) : null;
}
function $e(e) {
  e.length !== 0 && Promise.all(e).then((t) => l((r) => r.releaseCallbacks(t))).catch(
    (t) => U("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function mt(e, t) {
  const r = re.get(e), n = [];
  for (const o of t.keys())
    if (!r || !r.has(o)) {
      const s = Ne(o);
      s && n.push(s);
    }
  $e(n);
}
function vt(e, t) {
  const r = [];
  for (const n of [...re.get(e) ?? []])
    if (!t.has(n)) {
      const o = Ne(n);
      o && r.push(o);
    }
  for (const [n, o] of t) ke.set(n, o);
  t.size === 0 ? re.delete(e) : re.set(e, new Set(t.keys())), $e(r);
}
async function ne(e, t, r, n) {
  if (t > 64 && i("Resource_limit"), e !== null && typeof e == "object" && Z.has(e))
    return await ne(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await ht(r, e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return I(e) > 65536 && i("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || i("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && i("Resource_limit");
    const o = [];
    for (let s = 0; s < e.length; s++)
      o.push(await ne(e[s], t + 1, [...r, String(s)], n));
    return o;
  }
  if (typeof e == "object") {
    const o = Object.getPrototypeOf(e);
    o !== Object.prototype && o !== null && i("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e)) {
      I(a) > 128 && i("Resource_limit");
      const f = e[a];
      f !== void 0 && (s[a] = await ne(f, t + 1, [...r, a], n));
    }
    return s;
  }
  i("Invalid_request");
}
const we = /* @__PURE__ */ new Map();
let he = !1, me = !1, ve = !1;
function He() {
  if (we.size !== 0) {
    if (!z) {
      ve = !0;
      return;
    }
    me = !0, !he && (he = !0, be(Promise.resolve().then(bt)));
  }
}
async function _e(e, t) {
  const r = /* @__PURE__ */ new Map();
  try {
    const n = await ne(await t(), 0, [e], r);
    await l((o) => o.setUiTree(e, n)), vt(e, r);
  } catch (n) {
    throw mt(e, r), n;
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
const Z = /* @__PURE__ */ new WeakSet();
function kt(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, He());
    }
  };
  return Z.add(r), r;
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
    return Array.isArray(e) ? p("row", { children: e }) : (m(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !Z.has(e.flexWrap) && i("Invalid_request"), p("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return p("grid", { columns: 1, children: e });
    m(e, ["columns", "gap", "padding", "children"]);
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && Z.has(r)) && i("Invalid_request"), p("grid", { ...e, children: t ?? e.children });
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
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && Z.has(t)) && i("Invalid_request"), p("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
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
function ee(e, t, r) {
  if (!M) return Promise.reject(new x("Unsupported"));
  typeof r != "function" && i("Invalid_request");
  const n = y(t);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && i("Invalid_request"), e === "shortcut" && typeof n.binding != "string" && i("Invalid_request");
  const o = {
    kind: e,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (o.icon = n.icon), typeof n.text == "string" && n.text.length > 0 && n.text.length <= 8 && (o.text = n.text), n.flip === !0 && (o.flip = !0), typeof n.binding == "string" && (o.binding = n.binding), l(
    (s) => s.registerChrome(
      y(o),
      (a, f) => Y(a, async () => (await r(f), []))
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
const L = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, Te = {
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
  return typeof t != "function" && i("Invalid_request"), L[e].push(t), Te[e] ? Promise.resolve() : l(
    (r) => r.subscribeEvent(
      e,
      (n, o) => Y(n, async () => {
        const s = y(o);
        for (const a of L[e]) await a(s);
        return [];
      })
    )
  ).then(
    () => {
      Te[e] = !0;
    },
    (r) => {
      const n = L[e].indexOf(t);
      throw n >= 0 && L[e].splice(n, 1), r;
    }
  );
}
const wt = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], _t = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function Ce(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  for (const f of Object.keys(r))
    ["url", "method", "headers", "body"].includes(f) || i("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && i("Invalid_request"), I(r.url) > 2048 && i("Resource_limit");
  const o = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  wt.includes(o) || i("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && i("Invalid_request");
    const f = Object.entries(r.headers);
    f.length > 32 && i("Resource_limit");
    const w = /* @__PURE__ */ new Set();
    for (const [_, k] of f) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(_) || I(_) > 64 || typeof k != "string" || /[\u0000-\u001f\u007f]/.test(k)) && i("Invalid_request"), I(k) > 2048 && i("Resource_limit");
      const S = _.toLowerCase();
      (_t.has(S) || w.has(S)) && i("Invalid_request"), w.add(S), s[_] = k;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && i("Invalid_request"), I(r.body) > 24 * 1024 && i("Resource_limit"));
  const a = { url: r.url, method: o, headers: s };
  return typeof r.body == "string" && (a.body = r.body), y(a);
}
function It(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && i("Invalid_request"), P({
    status: r.status,
    headers: Me(r.headers),
    body: r.body
  });
}
const G = /* @__PURE__ */ new Map();
let V = null;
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
async function qt(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = G.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Me(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (G.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (G.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function At() {
  if (!V) {
    const e = T(
      "network",
      (t) => qt(t)
    );
    V = e, e.catch(() => {
      V === e && (V = null);
    });
  }
  return V;
}
function St(e, t) {
  const r = y(t), n = ["key", "title", "width", "height", "chrome"];
  (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => !n.includes(s)) || typeof r.key != "string" || typeof r.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.title.length || r.width !== void 0 && (typeof r.width != "number" || r.width <= 0 || r.width > 1) || r.height !== void 0 && (typeof r.height != "number" || r.height <= 0 || r.height > 1) || r.chrome !== void 0 && r.chrome !== "framed" && r.chrome !== "frameless") && i("Invalid_request"), (I(r.key) > 64 || I(r.title) > 128) && i("Resource_limit");
  const o = { key: r.key, title: r.title, kind: e };
  return typeof r.width == "number" && (o.width = r.width), typeof r.height == "number" && (o.height = r.height), typeof r.chrome == "string" && (o.chrome = r.chrome), o;
}
async function fe(e, t, r) {
  r !== void 0 && typeof r != "function" && i("Invalid_request");
  const n = St(e, t), o = n.key;
  await l((s) => s.registerSurface(n)), r !== void 0 && (await _e(o, r), we.set(o, r));
}
function b(e, ...t) {
  const r = y([e, ...t]);
  return l((n) => n.graphSchema(r));
}
const te = /* @__PURE__ */ new Set();
function Be(e) {
  typeof e != "function" && i("Invalid_request"), (!$?.grantedCapabilities.includes("graph_read") || !$.grantedCapabilities.includes("db_query")) && i("Permission_denied"), L.db.length || T("db", async (r) => {
    for (const n of [...te])
      te.has(n) && await n(r);
  });
  const t = (r) => e(r);
  return te.add(t), () => {
    te.delete(t);
  };
}
const v = P({
  ready: at,
  get baseInfo() {
    return $ || i("Invalid_request"), $;
  },
  Editor: P({
    getAllTags: () => b("getAllTags"),
    getAllProperties: () => b("getAllProperties"),
    getTagsByName: (e) => b("getTagsByName", e),
    getTag: (e) => b("getTag", d(e)),
    getTagObjects: (e) => b("getTagObjects", d(e)),
    getProperty: (e) => b("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: r, ...n } = t;
      if (r === void 0)
        return b("createTag", e, n);
      const o = y(r);
      Array.isArray(o) || i("Invalid_request"), o.length > 32 && i("Resource_limit");
      for (const s of o)
        (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request"), W(s.name);
      return b("createTagWithProperties", e, n, o);
    },
    upsertProperty(e, t = {}, r = {}) {
      return b("upsertProperty", e, t, r);
    },
    removeProperty: (e) => b("removeProperty", e),
    addBlockTag(e, t) {
      return b("addBlockTag", d(e), d(t));
    },
    removeBlockTag(e, t) {
      return b("removeBlockTag", d(e), d(t));
    },
    addTagProperty(e, t) {
      return b("addTagProperty", d(e), d(t));
    },
    removeTagProperty(e, t) {
      return b("removeTagProperty", d(e), d(t));
    },
    addTagExtends(e, t) {
      return b("addTagExtends", d(e), d(t));
    },
    removeTagExtends(e, t) {
      return b("removeTagExtends", d(e), d(t));
    },
    setPropertyNodeTags(e, t) {
      return b("setPropertyNodeTags", d(e), t);
    },
    addPropertyValueChoices(e, t) {
      return b("addPropertyValueChoices", d(e), t.map(d));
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
      (e === null || typeof e != "object") && i("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await l((r) => r.setBulletThreading(t));
    },
    insertBatchBlock(e, t, r = {}) {
      const n = d(e), o = nt(t), s = rt(r);
      return l((a) => a.insertBatchBlock(n, o, s));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = d(e), o = O(t), s = je(r);
      return l(
        (a) => a.insertPageBlock(n, o, "prepend", s)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = d(e), o = O(t), s = je(r);
      return l(
        (a) => a.insertPageBlock(n, o, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const r = d(e), n = F(t, !0);
      return l((o) => o.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = d(e), n = F(t);
      return l((o) => o.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = d(e), o = O(t), s = y(r);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      const { properties: a = {}, ...f } = s, w = F(a), _ = le(f);
      return l(
        (k) => k.createBlockWithProperties(n, o, _, w)
      );
    },
    getCurrentPageBlocksTree() {
      return l((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return l((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = d(e), n = tt(t);
      return l((o) => o.getBlockProperty(r, n));
    },
    getPageProperties(e) {
      const t = d(e);
      return l((r) => r.getPageProperties(t));
    },
    getTodayPage() {
      return l((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && i("Unsupported"), l((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = d(e);
      return l((r) => r.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = d(e);
      return l((r) => r.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = d(e);
      return l((r) => r.removeBlock(t));
    },
    moveBlock(e, t, r = {}) {
      const n = d(e), o = d(t), s = y(r);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([a, f]) => !["before", "children"].includes(a) || typeof f != "boolean"
      ) || s.before && s.children) && i("Invalid_request"), l((a) => a.moveBlock(n, o, s));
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
      return l((s) => s.createPage(n, o));
    },
    renamePage(e, t) {
      const r = d(e), n = O(t);
      return n.trim() || i("Invalid_request"), l((o) => o.renamePage(r, n));
    },
    deletePage(e) {
      const t = d(e);
      return l((r) => r.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = d(e);
      return l((r) => r.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = d(e);
      return l((r) => r.getSiblingBlock("next", t));
    },
    async checkEditing() {
      return (await l((e) => e.getEditingState()))?.blockUuid ?? !1;
    },
    async getEditingBlockContent() {
      return (await l((e) => e.getEditingState()))?.text ?? null;
    },
    getCurrentBlock: () => l((e) => e.getCurrentBlock()),
    getCurrentPage: () => l((e) => e.getCurrentPage()),
    getBlock(e, t) {
      const r = Se(t), n = d(e);
      return l(
        (o) => r ? o.getBlockTree(n) : o.getBlock(n)
      );
    },
    getPage(e, t) {
      Se(t) && i("Unsupported");
      const r = d(e);
      return l((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = d(e);
      return l((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = d(e), o = O(t), s = le(r);
      return l((a) => a.insertBlock(n, o, s));
    },
    updateBlock(e, t, r = {}) {
      const n = d(e), o = O(t), s = y(r);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      for (const f of Object.keys(s))
        f === "schema" && i("Unsupported"), f !== "properties" && i("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request"), Object.keys(a).length > 32 && i("Resource_limit");
      for (const [f, w] of Object.entries(a))
        W(f), w !== null && !["string", "number", "boolean"].includes(typeof w) && i("Unsupported");
      return l(
        (f) => f.updateBlock(
          n,
          o,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const o = d(e), s = W(t), a = y(r);
      if (a === null && i("Invalid_request"), Array.isArray(a) || n?.reset || n?.entityId) {
        const f = y(n ?? {});
        for (const [w, _] of Object.entries(f))
          (!["reset", "entityId"].includes(w) || typeof _ != "boolean") && i("Invalid_request");
        return b(
          "assignProperty",
          o,
          s,
          Array.isArray(a) ? a : [a],
          f.reset ?? !1,
          f.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && i("Unsupported"), it(n, ["reset", "entityId"], !0), l((f) => f.upsertBlockProperty(o, s, a));
    },
    removeBlockProperty(e, t) {
      const r = d(e), n = W(t);
      return l((o) => o.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = d(e);
      return l((r) => r.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return ee("block-context-menu", e, t);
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
    querySimple: yt
  }),
  state: kt,
  ui: u,
  useSettingsSchema(e) {
    if (!M) return Promise.reject(new x("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && i("Invalid_request");
    const t = e.map((r) => {
      const n = y(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && i("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && i("Invalid_request"), n;
    });
    return l((r) => r.useSettingsSchema(t));
  },
  Settings: P({
    async all() {
      const e = await l((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request"), e;
    },
    async get(e) {
      const t = await l((n) => n.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
      const r = t;
      return Object.prototype.hasOwnProperty.call(r, e) ? r[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request");
      const r = y(t);
      return typeof r != "boolean" && typeof r != "number" && typeof r != "string" && i("Unsupported"), l((n) => n.updateSetting(e, r));
    }
  }),
  Network: P({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = Ce(e);
      return It(await l((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = Ce(e), n = Pt(t);
      await At();
      const o = y(await l((a) => a.networkFetchStream(r)));
      (!o || typeof o != "object" || Array.isArray(o) || typeof o.streamId != "number" || !Number.isInteger(
        o.streamId
      )) && i("Invalid_request");
      const s = o.streamId;
      return G.set(s, n), P({
        streamId: s,
        async cancel() {
          G.delete(s), await l((a) => a.networkCancelStream(s));
        }
      });
    }
  }),
  UI: P({
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(e) {
      typeof e != "string" && i("Invalid_request"), await l((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, r) {
      const n = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(n)) && i("Invalid_request");
      const o = await l((a) => a.showToast(e, n)), s = y(o);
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
      (typeof e != "string" || typeof t != "boolean") && i("Invalid_request"), await l((r) => r.setSurfaceVisible(e, t));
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
      await l((r) => r.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const r = ue(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await l((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = ue(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await l((n) => n.exportSurfaceSvg(r, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return T("key", e);
    }
  }),
  App: P({
    navigate(e) {
      return l((t) => t.navigate(Oe(e)));
    },
    openInSidebar(e) {
      return l((t) => t.openInSidebar(Oe(e)));
    },
    /* Browser-style navigation history. These are the portable equivalent
       of Logseq's go/backward and go/forward command invocations. */
    navigateBack() {
      return l((e) => e.navigateBack());
    },
    navigateForward() {
      return l((e) => e.navigateForward());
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
      const e = y(await l((t) => t.getHostInfo()));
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
      return l(
        (o) => o.registerEditorCommand(
          n,
          (s) => Y(s, async () => {
            const a = await t();
            return y(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: v });
Object.defineProperty(globalThis, "console", {
  value: P({
    log: (...e) => U("info", e),
    info: (...e) => U("info", e),
    warn: (...e) => U("warn", e),
    error: (...e) => U("error", e),
    debug: (...e) => U("debug", e)
  })
});
async function De() {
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
async function Y(e, t) {
  z && i("Invalid_request"), z = e;
  try {
    const r = await t();
    return ve && (ve = !1, He()), await De(), r;
  } finally {
    try {
      for (; K.length; ) {
        const r = K.shift();
        await l((n) => n.log(r.level, r.text));
      }
      if (E) {
        const r = E;
        E = 0, await l(
          (n) => n.log("warn", `${r} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      K.length = 0, pe = 0, E = 0, z = null;
    }
  }
}
async function Tt(e) {
  if (M && i("Invalid_request"), ye) return [];
  M = !0;
  try {
    return await Y(e, async () => {
      $ = ot(await l((r) => r.getPluginInfo())), ye = !0;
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
      return await Promise.all(t), await De(), [];
    });
  } catch (t) {
    for (const r of ge.splice(0))
      r.reject(t);
    throw t;
  } finally {
    M = !1;
  }
}
const jt = "#e2e8f0", Ue = "#94a3b8", xt = "#334155", Re = "#1db954";
function Ee(e) {
  const r = e?.preferences?.themeMode ?? e?.themeMode ?? e?.mode;
  return r === "dark" || r === "light" ? r : null;
}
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
function Ve(e) {
  return (e?.artists ?? []).map((t) => A(t.name)).filter(Boolean).join(", ");
}
function We(e) {
  const t = e?.album?.images ?? [];
  return A(t[0]?.url ?? t[1]?.url);
}
function de(e) {
  const t = e?.item;
  return {
    trackName: A(t?.name) || "Nothing playing",
    artists: Ve(t) || "Open Spotify on a device, then refresh.",
    album: A(t?.album?.name),
    imageUrl: We(t),
    previewUrl: A(t?.preview_url),
    isPlaying: e?.is_playing === !0,
    progressMs: e?.progress_ms ?? 0,
    durationMs: t?.duration_ms ?? 0,
    deviceName: A(e?.device?.name) || "No active device",
    volume: e?.device?.volume_percent ?? 50,
    empty: !t
  };
}
function Ot(e) {
  return {
    name: A(e.name),
    artists: Ve(e),
    uri: A(e.uri),
    imageUrl: We(e)
  };
}
v.ready(async () => {
  await v.useSettingsSchema([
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
  const e = v.state(de(null)), t = v.state("Connect a Spotify token to control an active device."), r = v.state(!1), n = v.state(!1), o = v.state(""), s = v.state(!1), a = v.state([]), f = v.state("light"), w = v.state(!1);
  function _() {
    return f.value === "dark" ? jt : "#0f172a";
  }
  function k() {
    return f.value === "dark" ? Ue : "#475569";
  }
  function S() {
    return f.value === "dark" ? xt : "#cbd5e1";
  }
  function C() {
    return f.value === "dark" ? "#fca5a5" : "#dc2626";
  }
  async function B() {
    const c = await v.Settings.all(), h = A(c.accessToken).trim(), g = (A(c.apiBase).trim() || "https://api.spotify.com/v1").replace(/\/+$/, "");
    if (w.value = !h, !h) throw new Error("Paste a Spotify user access token in the plugin settings, then refresh.");
    return { token: h, base: g };
  }
  async function q(c, h = "GET", g) {
    const { token: H, base: D } = await B(), j = await v.Network.fetch({
      url: `${D}${c}`,
      method: h,
      headers: {
        /* A saved Spotify credential is scoped to Spotify's origin. Custom
           loopback endpoints are for local protocol testing and must not
           receive the production bearer token. */
        ...D === "https://api.spotify.com/v1" ? { Authorization: `Bearer ${H}` } : {},
        "Content-Type": "application/json"
      },
      ...g === void 0 ? {} : { body: JSON.stringify(g) }
    });
    if (j.status === 204) return null;
    let X = null;
    try {
      X = j.body ? JSON.parse(j.body) : null;
    } catch {
      X = null;
    }
    if (j.status === 401) throw new Error("The Spotify token is invalid or expired. Replace it in the plugin settings.");
    if (j.status === 403) throw new Error("Spotify rejected the request. Premium playback scopes and an active device are required.");
    if (j.status === 404) throw new Error("No active Spotify device was found. Open Spotify on a device, then refresh.");
    if (j.status < 200 || j.status >= 300)
      throw new Error(A(X?.error?.message) || `Spotify request failed with status ${j.status}.`);
    return X;
  }
  async function Ie() {
    if (!r.value) {
      r.value = !0;
      try {
        const c = await q("/me/player");
        e.value = de(c), t.value = c?.item ? `${c.is_playing ? "Playing" : "Paused"} on ${e.value.deviceName}` : "No active playback. Open Spotify on a device, then refresh.";
      } catch (c) {
        t.value = c instanceof Error ? c.message : String(c);
      } finally {
        r.value = !1;
      }
    }
  }
  async function J(c, h) {
    if (!n.value) {
      n.value = !0;
      try {
        await h();
        const g = await q("/me/player");
        e.value = de(g), t.value = `${c} — ${e.value.isPlaying ? "playing" : "paused"} on ${e.value.deviceName}`;
      } catch (g) {
        t.value = g instanceof Error ? g.message : String(g);
      } finally {
        n.value = !1;
      }
    }
  }
  const Le = () => J(
    e.value.isPlaying ? "Paused" : "Playing",
    () => q(e.value.isPlaying ? "/me/player/pause" : "/me/player/play", "PUT", {})
  ), Fe = () => J("Next track", () => q("/me/player/next", "POST")), Ke = () => J("Previous track", () => q("/me/player/previous", "POST"));
  let Pe = -1, Q = null, oe = !1;
  function Ze(c) {
    Q = Math.max(0, Math.min(100, Math.round(c))), !oe && (oe = !0, (async () => {
      for (; Q !== null; ) {
        const h = Q;
        Q = null;
        try {
          await q(`/me/player/volume?volume_percent=${encodeURIComponent(String(h))}`, "PUT"), t.value = `Volume ${h}% on ${e.value.deviceName}`;
        } catch (g) {
          t.value = g instanceof Error ? g.message : String(g);
        }
      }
      oe = !1;
    })());
  }
  function Ge(c) {
    const h = c;
    if (typeof h.value != "number") return;
    const g = Math.max(0, Math.min(100, Math.round(h.value * 20) * 5));
    e.value = { ...e.value, volume: g }, g !== Pe && (Pe = g, Ze(g));
  }
  async function qe() {
    const c = o.value.trim();
    if (!(!c || s.value)) {
      s.value = !0;
      try {
        const h = await q(`/search?q=${encodeURIComponent(c)}&type=track&limit=4`);
        a.value = (h?.tracks?.items ?? []).slice(0, 3).map(Ot).filter((g) => g.uri), t.value = a.value.length ? `Found ${a.value.length} tracks.` : "No matching tracks.";
      } catch (h) {
        t.value = h instanceof Error ? h.message : String(h);
      } finally {
        s.value = !1;
      }
    }
  }
  async function Ye(c) {
    await J(
      `Playing “${R(c.name, 32)}”`,
      () => q("/me/player/play", "PUT", { uris: [c.uri] })
    );
  }
  function se(c, h, g = "outline", H = c) {
    return u.button({
      label: H,
      variant: g,
      onPress: h,
      children: [
        u.row({ paddingHorizontal: 12, paddingVertical: 8, main: "center", cross: "center" }, [
          u.text({ content: c, size: 13, weight: g === "primary" ? 650 : 550 })
        ])
      ]
    });
  }
  function ae(c, h, g = !1, H = c) {
    const D = g ? 58 : 42;
    return u.button({
      label: H,
      variant: "ghost",
      onPress: h,
      children: [
        u.column({
          width: D,
          height: D,
          main: "center",
          cross: "center",
          background: g ? "#f8fafc" : "#ffffff10",
          borderColor: g ? "#f8fafc" : "#ffffff22",
          borderWidth: 1,
          cornerRadius: g ? 29 : 21
        }, [
          u.text({
            content: n.value && g ? "…" : c,
            size: g ? 24 : 17,
            weight: 750,
            color: g ? "#020617" : "#e2e8f0",
            lineHeight: g ? 28 : 20
          })
        ])
      ]
    });
  }
  function Je(c) {
    return u.column({ width: 270, height: 5, background: "#33415588", cornerRadius: 3 }, [
      u.column({ width: Math.max(5, Math.round(270 * c)), height: 5, background: "#f8fafc", cornerRadius: 3 }, [])
    ]);
  }
  function Qe() {
    const c = e.value, h = c.durationMs > 0 ? Math.max(0, Math.min(1, c.progressMs / c.durationMs)) : 0;
    return u.column({ gap: 13, padding: 16, background: "#07111f", borderColor: "#1e3a5f", borderWidth: 1, cornerRadius: 22, shadow: !0 }, [
      u.row({ gap: 15, cross: "center" }, [
        c.imageUrl ? u.image({ url: c.imageUrl, alt: c.album || "Album artwork", width: 128, height: 128 }) : u.column({ width: 128, height: 128, background: "#102a43", cornerRadius: 16, main: "center", cross: "center" }, [
          u.text({ content: "♪", size: 54, color: "#7dd3fc" })
        ]),
        u.column({ gap: 7, shrink: 1, main: "center" }, [
          u.row({ gap: 6, cross: "center" }, [
            u.circle({ diameter: 7, fill: c.isPlaying ? Re : "#64748b" }),
            u.text({ content: c.isPlaying ? "PLAYING NOW" : c.empty ? "SPOTIFY REMOTE" : "PAUSED", size: 10, weight: 800, color: c.isPlaying ? Re : "#94a3b8", lineHeight: 13 })
          ]),
          u.text({ content: R(c.trackName, 34), size: 24, weight: 800, color: "#f8fafc", lineHeight: 29 }),
          u.text({ content: R(c.artists, 48), size: 14, weight: 550, color: c.empty ? Ue : "#cbd5e1", lineHeight: 19 }),
          u.text({ content: c.album ? R(c.album, 48) : "Open Spotify on a device, then refresh.", size: 11, color: "#7f8ea3", lineHeight: 15 }),
          u.text({ content: c.deviceName, size: 10, weight: 650, color: "#38bdf8", lineHeight: 13 })
        ])
      ]),
      u.column({ gap: 5 }, [
        u.row({ main: "space-between", cross: "center" }, [
          u.text({ content: ze(c.progressMs), size: 10, color: "#7f8ea3" }),
          u.text({ content: ze(c.durationMs), size: 10, color: "#7f8ea3" })
        ]),
        Je(h)
      ]),
      u.row({ gap: 18, main: "center", cross: "center" }, [
        ae("‹", Ke, !1, "Previous track"),
        ae(c.isPlaying ? "Ⅱ" : "▶", Le, !0, "Play or pause"),
        ae("›", Fe, !1, "Next track")
      ]),
      u.row({ gap: 10, main: "center", cross: "center" }, [
        u.text({ content: "Volume", size: 10, weight: 650, color: "#7f8ea3" }),
        u.slider({ value: Math.max(0, Math.min(1, c.volume / 100)), label: "Volume", onChange: Ge }),
        u.text({ content: `${c.volume}%`, size: 10, color: "#cbd5e1" })
      ])
    ]);
  }
  function Xe(c) {
    return u.row({ gap: 10, main: "space-between", cross: "center", paddingVertical: 8, paddingHorizontal: 10, borderColor: S(), borderWidth: 1, cornerRadius: 12 }, [
      u.row({ gap: 10, cross: "center", shrink: 1 }, [
        c.imageUrl ? u.image({ url: c.imageUrl, alt: c.name, width: 38, height: 38 }) : u.column({ width: 38, height: 38, background: "#1e293b", cornerRadius: 8 }, []),
        u.column({ gap: 6, shrink: 1 }, [
          u.text({ content: R(c.name, 34), size: 13, weight: 650, color: _(), lineHeight: 15 }),
          u.text({ content: R(c.artists, 40), size: 11, color: k(), lineHeight: 13 })
        ])
      ]),
      se("Play", () => void Ye(c), "outline", "Play track")
    ]);
  }
  try {
    const c = await v.App.getHostInfo(), h = Ee(c);
    h && (f.value = h);
  } catch {
  }
  v.App.onThemeModeChanged((c) => {
    const h = Ee(c);
    h && (f.value = h);
  }), await v.UI.popup({ key: "main", title: "Spotify Player", width: 0.44, height: 0.72, chrome: "framed" }, () => u.column({ gap: 12, padding: 4 }, [
    Qe(),
    u.text({ content: t.value, size: 12, color: w.value ? C() : k(), lineHeight: 17 }),
    u.column({ gap: 10, padding: 12, borderColor: S(), borderWidth: 1, cornerRadius: 14 }, [
      u.row({ main: "space-between", cross: "center" }, [
        u.text({ content: "PLAY A TRACK", size: 10, weight: 750, color: k() }),
        se(r.value ? "Refreshing…" : "Refresh", () => void Ie(), "outline", "Refresh")
      ]),
      u.row({ gap: 8, cross: "end" }, [
        u.column({ widthViewport: 0.24 }, [
          u.input({
            value: o,
            placeholder: "Search Spotify tracks…",
            onChange: (c) => {
              o.value = String(c?.value ?? "");
            },
            onSubmit: () => void qe()
          })
        ]),
        se(s.value ? "Searching…" : "Search", () => void qe(), "primary", "Search")
      ]),
      ...a.value.length ? [u.column({ gap: 8 }, a.value.map(Xe))] : [
        u.column({ height: 104, main: "center", cross: "center", gap: 6 }, [
          u.text({ content: s.value ? "Searching Spotify…" : "Search results will appear here.", size: 13, weight: 600, color: _() }),
          u.text({ content: "Pick a result to start it on the active Spotify device.", size: 11, color: k() })
        ])
      ]
    ]),
    u.text({
      content: "Controls the active Spotify device. Manual tokens expire.",
      size: 11,
      color: k(),
      lineHeight: 16
    })
  ]));
  async function ce() {
    await v.UI.setPopupVisible("main", !0), await Ie();
  }
  await v.App.registerToolbarItem(
    { key: "spotify-player", label: "Open Spotify player", icon: "music" },
    ce
  ), await v.App.registerShortcut(
    { key: "spotify-player-open", label: "Open Spotify player", binding: "ctrl+alt+m" },
    ce
  ), await v.App.registerCommandPalette(
    { key: "spotify-player-palette", label: "Spotify Player: open mini-player" },
    ce
  );
});
export {
  Tt as run
};
