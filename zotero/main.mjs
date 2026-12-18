const ke = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class O extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const ze = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function i(e) {
  throw new O(e);
}
function _(e) {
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
    const u = _(a);
    return r += u, (u > 32768 || r > 65536) && i("Resource_limit"), a;
  }
  function s(a, u) {
    if ((++t > 4096 || u > 16 || (r += 16) > 65536) && i("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return o(a);
    if (typeof a == "number")
      return Number.isFinite(a) || i("Invalid_request"), a;
    (typeof a != "object" || n.has(a)) && i("Invalid_request");
    const w = Array.isArray(a), k = Object.getPrototypeOf(a);
    (w ? k !== Array.prototype : k !== Object.prototype && k !== null) && i("Invalid_request"), n.add(a);
    try {
      const I = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(I).some((U) => typeof U != "string") && i("Invalid_request"), w)
        return a.length > 4096 && i("Resource_limit"), Object.keys(I).length !== a.length + 1 && i("Invalid_request"), Array.from({ length: a.length }, (U, B) => {
          const R = I[String(B)];
          return (!R || !("value" in R)) && i("Invalid_request"), s(R.value, u + 1);
        });
      const P = /* @__PURE__ */ Object.create(null);
      for (const U of Object.keys(I)) {
        const B = I[U];
        "value" in B || i("Invalid_request"), B.value !== void 0 && (P[o(U)] = s(B.value, u + 1));
      }
      return P;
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
function we(e) {
  if (e === void 0) return !1;
  const t = y(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && i("Invalid_request"), t.includeChildren === !0;
}
function $e(e) {
  typeof e != "string" && i("Invalid_request"), y(e);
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
function Te(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function oe(e) {
  const t = y(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema"].includes(r) && i("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && i("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(r) || typeof n != "boolean") && i("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && i("Invalid_request"), t;
}
function W(e, t = !1) {
  const r = y(e);
  (!r || typeof r != "object" || Array.isArray(r)) && i("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && i("Resource_limit");
  for (const [o, s] of n)
    L(o), s === null ? t || i("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && i("Unsupported");
  return Object.fromEntries(n);
}
function De(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && i("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && i("Invalid_request"), r === "keepUUID" && n && i("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function Ne(e) {
  const t = y(e);
  let r = 0, n = 0;
  const o = (s) => {
    ++r > 32 && i("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
    for (const u of Object.keys(s))
      (u === "uuid" || u === "customUUID") && i("Unsupported"), ["content", "properties", "children"].includes(u) || i("Invalid_request");
    typeof s.content != "string" && i("Invalid_request");
    const a = W(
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
function Ie(e) {
  const t = y(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && i("Invalid_request"), W("properties" in t ? t.properties : {});
}
function L(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && i("Invalid_request"), _(e) > 64 && i("Resource_limit"), e;
}
function x(e) {
  return typeof e != "string" && i("Invalid_request"), y(e);
}
function Ze(e, t, r = !1) {
  if (e === void 0) return;
  const n = y(e);
  (!n || typeof n != "object" || Array.isArray(n)) && i("Invalid_request");
  for (const [o, s] of Object.entries(n))
    t.includes(o) || i("Invalid_request"), r && typeof s != "boolean" && i("Invalid_request"), (!r || s !== !1) && i("Unsupported");
}
function He(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || i("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > ke.length || t.some((r) => !ke.includes(r)) || new Set(t).size !== t.length) && i("Invalid_request"), q({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let $ = null, Z = null, le = !1, D = !1;
const N = /* @__PURE__ */ new Set(), ue = [], F = [];
let fe = 0;
function he(e) {
  return N.add(e), Promise.prototype.then.call(
    e,
    () => N.delete(e),
    () => N.delete(e)
  ), e;
}
class Me extends Promise {
  then(t, r) {
    return he(super.then(t, r));
  }
}
function c(e) {
  if (!$) return Promise.reject(new O("Invalid_request"));
  const t = e($).catch((r) => {
    throw typeof r == "string" && ze.has(r) ? new O(r) : r;
  });
  return he(t);
}
function Le(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new O("Unsupported")) : le ? e === void 0 ? Promise.resolve() : Promise.reject(new O("Unsupported")) : new Me(
    (t, r) => ue.push({ callback: e, resolve: t, reject: r })
  );
}
const Ve = 32, We = 8192, Fe = 2048;
let z = 0;
function Ke(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(y(e));
  } catch (t) {
    if (t instanceof O) return `<${t.code}>`;
    throw t;
  }
}
function Ge(e, t) {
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
function E(e, t) {
  if (F.length >= Ve) {
    z++;
    return;
  }
  const r = Ge(
    t.map(Ke).join(" "),
    Fe
  ), n = _(r);
  if (fe + n > We) {
    z++;
    return;
  }
  fe += n, F.push({ level: e, text: r });
}
function _e(e, ...t) {
  (typeof e != "string" || !e.length) && i("Invalid_request");
  const r = y({ query: e, inputs: t });
  return c(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function Je(e) {
  const t = y(e);
  (!t || typeof t.text != "string" || !t.text.length) && i("Invalid_request");
  for (const r of Object.keys(t)) r !== "text" && i("Unsupported");
  return c((r) => r.querySimple(t));
}
const be = /* @__PURE__ */ new Map(), ie = /* @__PURE__ */ new Map(), te = /* @__PURE__ */ new Map();
function Qe(e) {
  let t = "";
  for (const r of e) t += `${r.length}:${r}`;
  return t;
}
function Xe(e) {
  return c(
    (t) => t.allocateCallback(
      (r, n) => J(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && i("Invalid_request"), t.slot));
}
function Ye(e, t, r) {
  const n = Qe(e);
  r.set(n, t);
  let o = ie.get(n);
  return o || (o = Xe((s) => {
    const a = be.get(n);
    if (a) return a(s);
  }), ie.set(n, o)), o;
}
function Oe(e) {
  be.delete(e);
  const t = ie.get(e);
  return t ? (ie.delete(e), t) : null;
}
function Be(e) {
  e.length !== 0 && Promise.all(e).then((t) => c((r) => r.releaseCallbacks(t))).catch(
    (t) => E("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function et(e, t) {
  const r = te.get(e), n = [];
  for (const o of t.keys())
    if (!r || !r.has(o)) {
      const s = Oe(o);
      s && n.push(s);
    }
  Be(n);
}
function tt(e, t) {
  const r = [];
  for (const n of [...te.get(e) ?? []])
    if (!t.has(n)) {
      const o = Oe(n);
      o && r.push(o);
    }
  for (const [n, o] of t) be.set(n, o);
  t.size === 0 ? te.delete(e) : te.set(e, new Set(t.keys())), Be(r);
}
async function re(e, t, r, n) {
  if (t > 64 && i("Resource_limit"), e !== null && typeof e == "object" && K.has(e))
    return await re(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await Ye(r, e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return _(e) > 65536 && i("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || i("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && i("Resource_limit");
    const o = [];
    for (let s = 0; s < e.length; s++)
      o.push(await re(e[s], t + 1, [...r, String(s)], n));
    return o;
  }
  if (typeof e == "object") {
    const o = Object.getPrototypeOf(e);
    o !== Object.prototype && o !== null && i("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e)) {
      _(a) > 128 && i("Resource_limit");
      const u = e[a];
      u !== void 0 && (s[a] = await re(u, t + 1, [...r, a], n));
    }
    return s;
  }
  i("Invalid_request");
}
const ve = /* @__PURE__ */ new Map();
let de = !1, ye = !1, ge = !1;
function xe() {
  if (ve.size !== 0) {
    if (!$) {
      ge = !0;
      return;
    }
    ye = !0, !de && (de = !0, he(Promise.resolve().then(rt)));
  }
}
async function me(e, t) {
  const r = /* @__PURE__ */ new Map();
  try {
    const n = await re(await t(), 0, [e], r);
    await c((o) => o.setUiTree(e, n)), tt(e, r);
  } catch (n) {
    throw et(e, r), n;
  }
}
async function rt() {
  for (; ye; ) {
    ye = !1;
    for (const [e, t] of ve)
      try {
        await me(e, t);
      } catch (r) {
        E("error", [r instanceof Error ? r : String(r)]);
      }
  }
  de = !1;
}
const K = /* @__PURE__ */ new WeakSet();
function nt(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, xe());
    }
  };
  return K.add(r), r;
}
function se(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request"), _(e) > 64 && i("Resource_limit"), e;
}
function b(e, t) {
  for (const r of Object.keys(e))
    t.includes(r) || i("Invalid_request");
}
function p(e, t) {
  return Object.freeze({ type: e, ...t });
}
const m = q({
  text(e) {
    return typeof e == "string" ? p("text", { content: e }) : (b(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), p("text", e));
  },
  button(e) {
    return b(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && i("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && i("Invalid_request"), p("button", e);
  },
  input(e) {
    return b(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && i("Invalid_request"), p("text-input", e);
  },
  checkbox(e) {
    return b(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && i("Invalid_request"), p("checkbox", e);
  },
  link(e) {
    return b(e, ["label", "url"]), p("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? p("column", { children: e }) : (b(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), p("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? p("row", { children: e }) : (b(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !K.has(e.flexWrap) && i("Invalid_request"), p("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return p("grid", { columns: 1, children: e });
    b(e, ["columns", "gap", "padding", "children"]);
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && K.has(r)) && i("Invalid_request"), p("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return b(e, ["diameter", "fill", "stroke", "strokeWidth"]), p("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return b(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && i("Invalid_request"), p("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? p("overlay", { children: e }) : (b(e, ["alignment", "children"]), p("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return b(e, ["alignment", "child"]), p("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return b(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && i("Invalid_request"), p("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && K.has(t)) && i("Invalid_request"), p("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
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
    return Array.isArray(e) ? p("canvas", { children: e }) : (b(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && i("Invalid_request"), p("canvas", {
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
    return b(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), p("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return b(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && i("Invalid_request"), p("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return b(e, ["tex", "display", "color", "fontSize"]), p("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? p("rich-text", { runs: e }) : (b(e, ["runs"]), p("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return b(e, ["key", "group", "child"]), p("drop-target", e);
  },
  dragSource(e) {
    b(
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
    return b(e, ["uuid", "editable"]), p("block", e);
  }
});
function Y(e, t, r) {
  if (!D) return Promise.reject(new O("Unsupported"));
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
      (a, u) => J(a, async () => (await r(u), []))
    )
  );
}
function qe(e) {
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
const V = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, Ae = {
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
  return typeof t != "function" && i("Invalid_request"), V[e].push(t), Ae[e] ? Promise.resolve() : c(
    (r) => r.subscribeEvent(
      e,
      (n, o) => J(n, async () => {
        const s = y(o);
        for (const a of V[e]) await a(s);
        return [];
      })
    )
  ).then(
    () => {
      Ae[e] = !0;
    },
    (r) => {
      const n = V[e].indexOf(t);
      throw n >= 0 && V[e].splice(n, 1), r;
    }
  );
}
const it = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], ot = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function Pe(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  for (const u of Object.keys(r))
    ["url", "method", "headers", "body"].includes(u) || i("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && i("Invalid_request"), _(r.url) > 2048 && i("Resource_limit");
  const o = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  it.includes(o) || i("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && i("Invalid_request");
    const u = Object.entries(r.headers);
    u.length > 32 && i("Resource_limit");
    const w = /* @__PURE__ */ new Set();
    for (const [k, I] of u) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(k) || _(k) > 64 || typeof I != "string" || /[\u0000-\u001f\u007f]/.test(I)) && i("Invalid_request"), _(I) > 2048 && i("Resource_limit");
      const P = k.toLowerCase();
      (ot.has(P) || w.has(P)) && i("Invalid_request"), w.add(P), s[k] = I;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && i("Invalid_request"), _(r.body) > 24 * 1024 && i("Resource_limit"));
  const a = { url: r.url, method: o, headers: s };
  return typeof r.body == "string" && (a.body = r.body), y(a);
}
function st(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && i("Invalid_request"), q({
    status: r.status,
    headers: Te(r.headers),
    body: r.body
  });
}
const G = /* @__PURE__ */ new Map();
let M = null;
function at(e) {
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
async function ct(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = G.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Te(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (G.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (G.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function lt() {
  if (!M) {
    const e = C(
      "network",
      (t) => ct(t)
    );
    M = e, e.catch(() => {
      M === e && (M = null);
    });
  }
  return M;
}
function ut(e, t) {
  const r = y(t), n = ["key", "title", "width", "height", "chrome"];
  (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => !n.includes(s)) || typeof r.key != "string" || typeof r.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.title.length || r.width !== void 0 && (typeof r.width != "number" || r.width <= 0 || r.width > 1) || r.height !== void 0 && (typeof r.height != "number" || r.height <= 0 || r.height > 1) || r.chrome !== void 0 && r.chrome !== "framed" && r.chrome !== "frameless") && i("Invalid_request"), (_(r.key) > 64 || _(r.title) > 128) && i("Resource_limit");
  const o = { key: r.key, title: r.title, kind: e };
  return typeof r.width == "number" && (o.width = r.width), typeof r.height == "number" && (o.height = r.height), typeof r.chrome == "string" && (o.chrome = r.chrome), o;
}
async function ae(e, t, r) {
  r !== void 0 && typeof r != "function" && i("Invalid_request");
  const n = ut(e, t), o = n.key;
  await c((s) => s.registerSurface(n)), r !== void 0 && (await me(o, r), ve.set(o, r));
}
function v(e, ...t) {
  const r = y([e, ...t]);
  return c((n) => n.graphSchema(r));
}
const ee = /* @__PURE__ */ new Set();
function je(e) {
  typeof e != "function" && i("Invalid_request"), (!Z?.grantedCapabilities.includes("graph_read") || !Z.grantedCapabilities.includes("db_query")) && i("Permission_denied"), V.db.length || C("db", async (r) => {
    for (const n of [...ee])
      ee.has(n) && await n(r);
  });
  const t = (r) => e(r);
  return ee.add(t), () => {
    ee.delete(t);
  };
}
const h = q({
  ready: Le,
  get baseInfo() {
    return Z || i("Invalid_request"), Z;
  },
  Editor: q({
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
      const n = f(e), o = Ne(t), s = De(r);
      return c((a) => a.insertBatchBlock(n, o, s));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = f(e), o = x(t), s = Ie(r);
      return c(
        (a) => a.insertPageBlock(n, o, "prepend", s)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = f(e), o = x(t), s = Ie(r);
      return c(
        (a) => a.insertPageBlock(n, o, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const r = f(e), n = W(t, !0);
      return c((o) => o.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = f(e), n = W(t);
      return c((o) => o.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = f(e), o = x(t), s = y(r);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      const { properties: a = {}, ...u } = s, w = W(a), k = oe(u);
      return c(
        (I) => I.createBlockWithProperties(n, o, k, w)
      );
    },
    getCurrentPageBlocksTree() {
      return c((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return c((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = f(e), n = $e(t);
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
        ([a, u]) => !["before", "children"].includes(a) || typeof u != "boolean"
      ) || s.before && s.children) && i("Invalid_request"), c((a) => a.moveBlock(n, o, s));
    },
    createPage(e, t, r = {}) {
      const n = x(e), o = y(r);
      if (n.trim() || i("Invalid_request"), t !== void 0) {
        const s = y(t);
        (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request"), Object.keys(s).length && i("Unsupported");
      }
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      for (const [s, a] of Object.entries(o))
        s === "customUUID" ? (typeof a != "string" && i("Invalid_request"), oe({ customUUID: a })) : s === "redirect" ? a !== !1 && i("Unsupported") : ["journal", "class", "schema"].includes(s) ? i("Unsupported") : i("Invalid_request");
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
      const r = we(t), n = f(e);
      return c(
        (o) => r ? o.getBlockTree(n) : o.getBlock(n)
      );
    },
    getPage(e, t) {
      we(t) && i("Unsupported");
      const r = f(e);
      return c((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = f(e);
      return c((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = f(e), o = x(t), s = oe(r);
      return c((a) => a.insertBlock(n, o, s));
    },
    updateBlock(e, t, r = {}) {
      const n = f(e), o = x(t), s = y(r);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      for (const u of Object.keys(s))
        u === "schema" && i("Unsupported"), u !== "properties" && i("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request"), Object.keys(a).length > 32 && i("Resource_limit");
      for (const [u, w] of Object.entries(a))
        L(u), w !== null && !["string", "number", "boolean"].includes(typeof w) && i("Unsupported");
      return c(
        (u) => u.updateBlock(
          n,
          o,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const o = f(e), s = L(t), a = y(r);
      if (a === null && i("Invalid_request"), Array.isArray(a) || n?.reset || n?.entityId) {
        const u = y(n ?? {});
        for (const [w, k] of Object.entries(u))
          (!["reset", "entityId"].includes(w) || typeof k != "boolean") && i("Invalid_request");
        return v(
          "assignProperty",
          o,
          s,
          Array.isArray(a) ? a : [a],
          u.reset ?? !1,
          u.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && i("Unsupported"), Ze(n, ["reset", "entityId"], !0), c((u) => u.upsertBlockProperty(o, s, a));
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
      return Y("block-context-menu", e, t);
    }
  }),
  DB: q({
    onChanged: je,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && i("Invalid_request"), je(({ blocks: r, txData: n, txMeta: o }) => {
        const s = r.find((a) => a.uuid === e);
        if (s) return t(s, n, o);
      });
    },
    q: _e,
    datascriptQuery: _e,
    querySimple: Je
  }),
  state: nt,
  ui: m,
  useSettingsSchema(e) {
    if (!D) return Promise.reject(new O("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && i("Invalid_request");
    const t = e.map((r) => {
      const n = y(r);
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
      const r = y(t);
      return typeof r != "boolean" && typeof r != "number" && typeof r != "string" && i("Unsupported"), c((n) => n.updateSetting(e, r));
    }
  }),
  Network: q({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = Pe(e);
      return st(await c((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = Pe(e), n = at(t);
      await lt();
      const o = y(await c((a) => a.networkFetchStream(r)));
      (!o || typeof o != "object" || Array.isArray(o) || typeof o.streamId != "number" || !Number.isInteger(
        o.streamId
      )) && i("Invalid_request");
      const s = o.streamId;
      return G.set(s, n), q({
        streamId: s,
        async cancel() {
          G.delete(s), await c((a) => a.networkCancelStream(s));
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
      const o = await c((a) => a.showToast(e, n)), s = y(o);
      return typeof s.key == "string" ? s.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return ae("panel", e, t);
    },
    async setTree(e, t) {
      const r = se(e);
      await me(r, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && i("Invalid_request"), ae("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && i("Invalid_request"), ae("popup", e, t);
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
      const r = se(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await c((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = se(e);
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
  App: q({
    navigate(e) {
      return c((t) => t.navigate(qe(e)));
    },
    openInSidebar(e) {
      return c((t) => t.openInSidebar(qe(e)));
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
  Commands: q({
    registerEditorCommand(e, t) {
      if (!D) return Promise.reject(new O("Unsupported"));
      typeof t != "function" && i("Invalid_request");
      const r = y(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((o) => {
        const s = o.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && i("Invalid_request"), (_(r.key) > 64 || _(r.label) > 128) && i("Resource_limit");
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
Object.defineProperty(globalThis, "logseq", { value: h });
Object.defineProperty(globalThis, "console", {
  value: q({
    log: (...e) => E("info", e),
    info: (...e) => E("info", e),
    warn: (...e) => E("warn", e),
    error: (...e) => E("error", e),
    debug: (...e) => E("debug", e)
  })
});
async function Ce() {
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
  $ && i("Invalid_request"), $ = e;
  try {
    const r = await t();
    return ge && (ge = !1, xe()), await Ce(), r;
  } finally {
    try {
      for (; F.length; ) {
        const r = F.shift();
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
      F.length = 0, fe = 0, z = 0, $ = null;
    }
  }
}
async function vt(e) {
  if (D && i("Invalid_request"), le) return [];
  D = !0;
  try {
    return await J(e, async () => {
      Z = He(await c((r) => r.getPluginInfo())), le = !0;
      const t = [];
      for (const r of ue.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const n = r.callback?.(Z);
            return r.resolve(), n;
          }).then(
            () => r.resolve(),
            (n) => {
              throw r.reject(n), n;
            }
          )
        );
      return await Promise.all(t), await Ce(), [];
    });
  } catch (t) {
    for (const r of ue.splice(0))
      r.reject(t);
    throw t;
  } finally {
    D = !1;
  }
}
const ce = "http://127.0.0.1:23119/api/users/0", ft = 180;
function T(e) {
  return typeof e == "string" ? e.trim() : "";
}
function pe(e, t) {
  return e.length > t ? `${e.slice(0, t - 1)}…` : e;
}
function dt(e) {
  return e.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
}
function yt(e) {
  return e.name ? e.name : [e.firstName, e.lastName].filter(Boolean).join(" ").trim();
}
function gt(e) {
  const t = e?.data && typeof e.data == "object" ? e.data : e, r = T(e?.key ?? t?.key), n = T(t?.title);
  if (!r || !n) return null;
  const o = Array.isArray(t?.creators) ? t.creators.map(yt).filter(Boolean) : [], a = (T(t?.date).match(/(?:^|\D)(\d{4})(?:\D|$)/) ?? [])[1] ?? "";
  return {
    key: r,
    title: n,
    itemType: T(t?.itemType) || "reference",
    creators: o,
    year: a,
    publication: T(t?.publicationTitle ?? t?.bookTitle ?? t?.publisher),
    doi: T(t?.DOI ?? t?.doi),
    url: T(t?.url),
    abstract: dt(T(t?.abstractNote))
  };
}
function Se(e) {
  const t = e.title.replace(/[\[\]]/g, "").replace(/\//g, "-").replace(/\s+/g, " ").trim();
  return pe(t || e.key, ft);
}
function ne(e) {
  if (e.creators.length === 0) return "Unknown author";
  const t = e.creators.slice(0, 3).join(", ");
  return e.creators.length > 3 ? `${t}, et al.` : t;
}
function pt(e) {
  return [
    ne(e),
    e.year ? `(${e.year})` : "",
    e.title,
    e.publication
  ].filter(Boolean).join(". ");
}
function ht(e) {
  return `zotero://select/items/${e.key}`;
}
h.ready(async () => {
  const e = h.state(""), t = h.state([]), r = h.state("Enter a title, author, year, or keyword to search your local Zotero library."), n = h.state(!1), o = h.state(""), s = h.state("");
  let a = {}, u = 0;
  await h.useSettingsSchema([
    {
      key: "endpoint",
      type: "string",
      title: "Local API endpoint",
      description: "Zotero 7 local API endpoint. Start Zotero before searching.",
      default: ce
    },
    {
      key: "resultLimit",
      type: "number",
      title: "Result limit",
      description: "Maximum number of matching references shown in the search popup.",
      default: 8
    }
  ]);
  async function w(l) {
    const g = {};
    l && (g.blockUuid = l);
    try {
      const d = await h.Editor.checkEditing();
      typeof d == "string" && d && (g.blockUuid = d);
    } catch {
    }
    try {
      const d = await h.Editor.getCurrentPage();
      d?.uuid && (g.pageUuid = d.uuid), (d?.title || d?.name) && (g.pageTitle = d.title ?? d.name);
    } catch {
    }
    a = g;
  }
  async function k(l) {
    await w(l), r.value = e.value.trim() ? "Search again, or continue with the current results." : "Enter a title, author, year, or keyword to search your local Zotero library.", await h.UI.setPopupVisible("main", !0);
  }
  async function I(l) {
    let g = 0, d = "", A = !1;
    if (await new Promise((j, H) => {
      h.Network.fetchStream(
        {
          url: l,
          method: "GET",
          headers: { accept: "application/json" }
        },
        {
          onResponse: (S) => {
            g = S.status;
          },
          onChunk: (S) => {
            d += S;
          },
          onDone: (S) => {
            A = S.truncated, j();
          },
          onError: (S) => {
            H(new Error(S.error || "Could not reach the local Zotero API."));
          }
        }
      ).catch(H);
    }), g < 200 || g >= 300)
      throw new Error(`Zotero returned HTTP ${g}.`);
    if (A)
      throw new Error("The Zotero response was truncated. Lower the result limit in plugin settings.");
    try {
      return JSON.parse(d);
    } catch {
      throw new Error("Zotero returned invalid JSON.");
    }
  }
  async function P() {
    const l = e.value.trim();
    if (!l) {
      r.value = "Type a search query first.";
      return;
    }
    if (n.value) return;
    const g = ++u;
    n.value = !0, o.value = "", r.value = `Searching Zotero for “${l}”…`;
    try {
      const d = await h.Settings.all(), A = T(d.endpoint ?? ce).replace(/\/+$/, "") || ce, j = Number(d.resultLimit ?? 8), H = Math.max(1, Math.min(12, Number.isFinite(j) ? Math.floor(j) : 8)), S = `${A}/items/top?format=json&q=${encodeURIComponent(l)}&qmode=everything&limit=${H}`, Q = await I(S);
      if (g !== u) return;
      const X = (Array.isArray(Q) ? Q : Array.isArray(Q?.items) ? Q.items : []).map(gt).filter(Boolean);
      t.value = X, s.value = l, r.value = X.length ? `${X.length} result${X.length === 1 ? "" : "s"} for “${l}”.` : `No Zotero items matched “${l}”.`;
    } catch (d) {
      if (g !== u) return;
      t.value = [], r.value = d instanceof Error ? d.message : String(d);
    } finally {
      g === u && (n.value = !1);
    }
  }
  function U(l) {
    const g = [{ content: `Zotero: [Open in Zotero](${ht(l)})` }];
    l.doi && g.push({ content: `DOI: [${l.doi}](https://doi.org/${encodeURIComponent(l.doi)})` }), l.url && g.push({ content: `URL: ${l.url}` });
    const d = { "zotero-key": l.key, "item-type": l.itemType };
    return ne(l) && (d.authors = ne(l)), l.year && (d.year = l.year), l.publication && (d.publication = l.publication), l.doi && (d.doi = l.doi), [
      {
        content: pt(l),
        properties: d,
        children: [
          { content: "Links", children: g },
          {
            content: "Abstract",
            children: [{ content: l.abstract || "No abstract is available for this item." }]
          },
          { content: "Notes" }
        ]
      }
    ];
  }
  async function B(l) {
    const g = Se(l), d = await h.Editor.getPage(g);
    if (d?.uuid) return { page: d, created: !1 };
    const A = await h.Editor.createPage(g, {}, { redirect: !1 });
    return await h.Editor.insertBatchBlock(A.uuid, U(l), {}), { page: A, created: !0 };
  }
  async function R(l, g) {
    if (!o.value) {
      o.value = l.key;
      try {
        await g();
      } catch (d) {
        r.value = d instanceof Error ? d.message : String(d);
      } finally {
        o.value = "";
      }
    }
  }
  async function Ue(l) {
    await R(l, async () => {
      const { page: g } = await B(l), A = `[[${Se(l)}]]`;
      if (a.blockUuid)
        await h.Editor.insertBlock(a.blockUuid, A, { sibling: !0 });
      else {
        let j = a.pageUuid;
        if (j || (j = (await h.Editor.getTodayPage())?.uuid), !j) throw new Error("No target page is available for the citation.");
        await h.Editor.appendBlockInPage(j, A);
      }
      r.value = `Inserted ${A}${a.pageTitle ? ` in ${a.pageTitle}` : ""}.`, await h.UI.showMsg(`Inserted citation for “${pe(l.title, 60)}”`, "success"), await h.UI.setPopupVisible("main", !1);
    });
  }
  async function Ee(l) {
    await R(l, async () => {
      const { page: g, created: d } = await B(l);
      await h.UI.setPopupVisible("main", !1), await h.App.navigate({ kind: "page", uuid: g.uuid }), await h.UI.showMsg(d ? "Reference imported." : "Opened existing reference page.", "success");
    });
  }
  function Re(l) {
    const g = [ne(l), l.year, l.publication, l.itemType].filter(Boolean).join(" · "), d = o.value === l.key;
    return m.column(
      {
        gap: 8,
        padding: 12,
        borderColor: "#94a3b8",
        borderWidth: 1,
        cornerRadius: 10
      },
      [
        m.text({ content: l.title, size: 15, weight: 650, lineHeight: 21 }),
        m.text({ content: g, size: 12, color: "#64748b", lineHeight: 17 }),
        ...l.abstract ? [m.text({ content: pe(l.abstract, 220), size: 12, color: "#64748b", lineHeight: 17 })] : [],
        m.row({ gap: 8, cross: "center" }, [
          m.button({
            label: d ? "Importing…" : "Insert citation",
            variant: "primary",
            onPress: () => {
              Ue(l);
            }
          }),
          m.button({
            label: d ? "Importing…" : "Open reference",
            variant: "outline",
            onPress: () => {
              Ee(l);
            }
          })
        ])
      ]
    );
  }
  await h.UI.popup(
    { key: "main", title: "Zotero", width: 0.76, height: 0.82, chrome: "framed" },
    () => {
      const l = t.value.map(Re);
      return m.column({ gap: 10, padding: 2 }, [
        m.row({ gap: 8, cross: "end" }, [
          m.column({ widthViewport: 0.55 }, [
            m.input({
              value: e,
              placeholder: "Search local Zotero library…",
              onChange: (g) => {
                e.value = String(g?.value ?? "");
              },
              onSubmit: () => {
                P();
              }
            })
          ]),
          m.button({
            label: n.value ? "Searching…" : "Search",
            variant: "primary",
            onPress: () => {
              P();
            }
          })
        ]),
        m.text({ content: r.value, size: 12, color: "#64748b", lineHeight: 17 }),
        ...l.length ? [
          m.scroll(m.column({ gap: 8, padding: 2 }, l))
        ] : [
          m.column({ main: "center", cross: "center", gap: 8, paddingVertical: 60 }, [
            m.text({
              content: n.value ? "Searching…" : s.value ? "No results to show." : "Zotero search results will appear here.",
              size: 14,
              color: "#64748b"
            })
          ])
        ]
      ]);
    }
  ), await h.App.registerToolbarItem(
    { key: "zotero-search", label: "Search Zotero library", icon: "library" },
    () => {
      w();
    }
  ), await h.App.registerShortcut(
    { key: "zotero-open", label: "Search Zotero library", binding: "ctrl+alt+z" },
    () => k()
  ), await h.App.registerCommandPalette(
    { key: "zotero-palette", label: "Zotero: search library" },
    () => k()
  ), await h.Editor.registerBlockContextMenuItem(
    { key: "zotero-insert-citation", label: "Zotero: insert citation" },
    (l) => {
      const g = typeof l?.blockUuid == "string" ? l.blockUuid : void 0;
      k(g);
    }
  );
});
export {
  vt as run
};
