const Re = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class F extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const ft = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function o(e) {
  throw new F(e);
}
function $(e) {
  let t = 0;
  for (const n of e) {
    const r = n.codePointAt(0);
    r >= 55296 && r <= 57343 && o("Invalid_request"), t += r < 128 ? 1 : r < 2048 ? 2 : r < 65536 ? 3 : 4;
  }
  return t;
}
function v(e) {
  let t = 0, n = 0;
  const r = /* @__PURE__ */ new Set();
  function i(a) {
    const f = $(a);
    return n += f, (f > 32768 || n > 65536) && o("Resource_limit"), a;
  }
  function s(a, f) {
    if ((++t > 4096 || f > 16 || (n += 16) > 65536) && o("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return i(a);
    if (typeof a == "number")
      return Number.isFinite(a) || o("Invalid_request"), a;
    (typeof a != "object" || r.has(a)) && o("Invalid_request");
    const A = Array.isArray(a), g = Object.getPrototypeOf(a);
    (A ? g !== Array.prototype : g !== Object.prototype && g !== null) && o("Invalid_request"), r.add(a);
    try {
      const m = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(m).some((U) => typeof U != "string") && o("Invalid_request"), A)
        return a.length > 4096 && o("Resource_limit"), Object.keys(m).length !== a.length + 1 && o("Invalid_request"), Array.from({ length: a.length }, (U, T) => {
          const R = m[String(T)];
          return (!R || !("value" in R)) && o("Invalid_request"), s(R.value, f + 1);
        });
      const P = /* @__PURE__ */ Object.create(null);
      for (const U of Object.keys(m)) {
        const T = m[U];
        "value" in T || o("Invalid_request"), T.value !== void 0 && (P[i(U)] = s(T.value, f + 1));
      }
      return P;
    } finally {
      r.delete(a);
    }
  }
  return s(e, 0);
}
function h(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && o("Invalid_request"), e;
  if (typeof e == "string")
    return v(e), e.length || o("Invalid_request"), e;
  const t = v(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && o("Invalid_request"), { uuid: t.uuid };
}
function De(e) {
  if (e === void 0) return !1;
  const t = v(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function dt(e) {
  typeof e != "string" && o("Invalid_request"), v(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || o("Invalid_request"), t;
}
function N(e) {
  return new Proxy(Object.freeze(e), {
    get(t, n, r) {
      if (n !== "then")
        return typeof n == "string" && !Object.prototype.hasOwnProperty.call(t, n) && o("Unsupported"), Reflect.get(t, n, r);
    }
  });
}
function Qe(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function be(e) {
  const t = v(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    ["properties", "schema"].includes(n) && o("Unsupported"), n === "customUUID" ? (typeof r != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      r
    )) && o("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(n) || typeof r != "boolean") && o("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && o("Invalid_request"), t;
}
function se(e, t = !1) {
  const n = v(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  const r = Object.entries(n);
  r.length > 32 && o("Resource_limit");
  for (const [i, s] of r)
    oe(i), s === null ? t || o("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && o("Unsupported");
  return Object.fromEntries(r);
}
function yt(e) {
  const t = v(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    (n === "uuid" || n === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof r != "boolean") && o("Invalid_request"), n === "keepUUID" && r && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function gt(e) {
  const t = v(e);
  let n = 0, r = 0;
  const i = (s) => {
    ++n > 32 && o("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
    for (const f of Object.keys(s))
      (f === "uuid" || f === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(f) || o("Invalid_request");
    typeof s.content != "string" && o("Invalid_request");
    const a = se(
      "properties" in s ? s.properties : {}
    );
    return r += Object.keys(a).length, r > 32 && o("Resource_limit"), "children" in s && !Array.isArray(s.children) && o("Invalid_request"), {
      content: L(s.content),
      properties: a,
      children: Array.isArray(s.children) ? s.children.map(i) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(i);
}
function ze(e) {
  const t = v(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "properties")) && o("Invalid_request"), se("properties" in t ? t.properties : {});
}
function oe(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && o("Invalid_request"), $(e) > 64 && o("Resource_limit"), e;
}
function L(e) {
  return typeof e != "string" && o("Invalid_request"), v(e);
}
function ht(e, t, n = !1) {
  if (e === void 0) return;
  const r = v(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  for (const [i, s] of Object.entries(r))
    t.includes(i) || o("Invalid_request"), n && typeof s != "boolean" && o("Invalid_request"), (!n || s !== !1) && o("Unsupported");
}
function pt(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > Re.length || t.some((n) => !Re.includes(n)) || new Set(t).size !== t.length) && o("Invalid_request"), N({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let J = null, ne = null, _e = !1, ee = !1;
const te = /* @__PURE__ */ new Set(), Ie = [], ae = [];
let Ae = 0;
function je(e) {
  return te.add(e), Promise.prototype.then.call(
    e,
    () => te.delete(e),
    () => te.delete(e)
  ), e;
}
class bt extends Promise {
  then(t, n) {
    return je(super.then(t, n));
  }
}
function l(e) {
  if (!J) return Promise.reject(new F("Invalid_request"));
  const t = e(J).catch((n) => {
    throw typeof n == "string" && ft.has(n) ? new F(n) : n;
  });
  return je(t);
}
function vt(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new F("Unsupported")) : _e ? e === void 0 ? Promise.resolve() : Promise.reject(new F("Unsupported")) : new bt(
    (t, n) => Ie.push({ callback: e, resolve: t, reject: n })
  );
}
const mt = 32, kt = 8192, wt = 2048;
let Q = 0;
function _t(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(v(e));
  } catch (t) {
    if (t instanceof F) return `<${t.code}>`;
    throw t;
  }
}
function It(e, t) {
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
function Y(e, t) {
  if (ae.length >= mt) {
    Q++;
    return;
  }
  const n = It(
    t.map(_t).join(" "),
    wt
  ), r = $(n);
  if (Ae + r > kt) {
    Q++;
    return;
  }
  Ae += r, ae.push({ level: e, text: n });
}
function $e(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const n = v({ query: e, inputs: t });
  return l(
    (r) => r.datascriptQuery(n.query, n.inputs)
  );
}
function At(e) {
  const t = v(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const n of Object.keys(t)) n !== "text" && o("Unsupported");
  return l((n) => n.querySimple(t));
}
const Se = /* @__PURE__ */ new Map(), he = /* @__PURE__ */ new Map(), ye = /* @__PURE__ */ new Map();
function qt(e) {
  let t = "";
  for (const n of e) t += `${n.length}:${n}`;
  return t;
}
function Pt(e) {
  return l(
    (t) => t.allocateCallback(
      (n, r) => ue(n, async () => (await e(r ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function xt(e, t, n) {
  const r = qt(e);
  n.set(r, t);
  let i = he.get(r);
  return i || (i = Pt((s) => {
    const a = Se.get(r);
    if (a) return a(s);
  }), he.set(r, i)), i;
}
function Je(e) {
  Se.delete(e);
  const t = he.get(e);
  return t ? (he.delete(e), t) : null;
}
function et(e) {
  e.length !== 0 && Promise.all(e).then((t) => l((n) => n.releaseCallbacks(t))).catch(
    (t) => Y("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function jt(e, t) {
  const n = ye.get(e), r = [];
  for (const i of t.keys())
    if (!n || !n.has(i)) {
      const s = Je(i);
      s && r.push(s);
    }
  et(r);
}
function St(e, t) {
  const n = [];
  for (const r of [...ye.get(e) ?? []])
    if (!t.has(r)) {
      const i = Je(r);
      i && n.push(i);
    }
  for (const [r, i] of t) Se.set(r, i);
  t.size === 0 ? ye.delete(e) : ye.set(e, new Set(t.keys())), et(n);
}
async function ge(e, t, n, r) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && ce.has(e))
    return await ge(e.value, t, n, r);
  if (typeof e == "function")
    return { slot: await xt(n, e, r) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return $(e) > 65536 && o("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || o("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && o("Resource_limit");
    const i = [];
    for (let s = 0; s < e.length; s++)
      i.push(await ge(e[s], t + 1, [...n, String(s)], r));
    return i;
  }
  if (typeof e == "object") {
    const i = Object.getPrototypeOf(e);
    i !== Object.prototype && i !== null && o("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e)) {
      $(a) > 128 && o("Resource_limit");
      const f = e[a];
      f !== void 0 && (s[a] = await ge(f, t + 1, [...n, a], r));
    }
    return s;
  }
  o("Invalid_request");
}
const Oe = /* @__PURE__ */ new Map();
let qe = !1, Pe = !1, xe = !1;
function tt() {
  if (Oe.size !== 0) {
    if (!J) {
      xe = !0;
      return;
    }
    Pe = !0, !qe && (qe = !0, je(Promise.resolve().then(Ot)));
  }
}
async function Ce(e, t) {
  const n = /* @__PURE__ */ new Map();
  try {
    const r = await ge(await t(), 0, [e], n);
    await l((i) => i.setUiTree(e, r)), St(e, n);
  } catch (r) {
    throw jt(e, n), r;
  }
}
async function Ot() {
  for (; Pe; ) {
    Pe = !1;
    for (const [e, t] of Oe)
      try {
        await Ce(e, t);
      } catch (n) {
        Y("error", [n instanceof Error ? n : String(n)]);
      }
  }
  qe = !1;
}
const ce = /* @__PURE__ */ new WeakSet();
function Ct(e) {
  let t = e;
  const n = {
    get value() {
      return t;
    },
    set value(r) {
      Object.is(r, t) || (t = r, tt());
    }
  };
  return ce.add(n), n;
}
function ve(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), $(e) > 64 && o("Resource_limit"), e;
}
function S(e, t) {
  for (const n of Object.keys(e))
    t.includes(n) || o("Invalid_request");
}
function I(e, t) {
  return Object.freeze({ type: e, ...t });
}
const E = N({
  text(e) {
    return typeof e == "string" ? I("text", { content: e }) : (S(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), I("text", e));
  },
  button(e) {
    return S(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && o("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && o("Invalid_request"), I("button", e);
  },
  input(e) {
    return S(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && o("Invalid_request"), I("text-input", e);
  },
  checkbox(e) {
    return S(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && o("Invalid_request"), I("checkbox", e);
  },
  link(e) {
    return S(e, ["label", "url"]), I("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? I("column", { children: e }) : (S(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), I("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? I("row", { children: e }) : (S(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !ce.has(e.flexWrap) && o("Invalid_request"), I("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return I("grid", { columns: 1, children: e });
    S(e, ["columns", "gap", "padding", "children"]);
    const n = e.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && ce.has(n)) && o("Invalid_request"), I("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return S(e, ["diameter", "fill", "stroke", "strokeWidth"]), I("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return S(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && o("Invalid_request"), I("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? I("overlay", { children: e }) : (S(e, ["alignment", "children"]), I("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return S(e, ["alignment", "child"]), I("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return S(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && o("Invalid_request"), I("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && ce.has(t)) && o("Invalid_request"), I("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
  },
  divider() {
    return I("divider", {});
  },
  spacer(e) {
    return I("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return I("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? I("canvas", { children: e }) : (S(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && o("Invalid_request"), I("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return S(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && o("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return S(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return S(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), I("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return S(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && o("Invalid_request"), I("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return S(e, ["tex", "display", "color", "fontSize"]), I("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? I("rich-text", { runs: e }) : (S(e, ["runs"]), I("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return S(e, ["key", "group", "child"]), I("drop-target", e);
  },
  dragSource(e) {
    S(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && o("Invalid_request");
    return I("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return S(e, ["uuid", "editable"]), I("block", e);
  }
});
function fe(e, t, n) {
  if (!ee) return Promise.reject(new F("Unsupported"));
  typeof n != "function" && o("Invalid_request");
  const r = v(t);
  (!r || typeof r.key != "string" || typeof r.label != "string" || !r.key.length || !r.label.length || r.key.length > 64 || r.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(r.key)) && o("Invalid_request"), e === "shortcut" && typeof r.binding != "string" && o("Invalid_request");
  const i = {
    kind: e,
    key: r.key,
    label: r.label
  };
  return typeof r.icon == "string" && (i.icon = r.icon), typeof r.text == "string" && r.text.length > 0 && r.text.length <= 8 && (i.text = r.text), r.flip === !0 && (i.flip = !0), typeof r.binding == "string" && (i.binding = r.binding), l(
    (s) => s.registerChrome(
      v(i),
      (a, f) => ue(a, async () => (await n(f), []))
    )
  );
}
function Ne(e) {
  const t = v(e);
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
const ie = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, He = {
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function G(e, t) {
  return typeof t != "function" && o("Invalid_request"), ie[e].push(t), He[e] ? Promise.resolve() : l(
    (n) => n.subscribeEvent(
      e,
      (r, i) => ue(r, async () => {
        const s = v(i);
        for (const a of ie[e]) await a(s);
        return [];
      })
    )
  ).then(
    () => {
      He[e] = !0;
    },
    (n) => {
      const r = ie[e].indexOf(t);
      throw r >= 0 && ie[e].splice(r, 1), n;
    }
  );
}
const Et = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], Tt = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function Ve(e) {
  const t = v(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  for (const f of Object.keys(n))
    ["url", "method", "headers", "body"].includes(f) || o("Invalid_request");
  const r = typeof n.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(n.url)?.[1] : void 0;
  (typeof n.url != "string" || r === void 0 || r.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(r)) && o("Invalid_request"), $(n.url) > 2048 && o("Resource_limit");
  const i = n.method === void 0 ? "GET" : String(n.method).toUpperCase();
  Et.includes(i) || o("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (n.headers !== void 0) {
    (!n.headers || typeof n.headers != "object" || Array.isArray(n.headers)) && o("Invalid_request");
    const f = Object.entries(n.headers);
    f.length > 32 && o("Resource_limit");
    const A = /* @__PURE__ */ new Set();
    for (const [g, m] of f) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(g) || $(g) > 64 || typeof m != "string" || /[\u0000-\u001f\u007f]/.test(m)) && o("Invalid_request"), $(m) > 2048 && o("Resource_limit");
      const P = g.toLowerCase();
      (Tt.has(P) || A.has(P)) && o("Invalid_request"), A.add(P), s[g] = m;
    }
  }
  n.body !== void 0 && (typeof n.body != "string" && o("Invalid_request"), $(n.body) > 24 * 1024 && o("Resource_limit"));
  const a = { url: n.url, method: i, headers: s };
  return typeof n.body == "string" && (a.body = n.body), v(a);
}
function Bt(e) {
  const t = v(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  return (typeof n.status != "number" || !Number.isInteger(n.status) || !n.headers || typeof n.headers != "object" || Array.isArray(n.headers) || typeof n.body != "string") && o("Invalid_request"), N({
    status: n.status,
    headers: Qe(n.headers),
    body: n.body
  });
}
const le = /* @__PURE__ */ new Map();
let re = null;
function Mt(e) {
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
async function Ut(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const n = le.get(t);
  if (!n) return;
  const r = e.type;
  r === "response" && n.onResponse ? await n.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Qe(
      e.headers || {}
    )
  }) : r === "chunk" && n.onChunk ? await n.onChunk(typeof e.chunk == "string" ? e.chunk : "") : r === "done" ? (le.delete(t), n.onDone && await n.onDone({ truncated: e.truncated === !0 })) : r === "error" && (le.delete(t), n.onError && await n.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function Rt() {
  if (!re) {
    const e = G(
      "network",
      (t) => Ut(t)
    );
    re = e, e.catch(() => {
      re === e && (re = null);
    });
  }
  return re;
}
function Dt(e, t) {
  const n = v(t), r = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((s) => !r.includes(s)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && o("Invalid_request"), ($(n.key) > 64 || $(n.title) > 128) && o("Resource_limit");
  const i = { key: n.key, title: n.title, kind: e };
  return typeof n.width == "number" && (i.width = n.width), typeof n.height == "number" && (i.height = n.height), typeof n.chrome == "string" && (i.chrome = n.chrome), i;
}
async function me(e, t, n) {
  n !== void 0 && typeof n != "function" && o("Invalid_request");
  const r = Dt(e, t), i = r.key;
  await l((s) => s.registerSurface(r)), n !== void 0 && (await Ce(i, n), Oe.set(i, n));
}
function B(e, ...t) {
  const n = v([e, ...t]);
  return l((r) => r.graphSchema(n));
}
const de = /* @__PURE__ */ new Set();
function Fe(e) {
  typeof e != "function" && o("Invalid_request"), (!ne?.grantedCapabilities.includes("graph_read") || !ne.grantedCapabilities.includes("db_query")) && o("Permission_denied"), ie.db.length || G("db", async (n) => {
    for (const r of [...de])
      de.has(r) && await r(n);
  });
  const t = (n) => e(n);
  return de.add(t), () => {
    de.delete(t);
  };
}
const O = N({
  ready: vt,
  get baseInfo() {
    return ne || o("Invalid_request"), ne;
  },
  Editor: N({
    getAllTags: () => B("getAllTags"),
    getAllProperties: () => B("getAllProperties"),
    getTagsByName: (e) => B("getTagsByName", e),
    getTag: (e) => B("getTag", h(e)),
    getTagObjects: (e) => B("getTagObjects", h(e)),
    getProperty: (e) => B("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: n, ...r } = t;
      if (n === void 0)
        return B("createTag", e, r);
      const i = v(n);
      Array.isArray(i) || o("Invalid_request"), i.length > 32 && o("Resource_limit");
      for (const s of i)
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), oe(s.name);
      return B("createTagWithProperties", e, r, i);
    },
    upsertProperty(e, t = {}, n = {}) {
      return B("upsertProperty", e, t, n);
    },
    removeProperty: (e) => B("removeProperty", e),
    addBlockTag(e, t) {
      return B("addBlockTag", h(e), h(t));
    },
    removeBlockTag(e, t) {
      return B("removeBlockTag", h(e), h(t));
    },
    addTagProperty(e, t) {
      return B("addTagProperty", h(e), h(t));
    },
    removeTagProperty(e, t) {
      return B("removeTagProperty", h(e), h(t));
    },
    addTagExtends(e, t) {
      return B("addTagExtends", h(e), h(t));
    },
    removeTagExtends(e, t) {
      return B("removeTagExtends", h(e), h(t));
    },
    setPropertyNodeTags(e, t) {
      return B("setPropertyNodeTags", h(e), t);
    },
    addPropertyValueChoices(e, t) {
      return B("addPropertyValueChoices", h(e), t.map(h));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return G("macro-render", e);
    },
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(e) {
      (e === null || typeof e != "object") && o("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await l((n) => n.setBulletThreading(t));
    },
    insertBatchBlock(e, t, n = {}) {
      const r = h(e), i = gt(t), s = yt(n);
      return l((a) => a.insertBatchBlock(r, i, s));
    },
    prependBlockInPage(e, t, n = {}) {
      const r = h(e), i = L(t), s = ze(n);
      return l(
        (a) => a.insertPageBlock(r, i, "prepend", s)
      );
    },
    appendBlockInPage(e, t, n = {}) {
      const r = h(e), i = L(t), s = ze(n);
      return l(
        (a) => a.insertPageBlock(r, i, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const n = h(e), r = se(t, !0);
      return l((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const n = h(e), r = se(t);
      return l((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    createBlock(e, t, n = {}) {
      const r = h(e), i = L(t), s = v(n);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      const { properties: a = {}, ...f } = s, A = se(a), g = be(f);
      return l(
        (m) => m.createBlockWithProperties(r, i, g, A)
      );
    },
    getCurrentPageBlocksTree() {
      return l((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return l((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const n = h(e), r = dt(t);
      return l((i) => i.getBlockProperty(n, r));
    },
    getPageProperties(e) {
      const t = h(e);
      return l((n) => n.getPageProperties(t));
    },
    getTodayPage() {
      return l((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && o("Unsupported"), l((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = h(e);
      return l((n) => n.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = h(e);
      return l((n) => n.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = h(e);
      return l((n) => n.removeBlock(t));
    },
    moveBlock(e, t, n = {}) {
      const r = h(e), i = h(t), s = v(n);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([a, f]) => !["before", "children"].includes(a) || typeof f != "boolean"
      ) || s.before && s.children) && o("Invalid_request"), l((a) => a.moveBlock(r, i, s));
    },
    createPage(e, t, n = {}) {
      const r = L(e), i = v(n);
      if (r.trim() || o("Invalid_request"), t !== void 0) {
        const s = v(t);
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Object.keys(s).length && o("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const [s, a] of Object.entries(i))
        s === "customUUID" ? (typeof a != "string" && o("Invalid_request"), be({ customUUID: a })) : s === "redirect" ? a !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(s) ? o("Unsupported") : o("Invalid_request");
      return l((s) => s.createPage(r, i));
    },
    renamePage(e, t) {
      const n = h(e), r = L(t);
      return r.trim() || o("Invalid_request"), l((i) => i.renamePage(n, r));
    },
    deletePage(e) {
      const t = h(e);
      return l((n) => n.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = h(e);
      return l((n) => n.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = h(e);
      return l((n) => n.getSiblingBlock("next", t));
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
      const n = De(t), r = h(e);
      return l(
        (i) => n ? i.getBlockTree(r) : i.getBlock(r)
      );
    },
    getPage(e, t) {
      De(t) && o("Unsupported");
      const n = h(e);
      return l((r) => r.getPage(n));
    },
    getBlockProperties(e) {
      const t = h(e);
      return l((n) => n.getBlockProperties(t));
    },
    insertBlock(e, t, n) {
      const r = h(e), i = L(t), s = be(n);
      return l((a) => a.insertBlock(r, i, s));
    },
    updateBlock(e, t, n = {}) {
      const r = h(e), i = L(t), s = v(n);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      for (const f of Object.keys(s))
        f === "schema" && o("Unsupported"), f !== "properties" && o("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && o("Invalid_request"), Object.keys(a).length > 32 && o("Resource_limit");
      for (const [f, A] of Object.entries(a))
        oe(f), A !== null && !["string", "number", "boolean"].includes(typeof A) && o("Unsupported");
      return l(
        (f) => f.updateBlock(
          r,
          i,
          a
        )
      );
    },
    upsertBlockProperty(e, t, n, r) {
      const i = h(e), s = oe(t), a = v(n);
      if (a === null && o("Invalid_request"), Array.isArray(a) || r?.reset || r?.entityId) {
        const f = v(r ?? {});
        for (const [A, g] of Object.entries(f))
          (!["reset", "entityId"].includes(A) || typeof g != "boolean") && o("Invalid_request");
        return B(
          "assignProperty",
          i,
          s,
          Array.isArray(a) ? a : [a],
          f.reset ?? !1,
          f.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && o("Unsupported"), ht(r, ["reset", "entityId"], !0), l((f) => f.upsertBlockProperty(i, s, a));
    },
    removeBlockProperty(e, t) {
      const n = h(e), r = oe(t);
      return l((i) => i.removeBlockProperty(n, r));
    },
    getPageLinkedReferences(e) {
      const t = h(e);
      return l((n) => n.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return fe("block-context-menu", e, t);
    }
  }),
  DB: N({
    onChanged: Fe,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), Fe(({ blocks: n, txData: r, txMeta: i }) => {
        const s = n.find((a) => a.uuid === e);
        if (s) return t(s, r, i);
      });
    },
    q: $e,
    datascriptQuery: $e,
    querySimple: At
  }),
  state: Ct,
  ui: E,
  useSettingsSchema(e) {
    if (!ee) return Promise.reject(new F("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((n) => {
      const r = v(n);
      return (!r || typeof r != "object" || Array.isArray(r) || typeof r.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !["boolean", "number", "string", "enum"].includes(String(r.type))) && o("Invalid_request"), r.type === "enum" && !Array.isArray(r.choices) && o("Invalid_request"), r;
    });
    return l((n) => n.useSettingsSchema(t));
  },
  Settings: N({
    async all() {
      const e = await l((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    },
    async get(e) {
      const t = await l((r) => r.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
      const n = t;
      return Object.prototype.hasOwnProperty.call(n, e) ? n[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request");
      const n = v(t);
      return typeof n != "boolean" && typeof n != "number" && typeof n != "string" && o("Unsupported"), l((r) => r.updateSetting(e, n));
    }
  }),
  Network: N({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = Ve(e);
      return Bt(await l((n) => n.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const n = Ve(e), r = Mt(t);
      await Rt();
      const i = v(await l((a) => a.networkFetchStream(n)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && o("Invalid_request");
      const s = i.streamId;
      return le.set(s, r), N({
        streamId: s,
        async cancel() {
          le.delete(s), await l((a) => a.networkCancelStream(s));
        }
      });
    }
  }),
  UI: N({
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(e) {
      typeof e != "string" && o("Invalid_request"), await l((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, n) {
      const r = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(r)) && o("Invalid_request");
      const i = await l((a) => a.showToast(e, r)), s = v(i);
      return typeof s.key == "string" ? s.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return me("panel", e, t);
    },
    async setTree(e, t) {
      const n = ve(e);
      await Ce(n, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && o("Invalid_request"), me("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && o("Invalid_request"), me("popup", e, t);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(e, t) {
      (typeof e != "string" || typeof t != "boolean") && o("Invalid_request"), await l((n) => n.setSurfaceVisible(e, t));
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
      await l((n) => n.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const n = ve(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await l((r) => r.exportSurfacePng(n, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const n = ve(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await l((r) => r.exportSurfaceSvg(n, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return G("key", e);
    }
  }),
  App: N({
    navigate(e) {
      return l((t) => t.navigate(Ne(e)));
    },
    openInSidebar(e) {
      return l((t) => t.openInSidebar(Ne(e)));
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
      return fe("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return fe("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return fe("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return G("settings", e);
    },
    onThemeModeChanged(e) {
      return G("theme", e);
    },
    onGraphChanged(e) {
      return G("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return G("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = v(await l((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    }
  }),
  Commands: N({
    registerEditorCommand(e, t) {
      if (!ee) return Promise.reject(new F("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const n = v(e);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((i) => {
        const s = i.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && o("Invalid_request"), ($(n.key) > 64 || $(n.label) > 128) && o("Resource_limit");
      const r = { key: n.key, label: n.label };
      return l(
        (i) => i.registerEditorCommand(
          r,
          (s) => ue(s, async () => {
            const a = await t();
            return v(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: O });
Object.defineProperty(globalThis, "console", {
  value: N({
    log: (...e) => Y("info", e),
    info: (...e) => Y("info", e),
    warn: (...e) => Y("warn", e),
    error: (...e) => Y("error", e),
    debug: (...e) => Y("debug", e)
  })
});
async function nt() {
  for (; ; ) {
    for (; te.size; ) await Promise.allSettled([...te]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), te.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function ue(e, t) {
  J && o("Invalid_request"), J = e;
  try {
    const n = await t();
    return xe && (xe = !1, tt()), await nt(), n;
  } finally {
    try {
      for (; ae.length; ) {
        const n = ae.shift();
        await l((r) => r.log(n.level, n.text));
      }
      if (Q) {
        const n = Q;
        Q = 0, await l(
          (r) => r.log("warn", `${n} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      ae.length = 0, Ae = 0, Q = 0, J = null;
    }
  }
}
async function Qt(e) {
  if (ee && o("Invalid_request"), _e) return [];
  ee = !0;
  try {
    return await ue(e, async () => {
      ne = pt(await l((n) => n.getPluginInfo())), _e = !0;
      const t = [];
      for (const n of Ie.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const r = n.callback?.(ne);
            return n.resolve(), r;
          }).then(
            () => n.resolve(),
            (r) => {
              throw n.reject(r), r;
            }
          )
        );
      return await Promise.all(t), await nt(), [];
    });
  } catch (t) {
    for (const n of Ie.splice(0))
      n.reject(t);
    throw t;
  } finally {
    ee = !1;
  }
}
const We = 180, Le = 540, zt = 24, Ge = 1120, Xe = 680, ke = `[:find ?st ?su ?tt ?tu
  :where
  [?b :block/page ?sp]
  [?b :block/refs ?tp]
  [?sp :block/name ?sn]
  [?tp :block/name ?tn]
  [?sp :block/title ?st]
  [?sp :block/uuid ?su]
  [?tp :block/title ?tt]
  [?tp :block/uuid ?tu]`, we = "]", $t = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/, Nt = "#334155", Ye = "#60a5fa", Ht = "#38bdf8", Vt = "#a78bfa", Ft = "#fbbf24", Ke = "#e2e8f0", Wt = "#94a3b8", Ze = "#020617";
function Z(e) {
  return typeof e == "string" ? e : "";
}
function Lt(e, t = 28) {
  const n = Array.from(e);
  return n.length > t ? `${n.slice(0, t - 1).join("")}…` : e;
}
function Gt(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n += 1)
    t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
  return t >>> 0;
}
function Xt(e) {
  let t = e || 1;
  return () => (t = Math.imul(t ^ t >>> 15, t | 1), t ^= t + Math.imul(t ^ t >>> 7, t | 61), ((t ^ t >>> 14) >>> 0) / 4294967296);
}
function Yt(e, t) {
  return e < t ? `${e}->${t}` : `${t}->${e}`;
}
function Kt(e, t, n, r) {
  const i = e.length, s = Xt(Gt(e.join("|"))), a = 130 + Math.sqrt(i) * 18, f = /* @__PURE__ */ new Map(), A = new Float64Array(i), g = new Float64Array(i), m = new Float64Array(i), P = new Float64Array(i);
  e.forEach((C, x) => {
    f.set(C, x);
    const k = Math.PI * 2 * x / Math.max(1, i), j = (s() - 0.5) * 40;
    A[x] = C === r ? 0 : Math.cos(k) * (a + j), g[x] = C === r ? 0 : Math.sin(k) * (a + j);
  });
  const U = i <= 80 ? 120 : 80, T = f.get(r) ?? -1, R = 135;
  for (let C = 0; C < U; C += 1) {
    const x = 1 - C / U;
    for (let k = 0; k < i; k += 1)
      for (let j = k + 1; j < i; j += 1) {
        let d = A[k] - A[j], p = g[k] - g[j], c = d * d + p * p;
        c < 1 && (d = (s() - 0.5) * 2, p = (s() - 0.5) * 2, c = d * d + p * p + 0.01);
        const u = Math.sqrt(c), y = Math.min(8, 1650 / c) * x, w = d / u * y, _ = p / u * y;
        k !== T && (m[k] += w, P[k] += _), j !== T && (m[j] -= w, P[j] -= _);
      }
    for (const k of n) {
      const j = f.get(k.source), d = f.get(k.target);
      if (j === void 0 || d === void 0) continue;
      const p = A[d] - A[j], c = g[d] - g[j], u = Math.max(1, Math.sqrt(p * p + c * c)), y = (u - R) * 0.018 * x, w = p / u * y, _ = c / u * y;
      j !== T && (m[j] += w, P[j] += _), d !== T && (m[d] -= w, P[d] -= _);
    }
    for (let k = 0; k < i; k += 1)
      m[k] = (m[k] - A[k] * 6e-3 * x) * 0.78, P[k] = (P[k] - g[k] * 6e-3 * x) * 0.78, k === T ? (A[k] = 0, g[k] = 0, m[k] = 0, P[k] = 0) : (A[k] += Math.max(-18, Math.min(18, m[k])), g[k] += Math.max(-18, Math.min(18, P[k])));
  }
  return e.map((C, x) => ({
    id: C,
    title: C,
    degree: t[C] ?? 0,
    x: A[x],
    y: g[x],
    radius: 5 + Math.min(10, Math.sqrt(t[C] ?? 0) * 2.2)
  }));
}
function Zt(e, t, n, r, i, s) {
  const a = {}, f = {}, A = /* @__PURE__ */ new Map();
  for (const [d, p, c, u] of e) {
    if (!p || !u || p === u) continue;
    a[p] = d || p, a[u] = c || u;
    const y = Yt(p, u);
    A.has(y) || (A.set(y, { id: y, source: p, target: u }), f[p] = (f[p] ?? 0) + 1, f[u] = (f[u] ?? 0) + 1);
  }
  t && !a[t] && (a[t] = n, f[t] = f[t] ?? 0);
  const g = [...A.values()], m = /* @__PURE__ */ new Map();
  for (const d of g)
    m.has(d.source) || m.set(d.source, []), m.has(d.target) || m.set(d.target, []), m.get(d.source).push(d.target), m.get(d.target).push(d.source);
  let P = /* @__PURE__ */ new Set();
  if (r === "local") {
    P.add(t);
    let d = [t];
    for (let p = 0; p < i; p += 1) {
      const c = [];
      for (const u of d)
        for (const y of m.get(u) ?? [])
          P.has(y) || (P.add(y), c.push(y));
      d = c;
    }
  } else
    for (const d of Object.keys(a)) P.add(d);
  const U = s.trim().toLowerCase();
  if (U) {
    const d = /* @__PURE__ */ new Set();
    for (const p of P)
      if ((a[p] ?? "").toLowerCase().includes(U)) {
        d.add(p);
        for (const c of m.get(p) ?? []) d.add(c);
      }
    P = d;
  }
  const T = P.size;
  let R = [...P];
  R.length > We && (R.sort((d, p) => d === t ? -1 : p === t ? 1 : (f[p] ?? 0) - (f[d] ?? 0) || (a[d] ?? "").localeCompare(a[p] ?? "")), R = R.slice(0, We));
  const C = new Set(R);
  let x = g.filter((d) => C.has(d.source) && C.has(d.target));
  const k = x.length;
  if (x.length > Le) {
    const d = /* @__PURE__ */ new Map();
    x.forEach((p, c) => {
      d.set(p.id, (f[p.source] ?? 0) + (f[p.target] ?? 0) - c * 1e-4);
    }), x.sort((p, c) => (d.get(c.id) ?? 0) - (d.get(p.id) ?? 0)), x = x.slice(0, Le);
  }
  const j = Kt(R, f, x, t);
  for (const d of j) d.title = a[d.id] ?? d.id;
  return {
    nodes: j,
    edges: x,
    centerId: t,
    totalNodes: T,
    totalEdges: k,
    truncated: T > j.length || k > x.length,
    mode: r,
    depth: i,
    query: s
  };
}
O.ready(async () => {
  const e = O.state(null), t = O.state(!1), n = O.state(""), r = O.state("local"), i = O.state(1), s = O.state(""), a = O.state(null), f = O.state(1), A = O.state(0), g = { offsetX: 180, offsetY: 80, scale: 1 };
  let m = null;
  function P(c) {
    return (Array.isArray(c) ? c : []).filter(
      (u) => Array.isArray(u) && u.length >= 4 && u.every((y) => typeof y == "string")
    );
  }
  function U(c) {
    const u = [...new Set(c.filter((w) => $t.test(w)))];
    if (!u.length) return null;
    const y = u.map((w) => `#uuid "${w}"`).join(" ");
    return `${ke}
      (or-join [?su ?tu]
        [(contains? #{${y}} ?su)]
        [(contains? #{${y}} ?tu)])${we}`;
  }
  async function T(c) {
    return P(await O.DB.q(c));
  }
  async function R(c, u) {
    const y = U([c]);
    if (!y) return T(`${ke}${we}`);
    const w = await T(y);
    if (u === 1) return w;
    const _ = /* @__PURE__ */ new Set([c]);
    for (const M of w)
      _.add(M[1]), _.add(M[3]);
    const q = U([..._]);
    return q ? T(q) : w;
  }
  async function C() {
    if (!t.value) {
      t.value = !0, n.value = "";
      try {
        let c = await O.Editor.getCurrentPage();
        const u = c?.page?.id;
        u != null && (c = await O.Editor.getPage(u));
        const y = Z(c?.uuid) || Z(c?.name) || Z(c?.title), w = Z(c?.title) || Z(c?.originalName) || Z(c?.name) || "Current page", _ = r.value === "global" ? await T(`${ke}${we}`) : await R(y, i.value), q = y || _[0]?.[1] || "";
        e.value = Zt(_, q, w, r.value, i.value, s.value), x(!1);
      } catch (c) {
        n.value = c instanceof Error ? c.message : String(c);
      } finally {
        t.value = !1;
      }
    }
  }
  function x(c = !0) {
    const u = e.value;
    if (!u || u.nodes.length === 0) return;
    let y = 1 / 0, w = -1 / 0, _ = 1 / 0, q = -1 / 0;
    for (const X of u.nodes)
      y = Math.min(y, X.x), w = Math.max(w, X.x), _ = Math.min(_, X.y), q = Math.max(q, X.y);
    const M = Math.max(120, w - y + 180), V = Math.max(120, q - _ + 140), H = Math.max(0.25, Math.min(1.8, Math.min(Ge / M, Xe / V)));
    g.scale = H, g.offsetX = 70 + (Ge - M * H) / 2 - y * H, g.offsetY = 70 + (Xe - V * H) / 2 - _ * H, f.value = g.scale >= 1.15 ? 2 : g.scale >= 0.7 ? 1 : 0, c && (A.value += 1);
  }
  function k(c, u) {
    const y = e.value;
    if (!y) return null;
    let w = null, _ = 1 / 0;
    for (const q of y.nodes) {
      const M = Math.hypot(q.x - c, q.y - u), V = Math.max(12, q.radius + 5);
      M <= V && M < _ && (w = q, _ = M);
    }
    return w;
  }
  function j(c) {
    const u = c;
    if (!u || typeof u.x != "number" || typeof u.y != "number") return;
    const y = k(u.x, u.y);
    if (u.type === "down") {
      m = { x: u.x, y: u.y, id: y?.id ?? null };
      return;
    }
    if (u.type === "move") {
      const w = y?.id ?? null;
      a.value !== w && (a.value = w);
      return;
    }
    if (u.type === "up" && m) {
      const w = Math.hypot(u.x - m.x, u.y - m.y), _ = y?.id ?? null, q = m.id;
      m = null, w < 7 && _ && _ === q && O.UI.setPopupVisible("main", !1).then(
        () => O.App.navigate({ kind: "page", uuid: _ })
      );
    }
  }
  function d(c) {
    const u = c;
    if (!u || typeof u.deltaY != "number") return;
    const y = g.scale, w = Math.min(3.2, Math.max(0.25, y * Math.exp(u.deltaY * 15e-4)));
    if (Math.abs(w - y) < 1e-4) return;
    const _ = typeof u.x == "number" ? u.x : 0, q = typeof u.y == "number" ? u.y : 0, M = g.offsetX + _ * y, V = g.offsetY + q * y;
    g.scale = w, g.offsetX = M - _ * w, g.offsetY = V - q * w;
    const H = w >= 1.15 ? 2 : w >= 0.7 ? 1 : 0;
    f.value !== H ? f.value = H : A.value += 1;
  }
  await O.UI.popup({ key: "main", title: "Graph View", width: 1, height: 1, chrome: "frameless" }, () => {
    A.value;
    const c = e.value, u = [], y = /* @__PURE__ */ new Map();
    if (c) {
      for (const b of c.edges)
        y.has(b.source) || y.set(b.source, /* @__PURE__ */ new Set()), y.has(b.target) || y.set(b.target, /* @__PURE__ */ new Set()), y.get(b.source).add(b.target), y.get(b.target).add(b.source);
      const _ = new Map(c.nodes.map((b) => [b.id, b])), q = [], M = [];
      let V = 0;
      const H = (b, D, z, K) => {
        b.length && (u.push(E.path({
          key: `${K}-batch-${V}`,
          x: 0,
          y: 0,
          commands: [...b],
          stroke: D,
          strokeWidth: z
        })), b.length = 0, V += 1);
      }, X = () => H(q, Nt, 1, "edge"), Ee = () => H(M, Ye, 2, "active-edge"), W = a.value, Te = W ? y.get(W) ?? /* @__PURE__ */ new Set() : /* @__PURE__ */ new Set(), rt = f.value >= 2;
      for (const b of c.edges) {
        const D = _.get(b.source), z = _.get(b.target);
        if (!D || !z) continue;
        W !== null && (b.source === W || b.target === W) ? (M.push(
          { type: "move", x: D.x, y: D.y },
          { type: "line", x: z.x, y: z.y }
        ), M.length >= 240 && Ee()) : (q.push(
          { type: "move", x: D.x, y: D.y },
          { type: "line", x: z.x, y: z.y }
        ), q.length >= 240 && X());
      }
      X(), Ee();
      const ot = Te.size <= zt;
      for (const b of c.nodes) {
        const D = b.id === c.centerId, z = b.id === W, K = W !== null && Te.has(b.id), it = W !== null && !z && !K, st = rt || D || z || K && ot || b.degree >= 5, at = D ? Ft : z ? Ye : K ? Vt : Ht, ct = it ? "#475569" : Ke, pe = Math.max(2, Math.round(b.radius * 2));
        if (u.push(E.positioned({
          key: `node-${b.id}`,
          x: b.x - pe / 2,
          y: b.y - pe / 2,
          child: E.circle({
            diameter: pe,
            fill: at,
            stroke: z ? "#f8fafc" : "#0f172a",
            strokeWidth: z ? 2 : 1
          })
        })), st) {
          const Be = Lt(b.title), Me = Math.max(24, Array.from(Be).length * 7), Ue = c.nodes.find((ut) => ut.id === c.centerId), lt = Ue ? b.x < Ue.x : !1;
          u.push(E.positioned({
            key: `label-${b.id}`,
            x: D ? b.x - Me / 2 : lt ? b.x - b.radius - 8 - Me : b.x + b.radius + 8,
            y: D ? b.y + b.radius + 8 : b.y - 9,
            child: E.text({ content: Be, size: D ? 14 : 12, weight: D || z ? 700 : 500, color: ct, lineHeight: 16 })
          }));
        }
      }
    }
    const w = E.column({ gap: 8, padding: 12, background: "#020617" }, [
      E.row({ gap: 8, cross: "center", flexWrap: !0 }, [
        E.text({ content: "Graph View", size: 18, weight: 700, color: Ke, lineHeight: 24 }),
        E.button({
          label: r.value === "local" ? "Neighborhood" : "Global ranked",
          variant: "outline",
          onPress: () => {
            r.value = r.value === "local" ? "global" : "local", C();
          }
        }),
        E.button({
          label: `Depth ${i.value}`,
          variant: "outline",
          onPress: () => {
            i.value = i.value === 1 ? 2 : 1, r.value === "local" && C();
          }
        }),
        E.input({
          value: s.value,
          placeholder: "Filter titles…",
          onChange: (_) => {
            s.value = String(_?.value ?? "");
          },
          onSubmit: () => void C()
        }),
        E.button({ label: t.value ? "Loading…" : "Apply", variant: "primary", onPress: () => void C() }),
        E.button({ label: "Fit", variant: "outline", onPress: () => x() }),
        E.button({ label: "Close", variant: "outline", onPress: () => void O.UI.setPopupVisible("main", !1) })
      ]),
      E.text({
        content: n.value || (c ? `${c.nodes.length}/${c.totalNodes} nodes · ${c.edges.length}/${c.totalEdges} links${c.truncated ? " · ranked cap applied" : ""} · click a node to open it` : t.value ? "Loading graph relationships…" : "Open from a page to explore its local graph."),
        size: 12,
        color: n.value ? "#fca5a5" : Wt,
        lineHeight: 16
      })
    ]);
    return !c || c.nodes.length === 0 ? E.overlay([
      E.column({ background: Ze, heightViewport: 1 }, []),
      E.align({ alignment: "top-leading", child: w })
    ]) : E.overlay([
      E.canvas({
        children: u,
        background: Ze,
        offsetX: g.offsetX,
        offsetY: g.offsetY,
        scale: g.scale,
        panEnabled: !0,
        onPointer: j,
        onWheel: d,
        onViewport: (_) => {
          const q = _;
          !q || typeof q.offsetX != "number" || (g.offsetX = q.offsetX, g.offsetY = q.offsetY ?? g.offsetY, g.scale = q.scale ?? g.scale);
        }
      }),
      E.align({ alignment: "top-leading", child: w })
    ]);
  });
  async function p() {
    await O.UI.setPopupVisible("main", !0), await C();
  }
  await O.App.registerToolbarItem(
    { key: "graph-view", label: "Open graph view", icon: "hierarchy" },
    p
  ), await O.App.registerShortcut(
    { key: "graph-view-open", label: "Open graph view", binding: "ctrl+alt+g" },
    p
  ), await O.App.registerCommandPalette(
    { key: "graph-view-palette", label: "Graph View: open graph explorer" },
    p
  ), O.App.onGraphChanged(() => {
    e.value && C();
  });
});
export {
  Qt as run
};
