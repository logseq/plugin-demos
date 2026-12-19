const Ee = [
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
const nt = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function i(e) {
  throw new B(e);
}
function j(e) {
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
    const f = j(a);
    return r += f, (f > 32768 || r > 65536) && i("Resource_limit"), a;
  }
  function s(a, f) {
    if ((++t > 4096 || f > 16 || (r += 16) > 65536) && i("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return o(a);
    if (typeof a == "number")
      return Number.isFinite(a) || i("Invalid_request"), a;
    (typeof a != "object" || n.has(a)) && i("Invalid_request");
    const I = Array.isArray(a), q = Object.getPrototypeOf(a);
    (I ? q !== Array.prototype : q !== Object.prototype && q !== null) && i("Invalid_request"), n.add(a);
    try {
      const A = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(A).some((S) => typeof S != "string") && i("Invalid_request"), I)
        return a.length > 4096 && i("Resource_limit"), Object.keys(A).length !== a.length + 1 && i("Invalid_request"), Array.from({ length: a.length }, (S, C) => {
          const $ = A[String(C)];
          return (!$ || !("value" in $)) && i("Invalid_request"), s($.value, f + 1);
        });
      const O = /* @__PURE__ */ Object.create(null);
      for (const S of Object.keys(A)) {
        const C = A[S];
        "value" in C || i("Invalid_request"), C.value !== void 0 && (O[o(S)] = s(C.value, f + 1));
      }
      return O;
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
    return d(e), e.length || i("Invalid_request"), e;
  const t = d(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && i("Invalid_request"), { uuid: t.uuid };
}
function Ue(e) {
  if (e === void 0) return !1;
  const t = d(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && i("Invalid_request"), t.includeChildren === !0;
}
function Ke(e) {
  typeof e != "string" && i("Invalid_request"), d(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || i("Invalid_request"), t;
}
function T(e) {
  return new Proxy(Object.freeze(e), {
    get(t, r, n) {
      if (r !== "then")
        return typeof r == "string" && !Object.prototype.hasOwnProperty.call(t, r) && i("Unsupported"), Reflect.get(t, r, n);
    }
  });
}
function Ze(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function ue(e) {
  const t = d(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema"].includes(r) && i("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && i("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(r) || typeof n != "boolean") && i("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && i("Invalid_request"), t;
}
function Q(e, t = !1) {
  const r = d(e);
  (!r || typeof r != "object" || Array.isArray(r)) && i("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && i("Resource_limit");
  for (const [o, s] of n)
    K(o), s === null ? t || i("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && i("Unsupported");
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
    for (const f of Object.keys(s))
      (f === "uuid" || f === "customUUID") && i("Unsupported"), ["content", "properties", "children"].includes(f) || i("Invalid_request");
    typeof s.content != "string" && i("Invalid_request");
    const a = Q(
      "properties" in s ? s.properties : {}
    );
    return n += Object.keys(a).length, n > 32 && i("Resource_limit"), "children" in s && !Array.isArray(s.children) && i("Invalid_request"), {
      content: E(s.content),
      properties: a,
      children: Array.isArray(s.children) ? s.children.map(o) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(o);
}
function Re(e) {
  const t = d(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && i("Invalid_request"), Q("properties" in t ? t.properties : {});
}
function K(e) {
  return (typeof e != "string" || !e.length) && i("Invalid_request"), j(e) > 64 && i("Resource_limit"), e.includes("/") || e.startsWith(":") ? Ke(e) : (/^[a-zA-Z0-9_-]+$/.test(e) || i("Invalid_request"), e);
}
function E(e) {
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
  return Array.isArray(t) || i("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > Ee.length || t.some((r) => !Ee.includes(r)) || new Set(t).size !== t.length) && i("Invalid_request"), T({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let N = null, M = null, be = !1, H = !1;
const W = /* @__PURE__ */ new Set(), me = [], G = [];
let ve = 0;
function qe(e) {
  return W.add(e), Promise.prototype.then.call(
    e,
    () => W.delete(e),
    () => W.delete(e)
  ), e;
}
class ct extends Promise {
  then(t, r) {
    return qe(super.then(t, r));
  }
}
function c(e) {
  if (!N) return Promise.reject(new B("Invalid_request"));
  const t = e(N).catch((r) => {
    throw typeof r == "string" && nt.has(r) ? new B(r) : r;
  });
  return qe(t);
}
function lt(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new B("Unsupported")) : be ? e === void 0 ? Promise.resolve() : Promise.reject(new B("Unsupported")) : new ct(
    (t, r) => me.push({ callback: e, resolve: t, reject: r })
  );
}
const ut = 32, dt = 8192, ft = 2048;
let D = 0;
function yt(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(d(e));
  } catch (t) {
    if (t instanceof B) return `<${t.code}>`;
    throw t;
  }
}
function gt(e, t) {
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
function R(e, t) {
  if (G.length >= ut) {
    D++;
    return;
  }
  const r = gt(
    t.map(yt).join(" "),
    ft
  ), n = j(r);
  if (ve + n > dt) {
    D++;
    return;
  }
  ve += n, G.push({ level: e, text: r });
}
function $e(e, ...t) {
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
const Ae = /* @__PURE__ */ new Map(), ce = /* @__PURE__ */ new Map(), se = /* @__PURE__ */ new Map();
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
    const a = Ae.get(n);
    if (a) return a(s);
  }), ce.set(n, o)), o;
}
function Qe(e) {
  Ae.delete(e);
  const t = ce.get(e);
  return t ? (ce.delete(e), t) : null;
}
function Ge(e) {
  e.length !== 0 && Promise.all(e).then((t) => c((r) => r.releaseCallbacks(t))).catch(
    (t) => R("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function vt(e, t) {
  const r = se.get(e), n = [];
  for (const o of t.keys())
    if (!r || !r.has(o)) {
      const s = Qe(o);
      s && n.push(s);
    }
  Ge(n);
}
function kt(e, t) {
  const r = [];
  for (const n of [...se.get(e) ?? []])
    if (!t.has(n)) {
      const o = Qe(n);
      o && r.push(o);
    }
  for (const [n, o] of t) Ae.set(n, o);
  t.size === 0 ? se.delete(e) : se.set(e, new Set(t.keys())), Ge(r);
}
async function ae(e, t, r, n) {
  if (t > 64 && i("Resource_limit"), e !== null && typeof e == "object" && X.has(e))
    return await ae(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await mt(r, e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return j(e) > 65536 && i("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || i("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && i("Resource_limit");
    const o = [];
    for (let s = 0; s < e.length; s++)
      o.push(await ae(e[s], t + 1, [...r, String(s)], n));
    return o;
  }
  if (typeof e == "object") {
    const o = Object.getPrototypeOf(e);
    o !== Object.prototype && o !== null && i("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e)) {
      j(a) > 128 && i("Resource_limit");
      const f = e[a];
      f !== void 0 && (s[a] = await ae(f, t + 1, [...r, a], n));
    }
    return s;
  }
  i("Invalid_request");
}
const Pe = /* @__PURE__ */ new Map();
let ke = !1, we = !1, Ie = !1;
function Xe() {
  if (Pe.size !== 0) {
    if (!N) {
      Ie = !0;
      return;
    }
    we = !0, !ke && (ke = !0, qe(Promise.resolve().then(wt)));
  }
}
async function je(e, t) {
  const r = /* @__PURE__ */ new Map();
  try {
    const n = await ae(await t(), 0, [e], r);
    await c((o) => o.setUiTree(e, n)), kt(e, r);
  } catch (n) {
    throw vt(e, r), n;
  }
}
async function wt() {
  for (; we; ) {
    we = !1;
    for (const [e, t] of Pe)
      try {
        await je(e, t);
      } catch (r) {
        R("error", [r instanceof Error ? r : String(r)]);
      }
  }
  ke = !1;
}
const X = /* @__PURE__ */ new WeakSet();
function It(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, Xe());
    }
  };
  return X.add(r), r;
}
function de(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request"), j(e) > 64 && i("Resource_limit"), e;
}
function w(e, t) {
  for (const r of Object.keys(e))
    t.includes(r) || i("Invalid_request");
}
function h(e, t) {
  return Object.freeze({ type: e, ...t });
}
const y = T({
  text(e) {
    return typeof e == "string" ? h("text", { content: e }) : (w(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), h("text", e));
  },
  button(e) {
    return w(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && i("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && i("Invalid_request"), h("button", e);
  },
  input(e) {
    return w(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && i("Invalid_request"), h("text-input", e);
  },
  checkbox(e) {
    return w(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && i("Invalid_request"), h("checkbox", e);
  },
  link(e) {
    return w(e, ["label", "url"]), h("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? h("column", { children: e }) : (w(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), h("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? h("row", { children: e }) : (w(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !X.has(e.flexWrap) && i("Invalid_request"), h("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return h("grid", { columns: 1, children: e });
    w(e, ["columns", "gap", "padding", "children"]);
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && X.has(r)) && i("Invalid_request"), h("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return w(e, ["diameter", "fill", "stroke", "strokeWidth"]), h("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return w(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && i("Invalid_request"), h("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? h("overlay", { children: e }) : (w(e, ["alignment", "children"]), h("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return w(e, ["alignment", "child"]), h("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return w(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && i("Invalid_request"), h("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && X.has(t)) && i("Invalid_request"), h("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
  },
  divider() {
    return h("divider", {});
  },
  spacer(e) {
    return h("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return h("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? h("canvas", { children: e }) : (w(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "zoomEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || e.zoomEnabled !== void 0 && typeof e.zoomEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && i("Invalid_request"), h("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return w(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && i("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return w(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return w(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), h("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return w(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && i("Invalid_request"), h("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return w(e, ["tex", "display", "color", "fontSize"]), h("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? h("rich-text", { runs: e }) : (w(e, ["runs"]), h("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return w(e, ["key", "group", "child"]), h("drop-target", e);
  },
  dragSource(e) {
    w(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && i("Invalid_request");
    return h("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return w(e, ["uuid", "editable"]), h("block", e);
  }
});
function ee(e, t, r) {
  if (!H) return Promise.reject(new B("Unsupported"));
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
      (a, f) => J(a, async () => (await r(f), []))
    )
  );
}
function ze(e) {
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
const Z = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, De = {
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function U(e, t) {
  return typeof t != "function" && i("Invalid_request"), Z[e].push(t), De[e] ? Promise.resolve() : c(
    (r) => r.subscribeEvent(
      e,
      (n, o) => J(n, async () => {
        const s = d(o);
        for (const a of Z[e]) await a(s);
        return [];
      })
    )
  ).then(
    () => {
      De[e] = !0;
    },
    (r) => {
      const n = Z[e].indexOf(t);
      throw n >= 0 && Z[e].splice(n, 1), r;
    }
  );
}
const _t = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], qt = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function Ne(e) {
  const t = d(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  for (const f of Object.keys(r))
    ["url", "method", "headers", "body"].includes(f) || i("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && i("Invalid_request"), j(r.url) > 2048 && i("Resource_limit");
  const o = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  _t.includes(o) || i("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && i("Invalid_request");
    const f = Object.entries(r.headers);
    f.length > 32 && i("Resource_limit");
    const I = /* @__PURE__ */ new Set();
    for (const [q, A] of f) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(q) || j(q) > 64 || typeof A != "string" || /[\u0000-\u001f\u007f]/.test(A)) && i("Invalid_request"), j(A) > 2048 && i("Resource_limit");
      const O = q.toLowerCase();
      (qt.has(O) || I.has(O)) && i("Invalid_request"), I.add(O), s[q] = A;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && i("Invalid_request"), j(r.body) > 24 * 1024 && i("Resource_limit"));
  const a = { url: r.url, method: o, headers: s };
  return typeof r.body == "string" && (a.body = r.body), d(a);
}
function At(e) {
  const t = d(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && i("Invalid_request"), T({
    status: r.status,
    headers: Ze(r.headers),
    body: r.body
  });
}
const Y = /* @__PURE__ */ new Map();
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
async function jt(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = Y.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Ze(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (Y.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (Y.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function Tt() {
  if (!V) {
    const e = U(
      "network",
      (t) => jt(t)
    );
    V = e, e.catch(() => {
      V === e && (V = null);
    });
  }
  return V;
}
function St(e, t) {
  const r = d(t), n = ["key", "title", "width", "height", "chrome"];
  (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => !n.includes(s)) || typeof r.key != "string" || typeof r.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.title.length || r.width !== void 0 && (typeof r.width != "number" || r.width <= 0 || r.width > 1) || r.height !== void 0 && (typeof r.height != "number" || r.height <= 0 || r.height > 1) || r.chrome !== void 0 && r.chrome !== "framed" && r.chrome !== "frameless") && i("Invalid_request"), (j(r.key) > 64 || j(r.title) > 128) && i("Resource_limit");
  const o = { key: r.key, title: r.title, kind: e };
  return typeof r.width == "number" && (o.width = r.width), typeof r.height == "number" && (o.height = r.height), typeof r.chrome == "string" && (o.chrome = r.chrome), o;
}
async function fe(e, t, r) {
  r !== void 0 && typeof r != "function" && i("Invalid_request");
  const n = St(e, t), o = n.key;
  await c((s) => s.registerSurface(n)), r !== void 0 && (await je(o, r), Pe.set(o, r));
}
function _(e, ...t) {
  const r = d([e, ...t]);
  return c((n) => n.graphSchema(r));
}
const te = /* @__PURE__ */ new Set();
function He(e) {
  typeof e != "function" && i("Invalid_request"), (!M?.grantedCapabilities.includes("graph_read") || !M.grantedCapabilities.includes("db_query")) && i("Permission_denied"), Z.db.length || U("db", async (r) => {
    for (const n of [...te])
      te.has(n) && await n(r);
  });
  const t = (r) => e(r);
  return te.add(t), () => {
    te.delete(t);
  };
}
const m = T({
  ready: lt,
  get baseInfo() {
    return M || i("Invalid_request"), M;
  },
  Editor: T({
    getAllTags: () => _("getAllTags"),
    getAllProperties: () => _("getAllProperties"),
    getTagsByName: (e) => _("getTagsByName", e),
    getTag: (e) => _("getTag", u(e)),
    getTagObjects: (e) => _("getTagObjects", u(e)),
    getProperty: (e) => _("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: r, ...n } = t;
      if (r === void 0)
        return _("createTag", e, n);
      const o = d(r);
      Array.isArray(o) || i("Invalid_request"), o.length > 32 && i("Resource_limit");
      for (const s of o)
        (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request"), K(s.name);
      return _("createTagWithProperties", e, n, o);
    },
    upsertProperty(e, t = {}, r = {}) {
      return _("upsertProperty", e, t, r);
    },
    removeProperty: (e) => _("removeProperty", e),
    addBlockTag(e, t) {
      return _("addBlockTag", u(e), u(t));
    },
    removeBlockTag(e, t) {
      return _("removeBlockTag", u(e), u(t));
    },
    addTagProperty(e, t) {
      return _("addTagProperty", u(e), u(t));
    },
    removeTagProperty(e, t) {
      return _("removeTagProperty", u(e), u(t));
    },
    addTagExtends(e, t) {
      return _("addTagExtends", u(e), u(t));
    },
    removeTagExtends(e, t) {
      return _("removeTagExtends", u(e), u(t));
    },
    setPropertyNodeTags(e, t) {
      return _("setPropertyNodeTags", u(e), t);
    },
    addPropertyValueChoices(e, t) {
      return _("addPropertyValueChoices", u(e), t.map(u));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return U("macro-render", e);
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
      const n = u(e), o = ot(t), s = it(r);
      return c((a) => a.insertBatchBlock(n, o, s));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = u(e), o = E(t), s = Re(r);
      return c(
        (a) => a.insertPageBlock(n, o, "prepend", s)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = u(e), o = E(t), s = Re(r);
      return c(
        (a) => a.insertPageBlock(n, o, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const r = u(e), n = Q(t, !0);
      return c((o) => o.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = u(e), n = Q(t);
      return c((o) => o.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = u(e), o = E(t), s = d(r);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      const { properties: a = {}, ...f } = s, I = Q(a), q = ue(f);
      return c(
        (A) => A.createBlockWithProperties(n, o, q, I)
      );
    },
    getCurrentPageBlocksTree() {
      return c((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return c((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = u(e), n = Ke(t);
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
      const n = u(e), o = u(t), s = d(r);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([a, f]) => !["before", "children"].includes(a) || typeof f != "boolean"
      ) || s.before && s.children) && i("Invalid_request"), c((a) => a.moveBlock(n, o, s));
    },
    createPage(e, t, r = {}) {
      const n = E(e), o = d(r);
      if (n.trim() || i("Invalid_request"), t !== void 0) {
        const s = d(t);
        (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request"), Object.keys(s).length && i("Unsupported");
      }
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      for (const [s, a] of Object.entries(o))
        s === "customUUID" ? (typeof a != "string" && i("Invalid_request"), ue({ customUUID: a })) : s === "redirect" ? a !== !1 && i("Unsupported") : ["journal", "class", "schema"].includes(s) ? i("Unsupported") : i("Invalid_request");
      return c((s) => s.createPage(n, o));
    },
    renamePage(e, t) {
      const r = u(e), n = E(t);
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
      const r = Ue(t), n = u(e);
      return c(
        (o) => r ? o.getBlockTree(n) : o.getBlock(n)
      );
    },
    getPage(e, t) {
      Ue(t) && i("Unsupported");
      const r = u(e);
      return c((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = u(e);
      return c((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = u(e), o = E(t), s = ue(r);
      return c((a) => a.insertBlock(n, o, s));
    },
    updateBlock(e, t, r = {}) {
      const n = u(e), o = E(t), s = d(r);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      for (const f of Object.keys(s))
        f === "schema" && i("Unsupported"), f !== "properties" && i("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request"), Object.keys(a).length > 32 && i("Resource_limit");
      for (const [f, I] of Object.entries(a))
        K(f), I !== null && !["string", "number", "boolean"].includes(typeof I) && i("Unsupported");
      return c(
        (f) => f.updateBlock(
          n,
          o,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const o = u(e), s = K(t), a = d(r);
      a === null && i("Invalid_request");
      const f = t.includes("/") || t.startsWith(":");
      if (Array.isArray(a) || n?.reset || n?.entityId || f) {
        const I = d(n ?? {});
        for (const [q, A] of Object.entries(I))
          (!["reset", "entityId"].includes(q) || typeof A != "boolean") && i("Invalid_request");
        return _(
          "assignProperty",
          o,
          s,
          Array.isArray(a) ? a : [a],
          I.reset ?? !1,
          I.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && i("Unsupported"), st(n, ["reset", "entityId"], !0), c((I) => I.upsertBlockProperty(o, s, a));
    },
    removeBlockProperty(e, t) {
      const r = u(e), n = K(t);
      return c((o) => o.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = u(e);
      return c((r) => r.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return ee("block-context-menu", e, t);
    }
  }),
  DB: T({
    onChanged: He,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && i("Invalid_request"), He(({ blocks: r, txData: n, txMeta: o }) => {
        const s = r.find((a) => a.uuid === e);
        if (s) return t(s, n, o);
      });
    },
    q: $e,
    datascriptQuery: $e,
    querySimple: pt
  }),
  state: It,
  ui: y,
  useSettingsSchema(e) {
    if (!H) return Promise.reject(new B("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && i("Invalid_request");
    const t = e.map((r) => {
      const n = d(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && i("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && i("Invalid_request"), n;
    });
    return c((r) => r.useSettingsSchema(t));
  },
  Settings: T({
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
  Network: T({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = Ne(e);
      return At(await c((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = Ne(e), n = Pt(t);
      await Tt();
      const o = d(await c((a) => a.networkFetchStream(r)));
      (!o || typeof o != "object" || Array.isArray(o) || typeof o.streamId != "number" || !Number.isInteger(
        o.streamId
      )) && i("Invalid_request");
      const s = o.streamId;
      return Y.set(s, n), T({
        streamId: s,
        async cancel() {
          Y.delete(s), await c((a) => a.networkCancelStream(s));
        }
      });
    }
  }),
  UI: T({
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
      return fe("panel", e, t);
    },
    async setTree(e, t) {
      const r = de(e);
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
      const r = de(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await c((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = de(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await c((n) => n.exportSurfaceSvg(r, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return U("key", e);
    }
  }),
  App: T({
    navigate(e) {
      return c((t) => t.navigate(ze(e)));
    },
    openInSidebar(e) {
      return c((t) => t.openInSidebar(ze(e)));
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
      return U("settings", e);
    },
    onThemeModeChanged(e) {
      return U("theme", e);
    },
    onGraphChanged(e) {
      return U("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return U("link-hover", e);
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
  Commands: T({
    registerEditorCommand(e, t) {
      if (!H) return Promise.reject(new B("Unsupported"));
      typeof t != "function" && i("Invalid_request");
      const r = d(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((o) => {
        const s = o.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && i("Invalid_request"), (j(r.key) > 64 || j(r.label) > 128) && i("Resource_limit");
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
  value: T({
    log: (...e) => R("info", e),
    info: (...e) => R("info", e),
    warn: (...e) => R("warn", e),
    error: (...e) => R("error", e),
    debug: (...e) => R("debug", e)
  })
});
async function Ye() {
  for (; ; ) {
    for (; W.size; ) await Promise.allSettled([...W]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), W.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function J(e, t) {
  N && i("Invalid_request"), N = e;
  try {
    const r = await t();
    return Ie && (Ie = !1, Xe()), await Ye(), r;
  } finally {
    try {
      for (; G.length; ) {
        const r = G.shift();
        await c((n) => n.log(r.level, r.text));
      }
      if (D) {
        const r = D;
        D = 0, await c(
          (n) => n.log("warn", `${r} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      G.length = 0, ve = 0, D = 0, N = null;
    }
  }
}
async function Ct(e) {
  if (H && i("Invalid_request"), be) return [];
  H = !0;
  try {
    return await J(e, async () => {
      M = at(await c((r) => r.getPluginInfo())), be = !0;
      const t = [];
      for (const r of me.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const n = r.callback?.(M);
            return r.resolve(), n;
          }).then(
            () => r.resolve(),
            (n) => {
              throw r.reject(n), n;
            }
          )
        );
      return await Promise.all(t), await Ye(), [];
    });
  } catch (t) {
    for (const r of me.splice(0))
      r.reject(t);
    throw t;
  } finally {
    H = !1;
  }
}
const re = [
  ["logseq.property/status.backlog", "Backlog", "#64748b"],
  ["logseq.property/status.todo", "Todo", "#2563eb"],
  ["logseq.property/status.doing", "Doing", "#d97706"],
  ["logseq.property/status.in-review", "In review", "#7c3aed"],
  ["logseq.property/status.done", "Done", "#059669"],
  ["logseq.property/status.canceled", "Canceled", "#6b7280"]
], ye = "#111827", ne = "#64748b", ie = "#94a3b8", We = "#e2e8f0", xt = "#ffffff", Bt = "#f8fafc", Me = 240, ge = 10;
function pe(e) {
  return typeof e == "string" ? e.trim() : "";
}
function F(e) {
  if (typeof e == "number" && Number.isFinite(e)) return e;
  if (typeof e == "string" && e.trim() && Number.isFinite(Number(e))) return Number(e);
  if (e && typeof e == "object") {
    const t = e;
    for (const r of ["value", "n", "int64"]) {
      const n = t[r];
      if (typeof n == "number" && Number.isFinite(n)) return n;
    }
  }
  return 0;
}
function Ve(e) {
  if (typeof e == "string") return e.replace(/^:/, "");
  if (e && typeof e == "object") {
    const t = e;
    for (const r of ["keyword", "name", "value"]) {
      const n = t[r];
      if (typeof n == "string") return n.replace(/^:/, "");
    }
  }
  return "";
}
function he(e) {
  if (typeof e == "string") return e;
  if (e && typeof e == "object") {
    const t = e;
    if (typeof t.uuid == "string") return t.uuid;
    if (typeof t.value == "string") return t.value;
  }
  return "";
}
function Fe(e, t) {
  const r = [], n = (o) => {
    if (Array.isArray(o)) {
      if (o.length >= t && o.slice(0, t).every((s) => !Array.isArray(s))) {
        r.push(o);
        return;
      }
      for (const s of o) n(s);
    }
  };
  return n(e), r;
}
function _e(e, t = []) {
  if (typeof e == "number" && Number.isFinite(e))
    t.push(e);
  else if (Array.isArray(e))
    for (const r of e) _e(r, t);
  else if (e && typeof e == "object")
    for (const r of Object.values(e)) _e(r, t);
  return t;
}
function L(e, t = 92) {
  const r = Array.from(e.replace(/\s+/g, " ").trim());
  return r.length > t ? `${r.slice(0, t - 1).join("")}…` : r.join("");
}
function oe(e) {
  return e.split(".").pop() || e;
}
function Le(e) {
  if (!e) return "";
  const t = new Date(e);
  if (!Number.isFinite(t.getTime())) return "";
  const r = `${t.getMonth() + 1}`.padStart(2, "0"), n = `${t.getDate()}`.padStart(2, "0");
  return `${t.getFullYear()}-${r}-${n}`;
}
function Ot() {
  return "";
}
m.ready(async () => {
  const e = m.state([]), t = m.state([]), r = m.state(!0), n = m.state("Loading task statuses and cards…"), o = m.state(!0), s = m.state(Ot()), a = m.state("logseq.property/status.todo"), f = m.state(""), I = m.state(!1);
  let q = 0;
  const A = re.map(([l, p, b], v) => ({
    entity: 0,
    ident: l,
    key: oe(l),
    title: p,
    color: b
  }));
  async function O() {
    const p = await m.DB.datascriptQuery(`[:find ?e ?ident ?title
      :where
      (or [?e :db/ident :logseq.property/status.backlog]
          [?e :db/ident :logseq.property/status.todo]
          [?e :db/ident :logseq.property/status.doing]
          [?e :db/ident :logseq.property/status.in-review]
          [?e :db/ident :logseq.property/status.done]
          [?e :db/ident :logseq.property/status.canceled])
      [?e :db/ident ?ident]
      [(get-else $ ?e :block/title "") ?title]]`), b = Fe(p, 3).map((g) => {
      const k = Ve(g[1]), P = re.find(([z]) => z === k);
      return {
        entity: F(g[0]),
        ident: k,
        key: oe(k),
        title: pe(g[2]) || P?.[1] || oe(k),
        color: P?.[2] || "#64748b"
      };
    }).filter((g) => g.entity > 0 && g.ident), v = new Map(b.map((g) => [g.ident, g]));
    return re.map(([g, k, P]) => v.get(g) ?? {
      entity: 0,
      ident: g,
      key: oe(g),
      title: k,
      color: P
    });
  }
  async function S() {
    const l = ++q;
    r.value = !0;
    try {
      const p = await O(), b = `[:find (max ${Me} ?e)
        :where
        [?e :block/tags ?tag]
        [?tag :db/ident :logseq.class/Task]
        [?e :logseq.property/status ?status]]`, v = await m.DB.datascriptQuery(b);
      if (l !== q) return;
      const g = Array.from(new Set(_e(v).map((P) => Math.trunc(P)).filter((P) => P > 0))).slice(0, Me), k = [];
      if (g.length) {
        const z = await m.DB.datascriptQuery(`[:find ?e ?uuid ?title ?statusIdent ?scheduled ?deadline ?pageUuid ?pageTitle ?created
          :in $ [?e ...]
          :where
          [?e :block/tags ?tag]
          [?tag :db/ident :logseq.class/Task]
          [?e :block/uuid ?uuid]
          [(get-else $ ?e :block/title "") ?title]
          [?e :logseq.property/status ?status]
          [?status :db/ident ?statusIdent]
          [(get-else $ ?e :logseq.property/scheduled 0) ?scheduled]
          [(get-else $ ?e :logseq.property/deadline 0) ?deadline]
          [?e :block/page ?page]
          [?page :block/uuid ?pageUuid]
          [(get-else $ ?page :block/title "Untitled") ?pageTitle]
          [(get-else $ ?e :block/created-at 0) ?created]]`, g);
        if (l !== q) return;
        for (const x of Fe(z, 9)) {
          const xe = F(x[0]), Be = he(x[1]), Oe = Ve(x[3]), Ce = pe(x[7]) || "Untitled";
          !xe || !Be || !Oe || Ce === "Recycle" || k.push({
            entity: xe,
            uuid: Be,
            title: pe(x[2]) || "Untitled task",
            statusIdent: Oe,
            scheduled: F(x[4]),
            deadline: F(x[5]),
            pageUuid: he(x[6]),
            pageTitle: Ce,
            createdAt: F(x[8])
          });
        }
      }
      k.sort((P, z) => z.createdAt - P.createdAt || z.entity - P.entity), t.value = p, e.value = k, n.value = k.length ? `${k.length} newest task${k.length === 1 ? "" : "s"} on the board.` : "No DB tasks yet. Create one in a column to start the board.";
    } catch (p) {
      if (l !== q) return;
      n.value = p instanceof Error ? p.message : String(p);
    } finally {
      l === q && (r.value = !1);
    }
  }
  async function C() {
    try {
      await m.UI.setPopupVisible("main", !0);
    } catch {
    }
  }
  function $(l) {
    return t.value.find((p) => p.ident === l) ?? A.find((p) => p.ident === l) ?? A[1];
  }
  function Je(l, p) {
    const b = re.map(([k]) => k), v = b.indexOf(l);
    if (v < 0) return null;
    const g = b[v + p];
    return g ? $(g) : null;
  }
  async function Te(l, p) {
    const b = Je(l.statusIdent, p);
    if (!(!b || f.value)) {
      if (!b.entity) {
        n.value = `The ${b.title} status entity is unavailable in this graph.`;
        return;
      }
      f.value = l.uuid, n.value = `Moving “${L(l.title, 48)}” to ${b.title}…`;
      try {
        await m.Editor.upsertBlockProperty(l.uuid, "logseq.property/status", b.entity, { entityId: !0 }), await S(), n.value = `Moved “${L(l.title, 48)}” to ${b.title}.`;
      } catch (v) {
        n.value = v instanceof Error ? v.message : String(v);
      } finally {
        f.value = "", await C();
      }
    }
  }
  async function et() {
    try {
      const l = await m.Editor.getTagsByName("Task");
      if (Array.isArray(l) && l.length) return l[0];
    } catch {
    }
    return null;
  }
  async function le(l) {
    const p = s.value.replace(/\s+/g, " ").trim();
    if (!p || I.value) return;
    if (!l.entity) {
      n.value = `The ${l.title} status entity is unavailable in this graph.`;
      return;
    }
    I.value = !0, n.value = `Creating “${L(p, 48)}” in ${l.title}…`;
    let b = "read today page";
    try {
      const v = await m.Editor.getTodayPage();
      if (!v?.uuid) throw new Error("Today's journal page is unavailable.");
      b = "create block";
      const g = await m.Editor.appendBlockInPage(v.uuid, p), k = typeof g == "string" ? g : he(g?.uuid ?? g);
      if (!k) throw new Error("The host did not return the new task UUID.");
      b = "find task tag";
      const P = await et();
      if (!P) throw new Error("The built-in Task tag is unavailable in this graph.");
      b = "tag task", await m.Editor.addBlockTag(k, P.uuid ?? P.id), b = "assign status", await m.Editor.upsertBlockProperty(k, "logseq.property/status", l.entity, { entityId: !0 }), s.value = "", await S(), n.value = `Created “${L(p, 48)}” in ${l.title}.`;
    } catch (v) {
      n.value = `${b}: ${v instanceof Error ? v.message : String(v)}`;
    } finally {
      I.value = !1, await C();
    }
  }
  function tt(l) {
    const p = $(l.statusIdent), b = [
      l.deadline ? `Deadline ${Le(l.deadline)}` : "",
      l.scheduled ? `Scheduled ${Le(l.scheduled)}` : ""
    ].filter(Boolean);
    return y.column({ gap: 8, padding: 11, background: xt, borderColor: We, borderWidth: 1, cornerRadius: 12, width: 218 }, [
      y.row({ gap: 6, cross: "center" }, [
        y.circle({ diameter: 8, fill: p.color }),
        y.text({ content: p.title, size: 11, weight: 650, color: p.color })
      ]),
      y.text({ content: L(l.title, 110), size: 14, weight: 600, color: ye, lineHeight: 19 }),
      y.text({ content: l.pageTitle, size: 11, color: ie }),
      ...b.length ? [y.text({ content: b.join(" · "), size: 11, color: ne, lineHeight: 16 })] : [],
      y.row({ gap: 6, flexWrap: !0 }, [
        y.button({
          label: "← Back",
          variant: "outline",
          onPress: () => {
            Te(l, -1);
          }
        }),
        y.button({
          label: "Forward →",
          variant: "outline",
          onPress: () => {
            Te(l, 1);
          }
        }),
        y.button({
          label: "Open",
          variant: "ghost",
          onPress: () => {
            m.App.navigate({ kind: "block", uuid: l.uuid });
          }
        })
      ])
    ]);
  }
  function rt(l, p) {
    const b = a.value === l.ident;
    return y.column({ gap: 8, padding: 9, background: Bt, borderColor: b ? l.color : We, borderWidth: 1, cornerRadius: 14, width: 242, shrink: 0 }, [
      y.row({ gap: 7, cross: "center" }, [
        y.circle({ diameter: 9, fill: l.color }),
        y.text({ content: l.title, size: 13, weight: 700, color: ye }),
        y.text({ content: `${p.length}`, size: 12, color: ie })
      ]),
      y.row({ gap: 6 }, [
        y.button({
          label: "+ Add here",
          variant: b ? "primary" : "outline",
          onPress: () => {
            b && s.value.trim() ? le(l) : a.value = l.ident;
          }
        })
      ]),
      ...p.length ? [
        ...p.slice(0, ge).map(tt),
        ...p.length > ge ? [y.text({ content: `+${p.length - ge} more`, size: 11, color: ie, align: "center" })] : []
      ] : [y.column({ padding: 14, cross: "center" }, [y.text({ content: "No cards", size: 12, color: ie })])]
    ]);
  }
  await m.UI.popup(
    { key: "main", title: "Task Kanban", width: 0.92, height: 0.86, chrome: "framed" },
    () => {
      const l = t.value.length ? t.value : A, b = l.map((g) => ({ status: g, tasks: e.value.filter((k) => k.statusIdent === g.ident) })).filter(({ status: g, tasks: k }) => !o.value || k.length > 0 || a.value === g.ident), v = l.find((g) => g.ident === a.value) ?? l[1];
      return y.column({ gap: 10, padding: 2 }, [
        y.row({ gap: 8, cross: "end", flexWrap: !0 }, [
          y.column({ widthViewport: 0.34 }, [
            y.input({
              value: s,
              placeholder: `New task in ${v?.title ?? "Todo"}…`,
              onChange: (g) => {
                s.value = String(g?.value ?? "");
              },
              onSubmit: () => {
                v && le(v);
              }
            })
          ]),
          y.button({
            label: `Add to ${v?.title ?? "Todo"}`,
            variant: "primary",
            onPress: () => {
              v && le(v);
            }
          }),
          y.button({
            label: "Refresh",
            variant: "outline",
            onPress: () => {
              S();
            }
          }),
          y.row({ gap: 6, cross: "center" }, [
            y.checkbox({
              checked: o,
              label: "Hide empty columns",
              onToggle: () => {
                o.value = !o.value;
              }
            }),
            y.text({ content: "Hide empty columns", size: 12, color: ne })
          ])
        ]),
        y.text({ content: n.value, size: 12, color: ne, lineHeight: 17 }),
        ...b.length ? [y.scroll(y.row({ gap: 10, padding: 2 }, b.map(({ status: g, tasks: k }) => rt(g, k))), "horizontal")] : [
          y.column({ main: "center", cross: "center", gap: 8, paddingVertical: 58 }, [
            y.text({ content: "No visible columns", size: 16, weight: 650, color: ye }),
            y.text({ content: "Turn off “Hide empty columns” or create the first task.", size: 13, color: ne })
          ])
        ]
      ]);
    }
  );
  const Se = () => {
    S();
  };
  await m.App.registerToolbarItem(
    { key: "task-kanban-open", label: "Open task kanban", icon: "layout-kanban" },
    Se
  ), await m.App.registerCommandPalette(
    { key: "task-kanban-palette", label: "Task Kanban: open board" },
    () => {
      m.UI.setPopupVisible("main", !0), Se();
    }
  );
});
export {
  Ct as run
};
