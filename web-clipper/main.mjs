const me = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class P extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const Ee = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function i(e) {
  throw new P(e);
}
function _(e) {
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
    const l = _(a);
    return r += l, (l > 32768 || r > 65536) && i("Resource_limit"), a;
  }
  function s(a, l) {
    if ((++t > 4096 || l > 16 || (r += 16) > 65536) && i("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return o(a);
    if (typeof a == "number")
      return Number.isFinite(a) || i("Invalid_request"), a;
    (typeof a != "object" || n.has(a)) && i("Invalid_request");
    const m = Array.isArray(a), w = Object.getPrototypeOf(a);
    (m ? w !== Array.prototype : w !== Object.prototype && w !== null) && i("Invalid_request"), n.add(a);
    try {
      const k = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(k).some((A) => typeof A != "string") && i("Invalid_request"), m)
        return a.length > 4096 && i("Resource_limit"), Object.keys(k).length !== a.length + 1 && i("Invalid_request"), Array.from({ length: a.length }, (A, C) => {
          const d = k[String(C)];
          return (!d || !("value" in d)) && i("Invalid_request"), s(d.value, l + 1);
        });
      const j = /* @__PURE__ */ Object.create(null);
      for (const A of Object.keys(k)) {
        const C = k[A];
        "value" in C || i("Invalid_request"), C.value !== void 0 && (j[o(A)] = s(C.value, l + 1));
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
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && i("Invalid_request"), e;
  if (typeof e == "string")
    return f(e), e.length || i("Invalid_request"), e;
  const t = f(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && i("Invalid_request"), { uuid: t.uuid };
}
function we(e) {
  if (e === void 0) return !1;
  const t = f(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && i("Invalid_request"), t.includeChildren === !0;
}
function Ue(e) {
  typeof e != "string" && i("Invalid_request"), f(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || i("Invalid_request"), t;
}
function q(e) {
  return new Proxy(Object.freeze(e), {
    get(t, r, n) {
      if (r !== "then")
        return typeof r == "string" && !Object.prototype.hasOwnProperty.call(t, r) && i("Unsupported"), Reflect.get(t, r, n);
    }
  });
}
function xe(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function te(e) {
  const t = f(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema"].includes(r) && i("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && i("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(r) || typeof n != "boolean") && i("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && i("Invalid_request"), t;
}
function L(e, t = !1) {
  const r = f(e);
  (!r || typeof r != "object" || Array.isArray(r)) && i("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && i("Resource_limit");
  for (const [o, s] of n)
    W(o), s === null ? t || i("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && i("Unsupported");
  return Object.fromEntries(n);
}
function Re(e) {
  const t = f(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && i("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && i("Invalid_request"), r === "keepUUID" && n && i("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function ze(e) {
  const t = f(e);
  let r = 0, n = 0;
  const o = (s) => {
    ++r > 32 && i("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
    for (const l of Object.keys(s))
      (l === "uuid" || l === "customUUID") && i("Unsupported"), ["content", "properties", "children"].includes(l) || i("Invalid_request");
    typeof s.content != "string" && i("Invalid_request");
    const a = L(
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
function ke(e) {
  const t = f(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && i("Invalid_request"), L("properties" in t ? t.properties : {});
}
function W(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && i("Invalid_request"), _(e) > 64 && i("Resource_limit"), e;
}
function x(e) {
  return typeof e != "string" && i("Invalid_request"), f(e);
}
function $e(e, t, r = !1) {
  if (e === void 0) return;
  const n = f(e);
  (!n || typeof n != "object" || Array.isArray(n)) && i("Invalid_request");
  for (const [o, s] of Object.entries(n))
    t.includes(o) || i("Invalid_request"), r && typeof s != "boolean" && i("Invalid_request"), (!r || s !== !1) && i("Unsupported");
}
function De(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || i("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > me.length || t.some((r) => !me.includes(r)) || new Set(t).size !== t.length) && i("Invalid_request"), q({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let U = null, $ = null, oe = !1, R = !1;
const z = /* @__PURE__ */ new Set(), se = [], M = [];
let ae = 0;
function de(e) {
  return z.add(e), Promise.prototype.then.call(
    e,
    () => z.delete(e),
    () => z.delete(e)
  ), e;
}
class Ne extends Promise {
  then(t, r) {
    return de(super.then(t, r));
  }
}
function c(e) {
  if (!U) return Promise.reject(new P("Invalid_request"));
  const t = e(U).catch((r) => {
    throw typeof r == "string" && Ee.has(r) ? new P(r) : r;
  });
  return de(t);
}
function We(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new P("Unsupported")) : oe ? e === void 0 ? Promise.resolve() : Promise.reject(new P("Unsupported")) : new Ne(
    (t, r) => se.push({ callback: e, resolve: t, reject: r })
  );
}
const He = 32, Le = 8192, Me = 2048;
let E = 0;
function Ve(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(f(e));
  } catch (t) {
    if (t instanceof P) return `<${t.code}>`;
    throw t;
  }
}
function Fe(e, t) {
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
function T(e, t) {
  if (M.length >= He) {
    E++;
    return;
  }
  const r = Fe(
    t.map(Ve).join(" "),
    Me
  ), n = _(r);
  if (ae + n > Le) {
    E++;
    return;
  }
  ae += n, M.push({ level: e, text: r });
}
function Ie(e, ...t) {
  (typeof e != "string" || !e.length) && i("Invalid_request");
  const r = f({ query: e, inputs: t });
  return c(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function Ke(e) {
  const t = f(e);
  (!t || typeof t.text != "string" || !t.text.length) && i("Invalid_request");
  for (const r of Object.keys(t)) r !== "text" && i("Unsupported");
  return c((r) => r.querySimple(t));
}
const ge = /* @__PURE__ */ new Map(), J = /* @__PURE__ */ new Map(), Q = /* @__PURE__ */ new Map();
function Ze(e) {
  let t = "";
  for (const r of e) t += `${r.length}:${r}`;
  return t;
}
function Ge(e) {
  return c(
    (t) => t.allocateCallback(
      (r, n) => K(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && i("Invalid_request"), t.slot));
}
function Xe(e, t, r) {
  const n = Ze(e);
  r.set(n, t);
  let o = J.get(n);
  return o || (o = Ge((s) => {
    const a = ge.get(n);
    if (a) return a(s);
  }), J.set(n, o)), o;
}
function Se(e) {
  ge.delete(e);
  const t = J.get(e);
  return t ? (J.delete(e), t) : null;
}
function Ce(e) {
  e.length !== 0 && Promise.all(e).then((t) => c((r) => r.releaseCallbacks(t))).catch(
    (t) => T("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function Qe(e, t) {
  const r = Q.get(e), n = [];
  for (const o of t.keys())
    if (!r || !r.has(o)) {
      const s = Se(o);
      s && n.push(s);
    }
  Ce(n);
}
function Ye(e, t) {
  const r = [];
  for (const n of [...Q.get(e) ?? []])
    if (!t.has(n)) {
      const o = Se(n);
      o && r.push(o);
    }
  for (const [n, o] of t) ge.set(n, o);
  t.size === 0 ? Q.delete(e) : Q.set(e, new Set(t.keys())), Ce(r);
}
async function Y(e, t, r, n) {
  if (t > 64 && i("Resource_limit"), e !== null && typeof e == "object" && V.has(e))
    return await Y(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await Xe(r, e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return _(e) > 65536 && i("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || i("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && i("Resource_limit");
    const o = [];
    for (let s = 0; s < e.length; s++)
      o.push(await Y(e[s], t + 1, [...r, String(s)], n));
    return o;
  }
  if (typeof e == "object") {
    const o = Object.getPrototypeOf(e);
    o !== Object.prototype && o !== null && i("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e)) {
      _(a) > 128 && i("Resource_limit");
      const l = e[a];
      l !== void 0 && (s[a] = await Y(l, t + 1, [...r, a], n));
    }
    return s;
  }
  i("Invalid_request");
}
const ye = /* @__PURE__ */ new Map();
let ce = !1, le = !1, ue = !1;
function Te() {
  if (ye.size !== 0) {
    if (!U) {
      ue = !0;
      return;
    }
    le = !0, !ce && (ce = !0, de(Promise.resolve().then(Je)));
  }
}
async function pe(e, t) {
  const r = /* @__PURE__ */ new Map();
  try {
    const n = await Y(await t(), 0, [e], r);
    await c((o) => o.setUiTree(e, n)), Ye(e, r);
  } catch (n) {
    throw Qe(e, r), n;
  }
}
async function Je() {
  for (; le; ) {
    le = !1;
    for (const [e, t] of ye)
      try {
        await pe(e, t);
      } catch (r) {
        T("error", [r instanceof Error ? r : String(r)]);
      }
  }
  ce = !1;
}
const V = /* @__PURE__ */ new WeakSet();
function et(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, Te());
    }
  };
  return V.add(r), r;
}
function re(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request"), _(e) > 64 && i("Resource_limit"), e;
}
function b(e, t) {
  for (const r of Object.keys(e))
    t.includes(r) || i("Invalid_request");
}
function g(e, t) {
  return Object.freeze({ type: e, ...t });
}
const y = q({
  text(e) {
    return typeof e == "string" ? g("text", { content: e }) : (b(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), g("text", e));
  },
  button(e) {
    return b(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && i("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && i("Invalid_request"), g("button", e);
  },
  input(e) {
    return b(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && i("Invalid_request"), g("text-input", e);
  },
  checkbox(e) {
    return b(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && i("Invalid_request"), g("checkbox", e);
  },
  link(e) {
    return b(e, ["label", "url"]), g("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? g("column", { children: e }) : (b(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), g("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? g("row", { children: e }) : (b(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !V.has(e.flexWrap) && i("Invalid_request"), g("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return g("grid", { columns: 1, children: e });
    b(e, ["columns", "gap", "padding", "children"]);
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && V.has(r)) && i("Invalid_request"), g("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return b(e, ["diameter", "fill", "stroke", "strokeWidth"]), g("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return b(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && i("Invalid_request"), g("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? g("overlay", { children: e }) : (b(e, ["alignment", "children"]), g("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return b(e, ["alignment", "child"]), g("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return b(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && i("Invalid_request"), g("hoverable", e);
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
    return Array.isArray(e) ? g("canvas", { children: e }) : (b(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "zoomEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || e.zoomEnabled !== void 0 && typeof e.zoomEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && i("Invalid_request"), g("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return b(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && i("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return b(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return b(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), g("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return b(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && i("Invalid_request"), g("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return b(e, ["tex", "display", "color", "fontSize"]), g("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? g("rich-text", { runs: e }) : (b(e, ["runs"]), g("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return b(e, ["key", "group", "child"]), g("drop-target", e);
  },
  dragSource(e) {
    b(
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
    return b(e, ["uuid", "editable"]), g("block", e);
  }
});
function Z(e, t, r) {
  if (!R) return Promise.reject(new P("Unsupported"));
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
      (a, l) => K(a, async () => (await r(l), []))
    )
  );
}
function _e(e) {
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
const H = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, qe = {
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
  return typeof t != "function" && i("Invalid_request"), H[e].push(t), qe[e] ? Promise.resolve() : c(
    (r) => r.subscribeEvent(
      e,
      (n, o) => K(n, async () => {
        const s = f(o);
        for (const a of H[e]) await a(s);
        return [];
      })
    )
  ).then(
    () => {
      qe[e] = !0;
    },
    (r) => {
      const n = H[e].indexOf(t);
      throw n >= 0 && H[e].splice(n, 1), r;
    }
  );
}
const tt = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], rt = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function Ae(e) {
  const t = f(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  for (const l of Object.keys(r))
    ["url", "method", "headers", "body"].includes(l) || i("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && i("Invalid_request"), _(r.url) > 2048 && i("Resource_limit");
  const o = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  tt.includes(o) || i("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && i("Invalid_request");
    const l = Object.entries(r.headers);
    l.length > 32 && i("Resource_limit");
    const m = /* @__PURE__ */ new Set();
    for (const [w, k] of l) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(w) || _(w) > 64 || typeof k != "string" || /[\u0000-\u001f\u007f]/.test(k)) && i("Invalid_request"), _(k) > 2048 && i("Resource_limit");
      const j = w.toLowerCase();
      (rt.has(j) || m.has(j)) && i("Invalid_request"), m.add(j), s[w] = k;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && i("Invalid_request"), _(r.body) > 24 * 1024 && i("Resource_limit"));
  const a = { url: r.url, method: o, headers: s };
  return typeof r.body == "string" && (a.body = r.body), f(a);
}
function nt(e) {
  const t = f(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && i("Invalid_request"), q({
    status: r.status,
    headers: xe(r.headers),
    body: r.body
  });
}
const F = /* @__PURE__ */ new Map();
let D = null;
function it(e) {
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
async function ot(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = F.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: xe(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (F.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (F.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function st() {
  if (!D) {
    const e = S(
      "network",
      (t) => ot(t)
    );
    D = e, e.catch(() => {
      D === e && (D = null);
    });
  }
  return D;
}
function at(e, t) {
  const r = f(t), n = ["key", "title", "width", "height", "chrome"];
  (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => !n.includes(s)) || typeof r.key != "string" || typeof r.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.title.length || r.width !== void 0 && (typeof r.width != "number" || r.width <= 0 || r.width > 1) || r.height !== void 0 && (typeof r.height != "number" || r.height <= 0 || r.height > 1) || r.chrome !== void 0 && r.chrome !== "framed" && r.chrome !== "frameless") && i("Invalid_request"), (_(r.key) > 64 || _(r.title) > 128) && i("Resource_limit");
  const o = { key: r.key, title: r.title, kind: e };
  return typeof r.width == "number" && (o.width = r.width), typeof r.height == "number" && (o.height = r.height), typeof r.chrome == "string" && (o.chrome = r.chrome), o;
}
async function ne(e, t, r) {
  r !== void 0 && typeof r != "function" && i("Invalid_request");
  const n = at(e, t), o = n.key;
  await c((s) => s.registerSurface(n)), r !== void 0 && (await pe(o, r), ye.set(o, r));
}
function v(e, ...t) {
  const r = f([e, ...t]);
  return c((n) => n.graphSchema(r));
}
const G = /* @__PURE__ */ new Set();
function Pe(e) {
  typeof e != "function" && i("Invalid_request"), (!$?.grantedCapabilities.includes("graph_read") || !$.grantedCapabilities.includes("db_query")) && i("Permission_denied"), H.db.length || S("db", async (r) => {
    for (const n of [...G])
      G.has(n) && await n(r);
  });
  const t = (r) => e(r);
  return G.add(t), () => {
    G.delete(t);
  };
}
const p = q({
  ready: We,
  get baseInfo() {
    return $ || i("Invalid_request"), $;
  },
  Editor: q({
    getAllTags: () => v("getAllTags"),
    getAllProperties: () => v("getAllProperties"),
    getTagsByName: (e) => v("getTagsByName", e),
    getTag: (e) => v("getTag", u(e)),
    getTagObjects: (e) => v("getTagObjects", u(e)),
    getProperty: (e) => v("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: r, ...n } = t;
      if (r === void 0)
        return v("createTag", e, n);
      const o = f(r);
      Array.isArray(o) || i("Invalid_request"), o.length > 32 && i("Resource_limit");
      for (const s of o)
        (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request"), W(s.name);
      return v("createTagWithProperties", e, n, o);
    },
    upsertProperty(e, t = {}, r = {}) {
      return v("upsertProperty", e, t, r);
    },
    removeProperty: (e) => v("removeProperty", e),
    addBlockTag(e, t) {
      return v("addBlockTag", u(e), u(t));
    },
    removeBlockTag(e, t) {
      return v("removeBlockTag", u(e), u(t));
    },
    addTagProperty(e, t) {
      return v("addTagProperty", u(e), u(t));
    },
    removeTagProperty(e, t) {
      return v("removeTagProperty", u(e), u(t));
    },
    addTagExtends(e, t) {
      return v("addTagExtends", u(e), u(t));
    },
    removeTagExtends(e, t) {
      return v("removeTagExtends", u(e), u(t));
    },
    setPropertyNodeTags(e, t) {
      return v("setPropertyNodeTags", u(e), t);
    },
    addPropertyValueChoices(e, t) {
      return v("addPropertyValueChoices", u(e), t.map(u));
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
      const n = u(e), o = ze(t), s = Re(r);
      return c((a) => a.insertBatchBlock(n, o, s));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = u(e), o = x(t), s = ke(r);
      return c(
        (a) => a.insertPageBlock(n, o, "prepend", s)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = u(e), o = x(t), s = ke(r);
      return c(
        (a) => a.insertPageBlock(n, o, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const r = u(e), n = L(t, !0);
      return c((o) => o.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = u(e), n = L(t);
      return c((o) => o.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = u(e), o = x(t), s = f(r);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      const { properties: a = {}, ...l } = s, m = L(a), w = te(l);
      return c(
        (k) => k.createBlockWithProperties(n, o, w, m)
      );
    },
    getCurrentPageBlocksTree() {
      return c((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return c((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = u(e), n = Ue(t);
      return c((o) => o.getBlockProperty(r, n));
    },
    getPageProperties(e) {
      const t = u(e);
      return c((r) => r.getPageProperties(t));
    },
    getTodayPage() {
      return c((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && i("Unsupported"), c((t) => t.getAllPages());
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
      const n = u(e), o = u(t), s = f(r);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([a, l]) => !["before", "children"].includes(a) || typeof l != "boolean"
      ) || s.before && s.children) && i("Invalid_request"), c((a) => a.moveBlock(n, o, s));
    },
    createPage(e, t, r = {}) {
      const n = x(e), o = f(r);
      if (n.trim() || i("Invalid_request"), t !== void 0) {
        const s = f(t);
        (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request"), Object.keys(s).length && i("Unsupported");
      }
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      for (const [s, a] of Object.entries(o))
        s === "customUUID" ? (typeof a != "string" && i("Invalid_request"), te({ customUUID: a })) : s === "redirect" ? a !== !1 && i("Unsupported") : ["journal", "class", "schema"].includes(s) ? i("Unsupported") : i("Invalid_request");
      return c((s) => s.createPage(n, o));
    },
    renamePage(e, t) {
      const r = u(e), n = x(t);
      return n.trim() || i("Invalid_request"), c((o) => o.renamePage(r, n));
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
      const r = we(t), n = u(e);
      return c(
        (o) => r ? o.getBlockTree(n) : o.getBlock(n)
      );
    },
    getPage(e, t) {
      we(t) && i("Unsupported");
      const r = u(e);
      return c((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = u(e);
      return c((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = u(e), o = x(t), s = te(r);
      return c((a) => a.insertBlock(n, o, s));
    },
    updateBlock(e, t, r = {}) {
      const n = u(e), o = x(t), s = f(r);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      for (const l of Object.keys(s))
        l === "schema" && i("Unsupported"), l !== "properties" && i("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request"), Object.keys(a).length > 32 && i("Resource_limit");
      for (const [l, m] of Object.entries(a))
        W(l), m !== null && !["string", "number", "boolean"].includes(typeof m) && i("Unsupported");
      return c(
        (l) => l.updateBlock(
          n,
          o,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const o = u(e), s = W(t), a = f(r);
      if (a === null && i("Invalid_request"), Array.isArray(a) || n?.reset || n?.entityId) {
        const l = f(n ?? {});
        for (const [m, w] of Object.entries(l))
          (!["reset", "entityId"].includes(m) || typeof w != "boolean") && i("Invalid_request");
        return v(
          "assignProperty",
          o,
          s,
          Array.isArray(a) ? a : [a],
          l.reset ?? !1,
          l.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && i("Unsupported"), $e(n, ["reset", "entityId"], !0), c((l) => l.upsertBlockProperty(o, s, a));
    },
    removeBlockProperty(e, t) {
      const r = u(e), n = W(t);
      return c((o) => o.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = u(e);
      return c((r) => r.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return Z("block-context-menu", e, t);
    }
  }),
  DB: q({
    onChanged: Pe,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && i("Invalid_request"), Pe(({ blocks: r, txData: n, txMeta: o }) => {
        const s = r.find((a) => a.uuid === e);
        if (s) return t(s, n, o);
      });
    },
    q: Ie,
    datascriptQuery: Ie,
    querySimple: Ke
  }),
  state: et,
  ui: y,
  useSettingsSchema(e) {
    if (!R) return Promise.reject(new P("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && i("Invalid_request");
    const t = e.map((r) => {
      const n = f(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && i("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && i("Invalid_request"), n;
    });
    return c((r) => r.useSettingsSchema(t));
  },
  Settings: q({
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
  Network: q({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = Ae(e);
      return nt(await c((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = Ae(e), n = it(t);
      await st();
      const o = f(await c((a) => a.networkFetchStream(r)));
      (!o || typeof o != "object" || Array.isArray(o) || typeof o.streamId != "number" || !Number.isInteger(
        o.streamId
      )) && i("Invalid_request");
      const s = o.streamId;
      return F.set(s, n), q({
        streamId: s,
        async cancel() {
          F.delete(s), await c((a) => a.networkCancelStream(s));
        }
      });
    }
  }),
  UI: q({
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
      return ne("panel", e, t);
    },
    async setTree(e, t) {
      const r = re(e);
      await pe(r, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && i("Invalid_request"), ne("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && i("Invalid_request"), ne("popup", e, t);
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
      const r = re(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await c((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = re(e);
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
  App: q({
    navigate(e) {
      return c((t) => t.navigate(_e(e)));
    },
    openInSidebar(e) {
      return c((t) => t.openInSidebar(_e(e)));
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
      return Z("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return Z("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return Z("command-palette", e, t);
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
      const e = f(await c((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request"), e;
    }
  }),
  Commands: q({
    registerEditorCommand(e, t) {
      if (!R) return Promise.reject(new P("Unsupported"));
      typeof t != "function" && i("Invalid_request");
      const r = f(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((o) => {
        const s = o.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && i("Invalid_request"), (_(r.key) > 64 || _(r.label) > 128) && i("Resource_limit");
      const n = { key: r.key, label: r.label };
      return c(
        (o) => o.registerEditorCommand(
          n,
          (s) => K(s, async () => {
            const a = await t();
            return f(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: p });
Object.defineProperty(globalThis, "console", {
  value: q({
    log: (...e) => T("info", e),
    info: (...e) => T("info", e),
    warn: (...e) => T("warn", e),
    error: (...e) => T("error", e),
    debug: (...e) => T("debug", e)
  })
});
async function Be() {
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
async function K(e, t) {
  U && i("Invalid_request"), U = e;
  try {
    const r = await t();
    return ue && (ue = !1, Te()), await Be(), r;
  } finally {
    try {
      for (; M.length; ) {
        const r = M.shift();
        await c((n) => n.log(r.level, r.text));
      }
      if (E) {
        const r = E;
        E = 0, await c(
          (n) => n.log("warn", `${r} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      M.length = 0, ae = 0, E = 0, U = null;
    }
  }
}
async function At(e) {
  if (R && i("Invalid_request"), oe) return [];
  R = !0;
  try {
    return await K(e, async () => {
      $ = De(await c((r) => r.getPluginInfo())), oe = !0;
      const t = [];
      for (const r of se.splice(0))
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
      return await Promise.all(t), await Be(), [];
    });
  } catch (t) {
    for (const r of se.splice(0))
      r.reject(t);
    throw t;
  } finally {
    R = !1;
  }
}
const je = "#111827", X = "#64748b", ct = "#94a3b8", lt = "#fffdf7", ut = "#e2e8f0", ft = "#2563eb", dt = "#059669", gt = "#b45309", yt = 160, pt = 1200;
function ht(e) {
  return typeof e == "string" ? e.trim() : "";
}
function B(e, t) {
  const r = Array.from(e.replace(/\s+/g, " ").trim());
  return r.length > t ? `${r.slice(0, t - 1).join("")}…` : r.join("");
}
function he(e) {
  const t = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: '"',
    apos: "'",
    nbsp: " ",
    lsquo: "‘",
    rsquo: "’",
    ldquo: "“",
    rdquo: "”",
    ndash: "–",
    mdash: "—",
    hellip: "…"
  };
  return e.replace(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]+);/gi, (r, n) => {
    const o = String(n).toLowerCase();
    if (o.startsWith("#x") || o.startsWith("#")) {
      const s = o.startsWith("#x") ? parseInt(o.slice(2), 16) : parseInt(o.slice(1), 10);
      return Number.isInteger(s) && s >= 0 && s <= 1114111 ? String.fromCodePoint(s) : "�";
    }
    return t[o] ?? r;
  });
}
function ie(e, t) {
  const r = new RegExp(`${t}\\s*=\\s*(["'])(.*?)\\1`, "i"), n = e.match(r);
  return n ? he(n[2] ?? "").trim() : "";
}
function bt(e, t) {
  const r = [], n = new RegExp(`<${t}\\b`, "gi");
  let o;
  for (; o = n.exec(e); ) {
    let s = "";
    for (let a = n.lastIndex; a < e.length; a += 1) {
      const l = e[a];
      if (s)
        l === s && (s = "");
      else if (l === '"' || l === "'")
        s = l;
      else if (l === ">") {
        r.push(e.slice(o.index, a + 1)), n.lastIndex = a + 1;
        break;
      }
    }
  }
  return r;
}
function N(e, t) {
  const r = bt(e, "meta");
  for (const n of t)
    for (const o of r) {
      if ((ie(o, "property") || ie(o, "name")).toLowerCase() !== n) continue;
      const a = ie(o, "content");
      if (a) return a;
    }
  return "";
}
function vt(e, t) {
  for (const r of t) {
    const n = e.match(r);
    if (n?.[1]) return he(n[1]).trim();
  }
  return "";
}
function mt(e) {
  const r = e.replace(/<script\b[\s\S]*?<\/script>/gi, " ").replace(/<style\b[\s\S]*?<\/style>/gi, " ").replace(/<noscript\b[\s\S]*?<\/noscript>/gi, " ").replace(/<svg\b[\s\S]*?<\/svg>/gi, " ").replace(/<form\b[\s\S]*?<\/form>/gi, " ").replace(/<!--[\s\S]*?-->/g, " ").replace(/<\/(p|div|li|h1|h2|h3|h4|blockquote|section|article)>/gi, "\0").replace(/<br\s*\/?>/gi, "\0").replace(/<[^>]+>/g, " ");
  return he(r).replace(/\r?\n/g, " ").split("\0").map((n) => n.replace(/\s+/g, " ").trim()).filter((n) => n.length >= 36).slice(0, 12).join(`

`);
}
function fe(e) {
  return (e.match(/^https?:\/\/([^/?#:]+)/i)?.[1] ?? "").replace(/^www\./i, "").toLowerCase();
}
function wt(e) {
  const t = e.trim();
  if (!t) return "";
  const r = /^https?:\/\//i.test(t) ? t : `https://${t}`;
  return /^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(r) ? r : "";
}
function Oe(e, t) {
  const r = e.replace(/[\[\]]/g, "").replace(/\//g, "-").replace(/\s+/g, " ").trim();
  return B(r || t, yt);
}
function kt(e, t, r) {
  const n = vt(t, [/<title[^>]*>([\s\S]*?)<\/title>/i]), o = t.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i)?.[1] ?? t.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? t.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1] ?? t, s = mt(o), a = fe(e) || "Untitled clip", l = {
    url: e,
    domain: fe(e),
    title: Oe(
      N(t, ["og:title", "twitter:title"]) || n,
      a
    ),
    author: N(t, ["author", "article:author", "twitter:creator"]),
    published: N(t, ["article:published_time", "date", "pubdate"]),
    description: N(t, ["description", "og:description", "twitter:description"]),
    excerpt: "",
    content: s,
    image: N(t, ["og:image", "twitter:image"]),
    truncated: r
  };
  return l.excerpt = B(l.description || s, pt), l;
}
function It() {
  const e = /* @__PURE__ */ new Date(), t = `${e.getMonth() + 1}`.padStart(2, "0"), r = `${e.getDate()}`.padStart(2, "0");
  return `${e.getFullYear()}-${t}-${r}`;
}
function _t(e, t) {
  const r = [
    { content: `Source: [${e.domain || e.url}](${e.url})` },
    { content: `Clipped: ${It()}` }
  ];
  if (e.author && r.push({ content: `Author: ${e.author}` }), e.published && r.push({ content: `Published: ${e.published}` }), e.excerpt && r.push({ content: "Excerpt", children: [{ content: e.excerpt }] }), t && e.content) {
    const o = e.content.split(/\n\n+/).map((s) => B(s, 1800)).filter(Boolean).slice(0, 8).map((s) => ({ content: s }));
    r.push({ content: "Article text", children: o });
  }
  e.truncated && r.push({ content: "Note: the source response was truncated by the portable network limit." });
  const n = {
    "source-url": e.url,
    "clip-domain": e.domain
  };
  return e.author && (n["clip-author"] = e.author), e.published && (n["clip-published"] = e.published), [
    {
      content: `Clipped from [${e.domain || "source"}](${e.url})`,
      properties: n,
      children: r
    }
  ];
}
async function qt(e) {
  let t = 0, r = "", n = !1;
  return await new Promise((o, s) => {
    p.Network.fetchStream(
      {
        url: e,
        method: "GET",
        headers: {
          accept: "text/html,application/xhtml+xml",
          "user-agent": "Logseq Web Clipper/0.1"
        }
      },
      {
        onResponse: (a) => {
          t = a.status;
        },
        onChunk: (a) => {
          r.length < 9e5 && (r += a);
        },
        onDone: (a) => {
          n = a.truncated, o();
        },
        onError: (a) => {
          s(new Error(a.error || "Could not fetch that page."));
        }
      }
    ).catch(s);
  }), { body: r, statusCode: t, truncated: n };
}
p.ready(async () => {
  const e = p.state(""), t = p.state(""), r = p.state(null), n = p.state("Paste a public article URL, then fetch a preview before saving."), o = p.state(!1), s = p.state(!1), a = p.state(!1), l = p.state(null);
  let m = 0;
  async function w() {
    const d = wt(e.value);
    if (!d) {
      n.value = "Enter a valid public http(s) URL first.";
      return;
    }
    if (o.value) return;
    const h = ++m;
    o.value = !0, s.value = !1, l.value = null, r.value = null, n.value = `Fetching ${fe(d) || d}…`;
    try {
      const I = await qt(d);
      if (h !== m) return;
      if (I.statusCode < 200 || I.statusCode >= 300)
        throw new Error(`The page returned HTTP ${I.statusCode}.`);
      const O = kt(d, I.body, I.truncated);
      r.value = O, t.value = O.title, n.value = `Ready to save “${B(O.title, 72)}”. Review the metadata first.`;
    } catch (I) {
      if (h !== m) return;
      n.value = I instanceof Error ? I.message : String(I);
    } finally {
      h === m && (o.value = !1);
    }
  }
  async function k() {
    try {
      const d = await p.Editor.getTagsByName("WebClip");
      return Array.isArray(d) && d.length ? d[0] : await p.Editor.createTag("WebClip");
    } catch {
      return null;
    }
  }
  async function j() {
    const d = r.value;
    if (!(!d || s.value)) {
      s.value = !0, l.value = null, n.value = `Saving “${B(t.value || d.title, 72)}”…`;
      try {
        const h = Oe(t.value || d.title, d.domain || "Untitled clip");
        let I = await p.Editor.getPage(h);
        I?.uuid || (I = await p.Editor.createPage(h, {}, { redirect: !1 }));
        const O = await p.Editor.insertBatchBlock(I.uuid, _t({ ...d, title: h }, a.value), {}), ee = await k(), be = Array.isArray(O) ? ht(O[0]?.uuid) : "";
        if (ee && be)
          try {
            await p.Editor.addBlockTag(be, ee.uuid ?? ee.id);
          } catch {
          }
        try {
          const ve = await p.Editor.getTodayPage();
          ve?.uuid && await p.Editor.appendBlockInPage(ve.uuid, `Clipped [[${h}]] — ${d.domain}`);
        } catch {
        }
        l.value = { pageUuid: I.uuid, pageTitle: h }, n.value = `Saved to [[${h}]]. A journal receipt was added when today's page was available.`, await p.UI.showMsg("Clip saved to Logseq.", "success");
      } catch (h) {
        n.value = h instanceof Error ? h.message : String(h);
      } finally {
        s.value = !1;
      }
    }
  }
  function A(d, h) {
    return h ? [
      y.row({ gap: 8 }, [
        y.text({ content: d, size: 12, color: ct }),
        y.text({ content: h, size: 12, color: X })
      ])
    ] : [];
  }
  function C(d) {
    return y.column({ gap: 10, padding: 14, background: lt, borderColor: ut, borderWidth: 1, cornerRadius: 14 }, [
      y.row({ gap: 8, cross: "center" }, [
        y.text({ content: "Preview", size: 13, weight: 650, color: ft }),
        ...d.truncated ? [y.text({ content: "truncated source", size: 11, color: gt })] : []
      ]),
      y.input({
        value: t,
        placeholder: "Clip title…",
        onChange: (h) => {
          t.value = String(h?.value ?? "");
        }
      }),
      y.column({ gap: 5 }, [
        ...A("Domain", d.domain),
        ...A("Author", d.author),
        ...A("Published", d.published),
        ...A("URL", B(d.url, 96))
      ]),
      y.divider(),
      y.text({ content: d.excerpt || "No article excerpt could be extracted. You can still save the metadata and source link.", size: 13, color: je, lineHeight: 19 }),
      y.row({ gap: 7, cross: "center" }, [
        y.checkbox({
          checked: a,
          label: "Include extracted article text",
          onToggle: () => {
            a.value = !a.value;
          }
        }),
        y.text({ content: "Include extracted article text", size: 12, color: X })
      ]),
      y.row({ gap: 8 }, [
        y.button({
          label: "Save clip",
          variant: "primary",
          onPress: () => {
            j();
          }
        }),
        y.button({
          label: "Refetch",
          variant: "outline",
          onPress: () => {
            w();
          }
        })
      ])
    ]);
  }
  await p.UI.popup(
    { key: "main", title: "Web Clipper", width: 0.72, height: 0.82, chrome: "framed" },
    () => {
      const d = r.value;
      return y.column({ gap: 12, padding: 2 }, [
        y.row({ gap: 8, cross: "end" }, [
          y.column({ widthViewport: 0.5 }, [
            y.input({
              value: e,
              placeholder: "https://example.com/article…",
              onChange: (h) => {
                e.value = String(h?.value ?? "");
              },
              onSubmit: () => {
                w();
              }
            })
          ]),
          y.button({
            label: "Fetch preview",
            variant: "primary",
            onPress: () => {
              w();
            }
          })
        ]),
        y.text({ content: n.value, size: 12, color: l.value ? dt : X, lineHeight: 17 }),
        ...d ? [y.scroll(C(d), "vertical")] : [
          y.column({ main: "center", cross: "center", gap: 10, paddingVertical: 64 }, [
            y.text({ content: "Clip the substance, not the noise.", size: 18, weight: 650, color: je }),
            y.text({
              content: "Fetch a preview, check title and metadata, then save a structured page with a journal receipt.",
              size: 13,
              color: X,
              align: "center"
            })
          ])
        ],
        ...l.value ? [
          y.row({ gap: 8 }, [
            y.button({
              label: `Open ${B(l.value.pageTitle, 34)}`,
              variant: "outline",
              onPress: () => {
                const h = l.value;
                h && p.App.navigate({ kind: "page", uuid: h.pageUuid });
              }
            })
          ])
        ] : []
      ]);
    }
  ), await p.App.registerToolbarItem(
    { key: "web-clipper-open", label: "Clip a web page", icon: "link" },
    () => {
    }
  ), await p.App.registerCommandPalette(
    { key: "web-clipper-palette", label: "Web Clipper: clip a URL" },
    () => p.UI.setPopupVisible("main", !0)
  );
});
export {
  At as run
};
