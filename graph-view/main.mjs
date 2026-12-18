const je = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class N extends Error {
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
  throw new N(e);
}
function R(e) {
  let t = 0;
  for (const r of e) {
    const n = r.codePointAt(0);
    n >= 55296 && n <= 57343 && o("Invalid_request"), t += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return t;
}
function m(e) {
  let t = 0, r = 0;
  const n = /* @__PURE__ */ new Set();
  function i(a) {
    const d = R(a);
    return r += d, (d > 32768 || r > 65536) && o("Resource_limit"), a;
  }
  function s(a, d) {
    if ((++t > 4096 || d > 16 || (r += 16) > 65536) && o("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return i(a);
    if (typeof a == "number")
      return Number.isFinite(a) || o("Invalid_request"), a;
    (typeof a != "object" || n.has(a)) && o("Invalid_request");
    const I = Array.isArray(a), g = Object.getPrototypeOf(a);
    (I ? g !== Array.prototype : g !== Object.prototype && g !== null) && o("Invalid_request"), n.add(a);
    try {
      const v = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(v).some((E) => typeof E != "string") && o("Invalid_request"), I)
        return a.length > 4096 && o("Resource_limit"), Object.keys(v).length !== a.length + 1 && o("Invalid_request"), Array.from({ length: a.length }, (E, T) => {
          const M = v[String(T)];
          return (!M || !("value" in M)) && o("Invalid_request"), s(M.value, d + 1);
        });
      const _ = /* @__PURE__ */ Object.create(null);
      for (const E of Object.keys(v)) {
        const T = v[E];
        "value" in T || o("Invalid_request"), T.value !== void 0 && (_[i(E)] = s(T.value, d + 1));
      }
      return _;
    } finally {
      n.delete(a);
    }
  }
  return s(e, 0);
}
function b(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && o("Invalid_request"), e;
  if (typeof e == "string")
    return m(e), e.length || o("Invalid_request"), e;
  const t = m(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && o("Invalid_request"), { uuid: t.uuid };
}
function Oe(e) {
  if (e === void 0) return !1;
  const t = m(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function rt(e) {
  typeof e != "string" && o("Invalid_request"), m(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || o("Invalid_request"), t;
}
function D(e) {
  return new Proxy(Object.freeze(e), {
    get(t, r, n) {
      if (r !== "then")
        return typeof r == "string" && !Object.prototype.hasOwnProperty.call(t, r) && o("Unsupported"), Reflect.get(t, r, n);
    }
  });
}
function Ve(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function de(e) {
  const t = m(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema"].includes(r) && o("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && o("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(r) || typeof n != "boolean") && o("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && o("Invalid_request"), t;
}
function ee(e, t = !1) {
  const r = m(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && o("Resource_limit");
  for (const [i, s] of n)
    Q(i), s === null ? t || o("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && o("Unsupported");
  return Object.fromEntries(n);
}
function nt(e) {
  const t = m(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && o("Invalid_request"), r === "keepUUID" && n && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function ot(e) {
  const t = m(e);
  let r = 0, n = 0;
  const i = (s) => {
    ++r > 32 && o("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
    for (const d of Object.keys(s))
      (d === "uuid" || d === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(d) || o("Invalid_request");
    typeof s.content != "string" && o("Invalid_request");
    const a = ee(
      "properties" in s ? s.properties : {}
    );
    return n += Object.keys(a).length, n > 32 && o("Resource_limit"), "children" in s && !Array.isArray(s.children) && o("Invalid_request"), {
      content: $(s.content),
      properties: a,
      children: Array.isArray(s.children) ? s.children.map(i) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(i);
}
function Se(e) {
  const t = m(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && o("Invalid_request"), ee("properties" in t ? t.properties : {});
}
function Q(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && o("Invalid_request"), R(e) > 64 && o("Resource_limit"), e;
}
function $(e) {
  return typeof e != "string" && o("Invalid_request"), m(e);
}
function it(e, t, r = !1) {
  if (e === void 0) return;
  const n = m(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  for (const [i, s] of Object.entries(n))
    t.includes(i) || o("Invalid_request"), r && typeof s != "boolean" && o("Invalid_request"), (!r || s !== !1) && o("Unsupported");
}
function st(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > je.length || t.some((r) => !je.includes(r)) || new Set(t).size !== t.length) && o("Invalid_request"), D({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let G = null, K = null, he = !1, X = !1;
const Y = /* @__PURE__ */ new Set(), pe = [], te = [];
let be = 0;
function we(e) {
  return Y.add(e), Promise.prototype.then.call(
    e,
    () => Y.delete(e),
    () => Y.delete(e)
  ), e;
}
class at extends Promise {
  then(t, r) {
    return we(super.then(t, r));
  }
}
function u(e) {
  if (!G) return Promise.reject(new N("Invalid_request"));
  const t = e(G).catch((r) => {
    throw typeof r == "string" && tt.has(r) ? new N(r) : r;
  });
  return we(t);
}
function ct(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new N("Unsupported")) : he ? e === void 0 ? Promise.resolve() : Promise.reject(new N("Unsupported")) : new at(
    (t, r) => pe.push({ callback: e, resolve: t, reject: r })
  );
}
const lt = 32, ut = 8192, ft = 2048;
let F = 0;
function dt(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(m(e));
  } catch (t) {
    if (t instanceof N) return `<${t.code}>`;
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
function V(e, t) {
  if (te.length >= lt) {
    F++;
    return;
  }
  const r = yt(
    t.map(dt).join(" "),
    ft
  ), n = R(r);
  if (be + n > ut) {
    F++;
    return;
  }
  be += n, te.push({ level: e, text: r });
}
function Ce(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const r = m({ query: e, inputs: t });
  return u(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function gt(e) {
  const t = m(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const r of Object.keys(t)) r !== "text" && o("Unsupported");
  return u((r) => r.querySimple(t));
}
const _e = /* @__PURE__ */ new Map(), ue = /* @__PURE__ */ new Map(), ce = /* @__PURE__ */ new Map();
function ht(e) {
  let t = "";
  for (const r of e) t += `${r.length}:${r}`;
  return t;
}
function pt(e) {
  return u(
    (t) => t.allocateCallback(
      (r, n) => oe(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function bt(e, t, r) {
  const n = ht(e);
  r.set(n, t);
  let i = ue.get(n);
  return i || (i = pt((s) => {
    const a = _e.get(n);
    if (a) return a(s);
  }), ue.set(n, i)), i;
}
function We(e) {
  _e.delete(e);
  const t = ue.get(e);
  return t ? (ue.delete(e), t) : null;
}
function Le(e) {
  e.length !== 0 && Promise.all(e).then((t) => u((r) => r.releaseCallbacks(t))).catch(
    (t) => V("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function mt(e, t) {
  const r = ce.get(e), n = [];
  for (const i of t.keys())
    if (!r || !r.has(i)) {
      const s = We(i);
      s && n.push(s);
    }
  Le(n);
}
function vt(e, t) {
  const r = [];
  for (const n of [...ce.get(e) ?? []])
    if (!t.has(n)) {
      const i = We(n);
      i && r.push(i);
    }
  for (const [n, i] of t) _e.set(n, i);
  t.size === 0 ? ce.delete(e) : ce.set(e, new Set(t.keys())), Le(r);
}
async function le(e, t, r, n) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && re.has(e))
    return await le(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await bt(r, e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return R(e) > 65536 && o("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || o("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && o("Resource_limit");
    const i = [];
    for (let s = 0; s < e.length; s++)
      i.push(await le(e[s], t + 1, [...r, String(s)], n));
    return i;
  }
  if (typeof e == "object") {
    const i = Object.getPrototypeOf(e);
    i !== Object.prototype && i !== null && o("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e)) {
      R(a) > 128 && o("Resource_limit");
      const d = e[a];
      d !== void 0 && (s[a] = await le(d, t + 1, [...r, a], n));
    }
    return s;
  }
  o("Invalid_request");
}
const Ie = /* @__PURE__ */ new Map();
let me = !1, ve = !1, ke = !1;
function Fe() {
  if (Ie.size !== 0) {
    if (!G) {
      ke = !0;
      return;
    }
    ve = !0, !me && (me = !0, we(Promise.resolve().then(kt)));
  }
}
async function Ae(e, t) {
  const r = /* @__PURE__ */ new Map();
  try {
    const n = await le(await t(), 0, [e], r);
    await u((i) => i.setUiTree(e, n)), vt(e, r);
  } catch (n) {
    throw mt(e, r), n;
  }
}
async function kt() {
  for (; ve; ) {
    ve = !1;
    for (const [e, t] of Ie)
      try {
        await Ae(e, t);
      } catch (r) {
        V("error", [r instanceof Error ? r : String(r)]);
      }
  }
  me = !1;
}
const re = /* @__PURE__ */ new WeakSet();
function wt(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, Fe());
    }
  };
  return re.add(r), r;
}
function ye(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), R(e) > 64 && o("Resource_limit"), e;
}
function P(e, t) {
  for (const r of Object.keys(e))
    t.includes(r) || o("Invalid_request");
}
function w(e, t) {
  return Object.freeze({ type: e, ...t });
}
const j = D({
  text(e) {
    return typeof e == "string" ? w("text", { content: e }) : (P(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), w("text", e));
  },
  button(e) {
    return P(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && o("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && o("Invalid_request"), w("button", e);
  },
  input(e) {
    return P(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && o("Invalid_request"), w("text-input", e);
  },
  checkbox(e) {
    return P(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && o("Invalid_request"), w("checkbox", e);
  },
  link(e) {
    return P(e, ["label", "url"]), w("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? w("column", { children: e }) : (P(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), w("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? w("row", { children: e }) : (P(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !re.has(e.flexWrap) && o("Invalid_request"), w("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return w("grid", { columns: 1, children: e });
    P(e, ["columns", "gap", "padding", "children"]);
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && re.has(r)) && o("Invalid_request"), w("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return P(e, ["diameter", "fill", "stroke", "strokeWidth"]), w("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return P(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && o("Invalid_request"), w("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? w("overlay", { children: e }) : (P(e, ["alignment", "children"]), w("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return P(e, ["alignment", "child"]), w("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return P(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && o("Invalid_request"), w("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && re.has(t)) && o("Invalid_request"), w("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
  },
  divider() {
    return w("divider", {});
  },
  spacer(e) {
    return w("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return w("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? w("canvas", { children: e }) : (P(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && o("Invalid_request"), w("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return P(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && o("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return P(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return P(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), w("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return P(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && o("Invalid_request"), w("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return P(e, ["tex", "display", "color", "fontSize"]), w("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? w("rich-text", { runs: e }) : (P(e, ["runs"]), w("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return P(e, ["key", "group", "child"]), w("drop-target", e);
  },
  dragSource(e) {
    P(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && o("Invalid_request");
    return w("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return P(e, ["uuid", "editable"]), w("block", e);
  }
});
function se(e, t, r) {
  if (!X) return Promise.reject(new N("Unsupported"));
  typeof r != "function" && o("Invalid_request");
  const n = m(t);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && o("Invalid_request"), e === "shortcut" && typeof n.binding != "string" && o("Invalid_request");
  const i = {
    kind: e,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (i.icon = n.icon), typeof n.text == "string" && n.text.length > 0 && n.text.length <= 8 && (i.text = n.text), n.flip === !0 && (i.flip = !0), typeof n.binding == "string" && (i.binding = n.binding), u(
    (s) => s.registerChrome(
      m(i),
      (a, d) => oe(a, async () => (await r(d), []))
    )
  );
}
function Be(e) {
  const t = m(e);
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
const J = {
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
function H(e, t) {
  return typeof t != "function" && o("Invalid_request"), J[e].push(t), Te[e] ? Promise.resolve() : u(
    (r) => r.subscribeEvent(
      e,
      (n, i) => oe(n, async () => {
        const s = m(i);
        for (const a of J[e]) await a(s);
        return [];
      })
    )
  ).then(
    () => {
      Te[e] = !0;
    },
    (r) => {
      const n = J[e].indexOf(t);
      throw n >= 0 && J[e].splice(n, 1), r;
    }
  );
}
const _t = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], It = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function Ee(e) {
  const t = m(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t;
  for (const d of Object.keys(r))
    ["url", "method", "headers", "body"].includes(d) || o("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && o("Invalid_request"), R(r.url) > 2048 && o("Resource_limit");
  const i = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  _t.includes(i) || o("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && o("Invalid_request");
    const d = Object.entries(r.headers);
    d.length > 32 && o("Resource_limit");
    const I = /* @__PURE__ */ new Set();
    for (const [g, v] of d) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(g) || R(g) > 64 || typeof v != "string" || /[\u0000-\u001f\u007f]/.test(v)) && o("Invalid_request"), R(v) > 2048 && o("Resource_limit");
      const _ = g.toLowerCase();
      (It.has(_) || I.has(_)) && o("Invalid_request"), I.add(_), s[g] = v;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && o("Invalid_request"), R(r.body) > 24 * 1024 && o("Resource_limit"));
  const a = { url: r.url, method: i, headers: s };
  return typeof r.body == "string" && (a.body = r.body), m(a);
}
function At(e) {
  const t = m(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && o("Invalid_request"), D({
    status: r.status,
    headers: Ve(r.headers),
    body: r.body
  });
}
const ne = /* @__PURE__ */ new Map();
let Z = null;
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
async function xt(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = ne.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Ve(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (ne.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (ne.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function Pt() {
  if (!Z) {
    const e = H(
      "network",
      (t) => xt(t)
    );
    Z = e, e.catch(() => {
      Z === e && (Z = null);
    });
  }
  return Z;
}
function jt(e, t) {
  const r = m(t), n = ["key", "title", "width", "height", "chrome"];
  (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => !n.includes(s)) || typeof r.key != "string" || typeof r.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.title.length || r.width !== void 0 && (typeof r.width != "number" || r.width <= 0 || r.width > 1) || r.height !== void 0 && (typeof r.height != "number" || r.height <= 0 || r.height > 1) || r.chrome !== void 0 && r.chrome !== "framed" && r.chrome !== "frameless") && o("Invalid_request"), (R(r.key) > 64 || R(r.title) > 128) && o("Resource_limit");
  const i = { key: r.key, title: r.title, kind: e };
  return typeof r.width == "number" && (i.width = r.width), typeof r.height == "number" && (i.height = r.height), typeof r.chrome == "string" && (i.chrome = r.chrome), i;
}
async function ge(e, t, r) {
  r !== void 0 && typeof r != "function" && o("Invalid_request");
  const n = jt(e, t), i = n.key;
  await u((s) => s.registerSurface(n)), r !== void 0 && (await Ae(i, r), Ie.set(i, r));
}
function S(e, ...t) {
  const r = m([e, ...t]);
  return u((n) => n.graphSchema(r));
}
const ae = /* @__PURE__ */ new Set();
function Me(e) {
  typeof e != "function" && o("Invalid_request"), (!K?.grantedCapabilities.includes("graph_read") || !K.grantedCapabilities.includes("db_query")) && o("Permission_denied"), J.db.length || H("db", async (r) => {
    for (const n of [...ae])
      ae.has(n) && await n(r);
  });
  const t = (r) => e(r);
  return ae.add(t), () => {
    ae.delete(t);
  };
}
const O = D({
  ready: ct,
  get baseInfo() {
    return K || o("Invalid_request"), K;
  },
  Editor: D({
    getAllTags: () => S("getAllTags"),
    getAllProperties: () => S("getAllProperties"),
    getTagsByName: (e) => S("getTagsByName", e),
    getTag: (e) => S("getTag", b(e)),
    getTagObjects: (e) => S("getTagObjects", b(e)),
    getProperty: (e) => S("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: r, ...n } = t;
      if (r === void 0)
        return S("createTag", e, n);
      const i = m(r);
      Array.isArray(i) || o("Invalid_request"), i.length > 32 && o("Resource_limit");
      for (const s of i)
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Q(s.name);
      return S("createTagWithProperties", e, n, i);
    },
    upsertProperty(e, t = {}, r = {}) {
      return S("upsertProperty", e, t, r);
    },
    removeProperty: (e) => S("removeProperty", e),
    addBlockTag(e, t) {
      return S("addBlockTag", b(e), b(t));
    },
    removeBlockTag(e, t) {
      return S("removeBlockTag", b(e), b(t));
    },
    addTagProperty(e, t) {
      return S("addTagProperty", b(e), b(t));
    },
    removeTagProperty(e, t) {
      return S("removeTagProperty", b(e), b(t));
    },
    addTagExtends(e, t) {
      return S("addTagExtends", b(e), b(t));
    },
    removeTagExtends(e, t) {
      return S("removeTagExtends", b(e), b(t));
    },
    setPropertyNodeTags(e, t) {
      return S("setPropertyNodeTags", b(e), t);
    },
    addPropertyValueChoices(e, t) {
      return S("addPropertyValueChoices", b(e), t.map(b));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return H("macro-render", e);
    },
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(e) {
      (e === null || typeof e != "object") && o("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await u((r) => r.setBulletThreading(t));
    },
    insertBatchBlock(e, t, r = {}) {
      const n = b(e), i = ot(t), s = nt(r);
      return u((a) => a.insertBatchBlock(n, i, s));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = b(e), i = $(t), s = Se(r);
      return u(
        (a) => a.insertPageBlock(n, i, "prepend", s)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = b(e), i = $(t), s = Se(r);
      return u(
        (a) => a.insertPageBlock(n, i, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const r = b(e), n = ee(t, !0);
      return u((i) => i.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = b(e), n = ee(t);
      return u((i) => i.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = b(e), i = $(t), s = m(r);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      const { properties: a = {}, ...d } = s, I = ee(a), g = de(d);
      return u(
        (v) => v.createBlockWithProperties(n, i, g, I)
      );
    },
    getCurrentPageBlocksTree() {
      return u((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return u((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = b(e), n = rt(t);
      return u((i) => i.getBlockProperty(r, n));
    },
    getPageProperties(e) {
      const t = b(e);
      return u((r) => r.getPageProperties(t));
    },
    getTodayPage() {
      return u((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && o("Unsupported"), u((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = b(e);
      return u((r) => r.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = b(e);
      return u((r) => r.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = b(e);
      return u((r) => r.removeBlock(t));
    },
    moveBlock(e, t, r = {}) {
      const n = b(e), i = b(t), s = m(r);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([a, d]) => !["before", "children"].includes(a) || typeof d != "boolean"
      ) || s.before && s.children) && o("Invalid_request"), u((a) => a.moveBlock(n, i, s));
    },
    createPage(e, t, r = {}) {
      const n = $(e), i = m(r);
      if (n.trim() || o("Invalid_request"), t !== void 0) {
        const s = m(t);
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Object.keys(s).length && o("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const [s, a] of Object.entries(i))
        s === "customUUID" ? (typeof a != "string" && o("Invalid_request"), de({ customUUID: a })) : s === "redirect" ? a !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(s) ? o("Unsupported") : o("Invalid_request");
      return u((s) => s.createPage(n, i));
    },
    renamePage(e, t) {
      const r = b(e), n = $(t);
      return n.trim() || o("Invalid_request"), u((i) => i.renamePage(r, n));
    },
    deletePage(e) {
      const t = b(e);
      return u((r) => r.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = b(e);
      return u((r) => r.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = b(e);
      return u((r) => r.getSiblingBlock("next", t));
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
      const r = Oe(t), n = b(e);
      return u(
        (i) => r ? i.getBlockTree(n) : i.getBlock(n)
      );
    },
    getPage(e, t) {
      Oe(t) && o("Unsupported");
      const r = b(e);
      return u((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = b(e);
      return u((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = b(e), i = $(t), s = de(r);
      return u((a) => a.insertBlock(n, i, s));
    },
    updateBlock(e, t, r = {}) {
      const n = b(e), i = $(t), s = m(r);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      for (const d of Object.keys(s))
        d === "schema" && o("Unsupported"), d !== "properties" && o("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && o("Invalid_request"), Object.keys(a).length > 32 && o("Resource_limit");
      for (const [d, I] of Object.entries(a))
        Q(d), I !== null && !["string", "number", "boolean"].includes(typeof I) && o("Unsupported");
      return u(
        (d) => d.updateBlock(
          n,
          i,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const i = b(e), s = Q(t), a = m(r);
      if (a === null && o("Invalid_request"), Array.isArray(a) || n?.reset || n?.entityId) {
        const d = m(n ?? {});
        for (const [I, g] of Object.entries(d))
          (!["reset", "entityId"].includes(I) || typeof g != "boolean") && o("Invalid_request");
        return S(
          "assignProperty",
          i,
          s,
          Array.isArray(a) ? a : [a],
          d.reset ?? !1,
          d.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && o("Unsupported"), it(n, ["reset", "entityId"], !0), u((d) => d.upsertBlockProperty(i, s, a));
    },
    removeBlockProperty(e, t) {
      const r = b(e), n = Q(t);
      return u((i) => i.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = b(e);
      return u((r) => r.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return se("block-context-menu", e, t);
    }
  }),
  DB: D({
    onChanged: Me,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), Me(({ blocks: r, txData: n, txMeta: i }) => {
        const s = r.find((a) => a.uuid === e);
        if (s) return t(s, n, i);
      });
    },
    q: Ce,
    datascriptQuery: Ce,
    querySimple: gt
  }),
  state: wt,
  ui: j,
  useSettingsSchema(e) {
    if (!X) return Promise.reject(new N("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((r) => {
      const n = m(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && o("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && o("Invalid_request"), n;
    });
    return u((r) => r.useSettingsSchema(t));
  },
  Settings: D({
    async all() {
      const e = await u((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    },
    async get(e) {
      const t = await u((n) => n.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
      const r = t;
      return Object.prototype.hasOwnProperty.call(r, e) ? r[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request");
      const r = m(t);
      return typeof r != "boolean" && typeof r != "number" && typeof r != "string" && o("Unsupported"), u((n) => n.updateSetting(e, r));
    }
  }),
  Network: D({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = Ee(e);
      return At(await u((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = Ee(e), n = qt(t);
      await Pt();
      const i = m(await u((a) => a.networkFetchStream(r)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && o("Invalid_request");
      const s = i.streamId;
      return ne.set(s, n), D({
        streamId: s,
        async cancel() {
          ne.delete(s), await u((a) => a.networkCancelStream(s));
        }
      });
    }
  }),
  UI: D({
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(e) {
      typeof e != "string" && o("Invalid_request"), await u((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, r) {
      const n = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(n)) && o("Invalid_request");
      const i = await u((a) => a.showToast(e, n)), s = m(i);
      return typeof s.key == "string" ? s.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return ge("panel", e, t);
    },
    async setTree(e, t) {
      const r = ye(e);
      await Ae(r, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && o("Invalid_request"), ge("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && o("Invalid_request"), ge("popup", e, t);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(e, t) {
      (typeof e != "string" || typeof t != "boolean") && o("Invalid_request"), await u((r) => r.setSurfaceVisible(e, t));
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
      await u((r) => r.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const r = ye(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await u((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = ye(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await u((n) => n.exportSurfaceSvg(r, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return H("key", e);
    }
  }),
  App: D({
    navigate(e) {
      return u((t) => t.navigate(Be(e)));
    },
    openInSidebar(e) {
      return u((t) => t.openInSidebar(Be(e)));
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
      return se("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return se("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return se("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return H("settings", e);
    },
    onThemeModeChanged(e) {
      return H("theme", e);
    },
    onGraphChanged(e) {
      return H("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return H("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = m(await u((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    }
  }),
  Commands: D({
    registerEditorCommand(e, t) {
      if (!X) return Promise.reject(new N("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const r = m(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((i) => {
        const s = i.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && o("Invalid_request"), (R(r.key) > 64 || R(r.label) > 128) && o("Resource_limit");
      const n = { key: r.key, label: r.label };
      return u(
        (i) => i.registerEditorCommand(
          n,
          (s) => oe(s, async () => {
            const a = await t();
            return m(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: O });
Object.defineProperty(globalThis, "console", {
  value: D({
    log: (...e) => V("info", e),
    info: (...e) => V("info", e),
    warn: (...e) => V("warn", e),
    error: (...e) => V("error", e),
    debug: (...e) => V("debug", e)
  })
});
async function Ge() {
  for (; ; ) {
    for (; Y.size; ) await Promise.allSettled([...Y]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), Y.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function oe(e, t) {
  G && o("Invalid_request"), G = e;
  try {
    const r = await t();
    return ke && (ke = !1, Fe()), await Ge(), r;
  } finally {
    try {
      for (; te.length; ) {
        const r = te.shift();
        await u((n) => n.log(r.level, r.text));
      }
      if (F) {
        const r = F;
        F = 0, await u(
          (n) => n.log("warn", `${r} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      te.length = 0, be = 0, F = 0, G = null;
    }
  }
}
async function Nt(e) {
  if (X && o("Invalid_request"), he) return [];
  X = !0;
  try {
    return await oe(e, async () => {
      K = st(await u((r) => r.getPluginInfo())), he = !0;
      const t = [];
      for (const r of pe.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const n = r.callback?.(K);
            return r.resolve(), n;
          }).then(
            () => r.resolve(),
            (n) => {
              throw r.reject(n), n;
            }
          )
        );
      return await Promise.all(t), await Ge(), [];
    });
  } catch (t) {
    for (const r of pe.splice(0))
      r.reject(t);
    throw t;
  } finally {
    X = !1;
  }
}
const Ue = 180, Re = 540, De = 1120, ze = 680, Ot = "#334155", Ne = "#60a5fa", St = "#38bdf8", Ct = "#a78bfa", Bt = "#fbbf24", $e = "#e2e8f0", Tt = "#94a3b8", He = "#020617";
function L(e) {
  return typeof e == "string" ? e : "";
}
function Et(e, t = 28) {
  const r = Array.from(e);
  return r.length > t ? `${r.slice(0, t - 1).join("")}…` : e;
}
function Mt(e) {
  let t = 2166136261;
  for (let r = 0; r < e.length; r += 1)
    t ^= e.charCodeAt(r), t = Math.imul(t, 16777619);
  return t >>> 0;
}
function Ut(e) {
  let t = e || 1;
  return () => (t = Math.imul(t ^ t >>> 15, t | 1), t ^= t + Math.imul(t ^ t >>> 7, t | 61), ((t ^ t >>> 14) >>> 0) / 4294967296);
}
function Rt(e, t) {
  return e < t ? `${e}->${t}` : `${t}->${e}`;
}
function Dt(e, t, r, n) {
  const i = e.length, s = Ut(Mt(e.join("|"))), a = 130 + Math.sqrt(i) * 18, d = /* @__PURE__ */ new Map(), I = new Float64Array(i), g = new Float64Array(i), v = new Float64Array(i), _ = new Float64Array(i);
  e.forEach((C, q) => {
    d.set(C, q);
    const l = Math.PI * 2 * q / Math.max(1, i), y = (s() - 0.5) * 40;
    I[q] = C === n ? 0 : Math.cos(l) * (a + y), g[q] = C === n ? 0 : Math.sin(l) * (a + y);
  });
  const E = i <= 80 ? 120 : 80, T = d.get(n) ?? -1, M = 135;
  for (let C = 0; C < E; C += 1) {
    const q = 1 - C / E;
    for (let l = 0; l < i; l += 1)
      for (let y = l + 1; y < i; y += 1) {
        let c = I[l] - I[y], f = g[l] - g[y], p = c * c + f * f;
        p < 1 && (c = (s() - 0.5) * 2, f = (s() - 0.5) * 2, p = c * c + f * f + 0.01);
        const h = Math.sqrt(p), A = Math.min(8, 1650 / p) * q, B = c / h * A, x = f / h * A;
        l !== T && (v[l] += B, _[l] += x), y !== T && (v[y] -= B, _[y] -= x);
      }
    for (const l of r) {
      const y = d.get(l.source), c = d.get(l.target);
      if (y === void 0 || c === void 0) continue;
      const f = I[c] - I[y], p = g[c] - g[y], h = Math.max(1, Math.sqrt(f * f + p * p)), A = (h - M) * 0.018 * q, B = f / h * A, x = p / h * A;
      y !== T && (v[y] += B, _[y] += x), c !== T && (v[c] -= B, _[c] -= x);
    }
    for (let l = 0; l < i; l += 1)
      v[l] = (v[l] - I[l] * 6e-3 * q) * 0.78, _[l] = (_[l] - g[l] * 6e-3 * q) * 0.78, l === T ? (I[l] = 0, g[l] = 0, v[l] = 0, _[l] = 0) : (I[l] += Math.max(-18, Math.min(18, v[l])), g[l] += Math.max(-18, Math.min(18, _[l])));
  }
  return e.map((C, q) => ({
    id: C,
    title: C,
    degree: t[C] ?? 0,
    x: I[q],
    y: g[q],
    radius: 5 + Math.min(10, Math.sqrt(t[C] ?? 0) * 2.2)
  }));
}
function zt(e, t, r, n, i, s) {
  const a = {}, d = {}, I = /* @__PURE__ */ new Map();
  for (const [c, f, p, h] of e) {
    if (!f || !h || f === h) continue;
    a[f] = c || f, a[h] = p || h;
    const A = Rt(f, h);
    I.has(A) || (I.set(A, { id: A, source: f, target: h }), d[f] = (d[f] ?? 0) + 1, d[h] = (d[h] ?? 0) + 1);
  }
  t && !a[t] && (a[t] = r, d[t] = d[t] ?? 0);
  const g = [...I.values()], v = /* @__PURE__ */ new Map();
  for (const c of g)
    v.has(c.source) || v.set(c.source, []), v.has(c.target) || v.set(c.target, []), v.get(c.source).push(c.target), v.get(c.target).push(c.source);
  let _ = /* @__PURE__ */ new Set();
  if (n === "local") {
    _.add(t);
    let c = [t];
    for (let f = 0; f < i; f += 1) {
      const p = [];
      for (const h of c)
        for (const A of v.get(h) ?? [])
          _.has(A) || (_.add(A), p.push(A));
      c = p;
    }
  } else
    for (const c of Object.keys(a)) _.add(c);
  const E = s.trim().toLowerCase();
  if (E) {
    const c = /* @__PURE__ */ new Set();
    for (const f of _)
      if ((a[f] ?? "").toLowerCase().includes(E)) {
        c.add(f);
        for (const p of v.get(f) ?? []) c.add(p);
      }
    _ = c;
  }
  const T = _.size;
  let M = [..._];
  M.length > Ue && (M.sort((c, f) => c === t ? -1 : f === t ? 1 : (d[f] ?? 0) - (d[c] ?? 0) || (a[c] ?? "").localeCompare(a[f] ?? "")), M = M.slice(0, Ue));
  const C = new Set(M);
  let q = g.filter((c) => C.has(c.source) && C.has(c.target));
  const l = q.length;
  if (q.length > Re) {
    const c = /* @__PURE__ */ new Map();
    q.forEach((f, p) => {
      c.set(f.id, (d[f.source] ?? 0) + (d[f.target] ?? 0) - p * 1e-4);
    }), q.sort((f, p) => (c.get(p.id) ?? 0) - (c.get(f.id) ?? 0)), q = q.slice(0, Re);
  }
  const y = Dt(M, d, q, t);
  for (const c of y) c.title = a[c.id] ?? c.id;
  return {
    nodes: y,
    edges: q,
    centerId: t,
    totalNodes: T,
    totalEdges: l,
    truncated: T > y.length || l > q.length,
    mode: n,
    depth: i,
    query: s
  };
}
O.ready(async () => {
  const e = O.state(null), t = O.state(!1), r = O.state(""), n = O.state("local"), i = O.state(1), s = O.state(""), a = O.state(null), d = O.state(1), I = O.state(0), g = { offsetX: 180, offsetY: 80, scale: 1 };
  let v = null;
  async function _() {
    if (!t.value) {
      t.value = !0, r.value = "";
      try {
        const l = await O.Editor.getCurrentPage(), y = L(l?.uuid) || L(l?.name) || L(l?.title), c = L(l?.title) || L(l?.originalName) || L(l?.name) || "Current page", f = await O.DB.q(
          `[:find ?st ?su ?tt ?tu
          :where
          [?b :block/page ?sp]
          [?b :block/refs ?tp]
          [?sp :block/name ?sn]
          [?tp :block/name ?tn]
          [?sp :block/title ?st]
          [?sp :block/uuid ?su]
          [?tp :block/title ?tt]
          [?tp :block/uuid ?tu]]`
        ), p = (Array.isArray(f) ? f : []).filter(
          (A) => Array.isArray(A) && A.length >= 4 && A.every((B) => typeof B == "string")
        ), h = y || p[0]?.[1] || "";
        e.value = zt(p, h, c, n.value, i.value, s.value), E(!1);
      } catch (l) {
        r.value = l instanceof Error ? l.message : String(l);
      } finally {
        t.value = !1;
      }
    }
  }
  function E(l = !0) {
    const y = e.value;
    if (!y || y.nodes.length === 0) return;
    let c = 1 / 0, f = -1 / 0, p = 1 / 0, h = -1 / 0;
    for (const W of y.nodes)
      c = Math.min(c, W.x), f = Math.max(f, W.x), p = Math.min(p, W.y), h = Math.max(h, W.y);
    const A = Math.max(120, f - c + 180), B = Math.max(120, h - p + 140), x = Math.max(0.25, Math.min(1.8, Math.min(De / A, ze / B)));
    g.scale = x, g.offsetX = 70 + (De - A * x) / 2 - c * x, g.offsetY = 70 + (ze - B * x) / 2 - p * x, d.value = g.scale >= 1.15 ? 2 : g.scale >= 0.7 ? 1 : 0, l && (I.value += 1);
  }
  function T(l, y) {
    const c = e.value;
    if (!c) return null;
    let f = null, p = 1 / 0;
    for (const h of c.nodes) {
      const A = Math.hypot(h.x - l, h.y - y), B = Math.max(12, h.radius + 5);
      A <= B && A < p && (f = h, p = A);
    }
    return f;
  }
  function M(l) {
    const y = l;
    if (!y || typeof y.x != "number" || typeof y.y != "number") return;
    const c = T(y.x, y.y);
    if (y.type === "down") {
      v = { x: y.x, y: y.y, id: c?.id ?? null };
      return;
    }
    if (y.type === "move") {
      const f = c?.id ?? null;
      a.value !== f && (a.value = f);
      return;
    }
    if (y.type === "up" && v) {
      const f = Math.hypot(y.x - v.x, y.y - v.y), p = c?.id ?? null, h = v.id;
      v = null, f < 7 && p && p === h && O.UI.setPopupVisible("main", !1).then(
        () => O.App.navigate({ kind: "page", uuid: p })
      );
    }
  }
  function C(l) {
    const y = l;
    if (!y || typeof y.deltaY != "number") return;
    const c = g.scale, f = Math.min(3.2, Math.max(0.25, c * Math.exp(y.deltaY * 15e-4)));
    if (Math.abs(f - c) < 1e-4) return;
    const p = typeof y.x == "number" ? y.x : 0, h = typeof y.y == "number" ? y.y : 0, A = g.offsetX + p * c, B = g.offsetY + h * c;
    g.scale = f, g.offsetX = A - p * f, g.offsetY = B - h * f;
    const x = f >= 1.15 ? 2 : f >= 0.7 ? 1 : 0;
    d.value !== x ? d.value = x : I.value += 1;
  }
  await O.UI.popup({ key: "main", title: "Graph View", width: 1, height: 1, chrome: "frameless" }, () => {
    I.value;
    const l = e.value, y = [], c = /* @__PURE__ */ new Map();
    if (l) {
      for (const k of l.edges)
        c.has(k.source) || c.set(k.source, /* @__PURE__ */ new Set()), c.has(k.target) || c.set(k.target, /* @__PURE__ */ new Set()), c.get(k.source).add(k.target), c.get(k.target).add(k.source);
      const p = new Map(l.nodes.map((k) => [k.id, k])), h = [];
      let A = 0;
      const B = () => {
        h.length && (y.push(j.path({
          key: `edge-batch-${A}`,
          x: 0,
          y: 0,
          commands: [...h],
          stroke: Ot,
          strokeWidth: 1
        })), h.length = 0, A += 1);
      }, x = a.value, W = x ? c.get(x) ?? /* @__PURE__ */ new Set() : /* @__PURE__ */ new Set(), Xe = d.value >= 2;
      for (const k of l.edges) {
        const U = p.get(k.source), z = p.get(k.target);
        if (!U || !z) continue;
        x !== null && (k.source === x || k.target === x) ? y.push(j.path({
          key: `edge-${k.id}`,
          x: U.x,
          y: U.y,
          commands: [
            { type: "move", x: 0, y: 0 },
            { type: "line", x: z.x - U.x, y: z.y - U.y }
          ],
          stroke: Ne,
          strokeWidth: 2
        })) : (h.push(
          { type: "move", x: U.x, y: U.y },
          { type: "line", x: z.x, y: z.y }
        ), h.length >= 240 && B());
      }
      B();
      for (const k of l.nodes) {
        const U = k.id === l.centerId, z = k.id === x, ie = x !== null && W.has(k.id), Ye = x !== null && !z && !ie, Ke = Xe || U || z || ie || k.degree >= 5, Ze = U ? Bt : z ? Ne : ie ? Ct : St, Qe = Ye ? "#475569" : $e, fe = Math.max(2, Math.round(k.radius * 2));
        if (y.push(j.positioned({
          key: `node-${k.id}`,
          x: k.x - fe / 2,
          y: k.y - fe / 2,
          child: j.circle({
            diameter: fe,
            fill: Ze,
            stroke: z ? "#f8fafc" : "#0f172a",
            strokeWidth: z ? 2 : 1
          })
        })), Ke) {
          const qe = Et(k.title), xe = Math.max(24, Array.from(qe).length * 7), Pe = l.nodes.find((et) => et.id === l.centerId), Je = Pe ? k.x < Pe.x : !1;
          y.push(j.positioned({
            key: `label-${k.id}`,
            x: U ? k.x - xe / 2 : Je ? k.x - k.radius - 8 - xe : k.x + k.radius + 8,
            y: U ? k.y + k.radius + 8 : k.y - 9,
            child: j.text({ content: qe, size: U ? 14 : 12, weight: U || z ? 700 : 500, color: Qe, lineHeight: 16 })
          }));
        }
      }
    }
    const f = j.column({ gap: 8, padding: 12, background: "#020617" }, [
      j.row({ gap: 8, cross: "center", flexWrap: !0 }, [
        j.text({ content: "Graph View", size: 18, weight: 700, color: $e, lineHeight: 24 }),
        j.button({
          label: n.value === "local" ? "Neighborhood" : "Global ranked",
          variant: "outline",
          onPress: () => {
            n.value = n.value === "local" ? "global" : "local", _();
          }
        }),
        j.button({
          label: `Depth ${i.value}`,
          variant: "ghost",
          onPress: () => {
            i.value = i.value === 1 ? 2 : 1, n.value === "local" && _();
          }
        }),
        j.input({
          value: s.value,
          placeholder: "Filter titles…",
          onChange: (p) => {
            s.value = String(p?.value ?? "");
          },
          onSubmit: () => void _()
        }),
        j.button({ label: t.value ? "Loading…" : "Apply", variant: "primary", onPress: () => void _() }),
        j.button({ label: "Fit", variant: "ghost", onPress: () => E() }),
        j.button({ label: "Close", variant: "ghost", onPress: () => void O.UI.setPopupVisible("main", !1) })
      ]),
      j.text({
        content: r.value || (l ? `${l.nodes.length}/${l.totalNodes} nodes · ${l.edges.length}/${l.totalEdges} links${l.truncated ? " · ranked cap applied" : ""} · click a node to open it` : t.value ? "Loading graph relationships…" : "Open from a page to explore its local graph."),
        size: 12,
        color: r.value ? "#fca5a5" : Tt,
        lineHeight: 16
      })
    ]);
    return !l || l.nodes.length === 0 ? j.overlay([
      j.column({ background: He, heightViewport: 1 }, []),
      j.align({ alignment: "top-leading", child: f })
    ]) : j.overlay([
      j.canvas({
        children: y,
        background: He,
        offsetX: g.offsetX,
        offsetY: g.offsetY,
        scale: g.scale,
        panEnabled: !0,
        onPointer: M,
        onWheel: C,
        onViewport: (p) => {
          const h = p;
          !h || typeof h.offsetX != "number" || (g.offsetX = h.offsetX, g.offsetY = h.offsetY ?? g.offsetY, g.scale = h.scale ?? g.scale);
        }
      }),
      j.align({ alignment: "top-leading", child: f })
    ]);
  });
  async function q() {
    await O.UI.setPopupVisible("main", !0), await _();
  }
  await O.App.registerToolbarItem(
    { key: "graph-view", label: "Open graph view", icon: "hierarchy" },
    q
  ), await O.App.registerShortcut(
    { key: "graph-view-open", label: "Open graph view", binding: "ctrl+alt+g" },
    q
  ), await O.App.registerCommandPalette(
    { key: "graph-view-palette", label: "Graph View: open graph explorer" },
    q
  ), O.App.onGraphChanged(() => {
    e.value && _();
  });
});
export {
  Nt as run
};
