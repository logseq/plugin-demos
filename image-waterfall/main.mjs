const Se = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class q extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const Ye = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function i(e) {
  throw new q(e);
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
  function s(a) {
    const l = k(a);
    return r += l, (l > 32768 || r > 65536) && i("Resource_limit"), a;
  }
  function o(a, l) {
    if ((++t > 4096 || l > 16 || (r += 16) > 65536) && i("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return s(a);
    if (typeof a == "number")
      return Number.isFinite(a) || i("Invalid_request"), a;
    (typeof a != "object" || n.has(a)) && i("Invalid_request");
    const y = Array.isArray(a), h = Object.getPrototypeOf(a);
    (y ? h !== Array.prototype : h !== Object.prototype && h !== null) && i("Invalid_request"), n.add(a);
    try {
      const v = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(v).some((x) => typeof x != "string") && i("Invalid_request"), y)
        return a.length > 4096 && i("Resource_limit"), Object.keys(v).length !== a.length + 1 && i("Invalid_request"), Array.from({ length: a.length }, (x, S) => {
          const ce = v[String(S)];
          return (!ce || !("value" in ce)) && i("Invalid_request"), o(ce.value, l + 1);
        });
      const _ = /* @__PURE__ */ Object.create(null);
      for (const x of Object.keys(v)) {
        const S = v[x];
        "value" in S || i("Invalid_request"), S.value !== void 0 && (_[s(x)] = o(S.value, l + 1));
      }
      return _;
    } finally {
      n.delete(a);
    }
  }
  return o(e, 0);
}
function f(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && i("Invalid_request"), e;
  if (typeof e == "string")
    return d(e), e.length || i("Invalid_request"), e;
  const t = d(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && i("Invalid_request"), { uuid: t.uuid };
}
function Ce(e) {
  if (e === void 0) return !1;
  const t = d(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && i("Invalid_request"), t.includeChildren === !0;
}
function Je(e) {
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
function He(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function le(e) {
  const t = d(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema"].includes(r) && i("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && i("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(r) || typeof n != "boolean") && i("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && i("Invalid_request"), t;
}
function N(e, t = !1) {
  const r = d(e);
  (!r || typeof r != "object" || Array.isArray(r)) && i("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && i("Resource_limit");
  for (const [s, o] of n)
    D(s), o === null ? t || i("Invalid_request") : typeof o != "string" && typeof o != "number" && typeof o != "boolean" && i("Unsupported");
  return Object.fromEntries(n);
}
function et(e) {
  const t = d(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && i("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && i("Invalid_request"), r === "keepUUID" && n && i("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function tt(e) {
  const t = d(e);
  let r = 0, n = 0;
  const s = (o) => {
    ++r > 32 && i("Resource_limit"), (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
    for (const l of Object.keys(o))
      (l === "uuid" || l === "customUUID") && i("Unsupported"), ["content", "properties", "children"].includes(l) || i("Invalid_request");
    typeof o.content != "string" && i("Invalid_request");
    const a = N(
      "properties" in o ? o.properties : {}
    );
    return n += Object.keys(a).length, n > 32 && i("Resource_limit"), "children" in o && !Array.isArray(o.children) && i("Invalid_request"), {
      content: P(o.content),
      properties: a,
      children: Array.isArray(o.children) ? o.children.map(s) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(s);
}
function Te(e) {
  const t = d(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && i("Invalid_request"), N("properties" in t ? t.properties : {});
}
function D(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && i("Invalid_request"), k(e) > 64 && i("Resource_limit"), e;
}
function P(e) {
  return typeof e != "string" && i("Invalid_request"), d(e);
}
function rt(e, t, r = !1) {
  if (e === void 0) return;
  const n = d(e);
  (!n || typeof n != "object" || Array.isArray(n)) && i("Invalid_request");
  for (const [s, o] of Object.entries(n))
    t.includes(s) || i("Invalid_request"), r && typeof o != "boolean" && i("Invalid_request"), (!r || o !== !1) && i("Unsupported");
}
function nt(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || i("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > Se.length || t.some((r) => !Se.includes(r)) || new Set(t).size !== t.length) && i("Invalid_request"), I({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let U = null, $ = null, pe = !1, E = !1;
const z = /* @__PURE__ */ new Set(), he = [], W = [];
let be = 0;
function Ae(e) {
  return z.add(e), Promise.prototype.then.call(
    e,
    () => z.delete(e),
    () => z.delete(e)
  ), e;
}
class it extends Promise {
  then(t, r) {
    return Ae(super.then(t, r));
  }
}
function c(e) {
  if (!U) return Promise.reject(new q("Invalid_request"));
  const t = e(U).catch((r) => {
    throw typeof r == "string" && Ye.has(r) ? new q(r) : r;
  });
  return Ae(t);
}
function ot(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new q("Unsupported")) : pe ? e === void 0 ? Promise.resolve() : Promise.reject(new q("Unsupported")) : new it(
    (t, r) => he.push({ callback: e, resolve: t, reject: r })
  );
}
const st = 32, at = 8192, ct = 2048;
let T = 0;
function lt(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(d(e));
  } catch (t) {
    if (t instanceof q) return `<${t.code}>`;
    throw t;
  }
}
function ut(e, t) {
  let r = 0, n = "";
  for (const s of e) {
    const o = s.codePointAt(0);
    if (o >= 55296 && o <= 57343) continue;
    const a = o < 128 ? 1 : o < 2048 ? 2 : o < 65536 ? 3 : 4;
    if (r + a > t) break;
    n += s, r += a;
  }
  return n;
}
function C(e, t) {
  if (W.length >= st) {
    T++;
    return;
  }
  const r = ut(
    t.map(lt).join(" "),
    ct
  ), n = k(r);
  if (be + n > at) {
    T++;
    return;
  }
  be += n, W.push({ level: e, text: r });
}
function Oe(e, ...t) {
  (typeof e != "string" || !e.length) && i("Invalid_request");
  const r = d({ query: e, inputs: t });
  return c(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function ft(e) {
  const t = d(e);
  (!t || typeof t.text != "string" || !t.text.length) && i("Invalid_request");
  for (const r of Object.keys(t)) r !== "text" && i("Unsupported");
  return c((r) => r.querySimple(t));
}
const qe = /* @__PURE__ */ new Map(), ne = /* @__PURE__ */ new Map(), ee = /* @__PURE__ */ new Map();
function dt(e) {
  let t = "";
  for (const r of e) t += `${r.length}:${r}`;
  return t;
}
function gt(e) {
  return c(
    (t) => t.allocateCallback(
      (r, n) => Q(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && i("Invalid_request"), t.slot));
}
function yt(e, t, r) {
  const n = dt(e);
  r.set(n, t);
  let s = ne.get(n);
  return s || (s = gt((o) => {
    const a = qe.get(n);
    if (a) return a(o);
  }), ne.set(n, s)), s;
}
function Ne(e) {
  qe.delete(e);
  const t = ne.get(e);
  return t ? (ne.delete(e), t) : null;
}
function We(e) {
  e.length !== 0 && Promise.all(e).then((t) => c((r) => r.releaseCallbacks(t))).catch(
    (t) => C("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function pt(e, t) {
  const r = ee.get(e), n = [];
  for (const s of t.keys())
    if (!r || !r.has(s)) {
      const o = Ne(s);
      o && n.push(o);
    }
  We(n);
}
function ht(e, t) {
  const r = [];
  for (const n of [...ee.get(e) ?? []])
    if (!t.has(n)) {
      const s = Ne(n);
      s && r.push(s);
    }
  for (const [n, s] of t) qe.set(n, s);
  t.size === 0 ? ee.delete(e) : ee.set(e, new Set(t.keys())), We(r);
}
async function te(e, t, r, n) {
  if (t > 64 && i("Resource_limit"), e !== null && typeof e == "object" && V.has(e))
    return await te(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await yt(r, e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return k(e) > 65536 && i("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || i("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && i("Resource_limit");
    const s = [];
    for (let o = 0; o < e.length; o++)
      s.push(await te(e[o], t + 1, [...r, String(o)], n));
    return s;
  }
  if (typeof e == "object") {
    const s = Object.getPrototypeOf(e);
    s !== Object.prototype && s !== null && i("Invalid_request");
    const o = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e)) {
      k(a) > 128 && i("Resource_limit");
      const l = e[a];
      l !== void 0 && (o[a] = await te(l, t + 1, [...r, a], n));
    }
    return o;
  }
  i("Invalid_request");
}
const Pe = /* @__PURE__ */ new Map();
let me = !1, ve = !1, we = !1;
function Ve() {
  if (Pe.size !== 0) {
    if (!U) {
      we = !0;
      return;
    }
    ve = !0, !me && (me = !0, Ae(Promise.resolve().then(bt)));
  }
}
async function je(e, t) {
  const r = /* @__PURE__ */ new Map();
  try {
    const n = await te(await t(), 0, [e], r);
    await c((s) => s.setUiTree(e, n)), ht(e, r);
  } catch (n) {
    throw pt(e, r), n;
  }
}
async function bt() {
  for (; ve; ) {
    ve = !1;
    for (const [e, t] of Pe)
      try {
        await je(e, t);
      } catch (r) {
        C("error", [r instanceof Error ? r : String(r)]);
      }
  }
  me = !1;
}
const V = /* @__PURE__ */ new WeakSet();
function mt(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, Ve());
    }
  };
  return V.add(r), r;
}
function ue(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request"), k(e) > 64 && i("Resource_limit"), e;
}
function p(e, t) {
  for (const r of Object.keys(e))
    t.includes(r) || i("Invalid_request");
}
function g(e, t) {
  return Object.freeze({ type: e, ...t });
}
const u = I({
  text(e) {
    return typeof e == "string" ? g("text", { content: e }) : (p(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), g("text", e));
  },
  button(e) {
    return p(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && i("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && i("Invalid_request"), g("button", e);
  },
  input(e) {
    return p(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && i("Invalid_request"), g("text-input", e);
  },
  checkbox(e) {
    return p(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && i("Invalid_request"), g("checkbox", e);
  },
  link(e) {
    return p(e, ["label", "url"]), g("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? g("column", { children: e }) : (p(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), g("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? g("row", { children: e }) : (p(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !V.has(e.flexWrap) && i("Invalid_request"), g("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return g("grid", { columns: 1, children: e });
    p(e, ["columns", "gap", "padding", "children"]);
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && V.has(r)) && i("Invalid_request"), g("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return p(e, ["diameter", "fill", "stroke", "strokeWidth"]), g("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return p(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && i("Invalid_request"), g("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? g("overlay", { children: e }) : (p(e, ["alignment", "children"]), g("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return p(e, ["alignment", "child"]), g("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return p(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && i("Invalid_request"), g("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && V.has(t)) && i("Invalid_request"), g("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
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
    return Array.isArray(e) ? g("canvas", { children: e }) : (p(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "zoomEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || e.zoomEnabled !== void 0 && typeof e.zoomEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && i("Invalid_request"), g("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return p(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && i("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return p(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return p(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), g("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return p(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && i("Invalid_request"), g("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return p(e, ["tex", "display", "color", "fontSize"]), g("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? g("rich-text", { runs: e }) : (p(e, ["runs"]), g("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return p(e, ["key", "group", "child"]), g("drop-target", e);
  },
  dragSource(e) {
    p(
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
    return p(e, ["uuid", "editable"]), g("block", e);
  }
});
function X(e, t, r) {
  if (!E) return Promise.reject(new q("Unsupported"));
  typeof r != "function" && i("Invalid_request");
  const n = d(t);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && i("Invalid_request"), e === "shortcut" && typeof n.binding != "string" && i("Invalid_request");
  const s = {
    kind: e,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (s.icon = n.icon), typeof n.text == "string" && n.text.length > 0 && n.text.length <= 8 && (s.text = n.text), n.flip === !0 && (s.flip = !0), typeof n.binding == "string" && (s.binding = n.binding), c(
    (o) => o.registerChrome(
      d(s),
      (a, l) => Q(a, async () => (await r(l), []))
    )
  );
}
function Be(e) {
  const t = d(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t.kind, n = Object.keys(t);
  if (r === "page") {
    const s = t.title, o = t.uuid;
    if (typeof s == "string" && s.length > 0 && n.length === 2)
      return { kind: r, title: s };
    if (typeof o == "string" && n.length === 2) return { kind: r, uuid: o };
    i("Invalid_request");
  }
  if (r === "block") {
    const s = t.uuid;
    if (typeof s == "string" && n.length === 2) return { kind: r, uuid: s };
    i("Invalid_request");
  }
  if (r === "journal") {
    const s = t.date;
    if (typeof s == "string" && n.length === 2 && /^\d{4}-\d{2}-\d{2}$/.test(s))
      return { kind: r, date: s };
    i("Invalid_request");
  }
  i("Invalid_request");
}
const H = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, Ue = {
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
  return typeof t != "function" && i("Invalid_request"), H[e].push(t), Ue[e] ? Promise.resolve() : c(
    (r) => r.subscribeEvent(
      e,
      (n, s) => Q(n, async () => {
        const o = d(s);
        for (const a of H[e]) await a(o);
        return [];
      })
    )
  ).then(
    () => {
      Ue[e] = !0;
    },
    (r) => {
      const n = H[e].indexOf(t);
      throw n >= 0 && H[e].splice(n, 1), r;
    }
  );
}
const vt = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], wt = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function Ee(e) {
  const t = d(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  for (const l of Object.keys(r))
    ["url", "method", "headers", "body"].includes(l) || i("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && i("Invalid_request"), k(r.url) > 2048 && i("Resource_limit");
  const s = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  vt.includes(s) || i("Invalid_request");
  const o = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && i("Invalid_request");
    const l = Object.entries(r.headers);
    l.length > 32 && i("Resource_limit");
    const y = /* @__PURE__ */ new Set();
    for (const [h, v] of l) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(h) || k(h) > 64 || typeof v != "string" || /[\u0000-\u001f\u007f]/.test(v)) && i("Invalid_request"), k(v) > 2048 && i("Resource_limit");
      const _ = h.toLowerCase();
      (wt.has(_) || y.has(_)) && i("Invalid_request"), y.add(_), o[h] = v;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && i("Invalid_request"), k(r.body) > 24 * 1024 && i("Resource_limit"));
  const a = { url: r.url, method: s, headers: o };
  return typeof r.body == "string" && (a.body = r.body), d(a);
}
function kt(e) {
  const t = d(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && i("Invalid_request"), I({
    status: r.status,
    headers: He(r.headers),
    body: r.body
  });
}
const L = /* @__PURE__ */ new Map();
let M = null;
function It(e) {
  if (e === void 0) return {};
  (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request");
  const t = e, r = {};
  for (const n of Object.keys(t)) {
    ["onResponse", "onChunk", "onDone", "onError"].includes(n) || i("Invalid_request");
    const s = t[n];
    typeof s != "function" && i("Invalid_request"), n === "onResponse" ? r.onResponse = s : n === "onChunk" ? r.onChunk = s : n === "onDone" ? r.onDone = s : r.onError = s;
  }
  return r;
}
async function _t(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = L.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: He(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (L.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (L.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function At() {
  if (!M) {
    const e = j(
      "network",
      (t) => _t(t)
    );
    M = e, e.catch(() => {
      M === e && (M = null);
    });
  }
  return M;
}
function qt(e, t) {
  const r = d(t), n = ["key", "title", "width", "height", "chrome"];
  (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((o) => !n.includes(o)) || typeof r.key != "string" || typeof r.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.title.length || r.width !== void 0 && (typeof r.width != "number" || r.width <= 0 || r.width > 1) || r.height !== void 0 && (typeof r.height != "number" || r.height <= 0 || r.height > 1) || r.chrome !== void 0 && r.chrome !== "framed" && r.chrome !== "frameless") && i("Invalid_request"), (k(r.key) > 64 || k(r.title) > 128) && i("Resource_limit");
  const s = { key: r.key, title: r.title, kind: e };
  return typeof r.width == "number" && (s.width = r.width), typeof r.height == "number" && (s.height = r.height), typeof r.chrome == "string" && (s.chrome = r.chrome), s;
}
async function fe(e, t, r) {
  r !== void 0 && typeof r != "function" && i("Invalid_request");
  const n = qt(e, t), s = n.key;
  await c((o) => o.registerSurface(n)), r !== void 0 && (await je(s, r), Pe.set(s, r));
}
function b(e, ...t) {
  const r = d([e, ...t]);
  return c((n) => n.graphSchema(r));
}
const Y = /* @__PURE__ */ new Set();
function ze(e) {
  typeof e != "function" && i("Invalid_request"), (!$?.grantedCapabilities.includes("graph_read") || !$.grantedCapabilities.includes("db_query")) && i("Permission_denied"), H.db.length || j("db", async (r) => {
    for (const n of [...Y])
      Y.has(n) && await n(r);
  });
  const t = (r) => e(r);
  return Y.add(t), () => {
    Y.delete(t);
  };
}
const m = I({
  ready: ot,
  get baseInfo() {
    return $ || i("Invalid_request"), $;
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
      const s = d(r);
      Array.isArray(s) || i("Invalid_request"), s.length > 32 && i("Resource_limit");
      for (const o of s)
        (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request"), D(o.name);
      return b("createTagWithProperties", e, n, s);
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
      const n = f(e), s = tt(t), o = et(r);
      return c((a) => a.insertBatchBlock(n, s, o));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = f(e), s = P(t), o = Te(r);
      return c(
        (a) => a.insertPageBlock(n, s, "prepend", o)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = f(e), s = P(t), o = Te(r);
      return c(
        (a) => a.insertPageBlock(n, s, "append", o)
      );
    },
    patchBlockProperties(e, t) {
      const r = f(e), n = N(t, !0);
      return c((s) => s.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = f(e), n = N(t);
      return c((s) => s.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = f(e), s = P(t), o = d(r);
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      const { properties: a = {}, ...l } = o, y = N(a), h = le(l);
      return c(
        (v) => v.createBlockWithProperties(n, s, h, y)
      );
    },
    getCurrentPageBlocksTree() {
      return c((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return c((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = f(e), n = Je(t);
      return c((s) => s.getBlockProperty(r, n));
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
      const n = f(e), s = f(t), o = d(r);
      return (!o || typeof o != "object" || Array.isArray(o) || Object.entries(o).some(
        ([a, l]) => !["before", "children"].includes(a) || typeof l != "boolean"
      ) || o.before && o.children) && i("Invalid_request"), c((a) => a.moveBlock(n, s, o));
    },
    createPage(e, t, r = {}) {
      const n = P(e), s = d(r);
      if (n.trim() || i("Invalid_request"), t !== void 0) {
        const o = d(t);
        (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request"), Object.keys(o).length && i("Unsupported");
      }
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      for (const [o, a] of Object.entries(s))
        o === "customUUID" ? (typeof a != "string" && i("Invalid_request"), le({ customUUID: a })) : o === "redirect" ? a !== !1 && i("Unsupported") : ["journal", "class", "schema"].includes(o) ? i("Unsupported") : i("Invalid_request");
      return c((o) => o.createPage(n, s));
    },
    renamePage(e, t) {
      const r = f(e), n = P(t);
      return n.trim() || i("Invalid_request"), c((s) => s.renamePage(r, n));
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
      const r = Ce(t), n = f(e);
      return c(
        (s) => r ? s.getBlockTree(n) : s.getBlock(n)
      );
    },
    getPage(e, t) {
      Ce(t) && i("Unsupported");
      const r = f(e);
      return c((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = f(e);
      return c((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = f(e), s = P(t), o = le(r);
      return c((a) => a.insertBlock(n, s, o));
    },
    updateBlock(e, t, r = {}) {
      const n = f(e), s = P(t), o = d(r);
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      for (const l of Object.keys(o))
        l === "schema" && i("Unsupported"), l !== "properties" && i("Invalid_request");
      const a = "properties" in o ? o.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request"), Object.keys(a).length > 32 && i("Resource_limit");
      for (const [l, y] of Object.entries(a))
        D(l), y !== null && !["string", "number", "boolean"].includes(typeof y) && i("Unsupported");
      return c(
        (l) => l.updateBlock(
          n,
          s,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const s = f(e), o = D(t), a = d(r);
      if (a === null && i("Invalid_request"), Array.isArray(a) || n?.reset || n?.entityId) {
        const l = d(n ?? {});
        for (const [y, h] of Object.entries(l))
          (!["reset", "entityId"].includes(y) || typeof h != "boolean") && i("Invalid_request");
        return b(
          "assignProperty",
          s,
          o,
          Array.isArray(a) ? a : [a],
          l.reset ?? !1,
          l.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && i("Unsupported"), rt(n, ["reset", "entityId"], !0), c((l) => l.upsertBlockProperty(s, o, a));
    },
    removeBlockProperty(e, t) {
      const r = f(e), n = D(t);
      return c((s) => s.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = f(e);
      return c((r) => r.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return X("block-context-menu", e, t);
    }
  }),
  DB: I({
    onChanged: ze,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && i("Invalid_request"), ze(({ blocks: r, txData: n, txMeta: s }) => {
        const o = r.find((a) => a.uuid === e);
        if (o) return t(o, n, s);
      });
    },
    q: Oe,
    datascriptQuery: Oe,
    querySimple: ft
  }),
  state: mt,
  ui: u,
  useSettingsSchema(e) {
    if (!E) return Promise.reject(new q("Unsupported"));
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
      const t = Ee(e);
      return kt(await c((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = Ee(e), n = It(t);
      await At();
      const s = d(await c((a) => a.networkFetchStream(r)));
      (!s || typeof s != "object" || Array.isArray(s) || typeof s.streamId != "number" || !Number.isInteger(
        s.streamId
      )) && i("Invalid_request");
      const o = s.streamId;
      return L.set(o, n), I({
        streamId: o,
        async cancel() {
          L.delete(o), await c((a) => a.networkCancelStream(o));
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
      const s = await c((a) => a.showToast(e, n)), o = d(s);
      return typeof o.key == "string" ? o.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return fe("panel", e, t);
    },
    async setTree(e, t) {
      const r = ue(e);
      await je(r, () => t);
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
      return j("key", e);
    }
  }),
  App: I({
    navigate(e) {
      return c((t) => t.navigate(Be(e)));
    },
    openInSidebar(e) {
      return c((t) => t.openInSidebar(Be(e)));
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
      return X("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return X("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return X("command-palette", e, t);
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
      const e = d(await c((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request"), e;
    }
  }),
  Commands: I({
    registerEditorCommand(e, t) {
      if (!E) return Promise.reject(new q("Unsupported"));
      typeof t != "function" && i("Invalid_request");
      const r = d(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((s) => {
        const o = s.codePointAt(0);
        return o < 32 || o >= 127 && o <= 159;
      })) && i("Invalid_request"), (k(r.key) > 64 || k(r.label) > 128) && i("Resource_limit");
      const n = { key: r.key, label: r.label };
      return c(
        (s) => s.registerEditorCommand(
          n,
          (o) => Q(o, async () => {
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
    log: (...e) => C("info", e),
    info: (...e) => C("info", e),
    warn: (...e) => C("warn", e),
    error: (...e) => C("error", e),
    debug: (...e) => C("debug", e)
  })
});
async function Le() {
  for (; ; ) {
    for (; z.size; ) await Promise.allSettled([...z]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), z.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function Q(e, t) {
  U && i("Invalid_request"), U = e;
  try {
    const r = await t();
    return we && (we = !1, Ve()), await Le(), r;
  } finally {
    try {
      for (; W.length; ) {
        const r = W.shift();
        await c((n) => n.log(r.level, r.text));
      }
      if (T) {
        const r = T;
        T = 0, await c(
          (n) => n.log("warn", `${r} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      W.length = 0, be = 0, T = 0, U = null;
    }
  }
}
async function Rt(e) {
  if (E && i("Invalid_request"), pe) return [];
  E = !0;
  try {
    return await Q(e, async () => {
      $ = nt(await c((r) => r.getPluginInfo())), pe = !0;
      const t = [];
      for (const r of he.splice(0))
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
      return await Promise.all(t), await Le(), [];
    });
  } catch (t) {
    for (const r of he.splice(0))
      r.reject(t);
    throw t;
  } finally {
    E = !1;
  }
}
const ke = 24, Re = 24, Fe = 96, O = 12, ie = 6, Pt = 52, Ze = ["png", "jpg", "jpeg", "gif", "webp", "svg", "avif", "bmp", "ico", "heic", "heif", "jxl", "cr2"], jt = "#f6f5f2", xt = "#fffefd", xe = "#ddd8d0", Ie = "#24211c", F = "#716a5e", $e = { value: !1 };
let Ge = 1280, de = 0, Z = !1, oe = 0, ge = !1, se = "";
const ae = m.state(!1), G = m.state(""), A = m.state([]), R = m.state(""), re = m.state("cozy"), K = m.state(ke), w = m.state(null);
function _e(e) {
  if (typeof e == "string") return e;
  if (Array.isArray(e)) return e.map(_e).join("");
  if (e && typeof e == "object") {
    const t = e;
    for (const r of ["uuid", "value", "id"])
      if (typeof t[r] == "string") return t[r];
  }
  return String(e ?? "");
}
function B(e) {
  if (typeof e == "number" && Number.isFinite(e)) return e;
  if (typeof e == "string") {
    const t = Number(e);
    return Number.isFinite(t) ? t : 0;
  }
  if (e && typeof e == "object") {
    const t = e;
    if (typeof t.int64 == "string" || typeof t.int64 == "number") return B(t.int64);
    if (typeof t.value == "string" || typeof t.value == "number") return B(t.value);
  }
  return 0;
}
function J(e) {
  return typeof e == "string" ? e : String(e ?? "");
}
function St(e, t, r) {
  const s = e.trim().replace(/^!?\[[^\]]*\]\([^)]*\)\s*/g, "").replace(/[#*`\[\]]/g, "").trim();
  return s || `${t.slice(0, 8)}.${r}`;
}
function Ct(e) {
  return Ze.includes(e.toLowerCase());
}
function Ke(e, t) {
  if (!Array.isArray(e)) return [];
  if (e.length >= t && typeof e[2] == "string" && typeof e[5] == "string" && typeof e[6] == "string")
    return [e];
  const r = [];
  for (const n of e) r.push(...Ke(n, t));
  return r;
}
function Qe(e) {
  if (!Array.isArray(e)) return null;
  if (e.length === 2 && Array.isArray(e[0]) && typeof e[1] == "number")
    return { ids: e[0].filter((r) => typeof r == "number" && Number.isFinite(r)), count: e[1] };
  for (const t of e) {
    const r = Qe(t);
    if (r) return r;
  }
  return null;
}
function Tt(e) {
  const t = e > 0 ? `[(> ?e ${Math.trunc(e)})]` : "";
  return `[:find (min ${Fe} ?e) (count ?e)
    :where
    [?asset-class :db/ident :logseq.class/Asset]
    [?e :block/tags ?asset-class]
    [?e :logseq.property.asset/type ?type]
    [(or ${Ze.map((r) => `(= ?type "${r}")`).join(" ")})]
    ${t}]`;
}
async function ye(e = !0) {
  if (!ge) {
    ge = !0, ae.value = !0, G.value && (G.value = ""), e && (de = 0, Z = !1, oe = 0);
    try {
      let t = [];
      if (!Z) {
        const r = Qe(await m.DB.datascriptQuery(Tt(de))), n = r?.ids ?? [];
        if (e && (oe = r?.count ?? 0), Z = n.length < Fe, n.length) {
          de = Math.max(...n);
          const s = await m.DB.datascriptQuery(`[:find ?e ?uuid ?type ?width ?height ?pageTitle ?blockTitle ?externalUrl ?pageUuid ?created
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
          [(get-else $ ?page :block/title "Untitled") ?pageTitle]]`, n);
          for (const o of Ke(s, 10)) {
            const a = B(o[0]), l = _e(o[1]), y = J(o[2]).toLowerCase();
            if (!a || !l || !Ct(y)) continue;
            const h = B(o[3]), v = B(o[4]), _ = J(o[7]).trim(), x = _ || `asset:${l}.${y}`, S = h > 0 && v > 0 ? h / v : 4 / 3;
            t.push({
              entity: a,
              id: l,
              url: x,
              type: y,
              width: h,
              height: v,
              aspect: S,
              title: St(J(o[6]), l, y),
              pageTitle: J(o[5]) || "Untitled",
              pageUuid: _e(o[8]),
              external: _.length > 0,
              createdAt: B(o[9])
            });
          }
          t.sort((o, a) => o.entity - a.entity);
        }
      }
      A.value = e ? t : [...A.value, ...t];
    } catch (t) {
      G.value = t instanceof Error ? t.message : String(t), e && (A.value = []);
    } finally {
      ae.value = !1, ge = !1;
    }
  }
}
function Me() {
  se !== R.value && (R.value = se, w.value !== null && (w.value = null), K.value !== ke && (K.value = ke));
}
function De() {
  const e = R.value.trim().toLowerCase();
  return e ? A.value.filter(
    (t) => t.title.toLowerCase().includes(e) || t.pageTitle.toLowerCase().includes(e) || t.type.includes(e)
  ) : A.value;
}
function Ot(e) {
  const t = Math.max(520, Math.round(Ge * 0.92) - 56), r = re.value === "compact" ? 208 : 248, n = Math.max(2, Math.min(5, Math.floor((t + O) / (r + O)))), s = Math.floor((t - (n - 1) * O) / n), o = Array.from({ length: n }, () => []), a = Array.from({ length: n }, () => 0);
  return e.forEach((l) => {
    let y = 0;
    for (let h = 1; h < n; h += 1)
      a[h] < a[y] && (y = h);
    o[y].push(l), a[y] += Math.round((s - ie * 2) / l.aspect) + Pt + ie * 2 + O;
  }), { count: n, columnWidth: s, columns: o };
}
function Xe(e) {
  return e.width > 0 && e.height > 0 ? `${e.width}×${e.height}` : e.external ? "external image" : e.type.toUpperCase();
}
function Bt(e, t = 30) {
  const r = Array.from(e);
  return r.length > t ? `${r.slice(0, t - 1).join("")}…` : e;
}
function Ut(e, t, r) {
  const n = Math.max(80, r - ie * 2);
  return u.column({
    gap: 4,
    padding: ie,
    width: r,
    background: xt,
    borderColor: xe,
    borderWidth: 1,
    cornerRadius: 14
  }, [
    u.image({ url: e.url, alt: e.title, width: n, height: Math.max(72, Math.round(n / e.aspect)) }),
    u.button({
      label: `${Bt(e.title, 18)} · ${Xe(e)}`,
      variant: "ghost",
      onPress: () => {
        w.value = t;
      }
    })
  ]);
}
function Et(e) {
  const t = w.value;
  if (t === null || !e[t]) return [];
  const r = e[t], n = Math.min(724, Math.max(240, Math.round(520 * r.aspect))), s = Math.max(160, Math.round(n / r.aspect)), o = u.column({
    gap: 12,
    padding: 18,
    width: 780,
    background: "#fffdf8",
    borderColor: xe,
    borderWidth: 1,
    cornerRadius: 18,
    shadow: !0
  }, [
    u.row({ main: "space-between", cross: "center" }, [
      u.column({ gap: 2 }, [
        u.text({ content: r.title, size: 18, weight: 750, color: Ie, lineHeight: 22 }),
        u.text({ content: `${r.pageTitle} · ${Xe(r)}`, size: 12, color: F, lineHeight: 16 })
      ]),
      u.button({ label: "Close image details", icon: "x", variant: "outline", onPress: () => {
        w.value = null;
      } })
    ]),
    u.align({
      alignment: "center",
      child: u.image({ url: r.url, alt: r.title, width: n, height: Math.min(520, s) })
    }),
    u.row({ main: "space-between", cross: "center" }, [
      u.text({ content: `${t + 1} of ${e.length}`, size: 11, color: F }),
      u.row({ gap: 8 }, [
        u.button({ label: "Previous", variant: "outline", onPress: () => {
          w.value = Math.max(0, t - 1);
        } }),
        u.button({ label: "Next", variant: "outline", onPress: () => {
          w.value = Math.min(e.length - 1, t + 1);
        } }),
        u.button({ label: "Open page", variant: "primary", onPress: () => {
          m.App.navigate({ kind: "page", uuid: r.pageUuid });
        } })
      ])
    ])
  ]);
  return [
    u.column({
      widthViewport: 0.92,
      heightViewport: 0.88,
      background: "#111827cc"
    }, []),
    u.column({
      widthViewport: 0.92,
      heightViewport: 0.88,
      main: "center",
      cross: "center"
    }, [o])
  ];
}
function zt() {
  const e = re.value === "cozy";
  return u.row({
    gap: 0,
    background: "#e9e4dc",
    cornerRadius: 10,
    padding: 2
  }, [
    u.button({ label: "Cozy", variant: e ? "primary" : "ghost", onPress: () => {
      re.value = "cozy";
    } }),
    u.button({ label: "Compact", variant: e ? "ghost" : "primary", onPress: () => {
      re.value = "compact";
    } })
  ]);
}
m.ready(async () => {
  try {
    const t = await m.App.getHostInfo();
    Ge = Math.max(800, Number(t?.viewport?.width ?? 1280) || 1280);
  } catch {
  }
  await m.UI.popup(
    { key: "main", title: "Image Waterfall", width: 0.92, height: 0.88, chrome: "framed" },
    () => {
      if (!$e.value) return u.column({}, []);
      const t = De(), r = t.slice(0, K.value), n = Ot(r), s = n.columns.map(
        (a) => u.column({ gap: O, width: n.columnWidth }, a.map((l) => {
          const y = t.indexOf(l);
          return Ut(l, y, n.columnWidth);
        }))
      ), o = ae.value ? u.column({ main: "center", cross: "center", paddingVertical: 90, gap: 8 }, [
        u.text({ content: "Loading image assets…", size: 14, color: F })
      ]) : t.length === 0 ? u.column({ main: "center", cross: "center", paddingVertical: 80, gap: 8 }, [
        u.text({ content: R.value ? "No images match this filter." : "No image assets found in this graph.", size: 15, weight: 650, color: Ie }),
        u.text({ content: R.value ? "Try a file name, source page, or image type." : "Upload an image asset in Logseq, then reopen the gallery.", size: 12, color: F })
      ]) : u.scroll(u.column({ gap: 16, padding: 18 }, [
        u.row({ gap: O, cross: "start" }, s),
        ...t.length > r.length || !Z ? [
          u.row({ main: "center" }, [
            u.button({
              label: "Show more images",
              variant: "outline",
              onPress: () => {
                (async () => (K.value + Re > A.value.length && !Z && await ye(!1), K.value += Re))();
              }
            })
          ])
        ] : []
      ]));
      return u.overlay([
        u.column({ gap: 0, background: jt, widthViewport: 0.92, heightViewport: 0.88 }, [
          u.row({
            main: "space-between",
            cross: "center",
            gap: 14,
            paddingHorizontal: 18,
            paddingVertical: 12,
            background: "#fffdf8",
            borderColor: xe,
            borderWidth: 1
          }, [
            u.column({ gap: 1 }, [
              u.text({ content: "Image Waterfall", size: 17, weight: 750, color: Ie, lineHeight: 21 }),
              u.text({ content: R.value ? `${t.length} of ${A.value.length} images` : oe > A.value.length ? `${A.value.length} of ${oe} images` : `${t.length} images`, size: 11, color: F, lineHeight: 14 })
            ]),
            u.row({ gap: 10, cross: "center" }, [
              u.column({ width: 280 }, [
                u.input({
                  value: se,
                  placeholder: "Filter by title, page, or type…",
                  onChange: (a) => {
                    se = String(a?.value ?? "");
                  },
                  onSubmit: Me
                })
              ]),
              u.button({ label: "Apply", variant: "primary", onPress: Me }),
              zt(),
              u.button({ label: ae.value ? "Refreshing…" : "Refresh", variant: "outline", onPress: () => {
                ye();
              } })
            ])
          ]),
          G.value ? u.column({ padding: 14 }, [u.text({ content: G.value, color: "#b91c1c", size: 12 })]) : o
        ]),
        ...Et(t)
      ]);
    }
  );
  const e = () => {
    $e.value = !0, m.UI.setPopupVisible("main", !0), ye();
  };
  await m.App.registerToolbarItem(
    { key: "image-waterfall", label: "Open image waterfall", icon: "image" },
    e
  ), await m.App.registerCommandPalette(
    { key: "image-waterfall-open", label: "Open image waterfall" },
    e
  ), await m.UI.onKey((t) => {
    if (w.value === null) return;
    const r = De(), n = String(t?.key ?? "");
    n === "Escape" ? w.value = null : n === "ArrowLeft" ? w.value = Math.max(0, w.value - 1) : n === "ArrowRight" ? w.value = Math.min(r.length - 1, w.value + 1) : n === "Home" ? w.value = 0 : n === "End" && (w.value = Math.max(0, r.length - 1));
  });
});
export {
  Rt as run
};
