const Pe = [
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
const Ve = /* @__PURE__ */ new Set([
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
function d(e) {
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
    const _ = Array.isArray(a), h = Object.getPrototypeOf(a);
    (_ ? h !== Array.prototype : h !== Object.prototype && h !== null) && i("Invalid_request"), n.add(a);
    try {
      const w = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(w).some((T) => typeof T != "string") && i("Invalid_request"), _)
        return a.length > 4096 && i("Resource_limit"), Object.keys(w).length !== a.length + 1 && i("Invalid_request"), Array.from({ length: a.length }, (T, C) => {
          const M = w[String(C)];
          return (!M || !("value" in M)) && i("Invalid_request"), s(M.value, f + 1);
        });
      const q = /* @__PURE__ */ Object.create(null);
      for (const T of Object.keys(w)) {
        const C = w[T];
        "value" in C || i("Invalid_request"), C.value !== void 0 && (q[o(T)] = s(C.value, f + 1));
      }
      return q;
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
function qe(e) {
  if (e === void 0) return !1;
  const t = d(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && i("Invalid_request"), t.includeChildren === !0;
}
function Le(e) {
  typeof e != "string" && i("Invalid_request"), d(e);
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
function Ce(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function se(e) {
  const t = d(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema"].includes(r) && i("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && i("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(r) || typeof n != "boolean") && i("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && i("Invalid_request"), t;
}
function Z(e, t = !1) {
  const r = d(e);
  (!r || typeof r != "object" || Array.isArray(r)) && i("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && i("Resource_limit");
  for (const [o, s] of n)
    L(o), s === null ? t || i("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && i("Unsupported");
  return Object.fromEntries(n);
}
function Fe(e) {
  const t = d(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && i("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && i("Invalid_request"), r === "keepUUID" && n && i("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function Ze(e) {
  const t = d(e);
  let r = 0, n = 0;
  const o = (s) => {
    ++r > 32 && i("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
    for (const f of Object.keys(s))
      (f === "uuid" || f === "customUUID") && i("Unsupported"), ["content", "properties", "children"].includes(f) || i("Invalid_request");
    typeof s.content != "string" && i("Invalid_request");
    const a = Z(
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
function Ae(e) {
  const t = d(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && i("Invalid_request"), Z("properties" in t ? t.properties : {});
}
function L(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && i("Invalid_request"), I(e) > 64 && i("Resource_limit"), e;
}
function O(e) {
  return typeof e != "string" && i("Invalid_request"), d(e);
}
function Ke(e, t, r = !1) {
  if (e === void 0) return;
  const n = d(e);
  (!n || typeof n != "object" || Array.isArray(n)) && i("Invalid_request");
  for (const [o, s] of Object.entries(n))
    t.includes(o) || i("Invalid_request"), r && typeof s != "boolean" && i("Invalid_request"), (!r || s !== !1) && i("Unsupported");
}
function Ge(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || i("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > Pe.length || t.some((r) => !Pe.includes(r)) || new Set(t).size !== t.length) && i("Invalid_request"), P({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let z = null, D = null, de = !1, N = !1;
const $ = /* @__PURE__ */ new Set(), ye = [], K = [];
let ge = 0;
function ve(e) {
  return $.add(e), Promise.prototype.then.call(
    e,
    () => $.delete(e),
    () => $.delete(e)
  ), e;
}
class Je extends Promise {
  then(t, r) {
    return ve(super.then(t, r));
  }
}
function c(e) {
  if (!z) return Promise.reject(new x("Invalid_request"));
  const t = e(z).catch((r) => {
    throw typeof r == "string" && Ve.has(r) ? new x(r) : r;
  });
  return ve(t);
}
function Qe(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new x("Unsupported")) : de ? e === void 0 ? Promise.resolve() : Promise.reject(new x("Unsupported")) : new Je(
    (t, r) => ye.push({ callback: e, resolve: t, reject: r })
  );
}
const Xe = 32, Ye = 8192, et = 2048;
let E = 0;
function tt(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(d(e));
  } catch (t) {
    if (t instanceof x) return `<${t.code}>`;
    throw t;
  }
}
function rt(e, t) {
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
  if (K.length >= Xe) {
    E++;
    return;
  }
  const r = rt(
    t.map(tt).join(" "),
    et
  ), n = I(r);
  if (ge + n > Ye) {
    E++;
    return;
  }
  ge += n, K.push({ level: e, text: r });
}
function Se(e, ...t) {
  (typeof e != "string" || !e.length) && i("Invalid_request");
  const r = d({ query: e, inputs: t });
  return c(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function nt(e) {
  const t = d(e);
  (!t || typeof t.text != "string" || !t.text.length) && i("Invalid_request");
  for (const r of Object.keys(t)) r !== "text" && i("Unsupported");
  return c((r) => r.querySimple(t));
}
const be = /* @__PURE__ */ new Map(), ie = /* @__PURE__ */ new Map(), re = /* @__PURE__ */ new Map();
function it(e) {
  let t = "";
  for (const r of e) t += `${r.length}:${r}`;
  return t;
}
function ot(e) {
  return c(
    (t) => t.allocateCallback(
      (r, n) => Q(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && i("Invalid_request"), t.slot));
}
function st(e, t, r) {
  const n = it(e);
  r.set(n, t);
  let o = ie.get(n);
  return o || (o = ot((s) => {
    const a = be.get(n);
    if (a) return a(s);
  }), ie.set(n, o)), o;
}
function Ue(e) {
  be.delete(e);
  const t = ie.get(e);
  return t ? (ie.delete(e), t) : null;
}
function Re(e) {
  e.length !== 0 && Promise.all(e).then((t) => c((r) => r.releaseCallbacks(t))).catch(
    (t) => U("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function at(e, t) {
  const r = re.get(e), n = [];
  for (const o of t.keys())
    if (!r || !r.has(o)) {
      const s = Ue(o);
      s && n.push(s);
    }
  Re(n);
}
function ct(e, t) {
  const r = [];
  for (const n of [...re.get(e) ?? []])
    if (!t.has(n)) {
      const o = Ue(n);
      o && r.push(o);
    }
  for (const [n, o] of t) be.set(n, o);
  t.size === 0 ? re.delete(e) : re.set(e, new Set(t.keys())), Re(r);
}
async function ne(e, t, r, n) {
  if (t > 64 && i("Resource_limit"), e !== null && typeof e == "object" && G.has(e))
    return await ne(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await st(r, e, n) };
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
const ke = /* @__PURE__ */ new Map();
let pe = !1, he = !1, me = !1;
function Ee() {
  if (ke.size !== 0) {
    if (!z) {
      me = !0;
      return;
    }
    he = !0, !pe && (pe = !0, ve(Promise.resolve().then(lt)));
  }
}
async function we(e, t) {
  const r = /* @__PURE__ */ new Map();
  try {
    const n = await ne(await t(), 0, [e], r);
    await c((o) => o.setUiTree(e, n)), ct(e, r);
  } catch (n) {
    throw at(e, r), n;
  }
}
async function lt() {
  for (; he; ) {
    he = !1;
    for (const [e, t] of ke)
      try {
        await we(e, t);
      } catch (r) {
        U("error", [r instanceof Error ? r : String(r)]);
      }
  }
  pe = !1;
}
const G = /* @__PURE__ */ new WeakSet();
function ut(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, Ee());
    }
  };
  return G.add(r), r;
}
function ae(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request"), I(e) > 64 && i("Resource_limit"), e;
}
function p(e, t) {
  for (const r of Object.keys(e))
    t.includes(r) || i("Invalid_request");
}
function g(e, t) {
  return Object.freeze({ type: e, ...t });
}
const y = P({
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
    return Array.isArray(e) ? g("row", { children: e }) : (p(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !G.has(e.flexWrap) && i("Invalid_request"), g("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return g("grid", { columns: 1, children: e });
    p(e, ["columns", "gap", "padding", "children"]);
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && G.has(r)) && i("Invalid_request"), g("grid", { ...e, children: t ?? e.children });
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
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && G.has(t)) && i("Invalid_request"), g("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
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
    return Array.isArray(e) ? g("canvas", { children: e }) : (p(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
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
function ee(e, t, r) {
  if (!N) return Promise.reject(new x("Unsupported"));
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
      (a, f) => Q(a, async () => (await r(f), []))
    )
  );
}
function je(e) {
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
const F = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, xe = {
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function B(e, t) {
  return typeof t != "function" && i("Invalid_request"), F[e].push(t), xe[e] ? Promise.resolve() : c(
    (r) => r.subscribeEvent(
      e,
      (n, o) => Q(n, async () => {
        const s = d(o);
        for (const a of F[e]) await a(s);
        return [];
      })
    )
  ).then(
    () => {
      xe[e] = !0;
    },
    (r) => {
      const n = F[e].indexOf(t);
      throw n >= 0 && F[e].splice(n, 1), r;
    }
  );
}
const ft = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], dt = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function Oe(e) {
  const t = d(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  for (const f of Object.keys(r))
    ["url", "method", "headers", "body"].includes(f) || i("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && i("Invalid_request"), I(r.url) > 2048 && i("Resource_limit");
  const o = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  ft.includes(o) || i("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && i("Invalid_request");
    const f = Object.entries(r.headers);
    f.length > 32 && i("Resource_limit");
    const _ = /* @__PURE__ */ new Set();
    for (const [h, w] of f) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(h) || I(h) > 64 || typeof w != "string" || /[\u0000-\u001f\u007f]/.test(w)) && i("Invalid_request"), I(w) > 2048 && i("Resource_limit");
      const q = h.toLowerCase();
      (dt.has(q) || _.has(q)) && i("Invalid_request"), _.add(q), s[h] = w;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && i("Invalid_request"), I(r.body) > 24 * 1024 && i("Resource_limit"));
  const a = { url: r.url, method: o, headers: s };
  return typeof r.body == "string" && (a.body = r.body), d(a);
}
function yt(e) {
  const t = d(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && i("Invalid_request"), P({
    status: r.status,
    headers: Ce(r.headers),
    body: r.body
  });
}
const J = /* @__PURE__ */ new Map();
let V = null;
function gt(e) {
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
async function pt(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = J.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Ce(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (J.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (J.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function ht() {
  if (!V) {
    const e = B(
      "network",
      (t) => pt(t)
    );
    V = e, e.catch(() => {
      V === e && (V = null);
    });
  }
  return V;
}
function mt(e, t) {
  const r = d(t), n = ["key", "title", "width", "height", "chrome"];
  (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => !n.includes(s)) || typeof r.key != "string" || typeof r.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.title.length || r.width !== void 0 && (typeof r.width != "number" || r.width <= 0 || r.width > 1) || r.height !== void 0 && (typeof r.height != "number" || r.height <= 0 || r.height > 1) || r.chrome !== void 0 && r.chrome !== "framed" && r.chrome !== "frameless") && i("Invalid_request"), (I(r.key) > 64 || I(r.title) > 128) && i("Resource_limit");
  const o = { key: r.key, title: r.title, kind: e };
  return typeof r.width == "number" && (o.width = r.width), typeof r.height == "number" && (o.height = r.height), typeof r.chrome == "string" && (o.chrome = r.chrome), o;
}
async function ce(e, t, r) {
  r !== void 0 && typeof r != "function" && i("Invalid_request");
  const n = mt(e, t), o = n.key;
  await c((s) => s.registerSurface(n)), r !== void 0 && (await we(o, r), ke.set(o, r));
}
function v(e, ...t) {
  const r = d([e, ...t]);
  return c((n) => n.graphSchema(r));
}
const te = /* @__PURE__ */ new Set();
function Be(e) {
  typeof e != "function" && i("Invalid_request"), (!D?.grantedCapabilities.includes("graph_read") || !D.grantedCapabilities.includes("db_query")) && i("Permission_denied"), F.db.length || B("db", async (r) => {
    for (const n of [...te])
      te.has(n) && await n(r);
  });
  const t = (r) => e(r);
  return te.add(t), () => {
    te.delete(t);
  };
}
const b = P({
  ready: Qe,
  get baseInfo() {
    return D || i("Invalid_request"), D;
  },
  Editor: P({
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
      const o = d(r);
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
      return B("macro-render", e);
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
      const n = u(e), o = Ze(t), s = Fe(r);
      return c((a) => a.insertBatchBlock(n, o, s));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = u(e), o = O(t), s = Ae(r);
      return c(
        (a) => a.insertPageBlock(n, o, "prepend", s)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = u(e), o = O(t), s = Ae(r);
      return c(
        (a) => a.insertPageBlock(n, o, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const r = u(e), n = Z(t, !0);
      return c((o) => o.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = u(e), n = Z(t);
      return c((o) => o.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = u(e), o = O(t), s = d(r);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      const { properties: a = {}, ...f } = s, _ = Z(a), h = se(f);
      return c(
        (w) => w.createBlockWithProperties(n, o, h, _)
      );
    },
    getCurrentPageBlocksTree() {
      return c((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return c((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = u(e), n = Le(t);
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
      const n = O(e), o = d(r);
      if (n.trim() || i("Invalid_request"), t !== void 0) {
        const s = d(t);
        (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request"), Object.keys(s).length && i("Unsupported");
      }
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      for (const [s, a] of Object.entries(o))
        s === "customUUID" ? (typeof a != "string" && i("Invalid_request"), se({ customUUID: a })) : s === "redirect" ? a !== !1 && i("Unsupported") : ["journal", "class", "schema"].includes(s) ? i("Unsupported") : i("Invalid_request");
      return c((s) => s.createPage(n, o));
    },
    renamePage(e, t) {
      const r = u(e), n = O(t);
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
      const r = qe(t), n = u(e);
      return c(
        (o) => r ? o.getBlockTree(n) : o.getBlock(n)
      );
    },
    getPage(e, t) {
      qe(t) && i("Unsupported");
      const r = u(e);
      return c((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = u(e);
      return c((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = u(e), o = O(t), s = se(r);
      return c((a) => a.insertBlock(n, o, s));
    },
    updateBlock(e, t, r = {}) {
      const n = u(e), o = O(t), s = d(r);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      for (const f of Object.keys(s))
        f === "schema" && i("Unsupported"), f !== "properties" && i("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request"), Object.keys(a).length > 32 && i("Resource_limit");
      for (const [f, _] of Object.entries(a))
        L(f), _ !== null && !["string", "number", "boolean"].includes(typeof _) && i("Unsupported");
      return c(
        (f) => f.updateBlock(
          n,
          o,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const o = u(e), s = L(t), a = d(r);
      if (a === null && i("Invalid_request"), Array.isArray(a) || n?.reset || n?.entityId) {
        const f = d(n ?? {});
        for (const [_, h] of Object.entries(f))
          (!["reset", "entityId"].includes(_) || typeof h != "boolean") && i("Invalid_request");
        return v(
          "assignProperty",
          o,
          s,
          Array.isArray(a) ? a : [a],
          f.reset ?? !1,
          f.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && i("Unsupported"), Ke(n, ["reset", "entityId"], !0), c((f) => f.upsertBlockProperty(o, s, a));
    },
    removeBlockProperty(e, t) {
      const r = u(e), n = L(t);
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
  DB: P({
    onChanged: Be,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && i("Invalid_request"), Be(({ blocks: r, txData: n, txMeta: o }) => {
        const s = r.find((a) => a.uuid === e);
        if (s) return t(s, n, o);
      });
    },
    q: Se,
    datascriptQuery: Se,
    querySimple: nt
  }),
  state: ut,
  ui: y,
  useSettingsSchema(e) {
    if (!N) return Promise.reject(new x("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && i("Invalid_request");
    const t = e.map((r) => {
      const n = d(r);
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
      const r = d(t);
      return typeof r != "boolean" && typeof r != "number" && typeof r != "string" && i("Unsupported"), c((n) => n.updateSetting(e, r));
    }
  }),
  Network: P({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = Oe(e);
      return yt(await c((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = Oe(e), n = gt(t);
      await ht();
      const o = d(await c((a) => a.networkFetchStream(r)));
      (!o || typeof o != "object" || Array.isArray(o) || typeof o.streamId != "number" || !Number.isInteger(
        o.streamId
      )) && i("Invalid_request");
      const s = o.streamId;
      return J.set(s, n), P({
        streamId: s,
        async cancel() {
          J.delete(s), await c((a) => a.networkCancelStream(s));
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
      const o = await c((a) => a.showToast(e, n)), s = d(o);
      return typeof s.key == "string" ? s.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return ce("panel", e, t);
    },
    async setTree(e, t) {
      const r = ae(e);
      await we(r, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && i("Invalid_request"), ce("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && i("Invalid_request"), ce("popup", e, t);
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
      const r = ae(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await c((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = ae(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await c((n) => n.exportSurfaceSvg(r, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return B("key", e);
    }
  }),
  App: P({
    navigate(e) {
      return c((t) => t.navigate(je(e)));
    },
    openInSidebar(e) {
      return c((t) => t.openInSidebar(je(e)));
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
      return B("settings", e);
    },
    onThemeModeChanged(e) {
      return B("theme", e);
    },
    onGraphChanged(e) {
      return B("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return B("link-hover", e);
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
  Commands: P({
    registerEditorCommand(e, t) {
      if (!N) return Promise.reject(new x("Unsupported"));
      typeof t != "function" && i("Invalid_request");
      const r = d(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((o) => {
        const s = o.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && i("Invalid_request"), (I(r.key) > 64 || I(r.label) > 128) && i("Resource_limit");
      const n = { key: r.key, label: r.label };
      return c(
        (o) => o.registerEditorCommand(
          n,
          (s) => Q(s, async () => {
            const a = await t();
            return d(a), a;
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
async function ze() {
  for (; ; ) {
    for (; $.size; ) await Promise.allSettled([...$]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), $.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function Q(e, t) {
  z && i("Invalid_request"), z = e;
  try {
    const r = await t();
    return me && (me = !1, Ee()), await ze(), r;
  } finally {
    try {
      for (; K.length; ) {
        const r = K.shift();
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
      K.length = 0, ge = 0, E = 0, z = null;
    }
  }
}
async function kt(e) {
  if (N && i("Invalid_request"), de) return [];
  N = !0;
  try {
    return await Q(e, async () => {
      D = Ge(await c((r) => r.getPluginInfo())), de = !0;
      const t = [];
      for (const r of ye.splice(0))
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
      return await Promise.all(t), await ze(), [];
    });
  } catch (t) {
    for (const r of ye.splice(0))
      r.reject(t);
    throw t;
  } finally {
    N = !1;
  }
}
const le = "#e2e8f0", j = "#94a3b8", vt = "#0f172a", ue = "#334155";
function A(e) {
  return typeof e == "string" ? e : "";
}
function R(e, t) {
  const r = Array.from(e);
  return r.length > t ? `${r.slice(0, t - 1).join("")}…` : e;
}
function Te(e) {
  const t = Math.max(0, Math.floor(e / 1e3)), r = Math.floor(t / 60), n = t % 60;
  return `${r}:${n.toString().padStart(2, "0")}`;
}
function Ne(e) {
  return (e?.artists ?? []).map((t) => A(t.name)).filter(Boolean).join(", ");
}
function $e(e) {
  const t = e?.album?.images ?? [];
  return A(t[0]?.url ?? t[1]?.url);
}
function fe(e) {
  const t = e?.item;
  return {
    trackName: A(t?.name) || "Nothing playing",
    artists: Ne(t) || "Open Spotify on a device, then refresh.",
    album: A(t?.album?.name),
    imageUrl: $e(t),
    previewUrl: A(t?.preview_url),
    isPlaying: e?.is_playing === !0,
    progressMs: e?.progress_ms ?? 0,
    durationMs: t?.duration_ms ?? 0,
    deviceName: A(e?.device?.name) || "No active device",
    volume: e?.device?.volume_percent ?? 50,
    empty: !t
  };
}
function bt(e) {
  return {
    name: A(e.name),
    artists: Ne(e),
    uri: A(e.uri),
    imageUrl: $e(e)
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
      description: "Spotify Web API base URL. Change only for a compatible local test service."
    }
  ]);
  const e = b.state(fe(null)), t = b.state("Connect a Spotify token to control an active device."), r = b.state(!1), n = b.state(!1), o = b.state(""), s = b.state(!1), a = b.state([]), f = b.state(!1);
  async function _() {
    const l = await b.Settings.all(), m = A(l.accessToken).trim(), k = (A(l.apiBase).trim() || "https://api.spotify.com/v1").replace(/\/+$/, "");
    if (f.value = !m, !m) throw new Error("Paste a Spotify user access token in the plugin settings, then refresh.");
    return { token: m, base: k };
  }
  async function h(l, m = "GET", k) {
    const { token: W, base: We } = await _(), S = await b.Network.fetch({
      url: `${We}${l}`,
      method: m,
      headers: {
        Authorization: `Bearer ${W}`,
        "Content-Type": "application/json"
      },
      ...k === void 0 ? {} : { body: JSON.stringify(k) }
    });
    if (S.status === 204) return null;
    let Y = null;
    try {
      Y = S.body ? JSON.parse(S.body) : null;
    } catch {
      Y = null;
    }
    if (S.status === 401) throw new Error("The Spotify token is invalid or expired. Replace it in the plugin settings.");
    if (S.status === 403) throw new Error("Spotify rejected the request. Premium playback scopes and an active device are required.");
    if (S.status === 404) throw new Error("No active Spotify device was found. Open Spotify on a device, then refresh.");
    if (S.status < 200 || S.status >= 300)
      throw new Error(A(Y?.error?.message) || `Spotify request failed with status ${S.status}.`);
    return Y;
  }
  async function w() {
    if (!r.value) {
      r.value = !0;
      try {
        const l = await h("/me/player");
        e.value = fe(l), t.value = l?.item ? `${l.is_playing ? "Playing" : "Paused"} on ${e.value.deviceName}` : "No active playback. Open Spotify on a device, then refresh.";
      } catch (l) {
        t.value = l instanceof Error ? l.message : String(l);
      } finally {
        r.value = !1;
      }
    }
  }
  async function q(l, m) {
    if (!n.value) {
      n.value = !0;
      try {
        await m();
        const k = await h("/me/player");
        e.value = fe(k), t.value = `${l} — ${e.value.isPlaying ? "playing" : "paused"} on ${e.value.deviceName}`;
      } catch (k) {
        t.value = k instanceof Error ? k.message : String(k);
      } finally {
        n.value = !1;
      }
    }
  }
  const T = () => q(
    e.value.isPlaying ? "Paused" : "Playing",
    () => h(e.value.isPlaying ? "/me/player/pause" : "/me/player/play", "PUT", {})
  ), C = () => q("Next track", () => h("/me/player/next", "POST")), M = () => q("Previous track", () => h("/me/player/previous", "POST")), _e = (l) => q("Volume updated", () => {
    const m = Math.max(0, Math.min(100, e.value.volume + l));
    return h(`/me/player/volume?volume_percent=${encodeURIComponent(String(m))}`, "PUT");
  });
  async function Ie() {
    const l = o.value.trim();
    if (!(!l || s.value)) {
      s.value = !0;
      try {
        const m = await h(`/search?q=${encodeURIComponent(l)}&type=track&limit=4`);
        a.value = (m?.tracks?.items ?? []).slice(0, 4).map(bt).filter((k) => k.uri), t.value = a.value.length ? `Found ${a.value.length} tracks.` : "No matching tracks.";
      } catch (m) {
        t.value = m instanceof Error ? m.message : String(m);
      } finally {
        s.value = !1;
      }
    }
  }
  async function De(l) {
    await q(
      `Playing “${R(l.name, 32)}”`,
      () => h("/me/player/play", "PUT", { uris: [l.uri] })
    );
  }
  function X(l, m, k = "outline", W = l) {
    return y.button({
      label: W,
      variant: k,
      onPress: m,
      children: [
        y.row({ paddingHorizontal: 12, paddingVertical: 8, main: "center", cross: "center" }, [
          y.text({ content: l, size: 13, weight: k === "primary" ? 650 : 550 })
        ])
      ]
    });
  }
  function H(l, m, k = !1, W = l) {
    return X(n.value ? "…" : l, m, k ? "primary" : "outline", W);
  }
  function Me() {
    const l = e.value, m = l.durationMs > 0 ? Math.max(0, Math.min(1, l.progressMs / l.durationMs)) : 0;
    return y.column({ gap: 10, padding: 12, height: 175, background: vt, borderColor: ue, borderWidth: 1, cornerRadius: 14 }, [
      y.row({ gap: 12, cross: "center" }, [
        l.imageUrl ? y.image({ url: l.imageUrl, alt: l.album || "Album artwork", width: 72, height: 72 }) : y.column({ width: 72, height: 72, background: "#1e293b", cornerRadius: 8, main: "center", cross: "center" }, [
          y.text({ content: "♪", size: 28, color: j })
        ]),
        y.column({ gap: 3, shrink: 1 }, [
          y.text({ content: R(l.trackName, 44), size: 17, weight: 700, color: le, lineHeight: 22 }),
          y.text({ content: R(l.artists, 54), size: 13, color: l.empty ? j : "#cbd5e1", lineHeight: 18 }),
          y.text({ content: l.album ? R(l.album, 54) : l.deviceName, size: 12, color: j, lineHeight: 16 })
        ])
      ]),
      y.row({ gap: 8, cross: "center" }, [
        y.text({ content: Te(l.progressMs), size: 11, color: j }),
        y.column({ widthViewport: 0.24 }, [y.progress(m)]),
        y.text({ content: Te(l.durationMs), size: 11, color: j })
      ]),
      y.row({ gap: 8, cross: "center", flexWrap: !0 }, [
        H("Prev", M, !1, "Previous track"),
        H(l.isPlaying ? "Pause" : "Play", T, !0, "Play or pause"),
        H("Next", C, !1, "Next track"),
        H("−", () => void _e(-10), !1, "Decrease volume"),
        y.text({ content: `${l.volume}%`, size: 12, color: j }),
        H("+", () => void _e(10), !1, "Increase volume"),
        X(r.value ? "Refreshing…" : "Refresh", () => void w(), "ghost", "Refresh")
      ]),
      ...l.previewUrl ? [y.media({ kind: "audio", url: l.previewUrl, width: 300, height: 44 })] : []
    ]);
  }
  function He(l) {
    return y.row({ gap: 10, cross: "center", padding: 8, widthViewport: 0.42, borderColor: ue, borderWidth: 1, cornerRadius: 10 }, [
      l.imageUrl ? y.image({ url: l.imageUrl, alt: l.name, width: 40, height: 40 }) : y.column({ width: 40, height: 40, background: "#1e293b", cornerRadius: 6 }, []),
      y.column({ gap: 2, widthViewport: 0.28 }, [
        y.text({ content: R(l.name, 36), size: 13, weight: 650, color: le, lineHeight: 17 }),
        y.text({ content: R(l.artists, 42), size: 11, color: j, lineHeight: 15 })
      ]),
      X("Play", () => void De(l))
    ]);
  }
  await b.UI.popup({ key: "main", title: "Spotify Player", width: 0.46, height: 0.84, chrome: "framed" }, () => y.column({ gap: 10, padding: 2 }, [
    Me(),
    y.text({ content: t.value, size: 12, color: f.value ? "#fca5a5" : j, lineHeight: 17 }),
    y.column({ gap: 8, padding: 10, borderColor: ue, borderWidth: 1, cornerRadius: 12 }, [
      y.text({ content: "Play a track", size: 13, weight: 700, color: le }),
      y.row({ gap: 8, cross: "end" }, [
        y.column({ widthViewport: 0.28 }, [
          y.input({
            value: o,
            placeholder: "Search Spotify tracks…",
            onChange: (l) => {
              o.value = String(l?.value ?? "");
            },
            onSubmit: () => void Ie()
          })
        ]),
        X(s.value ? "Searching…" : "Search", () => void Ie(), "primary", "Search")
      ]),
      ...a.value.length ? [y.column({ gap: 8 }, a.value.map(He))] : []
    ]),
    y.text({
      content: "Controls the active Spotify device; audio keeps playing there. Manual tokens expire and are stored as ordinary plugin settings.",
      size: 11,
      color: j,
      lineHeight: 16
    })
  ]));
  async function oe() {
    await b.UI.setPopupVisible("main", !0), await w();
  }
  await b.App.registerToolbarItem(
    { key: "spotify-player", label: "Open Spotify player", icon: "music" },
    oe
  ), await b.App.registerShortcut(
    { key: "spotify-player-open", label: "Open Spotify player", binding: "ctrl+alt+m" },
    oe
  ), await b.App.registerCommandPalette(
    { key: "spotify-player-palette", label: "Spotify Player: open mini-player" },
    oe
  );
});
export {
  kt as run
};
