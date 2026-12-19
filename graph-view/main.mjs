const It = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class ce extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const un = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function o(e) {
  throw new ce(e);
}
function Q(e) {
  let t = 0;
  for (const n of e) {
    const r = n.codePointAt(0);
    r >= 55296 && r <= 57343 && o("Invalid_request"), t += r < 128 ? 1 : r < 2048 ? 2 : r < 65536 ? 3 : 4;
  }
  return t;
}
function A(e) {
  let t = 0, n = 0;
  const r = /* @__PURE__ */ new Set();
  function i(u) {
    const v = Q(u);
    return n += v, (v > 32768 || n > 65536) && o("Resource_limit"), u;
  }
  function c(u, v) {
    if ((++t > 4096 || v > 16 || (n += 16) > 65536) && o("Resource_limit"), u === null) return null;
    if (typeof u == "boolean") return u;
    if (typeof u == "string") return i(u);
    if (typeof u == "number")
      return Number.isFinite(u) || o("Invalid_request"), u;
    (typeof u != "object" || r.has(u)) && o("Invalid_request");
    const D = Array.isArray(u), O = Object.getPrototypeOf(u);
    (D ? O !== Array.prototype : O !== Object.prototype && O !== null) && o("Invalid_request"), r.add(u);
    try {
      const x = Object.getOwnPropertyDescriptors(u);
      if (Reflect.ownKeys(x).some(($) => typeof $ != "string") && o("Invalid_request"), D)
        return u.length > 4096 && o("Resource_limit"), Object.keys(x).length !== u.length + 1 && o("Invalid_request"), Array.from({ length: u.length }, ($, N) => {
          const L = x[String(N)];
          return (!L || !("value" in L)) && o("Invalid_request"), c(L.value, v + 1);
        });
      const q = /* @__PURE__ */ Object.create(null);
      for (const $ of Object.keys(x)) {
        const N = x[$];
        "value" in N || o("Invalid_request"), N.value !== void 0 && (q[i($)] = c(N.value, v + 1));
      }
      return q;
    } finally {
      r.delete(u);
    }
  }
  return c(e, 0);
}
function k(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && o("Invalid_request"), e;
  if (typeof e == "string")
    return A(e), e.length || o("Invalid_request"), e;
  const t = A(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && o("Invalid_request"), { uuid: t.uuid };
}
function At(e) {
  if (e === void 0) return !1;
  const t = A(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function fn(e) {
  typeof e != "string" && o("Invalid_request"), A(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || o("Invalid_request"), t;
}
function te(e) {
  return new Proxy(Object.freeze(e), {
    get(t, n, r) {
      if (n !== "then")
        return typeof n == "string" && !Object.prototype.hasOwnProperty.call(t, n) && o("Unsupported"), Reflect.get(t, n, r);
    }
  });
}
function Lt(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function rt(e) {
  const t = A(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    ["properties", "schema"].includes(n) && o("Unsupported"), n === "customUUID" ? (typeof r != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      r
    )) && o("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(n) || typeof r != "boolean") && o("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && o("Invalid_request"), t;
}
function Me(e, t = !1) {
  const n = A(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  const r = Object.entries(n);
  r.length > 32 && o("Resource_limit");
  for (const [i, c] of r)
    je(i), c === null ? t || o("Invalid_request") : typeof c != "string" && typeof c != "number" && typeof c != "boolean" && o("Unsupported");
  return Object.fromEntries(r);
}
function dn(e) {
  const t = A(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    (n === "uuid" || n === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof r != "boolean") && o("Invalid_request"), n === "keepUUID" && r && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function gn(e) {
  const t = A(e);
  let n = 0, r = 0;
  const i = (c) => {
    ++n > 32 && o("Resource_limit"), (!c || typeof c != "object" || Array.isArray(c)) && o("Invalid_request");
    for (const v of Object.keys(c))
      (v === "uuid" || v === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(v) || o("Invalid_request");
    typeof c.content != "string" && o("Invalid_request");
    const u = Me(
      "properties" in c ? c.properties : {}
    );
    return r += Object.keys(u).length, r > 32 && o("Resource_limit"), "children" in c && !Array.isArray(c.children) && o("Invalid_request"), {
      content: ge(c.content),
      properties: u,
      children: Array.isArray(c.children) ? c.children.map(i) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(i);
}
function Pt(e) {
  const t = A(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "properties")) && o("Invalid_request"), Me("properties" in t ? t.properties : {});
}
function je(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && o("Invalid_request"), Q(e) > 64 && o("Resource_limit"), e;
}
function ge(e) {
  return typeof e != "string" && o("Invalid_request"), A(e);
}
function hn(e, t, n = !1) {
  if (e === void 0) return;
  const r = A(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  for (const [i, c] of Object.entries(r))
    t.includes(i) || o("Invalid_request"), n && typeof c != "boolean" && o("Invalid_request"), (!n || c !== !1) && o("Unsupported");
}
function yn(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > It.length || t.some((n) => !It.includes(n)) || new Set(t).size !== t.length) && o("Invalid_request"), te({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let Ae = null, Se = null, at = !1, Pe = !1;
const qe = /* @__PURE__ */ new Set(), ct = [], Be = [];
let lt = 0;
function gt(e) {
  return qe.add(e), Promise.prototype.then.call(
    e,
    () => qe.delete(e),
    () => qe.delete(e)
  ), e;
}
class pn extends Promise {
  then(t, n) {
    return gt(super.then(t, n));
  }
}
function y(e) {
  if (!Ae) return Promise.reject(new ce("Invalid_request"));
  const t = e(Ae).catch((n) => {
    throw typeof n == "string" && un.has(n) ? new ce(n) : n;
  });
  return gt(t);
}
function bn(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new ce("Unsupported")) : at ? e === void 0 ? Promise.resolve() : Promise.reject(new ce("Unsupported")) : new pn(
    (t, n) => ct.push({ callback: e, resolve: t, reject: n })
  );
}
const mn = 32, wn = 8192, vn = 2048;
let Ie = 0;
function kn(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(A(e));
  } catch (t) {
    if (t instanceof ce) return `<${t.code}>`;
    throw t;
  }
}
function _n(e, t) {
  let n = 0, r = "";
  for (const i of e) {
    const c = i.codePointAt(0);
    if (c >= 55296 && c <= 57343) continue;
    const u = c < 128 ? 1 : c < 2048 ? 2 : c < 65536 ? 3 : 4;
    if (n + u > t) break;
    r += i, n += u;
  }
  return r;
}
function pe(e, t) {
  if (Be.length >= mn) {
    Ie++;
    return;
  }
  const n = _n(
    t.map(kn).join(" "),
    vn
  ), r = Q(n);
  if (lt + r > wn) {
    Ie++;
    return;
  }
  lt += r, Be.push({ level: e, text: n });
}
function qt(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const n = A({ query: e, inputs: t });
  return y(
    (r) => r.datascriptQuery(n.query, n.inputs)
  );
}
function In(e) {
  const t = A(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const n of Object.keys(t)) n !== "text" && o("Unsupported");
  return y((n) => n.querySimple(t));
}
const ht = /* @__PURE__ */ new Map(), Ke = /* @__PURE__ */ new Map(), Ye = /* @__PURE__ */ new Map();
function An(e) {
  let t = "";
  for (const n of e) t += `${n.length}:${n}`;
  return t;
}
function Pn(e) {
  return y(
    (t) => t.allocateCallback(
      (n, r) => De(n, async () => (await e(r ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function qn(e, t, n) {
  const r = An(e);
  n.set(r, t);
  let i = Ke.get(r);
  return i || (i = Pn((c) => {
    const u = ht.get(r);
    if (u) return u(c);
  }), Ke.set(r, i)), i;
}
function Ht(e) {
  ht.delete(e);
  const t = Ke.get(e);
  return t ? (Ke.delete(e), t) : null;
}
function zt(e) {
  e.length !== 0 && Promise.all(e).then((t) => y((n) => n.releaseCallbacks(t))).catch(
    (t) => pe("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function xn(e, t) {
  const n = Ye.get(e), r = [];
  for (const i of t.keys())
    if (!n || !n.has(i)) {
      const c = Ht(i);
      c && r.push(c);
    }
  zt(r);
}
function Sn(e, t) {
  const n = [];
  for (const r of [...Ye.get(e) ?? []])
    if (!t.has(r)) {
      const i = Ht(r);
      i && n.push(i);
    }
  for (const [r, i] of t) ht.set(r, i);
  t.size === 0 ? Ye.delete(e) : Ye.set(e, new Set(t.keys())), zt(n);
}
async function Ze(e, t, n, r) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && Re.has(e))
    return await Ze(e.value, t, n, r);
  if (typeof e == "function")
    return { slot: await qn(n, e, r) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return Q(e) > 65536 && o("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || o("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && o("Resource_limit");
    const i = [];
    for (let c = 0; c < e.length; c++)
      i.push(await Ze(e[c], t + 1, [...n, String(c)], r));
    return i;
  }
  if (typeof e == "object") {
    const i = Object.getPrototypeOf(e);
    i !== Object.prototype && i !== null && o("Invalid_request");
    const c = /* @__PURE__ */ Object.create(null);
    for (const u of Object.keys(e)) {
      Q(u) > 128 && o("Resource_limit");
      const v = e[u];
      v !== void 0 && (c[u] = await Ze(v, t + 1, [...n, u], r));
    }
    return c;
  }
  o("Invalid_request");
}
const yt = /* @__PURE__ */ new Map();
let ut = !1, ft = !1, dt = !1;
function $t() {
  if (yt.size !== 0) {
    if (!Ae) {
      dt = !0;
      return;
    }
    ft = !0, !ut && (ut = !0, gt(Promise.resolve().then(Cn)));
  }
}
async function pt(e, t) {
  const n = /* @__PURE__ */ new Map();
  try {
    const r = await Ze(await t(), 0, [e], n);
    await y((i) => i.setUiTree(e, r)), Sn(e, n);
  } catch (r) {
    throw xn(e, n), r;
  }
}
async function Cn() {
  for (; ft; ) {
    ft = !1;
    for (const [e, t] of yt)
      try {
        await pt(e, t);
      } catch (n) {
        pe("error", [n instanceof Error ? n : String(n)]);
      }
  }
  ut = !1;
}
const Re = /* @__PURE__ */ new WeakSet();
function En(e) {
  let t = e;
  const n = {
    get value() {
      return t;
    },
    set value(r) {
      Object.is(r, t) || (t = r, $t());
    }
  };
  return Re.add(n), n;
}
function ot(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), Q(e) > 64 && o("Resource_limit"), e;
}
function z(e, t) {
  for (const n of Object.keys(e))
    t.includes(n) || o("Invalid_request");
}
function E(e, t) {
  return Object.freeze({ type: e, ...t });
}
const p = te({
  text(e) {
    return typeof e == "string" ? E("text", { content: e }) : (z(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), E("text", e));
  },
  button(e) {
    return z(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && o("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && o("Invalid_request"), E("button", e);
  },
  input(e) {
    return z(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && o("Invalid_request"), E("text-input", e);
  },
  checkbox(e) {
    return z(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && o("Invalid_request"), E("checkbox", e);
  },
  link(e) {
    return z(e, ["label", "url"]), E("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? E("column", { children: e }) : (z(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), E("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? E("row", { children: e }) : (z(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !Re.has(e.flexWrap) && o("Invalid_request"), E("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return E("grid", { columns: 1, children: e });
    z(e, ["columns", "gap", "padding", "children"]);
    const n = e.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && Re.has(n)) && o("Invalid_request"), E("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return z(e, ["diameter", "fill", "stroke", "strokeWidth"]), E("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return z(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && o("Invalid_request"), E("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? E("overlay", { children: e }) : (z(e, ["alignment", "children"]), E("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return z(e, ["alignment", "child"]), E("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return z(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && o("Invalid_request"), E("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && Re.has(t)) && o("Invalid_request"), E("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
  },
  divider() {
    return E("divider", {});
  },
  spacer(e) {
    return E("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return E("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? E("canvas", { children: e }) : (z(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "zoomEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || e.zoomEnabled !== void 0 && typeof e.zoomEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && o("Invalid_request"), E("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return z(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && o("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return z(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return z(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), E("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return z(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && o("Invalid_request"), E("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return z(e, ["tex", "display", "color", "fontSize"]), E("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? E("rich-text", { runs: e }) : (z(e, ["runs"]), E("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return z(e, ["key", "group", "child"]), E("drop-target", e);
  },
  dragSource(e) {
    z(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && o("Invalid_request");
    return E("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return z(e, ["uuid", "editable"]), E("block", e);
  }
});
function ze(e, t, n) {
  if (!Pe) return Promise.reject(new ce("Unsupported"));
  typeof n != "function" && o("Invalid_request");
  const r = A(t);
  (!r || typeof r.key != "string" || typeof r.label != "string" || !r.key.length || !r.label.length || r.key.length > 64 || r.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(r.key)) && o("Invalid_request"), e === "shortcut" && typeof r.binding != "string" && o("Invalid_request");
  const i = {
    kind: e,
    key: r.key,
    label: r.label
  };
  return typeof r.icon == "string" && (i.icon = r.icon), typeof r.text == "string" && r.text.length > 0 && r.text.length <= 8 && (i.text = r.text), r.flip === !0 && (i.flip = !0), typeof r.binding == "string" && (i.binding = r.binding), y(
    (c) => c.registerChrome(
      A(i),
      (u, v) => De(u, async () => (await n(v), []))
    )
  );
}
function xt(e) {
  const t = A(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t.kind, r = Object.keys(t);
  if (n === "page") {
    const i = t.title, c = t.uuid;
    if (typeof i == "string" && i.length > 0 && r.length === 2)
      return { kind: n, title: i };
    if (typeof c == "string" && r.length === 2) return { kind: n, uuid: c };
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
const Te = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, St = {
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function he(e, t) {
  return typeof t != "function" && o("Invalid_request"), Te[e].push(t), St[e] ? Promise.resolve() : y(
    (n) => n.subscribeEvent(
      e,
      (r, i) => De(r, async () => {
        const c = A(i);
        for (const u of Te[e]) await u(c);
        return [];
      })
    )
  ).then(
    () => {
      St[e] = !0;
    },
    (n) => {
      const r = Te[e].indexOf(t);
      throw r >= 0 && Te[e].splice(r, 1), n;
    }
  );
}
const On = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], jn = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function Ct(e) {
  const t = A(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  for (const v of Object.keys(n))
    ["url", "method", "headers", "body"].includes(v) || o("Invalid_request");
  const r = typeof n.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(n.url)?.[1] : void 0;
  (typeof n.url != "string" || r === void 0 || r.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(r)) && o("Invalid_request"), Q(n.url) > 2048 && o("Resource_limit");
  const i = n.method === void 0 ? "GET" : String(n.method).toUpperCase();
  On.includes(i) || o("Invalid_request");
  const c = /* @__PURE__ */ Object.create(null);
  if (n.headers !== void 0) {
    (!n.headers || typeof n.headers != "object" || Array.isArray(n.headers)) && o("Invalid_request");
    const v = Object.entries(n.headers);
    v.length > 32 && o("Resource_limit");
    const D = /* @__PURE__ */ new Set();
    for (const [O, x] of v) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(O) || Q(O) > 64 || typeof x != "string" || /[\u0000-\u001f\u007f]/.test(x)) && o("Invalid_request"), Q(x) > 2048 && o("Resource_limit");
      const q = O.toLowerCase();
      (jn.has(q) || D.has(q)) && o("Invalid_request"), D.add(q), c[O] = x;
    }
  }
  n.body !== void 0 && (typeof n.body != "string" && o("Invalid_request"), Q(n.body) > 24 * 1024 && o("Resource_limit"));
  const u = { url: n.url, method: i, headers: c };
  return typeof n.body == "string" && (u.body = n.body), A(u);
}
function Tn(e) {
  const t = A(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  return (typeof n.status != "number" || !Number.isInteger(n.status) || !n.headers || typeof n.headers != "object" || Array.isArray(n.headers) || typeof n.body != "string") && o("Invalid_request"), te({
    status: n.status,
    headers: Lt(n.headers),
    body: n.body
  });
}
const Ne = /* @__PURE__ */ new Map();
let Oe = null;
function Mn(e) {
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
async function Bn(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const n = Ne.get(t);
  if (!n) return;
  const r = e.type;
  r === "response" && n.onResponse ? await n.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Lt(
      e.headers || {}
    )
  }) : r === "chunk" && n.onChunk ? await n.onChunk(typeof e.chunk == "string" ? e.chunk : "") : r === "done" ? (Ne.delete(t), n.onDone && await n.onDone({ truncated: e.truncated === !0 })) : r === "error" && (Ne.delete(t), n.onError && await n.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function Rn() {
  if (!Oe) {
    const e = he(
      "network",
      (t) => Bn(t)
    );
    Oe = e, e.catch(() => {
      Oe === e && (Oe = null);
    });
  }
  return Oe;
}
function Nn(e, t) {
  const n = A(t), r = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((c) => !r.includes(c)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && o("Invalid_request"), (Q(n.key) > 64 || Q(n.title) > 128) && o("Resource_limit");
  const i = { key: n.key, title: n.title, kind: e };
  return typeof n.width == "number" && (i.width = n.width), typeof n.height == "number" && (i.height = n.height), typeof n.chrome == "string" && (i.chrome = n.chrome), i;
}
async function it(e, t, n) {
  n !== void 0 && typeof n != "function" && o("Invalid_request");
  const r = Nn(e, t), i = r.key;
  await y((c) => c.registerSurface(r)), n !== void 0 && (await pt(i, n), yt.set(i, n));
}
function W(e, ...t) {
  const n = A([e, ...t]);
  return y((r) => r.graphSchema(n));
}
const $e = /* @__PURE__ */ new Set();
function Et(e) {
  typeof e != "function" && o("Invalid_request"), (!Se?.grantedCapabilities.includes("graph_read") || !Se.grantedCapabilities.includes("db_query")) && o("Permission_denied"), Te.db.length || he("db", async (n) => {
    for (const r of [...$e])
      $e.has(r) && await r(n);
  });
  const t = (n) => e(n);
  return $e.add(t), () => {
    $e.delete(t);
  };
}
const j = te({
  ready: bn,
  get baseInfo() {
    return Se || o("Invalid_request"), Se;
  },
  Editor: te({
    getAllTags: () => W("getAllTags"),
    getAllProperties: () => W("getAllProperties"),
    getTagsByName: (e) => W("getTagsByName", e),
    getTag: (e) => W("getTag", k(e)),
    getTagObjects: (e) => W("getTagObjects", k(e)),
    getProperty: (e) => W("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: n, ...r } = t;
      if (n === void 0)
        return W("createTag", e, r);
      const i = A(n);
      Array.isArray(i) || o("Invalid_request"), i.length > 32 && o("Resource_limit");
      for (const c of i)
        (!c || typeof c != "object" || Array.isArray(c)) && o("Invalid_request"), je(c.name);
      return W("createTagWithProperties", e, r, i);
    },
    upsertProperty(e, t = {}, n = {}) {
      return W("upsertProperty", e, t, n);
    },
    removeProperty: (e) => W("removeProperty", e),
    addBlockTag(e, t) {
      return W("addBlockTag", k(e), k(t));
    },
    removeBlockTag(e, t) {
      return W("removeBlockTag", k(e), k(t));
    },
    addTagProperty(e, t) {
      return W("addTagProperty", k(e), k(t));
    },
    removeTagProperty(e, t) {
      return W("removeTagProperty", k(e), k(t));
    },
    addTagExtends(e, t) {
      return W("addTagExtends", k(e), k(t));
    },
    removeTagExtends(e, t) {
      return W("removeTagExtends", k(e), k(t));
    },
    setPropertyNodeTags(e, t) {
      return W("setPropertyNodeTags", k(e), t);
    },
    addPropertyValueChoices(e, t) {
      return W("addPropertyValueChoices", k(e), t.map(k));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return he("macro-render", e);
    },
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(e) {
      (e === null || typeof e != "object") && o("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await y((n) => n.setBulletThreading(t));
    },
    insertBatchBlock(e, t, n = {}) {
      const r = k(e), i = gn(t), c = dn(n);
      return y((u) => u.insertBatchBlock(r, i, c));
    },
    prependBlockInPage(e, t, n = {}) {
      const r = k(e), i = ge(t), c = Pt(n);
      return y(
        (u) => u.insertPageBlock(r, i, "prepend", c)
      );
    },
    appendBlockInPage(e, t, n = {}) {
      const r = k(e), i = ge(t), c = Pt(n);
      return y(
        (u) => u.insertPageBlock(r, i, "append", c)
      );
    },
    patchBlockProperties(e, t) {
      const n = k(e), r = Me(t, !0);
      return y((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const n = k(e), r = Me(t);
      return y((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    createBlock(e, t, n = {}) {
      const r = k(e), i = ge(t), c = A(n);
      (!c || typeof c != "object" || Array.isArray(c)) && o("Invalid_request");
      const { properties: u = {}, ...v } = c, D = Me(u), O = rt(v);
      return y(
        (x) => x.createBlockWithProperties(r, i, O, D)
      );
    },
    getCurrentPageBlocksTree() {
      return y((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return y((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const n = k(e), r = fn(t);
      return y((i) => i.getBlockProperty(n, r));
    },
    getPageProperties(e) {
      const t = k(e);
      return y((n) => n.getPageProperties(t));
    },
    getTodayPage() {
      return y((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && o("Unsupported"), y((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = k(e);
      return y((n) => n.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = k(e);
      return y((n) => n.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = k(e);
      return y((n) => n.removeBlock(t));
    },
    moveBlock(e, t, n = {}) {
      const r = k(e), i = k(t), c = A(n);
      return (!c || typeof c != "object" || Array.isArray(c) || Object.entries(c).some(
        ([u, v]) => !["before", "children"].includes(u) || typeof v != "boolean"
      ) || c.before && c.children) && o("Invalid_request"), y((u) => u.moveBlock(r, i, c));
    },
    createPage(e, t, n = {}) {
      const r = ge(e), i = A(n);
      if (r.trim() || o("Invalid_request"), t !== void 0) {
        const c = A(t);
        (!c || typeof c != "object" || Array.isArray(c)) && o("Invalid_request"), Object.keys(c).length && o("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const [c, u] of Object.entries(i))
        c === "customUUID" ? (typeof u != "string" && o("Invalid_request"), rt({ customUUID: u })) : c === "redirect" ? u !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(c) ? o("Unsupported") : o("Invalid_request");
      return y((c) => c.createPage(r, i));
    },
    renamePage(e, t) {
      const n = k(e), r = ge(t);
      return r.trim() || o("Invalid_request"), y((i) => i.renamePage(n, r));
    },
    deletePage(e) {
      const t = k(e);
      return y((n) => n.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = k(e);
      return y((n) => n.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = k(e);
      return y((n) => n.getSiblingBlock("next", t));
    },
    async checkEditing() {
      return (await y((e) => e.getEditingState()))?.blockUuid ?? !1;
    },
    async getEditingBlockContent() {
      return (await y((e) => e.getEditingState()))?.text ?? null;
    },
    getCurrentBlock: () => y((e) => e.getCurrentBlock()),
    getCurrentPage: () => y((e) => e.getCurrentPage()),
    getBlock(e, t) {
      const n = At(t), r = k(e);
      return y(
        (i) => n ? i.getBlockTree(r) : i.getBlock(r)
      );
    },
    getPage(e, t) {
      At(t) && o("Unsupported");
      const n = k(e);
      return y((r) => r.getPage(n));
    },
    getBlockProperties(e) {
      const t = k(e);
      return y((n) => n.getBlockProperties(t));
    },
    insertBlock(e, t, n) {
      const r = k(e), i = ge(t), c = rt(n);
      return y((u) => u.insertBlock(r, i, c));
    },
    updateBlock(e, t, n = {}) {
      const r = k(e), i = ge(t), c = A(n);
      (!c || typeof c != "object" || Array.isArray(c)) && o("Invalid_request");
      for (const v of Object.keys(c))
        v === "schema" && o("Unsupported"), v !== "properties" && o("Invalid_request");
      const u = "properties" in c ? c.properties : {};
      (!u || typeof u != "object" || Array.isArray(u)) && o("Invalid_request"), Object.keys(u).length > 32 && o("Resource_limit");
      for (const [v, D] of Object.entries(u))
        je(v), D !== null && !["string", "number", "boolean"].includes(typeof D) && o("Unsupported");
      return y(
        (v) => v.updateBlock(
          r,
          i,
          u
        )
      );
    },
    upsertBlockProperty(e, t, n, r) {
      const i = k(e), c = je(t), u = A(n);
      if (u === null && o("Invalid_request"), Array.isArray(u) || r?.reset || r?.entityId) {
        const v = A(r ?? {});
        for (const [D, O] of Object.entries(v))
          (!["reset", "entityId"].includes(D) || typeof O != "boolean") && o("Invalid_request");
        return W(
          "assignProperty",
          i,
          c,
          Array.isArray(u) ? u : [u],
          v.reset ?? !1,
          v.entityId ?? !1
        );
      }
      return typeof u != "string" && typeof u != "number" && typeof u != "boolean" && o("Unsupported"), hn(r, ["reset", "entityId"], !0), y((v) => v.upsertBlockProperty(i, c, u));
    },
    removeBlockProperty(e, t) {
      const n = k(e), r = je(t);
      return y((i) => i.removeBlockProperty(n, r));
    },
    getPageLinkedReferences(e) {
      const t = k(e);
      return y((n) => n.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return ze("block-context-menu", e, t);
    }
  }),
  DB: te({
    onChanged: Et,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), Et(({ blocks: n, txData: r, txMeta: i }) => {
        const c = n.find((u) => u.uuid === e);
        if (c) return t(c, r, i);
      });
    },
    q: qt,
    datascriptQuery: qt,
    querySimple: In
  }),
  state: En,
  ui: p,
  useSettingsSchema(e) {
    if (!Pe) return Promise.reject(new ce("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((n) => {
      const r = A(n);
      return (!r || typeof r != "object" || Array.isArray(r) || typeof r.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !["boolean", "number", "string", "enum"].includes(String(r.type))) && o("Invalid_request"), r.type === "enum" && !Array.isArray(r.choices) && o("Invalid_request"), r;
    });
    return y((n) => n.useSettingsSchema(t));
  },
  Settings: te({
    async all() {
      const e = await y((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    },
    async get(e) {
      const t = await y((r) => r.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
      const n = t;
      return Object.prototype.hasOwnProperty.call(n, e) ? n[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request");
      const n = A(t);
      return typeof n != "boolean" && typeof n != "number" && typeof n != "string" && o("Unsupported"), y((r) => r.updateSetting(e, n));
    }
  }),
  Network: te({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = Ct(e);
      return Tn(await y((n) => n.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const n = Ct(e), r = Mn(t);
      await Rn();
      const i = A(await y((u) => u.networkFetchStream(n)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && o("Invalid_request");
      const c = i.streamId;
      return Ne.set(c, r), te({
        streamId: c,
        async cancel() {
          Ne.delete(c), await y((u) => u.networkCancelStream(c));
        }
      });
    }
  }),
  UI: te({
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(e) {
      typeof e != "string" && o("Invalid_request"), await y((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, n) {
      const r = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(r)) && o("Invalid_request");
      const i = await y((u) => u.showToast(e, r)), c = A(i);
      return typeof c.key == "string" ? c.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return it("panel", e, t);
    },
    async setTree(e, t) {
      const n = ot(e);
      await pt(n, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && o("Invalid_request"), it("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && o("Invalid_request"), it("popup", e, t);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(e, t) {
      (typeof e != "string" || typeof t != "boolean") && o("Invalid_request"), await y((n) => n.setSurfaceVisible(e, t));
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
      await y((n) => n.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const n = ot(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await y((r) => r.exportSurfacePng(n, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const n = ot(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await y((r) => r.exportSurfaceSvg(n, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return he("key", e);
    }
  }),
  App: te({
    navigate(e) {
      return y((t) => t.navigate(xt(e)));
    },
    openInSidebar(e) {
      return y((t) => t.openInSidebar(xt(e)));
    },
    /* Browser-style navigation history. These are the portable equivalent
       of Logseq's go/backward and go/forward command invocations. */
    navigateBack() {
      return y((e) => e.navigateBack());
    },
    navigateForward() {
      return y((e) => e.navigateForward());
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
      return ze("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return ze("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return ze("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return he("settings", e);
    },
    onThemeModeChanged(e) {
      return he("theme", e);
    },
    onGraphChanged(e) {
      return he("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return he("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = A(await y((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    }
  }),
  Commands: te({
    registerEditorCommand(e, t) {
      if (!Pe) return Promise.reject(new ce("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const n = A(e);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((i) => {
        const c = i.codePointAt(0);
        return c < 32 || c >= 127 && c <= 159;
      })) && o("Invalid_request"), (Q(n.key) > 64 || Q(n.label) > 128) && o("Resource_limit");
      const r = { key: n.key, label: n.label };
      return y(
        (i) => i.registerEditorCommand(
          r,
          (c) => De(c, async () => {
            const u = await t();
            return A(u), u;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: j });
Object.defineProperty(globalThis, "console", {
  value: te({
    log: (...e) => pe("info", e),
    info: (...e) => pe("info", e),
    warn: (...e) => pe("warn", e),
    error: (...e) => pe("error", e),
    debug: (...e) => pe("debug", e)
  })
});
async function Vt() {
  for (; ; ) {
    for (; qe.size; ) await Promise.allSettled([...qe]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), qe.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function De(e, t) {
  Ae && o("Invalid_request"), Ae = e;
  try {
    const n = await t();
    return dt && (dt = !1, $t()), await Vt(), n;
  } finally {
    try {
      for (; Be.length; ) {
        const n = Be.shift();
        await y((r) => r.log(n.level, n.text));
      }
      if (Ie) {
        const n = Ie;
        Ie = 0, await y(
          (r) => r.log("warn", `${n} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      Be.length = 0, lt = 0, Ie = 0, Ae = null;
    }
  }
}
async function rr(e) {
  if (Pe && o("Invalid_request"), at) return [];
  Pe = !0;
  try {
    return await De(e, async () => {
      Se = yn(await y((n) => n.getPluginInfo())), at = !0;
      const t = [];
      for (const n of ct.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const r = n.callback?.(Se);
            return n.resolve(), r;
          }).then(
            () => n.resolve(),
            (r) => {
              throw n.reject(r), r;
            }
          )
        );
      return await Promise.all(t), await Vt(), [];
    });
  } catch (t) {
    for (const n of ct.splice(0))
      n.reject(t);
    throw t;
  } finally {
    Pe = !1;
  }
}
const xe = 96, be = 180, Dn = 24, Un = 360, Ln = 64, Hn = 24, zn = 240, $n = 640, Vn = 320, Ot = 240, Wn = 1120, Fn = 680, Gn = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/, Xn = "#33415566", Ve = "#7dd3fc", Yn = "#22d3ee", jt = "#c4b5fd", Tt = "#fbbf24", Mt = "#f472b6", We = "#e2e8f0", Fe = "#94a3b8", Ge = "#020617", st = "#0f172acc", Bt = "#33415580", Rt = "#f8fafced", Qe = "#cbd5e1", Zn = "#0f172a", Nt = "#64748b", Kn = "#e2e8f0";
function _e(e) {
  return typeof e == "string" ? e : "";
}
function Dt(e, t = 28) {
  const n = Array.from(e);
  return n.length > t ? `${n.slice(0, t - 1).join("")}…` : e;
}
function Qn(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n += 1)
    t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
  return t >>> 0;
}
function Jn(e) {
  let t = e || 1;
  return () => (t = Math.imul(t ^ t >>> 15, t | 1), t ^= t + Math.imul(t ^ t >>> 7, t | 61), ((t ^ t >>> 14) >>> 0) / 4294967296);
}
function Wt(e, t) {
  return e < t ? `${e}->${t}` : `${t}->${e}`;
}
function er(e, t, n, r) {
  const i = e.length, c = Jn(Qn(e.join("|"))), u = /* @__PURE__ */ new Map();
  e.forEach((S, J) => u.set(S, J));
  const v = [...e].sort((S, J) => (t[J] ?? 0) - (t[S] ?? 0) || S.localeCompare(J)), D = r && u.has(r) ? r : "", O = Math.max(2, Math.min(10, Math.round(Math.sqrt(Math.max(1, i))))), x = v.filter((S) => S !== D).slice(0, O), q = new Set(x), $ = /* @__PURE__ */ new Map();
  x.forEach((S, J) => {
    $.set(S, Math.PI * 2 * J / Math.max(1, x.length) - Math.PI / 2);
  });
  const N = /* @__PURE__ */ new Map();
  for (const S of n)
    N.has(S.source) || N.set(S.source, []), N.has(S.target) || N.set(S.target, []), N.get(S.source).push(S.target), N.get(S.target).push(S.source);
  const L = 150 + Math.sqrt(i) * 10, Y = 285 + Math.sqrt(i) * 15;
  return e.map((S, J) => {
    let Z = 0, le = 0;
    if (S !== D)
      if (q.has(S)) {
        const G = $.get(S) ?? 0;
        Z = Math.cos(G) * L, le = Math.sin(G) * L;
      } else {
        const G = N.get(S) ?? [];
        let ne = "", ue = -1;
        for (const ye of G) {
          const ee = t[ye] ?? 0;
          $.has(ye) && ee > ue && (ne = ye, ue = ee);
        }
        const w = ne ? $.get(ne) ?? 0 : Math.PI * 2 * (J * 0.61803398875 % 1), P = (c() - 0.5) * (ne ? 0.42 : 0.18), B = (c() - 0.5) * 72, R = Math.min(46, Math.sqrt(Math.max(0, t[S] ?? 0)) * 9), H = Y + B - R, me = w + P;
        Z = Math.cos(me) * H, le = Math.sin(me) * H;
      }
    return {
      id: S,
      title: S,
      degree: t[S] ?? 0,
      x: Z,
      y: le,
      radius: 5 + Math.min(10, Math.sqrt(t[S] ?? 0) * 2.2)
    };
  });
}
function Xe(e, t, n) {
  return p.button({ label: e, variant: t ? "primary" : "outline", onPress: n });
}
function Ut(e) {
  return p.row({
    gap: 2,
    padding: 2,
    cross: "center",
    background: Kn,
    borderColor: Qe,
    borderWidth: 1,
    cornerRadius: 10
  }, e);
}
function tr() {
  return p.row({ width: 1, height: 22, background: Qe }, []);
}
function nr(e, t, n, r, i, c, u, v = 0, D) {
  const O = {}, x = {}, q = /* @__PURE__ */ new Map();
  for (const [w, P, B, R] of e) {
    if (!P || !R || P === R) continue;
    O[P] = w || P, O[R] = B || R;
    const H = Wt(P, R);
    q.has(H) || (q.set(H, { id: H, source: P, target: R }), x[P] = (x[P] ?? 0) + 1, x[R] = (x[R] ?? 0) + 1);
  }
  if (t && !O[t] && (O[t] = n, x[t] = x[t] ?? 0), u)
    for (const [w, P] of u) x[w] = P;
  const $ = [...q.values()], N = /* @__PURE__ */ new Map();
  for (const w of $)
    N.has(w.source) || N.set(w.source, []), N.has(w.target) || N.set(w.target, []), N.get(w.source).push(w.target), N.get(w.target).push(w.source);
  let L = /* @__PURE__ */ new Set();
  const Y = /* @__PURE__ */ new Map();
  if (r === "local") {
    L.add(t), Y.set(t, 0);
    let w = [t];
    for (let P = 0; P < i; P += 1) {
      const B = [];
      for (const R of w)
        for (const H of N.get(R) ?? [])
          L.has(H) || (L.add(H), Y.set(H, P + 1), B.push(H));
      w = B;
    }
  } else
    for (const w of Object.keys(O)) L.add(w);
  const S = c.trim().toLowerCase();
  if (S) {
    const w = /* @__PURE__ */ new Set();
    for (const P of L)
      if ((O[P] ?? "").toLowerCase().includes(S)) {
        w.add(P);
        for (const B of N.get(P) ?? []) w.add(B);
      }
    L = w;
  }
  const J = L.size;
  let Z = D ? [...L].filter((w) => D.has(w)) : [...L];
  if (!D && Z.length > xe) {
    const w = (P, B) => P === t ? -1 : B === t ? 1 : (x[B] ?? 0) - (x[P] ?? 0) || (O[P] ?? "").localeCompare(O[B] ?? "");
    if (r === "local" && i === 2) {
      const P = Z.filter((ee) => Y.get(ee) === 2).sort(w).slice(0, Hn), B = new Set(P), R = /* @__PURE__ */ new Set();
      for (const ee of P) {
        const Ce = (N.get(ee) ?? []).filter((Ue) => Y.get(Ue) === 1 && L.has(Ue)).sort(w)[0];
        Ce && R.add(Ce);
      }
      const H = [...R].sort(w), me = xe - P.length - H.length, ye = Z.filter((ee) => !B.has(ee) && !R.has(ee)).sort(w).slice(0, Math.max(0, me));
      Z = [...H, ...ye, ...P];
    } else
      Z = Z.sort(w).slice(0, xe);
  }
  const le = new Set(Z);
  let G = $.filter((w) => le.has(w.source) && le.has(w.target));
  const ne = G.length;
  if (G.length > be) {
    const w = /* @__PURE__ */ new Set();
    if (r === "local" && i === 2)
      for (const B of Z) {
        if (Y.get(B) !== 2) continue;
        const R = G.find((H) => H.source === B && Y.get(H.target) === 1 || H.target === B && Y.get(H.source) === 1);
        R && w.add(R.id);
      }
    const P = /* @__PURE__ */ new Map();
    G.forEach((B, R) => {
      P.set(B.id, (x[B.source] ?? 0) + (x[B.target] ?? 0) - R * 1e-4);
    }), G.sort((B, R) => Number(w.has(R.id)) - Number(w.has(B.id)) || (P.get(R.id) ?? 0) - (P.get(B.id) ?? 0)), G = G.slice(0, be);
  }
  const ue = er(Z, x, G, t);
  for (const w of ue)
    w.title = O[w.id] ?? w.id, w.distance = Y.get(w.id);
  return {
    nodes: ue,
    edges: G,
    centerId: t,
    totalNodes: Math.max(J, v),
    totalEdges: ne,
    truncated: J > ue.length || ne > G.length,
    mode: r,
    depth: i,
    query: c
  };
}
j.ready(async () => {
  const e = j.state(null), t = j.state(!1), n = j.state(""), r = j.state("local"), i = j.state(1), c = j.state("");
  let u = !1;
  const v = j.state(null), D = j.state(null), O = j.state(1), x = j.state(0), q = { offsetX: 180, offsetY: 80, scale: 1 }, $ = { width: Wn, height: Fn };
  let N = !1, L = null, Y = null;
  async function S() {
    try {
      const s = await j.App.getHostInfo(), a = s?.viewport;
      typeof a?.width == "number" && a.width > 0 && ($.width = a.width), typeof a?.height == "number" && a.height > 0 && ($.height = a.height), N = s?.features?.canvasZoom === !0;
    } catch {
    }
  }
  function J(s, a = "") {
    return `[:find (sample ${s} ?edge)
      :with ?b
      :where
      [?b :block/page ?sp]
      [?b :block/refs ?tp]
      [?tp :block/name ?tn]
      ${a}
      [(tuple ?sp ?tp) ?edge]]`;
  }
  function Z(s) {
    let a = "";
    for (const l of s)
      l === "\\" || l === '"' ? a += `\\${l}` : l === `
` ? a += "\\n" : l === "\r" ? a += "\\r" : l === "	" ? a += "\\t" : a += l;
    return `"${a}"`;
  }
  function le(s) {
    let a = [""];
    for (const l of s) {
      const f = l.toLowerCase(), d = l.toUpperCase();
      l.codePointAt(0) > 127 && f !== d && a.length * 2 <= 16 ? a = [
        ...a.map((h) => h + f),
        ...a.map((h) => h + d)
      ] : a = a.map((h) => h + f);
    }
    return [...new Set(a)];
  }
  function G(s) {
    const a = s.trim().toLowerCase();
    return a ? `[?sp :block/title ?stitle]
      [?tp :block/title ?ttitle]
      [(clojure.string/lower-case ?stitle) ?slow]
      [(clojure.string/lower-case ?ttitle) ?tlow]
      (or-join [?slow ?tlow]
        ${le(a).flatMap((d) => {
      const g = Z(d);
      return [
        `[(clojure.string/includes? ?slow ${g})]`,
        `[(clojure.string/includes? ?tlow ${g})]`
      ];
    }).join(`
        `)})` : "";
  }
  const ne = 160, ue = 4, w = 2;
  function P(s, a) {
    return s < a ? `${s}->${a}` : `${a}->${s}`;
  }
  function B(s, a) {
    return s[0] - a[0] || s[1] - a[1];
  }
  function R(s) {
    return typeof s == "string" ? s : s && typeof s == "object" && typeof s.uuid == "string" ? s.uuid : "";
  }
  function H(s, a) {
    if (typeof s == "number" && Number.isFinite(s)) {
      a.push(s);
      return;
    }
    if (Array.isArray(s))
      for (const l of s) H(l, a);
  }
  async function me(s) {
    if (!Gn.test(s)) return null;
    const a = await j.DB.datascriptQuery(`[:find ?page
      :where
      [?page :block/uuid #uuid "${s}"]]`), l = [];
    return H(a, l), l[0] ?? null;
  }
  function ye(s, a, l = ne) {
    const f = s === "outgoing" ? "?sp" : "?tp", d = s === "outgoing" ? `[?b :block/page ?sp]
        [?b :block/refs ?tp]` : `[?b :block/refs ?tp]
        [?b :block/page ?sp]`, g = a ? `[(tuple ${a[0]} ${a[1]}) ?floor]
        [(> ?edge ?floor)]` : "";
    return `[:find (min ${l} ?edge)
      :with ?b
      :in $ [${f} ...]
      :where
      ${d}
      [?tp :block/name ?tn]
      [(tuple ?sp ?tp) ?edge]
      ${g}]`;
  }
  function ee(s, a) {
    if (Array.isArray(s)) {
      if (s.length === 2 && typeof s[0] == "number" && typeof s[1] == "number") {
        a.push([s[0], s[1]]);
        return;
      }
      for (const l of s) ee(l, a);
    }
  }
  function Ce(s) {
    const a = [];
    ee(s, a);
    const l = /* @__PURE__ */ new Set(), f = [];
    for (const [d, g] of a) {
      if (d === g) continue;
      const h = P(d, g);
      l.has(h) || (l.add(h), f.push([d, g]));
    }
    return f;
  }
  async function Ue(s) {
    return Ce(await j.DB.datascriptQuery(s));
  }
  function Ft(s, a) {
    const l = /* @__PURE__ */ new Set(), f = [], d = Math.max(s.length, a.length);
    for (let g = 0; g < d; g += 1)
      for (const h of [s[g], a[g]]) {
        if (!h) continue;
        const m = P(h[0], h[1]);
        l.has(m) || (l.add(m), f.push(h));
      }
    return f;
  }
  async function bt(s, a, l, f = ne) {
    const d = [...new Set(s.filter((C) => Number.isFinite(C)))];
    if (!d.length) return { pairs: [], rawCount: 0 };
    const g = ye(a, l, f), h = [];
    if (ee(await j.DB.datascriptQuery(g, d), h), !h.length) return { pairs: [], rawCount: 0 };
    const m = [...h].sort(B);
    return {
      pairs: Ce(h),
      rawCount: h.length,
      after: m[m.length - 1]
    };
  }
  async function Ee(s, a, l = [], f = be, d = ne) {
    const g = [...new Set(s.filter((M) => Number.isFinite(M)))];
    if (!g.length) return [];
    const h = new Set(g), m = new Set((l.length ? l : g).filter((M) => Number.isFinite(M))), U = Math.max(f, Math.min(960, f * (a === "both" ? w : ue)));
    let I = [], _ = [], T, oe, re = !1, ie = a === "both", se = [];
    const K = ([M, ae]) => {
      const b = m.has(M), V = m.has(ae);
      return a === "both" ? h.has(M) && h.has(ae) : a === "outside" ? b !== V : !0;
    };
    let X = 0;
    for (; (!re || !ie) && se.length < U && X < f; ) {
      if (!re) {
        const M = await bt(g, "outgoing", T, d);
        I = Le(I, M.pairs), T = M.after, re = M.rawCount < d;
      }
      if (!ie) {
        const M = await bt(g, "incoming", oe, d);
        _ = Le(_, M.pairs), oe = M.after, ie = M.rawCount < d;
      }
      se = Ft(I, _), X = se.reduce((M, ae) => M + (K(ae) ? 1 : 0), 0);
    }
    return se.filter(K).slice(0, f);
  }
  function Le(...s) {
    const a = /* @__PURE__ */ new Set(), l = [];
    for (const f of s)
      for (const d of f) {
        const g = P(d[0], d[1]);
        a.has(g) || (a.add(g), l.push(d));
      }
    return l;
  }
  const Gt = `[:find ?title ?uuid ?page
    :in $ [?page ...]
    :where
    [?page :block/title ?title]
    [?page :block/uuid ?uuid]]`;
  function mt(s, a) {
    if (Array.isArray(s)) {
      if (s.length >= 3 && typeof s[0] == "string" && typeof s[2] == "number" && R(s[1])) {
        a.push([s[0], s[1], s[2]]);
        return;
      }
      for (const l of s) mt(l, a);
    }
  }
  async function Xt(s, a) {
    const l = /* @__PURE__ */ new Map(), f = [...new Set(s.filter((g) => Number.isFinite(g)))], d = [];
    for (const g of f) {
      const h = a?.get(g);
      h ? l.set(g, h) : d.push(g);
    }
    for (let g = 0; g < d.length; g += Ot) {
      const h = d.slice(g, g + Ot), m = [];
      mt(await j.DB.datascriptQuery(Gt, h), m);
      for (const [C, U, I] of m) {
        const _ = R(U), T = { title: C || _ || String(I), uuid: _ };
        l.set(I, T), a?.set(I, T);
      }
    }
    return l;
  }
  async function we(s, a = [], l) {
    const f = new Set(a);
    for (const [h, m] of s)
      f.add(h), f.add(m);
    const d = await Xt([...f], l), g = /* @__PURE__ */ new Map();
    for (const [h, m] of d)
      m.uuid && g.set(m.uuid, h);
    return {
      rows: s.map(([h, m]) => {
        const C = d.get(h), U = d.get(m);
        return [
          C?.title || String(h),
          C?.uuid || "",
          U?.title || String(m),
          U?.uuid || ""
        ];
      }),
      pages: d,
      entitiesByUuid: g
    };
  }
  async function Yt(s, a = [], l) {
    return (await we(s, a, l)).rows;
  }
  function Je(...s) {
    const a = /* @__PURE__ */ new Set(), l = [];
    for (const f of s)
      for (const d of f) {
        const g = Wt(d[1], d[3]);
        a.has(g) || (a.add(g), l.push(d));
      }
    return l;
  }
  function Zt(s, a) {
    const l = /* @__PURE__ */ new Map();
    for (const f of s)
      f[1] === a && f[3] !== a ? l.set(f[3], f[2] || f[3]) : f[3] === a && f[1] !== a && l.set(f[1], f[0] || f[1]);
    return [...l.entries()].map(([f, d]) => ({ id: f, title: d })).sort((f, d) => f.title.localeCompare(d.title) || f.id.localeCompare(d.id));
  }
  function Kt(s, a = []) {
    const l = new Set(a);
    for (const [f, d] of s)
      l.add(f), l.add(d);
    return [...l];
  }
  let fe = null;
  async function Qt(s, a, l, f) {
    if (fe?.centerId === s && fe.centerEntity === a && fe.scanLimit >= l) {
      for (const [m, C] of fe.pages) f.set(m, C);
      return fe;
    }
    const d = await Ee([a], "either", [], l), g = await we(d, [a], f), h = {
      centerId: s,
      centerEntity: a,
      scanLimit: l,
      rows: g.rows,
      pages: g.pages,
      direct: Zt(g.rows, s),
      entityIds: Kt(d, [a])
    };
    return fe = h, h;
  }
  async function Jt(s, a, l) {
    const f = /* @__PURE__ */ new Map(), d = await Qt(s, l, a === 1 ? zn : $n, f), g = d.rows, h = new Map(d.pages), m = /* @__PURE__ */ new Map(), C = (X) => {
      for (const [M, ae] of X)
        h.set(M, ae), ae.uuid && m.set(ae.uuid, M);
    };
    C(d.pages);
    const U = (X) => ({ rows: X, pages: h, entitiesByUuid: m });
    if (!g.length) return U(g);
    const I = d.entityIds, _ = new Set(I), T = I.filter((X) => X !== l);
    if (a === 1) {
      const X = await Ee(T.slice(0, xe), "both"), M = await we(X, [], f);
      return C(M.pages), U(Je(g, M.rows));
    }
    const oe = await Ee(T, "either", [], Un), re = oe.filter(([X, M]) => _.has(X) && _.has(M)).slice(0, be), ie = oe.filter(([X, M]) => _.has(X) !== _.has(M)).slice(0, be), se = await we(re, [], f), K = await we(ie, [], f);
    return C(se.pages), C(K.pages), U(Je(g, se.rows, K.rows));
  }
  function en(s, a) {
    const l = new Set(a), f = [], d = [];
    for (const g of s) {
      const h = l.has(g[0]), m = l.has(g[1]);
      h && m ? f.push(g) : (h || m) && d.push(g);
    }
    return Le(f, d).slice(0, be);
  }
  async function tn(s, a) {
    const l = await Ue(J(Vn, G(a))), f = /* @__PURE__ */ new Map();
    for (const [I, _] of l)
      f.set(I, (f.get(I) ?? 0) + 1), f.set(_, (f.get(_) ?? 0) + 1);
    const d = [...f.entries()].sort((I, _) => _[1] - I[1] || I[0] - _[0]).slice(0, xe).map(([I]) => I);
    s !== null && !d.includes(s) && (d.length >= xe ? d[d.length - 1] = s : d.push(s));
    const g = en(l, d), h = a.trim() ? await Ee(d, "both") : [], m = Le(h, g).slice(0, be), C = await we(m, d), U = /* @__PURE__ */ new Map();
    for (const [I, _] of f) {
      const T = C.pages.get(I)?.uuid;
      T && U.set(T, _);
    }
    return { rows: C.rows, degrees: U, scannedNodes: f.size };
  }
  async function de() {
    if (!t.value) {
      t.value = !0, n.value = "";
      try {
        let s = await j.Editor.getCurrentPage();
        const a = s?.page?.id;
        a != null && (s = await j.Editor.getPage(a));
        const l = _e(s?.uuid) || _e(s?.name) || _e(s?.title), f = _e(s?.title) || _e(s?.originalName) || _e(s?.name) || "Current page", d = await me(l), g = r.value === "global" ? await tn(d, c.value) : null, h = !g && d !== null ? await Jt(l, i.value, d) : null;
        let m = g ? g.rows : h?.rows ?? [];
        const C = l || m[0]?.[1] || "", U = (_, T) => nr(_, C, f, r.value, i.value, c.value, g?.degrees, g?.scannedNodes ?? 0, T);
        let I = U(m);
        if (h && i.value === 2) {
          const _ = I.nodes.filter((T) => T.distance === 2).map((T) => h.entitiesByUuid.get(T.id)).filter((T) => typeof T == "number");
          if (_.length) {
            const T = await Ee(_, "both", [], Ln), oe = await Yt(T, [], new Map(h.pages)), re = Je(m, oe);
            re.length !== m.length && (m = re, I = U(m, new Set(I.nodes.map((ie) => ie.id))));
          }
        }
        e.value = I, D.value = C || null, await S(), wt(!1);
      } catch (s) {
        n.value = s instanceof Error ? s.message : String(s);
      } finally {
        t.value = !1;
      }
    }
  }
  function wt(s = !0) {
    const a = e.value;
    if (!a || a.nodes.length === 0) return;
    let l = 1 / 0, f = -1 / 0, d = 1 / 0, g = -1 / 0;
    for (const U of a.nodes)
      l = Math.min(l, U.x), f = Math.max(f, U.x), d = Math.min(d, U.y), g = Math.max(g, U.y);
    const h = Math.max(120, f - l + 260), m = Math.max(120, g - d + 200), C = Math.max(0.25, Math.min(1.8, Math.min($.width / h, $.height / m)));
    q.scale = C, q.offsetX = 70 + ($.width - h * C) / 2 - l * C, q.offsetY = 70 + ($.height - m * C) / 2 - d * C, O.value = q.scale >= 1.15 ? 2 : q.scale >= 0.7 ? 1 : 0, s && (x.value += 1);
  }
  function nn(s, a) {
    const l = e.value;
    if (!l) return null;
    let f = null, d = 1 / 0;
    for (const g of l.nodes) {
      const h = Math.hypot(g.x - s, g.y - a), m = Math.max(12, g.radius + 5);
      h <= m && h < d && (f = g, d = h);
    }
    return f;
  }
  function rn(s) {
    const a = s;
    if (!a || typeof a.x != "number" || typeof a.y != "number") return;
    const l = nn(a.x, a.y);
    if (a.type === "down") {
      L = { x: a.x, y: a.y, id: l?.id ?? null };
      return;
    }
    if (a.type === "move") {
      const f = l?.id ?? null;
      v.value !== f && (v.value = f);
      return;
    }
    if (a.type === "up" && L) {
      const f = Math.hypot(a.x - L.x, a.y - L.y), d = l?.id ?? null, g = L.id;
      if (L = null, f < 7 && d && d === g) {
        D.value = d;
        const h = Date.now();
        Y?.id === d && h - Y.at < 450 ? (Y = null, j.UI.setPopupVisible("main", !1).then(
          () => j.App.navigate({ kind: "page", uuid: d })
        )) : Y = { id: d, at: h };
      }
    }
  }
  function on(s) {
    const a = s;
    if (!a || typeof a.deltaY != "number") return;
    const l = q.scale, f = Math.abs(a.deltaY), d = f >= 20 ? f / 100 : f, g = Math.min(2, d) * Math.sign(a.deltaY), h = Math.min(3.2, Math.max(0.25, l * Math.exp(g * 0.18)));
    if (Math.abs(h - l) < 1e-4) return;
    const m = typeof a.x == "number" ? a.x : 0, C = typeof a.y == "number" ? a.y : 0, U = q.offsetX + m * l, I = q.offsetY + C * l;
    q.scale = h, q.offsetX = U - m * h, q.offsetY = I - C * h;
    const _ = h >= 1.15 ? 2 : h >= 0.7 ? 1 : 0;
    O.value !== _ ? O.value = _ : x.value += 1;
  }
  await j.UI.popup({ key: "main", title: "Graph View", width: 1, height: 1, chrome: "frameless" }, () => {
    if (x.value, !u) return p.column({ background: Ge, heightViewport: 1 }, []);
    const s = e.value;
    if (!s && t.value)
      return p.overlay([
        p.column({ background: Ge, heightViewport: 1 }, []),
        p.align({ alignment: "center", child: p.column({ gap: 8, padding: 18, width: 300, cross: "center", background: st, borderColor: Bt, borderWidth: 1, cornerRadius: 16, shadow: !0 }, [
          p.text({ content: "Scanning relationships…", size: 15, weight: 700, color: We, align: "center" }),
          p.text({ content: "Large graphs open progressively.", size: 12, color: Fe, align: "center", lineHeight: 16 })
        ]) })
      ]);
    const a = [], l = /* @__PURE__ */ new Map();
    if (s) {
      for (const b of s.edges)
        l.has(b.source) || l.set(b.source, /* @__PURE__ */ new Set()), l.has(b.target) || l.set(b.target, /* @__PURE__ */ new Set()), l.get(b.source).add(b.target), l.get(b.target).add(b.source);
      const I = new Map(s.nodes.map((b) => [b.id, b])), _ = [], T = [];
      let oe = 0;
      const re = (b, V, F, ve) => {
        b.length && (a.push(p.path({
          key: `${ve}-batch-${oe}`,
          x: 0,
          y: 0,
          commands: [...b],
          stroke: V,
          strokeWidth: F
        })), b.length = 0, oe += 1);
      }, ie = () => re(_, Xn, 1, "edge"), se = () => re(T, Ve, 2, "active-edge"), K = v.value, X = K ? l.get(K) ?? /* @__PURE__ */ new Set() : /* @__PURE__ */ new Set(), M = new Set([...s.nodes].sort((b, V) => V.degree - b.degree || b.title.localeCompare(V.title)).slice(0, O.value >= 2 ? 18 : 10).map((b) => b.id));
      for (const b of s.edges) {
        const V = I.get(b.source), F = I.get(b.target);
        if (!V || !F) continue;
        K !== null && (b.source === K || b.target === K) ? (T.push(
          { type: "move", x: V.x, y: V.y },
          { type: "line", x: F.x, y: F.y }
        ), T.length >= 240 && se()) : (_.push(
          { type: "move", x: V.x, y: V.y },
          { type: "line", x: F.x, y: F.y }
        ), _.length >= 240 && ie());
      }
      ie(), se();
      const ae = X.size <= Dn;
      for (const b of s.nodes) {
        const V = b.id === s.centerId, F = b.id === K || b.id === D.value, ve = K !== null && X.has(b.id), vt = K !== null && !F && !ve, tt = M.has(b.id), sn = V || F || ve && ae || tt, nt = V ? Tt : F ? Ve : ve ? jt : tt ? Mt : Yn, an = vt ? "#64748b" : We, He = Math.max(3, Math.round(b.radius * 2));
        if (V || F || tt) {
          const ke = He + (F ? 12 : 8);
          a.push(p.positioned({
            key: `halo-${b.id}`,
            x: b.x - ke / 2,
            y: b.y - ke / 2,
            child: p.circle({ diameter: ke, fill: `${nt}22`, stroke: `${nt}44`, strokeWidth: 1 })
          }));
        }
        if (a.push(p.positioned({
          key: `node-${b.id}`,
          x: b.x - He / 2,
          y: b.y - He / 2,
          child: p.circle({
            diameter: He,
            fill: vt ? "#475569" : nt,
            stroke: F ? "#f8fafc" : "#020617",
            strokeWidth: F ? 2 : 1
          })
        })), sn) {
          const ke = Dt(b.title, 24), kt = Math.max(34, Array.from(ke).length * 7 + 14), _t = s.nodes.find((ln) => ln.id === s.centerId), cn = _t ? b.x > _t.x : !1;
          a.push(p.positioned({
            key: `label-${b.id}`,
            x: V ? b.x - kt / 2 : cn ? b.x - b.radius - 10 - kt : b.x + b.radius + 10,
            y: V ? b.y + b.radius + 10 : b.y - 11,
            child: p.row({
              paddingHorizontal: 7,
              paddingVertical: 3,
              background: F ? "#0f172af2" : "#020617cc",
              borderColor: F ? `${Ve}88` : "#33415555",
              borderWidth: 1,
              cornerRadius: 8
            }, [p.text({ content: ke, size: V ? 13 : 11, weight: V || F ? 700 : 500, color: an, lineHeight: 15 })])
          }));
        }
      }
    }
    const f = s?.nodes.find((I) => I.id === D.value) ?? null, d = f ? l.get(f.id)?.size ?? 0 : 0, g = n.value || (s ? `${s.nodes.length} shown · ${s.edges.length} links · ${s.totalNodes} connected pages scanned${s.truncated ? " · ranked cap" : ""}` : t.value ? "Scanning graph relationships…" : "Open from a page to explore its local graph."), h = p.column({
      gap: 8,
      padding: 12,
      width: 360,
      background: Rt,
      borderColor: Qe,
      borderWidth: 1,
      cornerRadius: 14,
      shadow: !0
    }, [
      p.column({ gap: 2 }, [
        p.text({ content: "Graph View", size: 17, weight: 700, color: Zn, lineHeight: 21 }),
        p.text({ content: r.value === "local" ? "Entity neighborhood" : "Ranked graph constellation", size: 11, color: Nt, lineHeight: 14 })
      ]),
      p.row({ gap: 8, cross: "center", flexWrap: !0 }, [
        Ut([
          Xe("Local", r.value === "local", () => {
            r.value !== "local" && (r.value = "local", de());
          }),
          Xe("Global", r.value === "global", () => {
            r.value !== "global" && (r.value = "global", de());
          })
        ]),
        ...r.value === "local" ? [Ut([
          Xe("1 hop", i.value === 1, () => {
            i.value !== 1 && (i.value = 1, de());
          }),
          Xe("2 hops", i.value === 2, () => {
            i.value !== 2 && (i.value = 2, de());
          })
        ])] : []
      ]),
      p.row({ gap: 6, cross: "center" }, [
        p.input({
          value: c.value,
          placeholder: "Filter visible titles…",
          onChange: (I) => {
            c.value = String(I?.value ?? "");
          },
          onSubmit: () => void de()
        }),
        p.button({ label: t.value ? "…" : "Apply", variant: "primary", onPress: () => void de() })
      ]),
      p.text({ content: g, size: 11, color: n.value ? "#dc2626" : Nt, lineHeight: 15 })
    ]), m = p.row({
      gap: 4,
      padding: 5,
      cross: "center",
      background: Rt,
      borderColor: Qe,
      borderWidth: 1,
      cornerRadius: 12,
      shadow: !0
    }, [
      p.button({ label: "Fit", variant: "outline", onPress: () => void S().then(() => wt()) }),
      tr(),
      p.button({ label: "Close", variant: "outline", onPress: () => void j.UI.setPopupVisible("main", !1) })
    ]), C = (I, _) => p.row({ gap: 7, cross: "center" }, [
      p.circle({ diameter: 8, fill: I }),
      p.text({ content: _, size: 11, color: Fe, lineHeight: 14 })
    ]), U = f ? p.column({
      gap: 8,
      padding: 12,
      width: 292,
      background: st,
      borderColor: `${Ve}66`,
      borderWidth: 1,
      cornerRadius: 14,
      shadow: !0
    }, [
      p.column({ gap: 3 }, [
        p.text({ content: Dt(f.title, 38), size: 15, weight: 700, color: We, lineHeight: 19 }),
        p.text({ content: `${f.degree} references · ${d} visible neighbors`, size: 11, color: Fe, lineHeight: 14 })
      ]),
      p.row({ gap: 6, flexWrap: !0 }, [
        p.button({ label: "Open page", variant: "primary", onPress: () => void j.UI.setPopupVisible("main", !1).then(
          () => j.App.navigate({ kind: "page", uuid: f.id })
        ) }),
        p.button({ label: "Clear", variant: "outline", onPress: () => {
          D.value = null;
        } })
      ]),
      p.text({ content: "Click another entity to inspect it. Double-click opens it directly.", size: 10, color: "#64748b", lineHeight: 13 })
    ]) : p.column({
      gap: 7,
      padding: 11,
      background: "#02061799",
      borderColor: "#33415544",
      borderWidth: 1,
      cornerRadius: 12
    }, [
      C(Tt, "Current page"),
      C(Mt, "Highly connected hub"),
      C(jt, "Neighbor of focus"),
      p.text({ content: "Drag to pan · wheel to zoom · click an entity", size: 10, color: "#64748b", lineHeight: 13 })
    ]);
    return !s || s.nodes.length === 0 ? p.overlay([
      p.column({ background: Ge, heightViewport: 1 }, []),
      p.align({ alignment: "top-leading", child: p.column({ padding: 16 }, [h]) }),
      p.align({ alignment: "top-trailing", child: p.column({ padding: 16 }, [m]) }),
      p.align({ alignment: "center", child: p.column({ gap: 8, padding: 18, width: 360, cross: "center", background: st, borderColor: Bt, borderWidth: 1, cornerRadius: 16, shadow: !0 }, [
        p.text({ content: t.value ? "Scanning relationships…" : "No connected entities in this scope", size: 15, weight: 700, color: We, align: "center" }),
        p.text({ content: n.value || "Try Global mode, depth 2, or clear the title filter.", size: 12, color: n.value ? "#fca5a5" : Fe, align: "center", lineHeight: 16 })
      ]) })
    ]) : p.overlay([
      p.canvas({
        children: a,
        background: Ge,
        offsetX: q.offsetX,
        offsetY: q.offsetY,
        scale: q.scale,
        panEnabled: !0,
        ...N ? { zoomEnabled: !0 } : { onWheel: on },
        onPointer: rn,
        onViewport: (I) => {
          const _ = I;
          if (!_ || typeof _.offsetX != "number") return;
          q.offsetX = _.offsetX, q.offsetY = _.offsetY ?? q.offsetY, q.scale = _.scale ?? q.scale;
          const T = q.scale >= 1.15 ? 2 : q.scale >= 0.7 ? 1 : 0;
          O.value !== T && (O.value = T);
        }
      }),
      p.align({ alignment: "top-leading", child: p.column({ padding: 16 }, [h]) }),
      p.align({ alignment: "top-trailing", child: p.column({ padding: 16 }, [m]) }),
      p.align({ alignment: "bottom-leading", child: p.column({ padding: 16 }, [U]) })
    ]);
  });
  async function et() {
    u = !0, await j.UI.setPopupVisible("main", !0), await de();
  }
  await j.App.registerToolbarItem(
    { key: "graph-view", label: "Open graph view", icon: "hierarchy" },
    et
  ), await j.App.registerShortcut(
    { key: "graph-view-open", label: "Open graph view", binding: "ctrl+alt+g" },
    et
  ), await j.App.registerCommandPalette(
    { key: "graph-view-palette", label: "Graph View: open graph explorer" },
    et
  ), j.DB.onChanged(() => {
    fe = null;
  }), j.App.onGraphChanged(() => {
    fe = null, e.value && de();
  });
});
export {
  rr as run
};
