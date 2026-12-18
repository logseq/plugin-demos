const we = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class S extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const We = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function o(e) {
  throw new S(e);
}
function q(e) {
  let t = 0;
  for (const r of e) {
    const n = r.codePointAt(0);
    n >= 55296 && n <= 57343 && o("Invalid_request"), t += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return t;
}
function f(e) {
  let t = 0, r = 0;
  const n = /* @__PURE__ */ new Set();
  function i(a) {
    const u = q(a);
    return r += u, (u > 32768 || r > 65536) && o("Resource_limit"), a;
  }
  function s(a, u) {
    if ((++t > 4096 || u > 16 || (r += 16) > 65536) && o("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return i(a);
    if (typeof a == "number")
      return Number.isFinite(a) || o("Invalid_request"), a;
    (typeof a != "object" || n.has(a)) && o("Invalid_request");
    const m = Array.isArray(a), g = Object.getPrototypeOf(a);
    (m ? g !== Array.prototype : g !== Object.prototype && g !== null) && o("Invalid_request"), n.add(a);
    try {
      const w = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(w).some((T) => typeof T != "string") && o("Invalid_request"), m)
        return a.length > 4096 && o("Resource_limit"), Object.keys(w).length !== a.length + 1 && o("Invalid_request"), Array.from({ length: a.length }, (T, P) => {
          const D = w[String(P)];
          return (!D || !("value" in D)) && o("Invalid_request"), s(D.value, u + 1);
        });
      const x = /* @__PURE__ */ Object.create(null);
      for (const T of Object.keys(w)) {
        const P = w[T];
        "value" in P || o("Invalid_request"), P.value !== void 0 && (x[i(T)] = s(P.value, u + 1));
      }
      return x;
    } finally {
      n.delete(a);
    }
  }
  return s(e, 0);
}
function l(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && o("Invalid_request"), e;
  if (typeof e == "string")
    return f(e), e.length || o("Invalid_request"), e;
  const t = f(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && o("Invalid_request"), { uuid: t.uuid };
}
function _e(e) {
  if (e === void 0) return !1;
  const t = f(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function Me(e) {
  typeof e != "string" && o("Invalid_request"), f(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || o("Invalid_request"), t;
}
function A(e) {
  return new Proxy(Object.freeze(e), {
    get(t, r, n) {
      if (r !== "then")
        return typeof r == "string" && !Object.prototype.hasOwnProperty.call(t, r) && o("Unsupported"), Reflect.get(t, r, n);
    }
  });
}
function Be(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function ie(e) {
  const t = f(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema"].includes(r) && o("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && o("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(r) || typeof n != "boolean") && o("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && o("Invalid_request"), t;
}
function K(e, t = !1) {
  const r = f(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && o("Resource_limit");
  for (const [i, s] of n)
    M(i), s === null ? t || o("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && o("Unsupported");
  return Object.fromEntries(n);
}
function Ve(e) {
  const t = f(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && o("Invalid_request"), r === "keepUUID" && n && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function Ke(e) {
  const t = f(e);
  let r = 0, n = 0;
  const i = (s) => {
    ++r > 32 && o("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
    for (const u of Object.keys(s))
      (u === "uuid" || u === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(u) || o("Invalid_request");
    typeof s.content != "string" && o("Invalid_request");
    const a = K(
      "properties" in s ? s.properties : {}
    );
    return n += Object.keys(a).length, n > 32 && o("Resource_limit"), "children" in s && !Array.isArray(s.children) && o("Invalid_request"), {
      content: C(s.content),
      properties: a,
      children: Array.isArray(s.children) ? s.children.map(i) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(i);
}
function Ie(e) {
  const t = f(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && o("Invalid_request"), K("properties" in t ? t.properties : {});
}
function M(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && o("Invalid_request"), q(e) > 64 && o("Resource_limit"), e;
}
function C(e) {
  return typeof e != "string" && o("Invalid_request"), f(e);
}
function Ze(e, t, r = !1) {
  if (e === void 0) return;
  const n = f(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  for (const [i, s] of Object.entries(n))
    t.includes(i) || o("Invalid_request"), r && typeof s != "boolean" && o("Invalid_request"), (!r || s !== !1) && o("Unsupported");
}
function Fe(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > we.length || t.some((r) => !we.includes(r)) || new Set(t).size !== t.length) && o("Invalid_request"), A({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let U = null, L = null, ce = !1, z = !1;
const $ = /* @__PURE__ */ new Set(), ue = [], Z = [];
let le = 0;
function ge(e) {
  return $.add(e), Promise.prototype.then.call(
    e,
    () => $.delete(e),
    () => $.delete(e)
  ), e;
}
class Ge extends Promise {
  then(t, r) {
    return ge(super.then(t, r));
  }
}
function c(e) {
  if (!U) return Promise.reject(new S("Invalid_request"));
  const t = e(U).catch((r) => {
    throw typeof r == "string" && We.has(r) ? new S(r) : r;
  });
  return ge(t);
}
function Je(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new S("Unsupported")) : ce ? e === void 0 ? Promise.resolve() : Promise.reject(new S("Unsupported")) : new Ge(
    (t, r) => ue.push({ callback: e, resolve: t, reject: r })
  );
}
const Qe = 32, Xe = 8192, Ye = 2048;
let R = 0;
function et(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(f(e));
  } catch (t) {
    if (t instanceof S) return `<${t.code}>`;
    throw t;
  }
}
function tt(e, t) {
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
function E(e, t) {
  if (Z.length >= Qe) {
    R++;
    return;
  }
  const r = tt(
    t.map(et).join(" "),
    Ye
  ), n = q(r);
  if (le + n > Xe) {
    R++;
    return;
  }
  le += n, Z.push({ level: e, text: r });
}
function qe(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const r = f({ query: e, inputs: t });
  return c(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function rt(e) {
  const t = f(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const r of Object.keys(t)) r !== "text" && o("Unsupported");
  return c((r) => r.querySimple(t));
}
const pe = /* @__PURE__ */ new Map(), ne = /* @__PURE__ */ new Map(), te = /* @__PURE__ */ new Map();
function nt(e) {
  let t = "";
  for (const r of e) t += `${r.length}:${r}`;
  return t;
}
function ot(e) {
  return c(
    (t) => t.allocateCallback(
      (r, n) => J(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function it(e, t, r) {
  const n = nt(e);
  r.set(n, t);
  let i = ne.get(n);
  return i || (i = ot((s) => {
    const a = pe.get(n);
    if (a) return a(s);
  }), ne.set(n, i)), i;
}
function Te(e) {
  pe.delete(e);
  const t = ne.get(e);
  return t ? (ne.delete(e), t) : null;
}
function Ee(e) {
  e.length !== 0 && Promise.all(e).then((t) => c((r) => r.releaseCallbacks(t))).catch(
    (t) => E("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function st(e, t) {
  const r = te.get(e), n = [];
  for (const i of t.keys())
    if (!r || !r.has(i)) {
      const s = Te(i);
      s && n.push(s);
    }
  Ee(n);
}
function at(e, t) {
  const r = [];
  for (const n of [...te.get(e) ?? []])
    if (!t.has(n)) {
      const i = Te(n);
      i && r.push(i);
    }
  for (const [n, i] of t) pe.set(n, i);
  t.size === 0 ? te.delete(e) : te.set(e, new Set(t.keys())), Ee(r);
}
async function re(e, t, r, n) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && F.has(e))
    return await re(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await it(r, e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return q(e) > 65536 && o("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || o("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && o("Resource_limit");
    const i = [];
    for (let s = 0; s < e.length; s++)
      i.push(await re(e[s], t + 1, [...r, String(s)], n));
    return i;
  }
  if (typeof e == "object") {
    const i = Object.getPrototypeOf(e);
    i !== Object.prototype && i !== null && o("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e)) {
      q(a) > 128 && o("Resource_limit");
      const u = e[a];
      u !== void 0 && (s[a] = await re(u, t + 1, [...r, a], n));
    }
    return s;
  }
  o("Invalid_request");
}
const he = /* @__PURE__ */ new Map();
let fe = !1, de = !1, ye = !1;
function Re() {
  if (he.size !== 0) {
    if (!U) {
      ye = !0;
      return;
    }
    de = !0, !fe && (fe = !0, ge(Promise.resolve().then(ct)));
  }
}
async function be(e, t) {
  const r = /* @__PURE__ */ new Map();
  try {
    const n = await re(await t(), 0, [e], r);
    await c((i) => i.setUiTree(e, n)), at(e, r);
  } catch (n) {
    throw st(e, r), n;
  }
}
async function ct() {
  for (; de; ) {
    de = !1;
    for (const [e, t] of he)
      try {
        await be(e, t);
      } catch (r) {
        E("error", [r instanceof Error ? r : String(r)]);
      }
  }
  fe = !1;
}
const F = /* @__PURE__ */ new WeakSet();
function ut(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, Re());
    }
  };
  return F.add(r), r;
}
function se(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), q(e) > 64 && o("Resource_limit"), e;
}
function b(e, t) {
  for (const r of Object.keys(e))
    t.includes(r) || o("Invalid_request");
}
function y(e, t) {
  return Object.freeze({ type: e, ...t });
}
const v = A({
  text(e) {
    return typeof e == "string" ? y("text", { content: e }) : (b(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), y("text", e));
  },
  button(e) {
    return b(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && o("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && o("Invalid_request"), y("button", e);
  },
  input(e) {
    return b(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && o("Invalid_request"), y("text-input", e);
  },
  checkbox(e) {
    return b(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && o("Invalid_request"), y("checkbox", e);
  },
  link(e) {
    return b(e, ["label", "url"]), y("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? y("column", { children: e }) : (b(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), y("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? y("row", { children: e }) : (b(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !F.has(e.flexWrap) && o("Invalid_request"), y("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return y("grid", { columns: 1, children: e });
    b(e, ["columns", "gap", "padding", "children"]);
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && F.has(r)) && o("Invalid_request"), y("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return b(e, ["diameter", "fill", "stroke", "strokeWidth"]), y("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return b(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && o("Invalid_request"), y("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? y("overlay", { children: e }) : (b(e, ["alignment", "children"]), y("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return b(e, ["alignment", "child"]), y("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return b(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && o("Invalid_request"), y("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && F.has(t)) && o("Invalid_request"), y("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
  },
  divider() {
    return y("divider", {});
  },
  spacer(e) {
    return y("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return y("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? y("canvas", { children: e }) : (b(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && o("Invalid_request"), y("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return b(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && o("Invalid_request"), Object.freeze({ type: "node", ...e });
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
    return b(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), y("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return b(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && o("Invalid_request"), y("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return b(e, ["tex", "display", "color", "fontSize"]), y("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? y("rich-text", { runs: e }) : (b(e, ["runs"]), y("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return b(e, ["key", "group", "child"]), y("drop-target", e);
  },
  dragSource(e) {
    b(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && o("Invalid_request");
    return y("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return b(e, ["uuid", "editable"]), y("block", e);
  }
});
function Q(e, t, r) {
  if (!z) return Promise.reject(new S("Unsupported"));
  typeof r != "function" && o("Invalid_request");
  const n = f(t);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && o("Invalid_request"), e === "shortcut" && typeof n.binding != "string" && o("Invalid_request");
  const i = {
    kind: e,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (i.icon = n.icon), typeof n.text == "string" && n.text.length > 0 && n.text.length <= 8 && (i.text = n.text), n.flip === !0 && (i.flip = !0), typeof n.binding == "string" && (i.binding = n.binding), c(
    (s) => s.registerChrome(
      f(i),
      (a, u) => J(a, async () => (await r(u), []))
    )
  );
}
function Ae(e) {
  const t = f(e);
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
const V = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, Pe = {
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
  return typeof t != "function" && o("Invalid_request"), V[e].push(t), Pe[e] ? Promise.resolve() : c(
    (r) => r.subscribeEvent(
      e,
      (n, i) => J(n, async () => {
        const s = f(i);
        for (const a of V[e]) await a(s);
        return [];
      })
    )
  ).then(
    () => {
      Pe[e] = !0;
    },
    (r) => {
      const n = V[e].indexOf(t);
      throw n >= 0 && V[e].splice(n, 1), r;
    }
  );
}
const lt = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], ft = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function je(e) {
  const t = f(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t;
  for (const u of Object.keys(r))
    ["url", "method", "headers", "body"].includes(u) || o("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && o("Invalid_request"), q(r.url) > 2048 && o("Resource_limit");
  const i = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  lt.includes(i) || o("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && o("Invalid_request");
    const u = Object.entries(r.headers);
    u.length > 32 && o("Resource_limit");
    const m = /* @__PURE__ */ new Set();
    for (const [g, w] of u) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(g) || q(g) > 64 || typeof w != "string" || /[\u0000-\u001f\u007f]/.test(w)) && o("Invalid_request"), q(w) > 2048 && o("Resource_limit");
      const x = g.toLowerCase();
      (ft.has(x) || m.has(x)) && o("Invalid_request"), m.add(x), s[g] = w;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && o("Invalid_request"), q(r.body) > 24 * 1024 && o("Resource_limit"));
  const a = { url: r.url, method: i, headers: s };
  return typeof r.body == "string" && (a.body = r.body), f(a);
}
function dt(e) {
  const t = f(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && o("Invalid_request"), A({
    status: r.status,
    headers: Be(r.headers),
    body: r.body
  });
}
const G = /* @__PURE__ */ new Map();
let H = null;
function yt(e) {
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
async function gt(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = G.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Be(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (G.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (G.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function pt() {
  if (!H) {
    const e = B(
      "network",
      (t) => gt(t)
    );
    H = e, e.catch(() => {
      H === e && (H = null);
    });
  }
  return H;
}
function ht(e, t) {
  const r = f(t), n = ["key", "title", "width", "height", "chrome"];
  (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => !n.includes(s)) || typeof r.key != "string" || typeof r.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.title.length || r.width !== void 0 && (typeof r.width != "number" || r.width <= 0 || r.width > 1) || r.height !== void 0 && (typeof r.height != "number" || r.height <= 0 || r.height > 1) || r.chrome !== void 0 && r.chrome !== "framed" && r.chrome !== "frameless") && o("Invalid_request"), (q(r.key) > 64 || q(r.title) > 128) && o("Resource_limit");
  const i = { key: r.key, title: r.title, kind: e };
  return typeof r.width == "number" && (i.width = r.width), typeof r.height == "number" && (i.height = r.height), typeof r.chrome == "string" && (i.chrome = r.chrome), i;
}
async function ae(e, t, r) {
  r !== void 0 && typeof r != "function" && o("Invalid_request");
  const n = ht(e, t), i = n.key;
  await c((s) => s.registerSurface(n)), r !== void 0 && (await be(i, r), he.set(i, r));
}
function k(e, ...t) {
  const r = f([e, ...t]);
  return c((n) => n.graphSchema(r));
}
const X = /* @__PURE__ */ new Set();
function xe(e) {
  typeof e != "function" && o("Invalid_request"), (!L?.grantedCapabilities.includes("graph_read") || !L.grantedCapabilities.includes("db_query")) && o("Permission_denied"), V.db.length || B("db", async (r) => {
    for (const n of [...X])
      X.has(n) && await n(r);
  });
  const t = (r) => e(r);
  return X.add(t), () => {
    X.delete(t);
  };
}
const p = A({
  ready: Je,
  get baseInfo() {
    return L || o("Invalid_request"), L;
  },
  Editor: A({
    getAllTags: () => k("getAllTags"),
    getAllProperties: () => k("getAllProperties"),
    getTagsByName: (e) => k("getTagsByName", e),
    getTag: (e) => k("getTag", l(e)),
    getTagObjects: (e) => k("getTagObjects", l(e)),
    getProperty: (e) => k("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: r, ...n } = t;
      if (r === void 0)
        return k("createTag", e, n);
      const i = f(r);
      Array.isArray(i) || o("Invalid_request"), i.length > 32 && o("Resource_limit");
      for (const s of i)
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), M(s.name);
      return k("createTagWithProperties", e, n, i);
    },
    upsertProperty(e, t = {}, r = {}) {
      return k("upsertProperty", e, t, r);
    },
    removeProperty: (e) => k("removeProperty", e),
    addBlockTag(e, t) {
      return k("addBlockTag", l(e), l(t));
    },
    removeBlockTag(e, t) {
      return k("removeBlockTag", l(e), l(t));
    },
    addTagProperty(e, t) {
      return k("addTagProperty", l(e), l(t));
    },
    removeTagProperty(e, t) {
      return k("removeTagProperty", l(e), l(t));
    },
    addTagExtends(e, t) {
      return k("addTagExtends", l(e), l(t));
    },
    removeTagExtends(e, t) {
      return k("removeTagExtends", l(e), l(t));
    },
    setPropertyNodeTags(e, t) {
      return k("setPropertyNodeTags", l(e), t);
    },
    addPropertyValueChoices(e, t) {
      return k("addPropertyValueChoices", l(e), t.map(l));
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
      (e === null || typeof e != "object") && o("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await c((r) => r.setBulletThreading(t));
    },
    insertBatchBlock(e, t, r = {}) {
      const n = l(e), i = Ke(t), s = Ve(r);
      return c((a) => a.insertBatchBlock(n, i, s));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = l(e), i = C(t), s = Ie(r);
      return c(
        (a) => a.insertPageBlock(n, i, "prepend", s)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = l(e), i = C(t), s = Ie(r);
      return c(
        (a) => a.insertPageBlock(n, i, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const r = l(e), n = K(t, !0);
      return c((i) => i.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = l(e), n = K(t);
      return c((i) => i.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = l(e), i = C(t), s = f(r);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      const { properties: a = {}, ...u } = s, m = K(a), g = ie(u);
      return c(
        (w) => w.createBlockWithProperties(n, i, g, m)
      );
    },
    getCurrentPageBlocksTree() {
      return c((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return c((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = l(e), n = Me(t);
      return c((i) => i.getBlockProperty(r, n));
    },
    getPageProperties(e) {
      const t = l(e);
      return c((r) => r.getPageProperties(t));
    },
    getTodayPage() {
      return c((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && o("Unsupported"), c((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = l(e);
      return c((r) => r.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = l(e);
      return c((r) => r.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = l(e);
      return c((r) => r.removeBlock(t));
    },
    moveBlock(e, t, r = {}) {
      const n = l(e), i = l(t), s = f(r);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([a, u]) => !["before", "children"].includes(a) || typeof u != "boolean"
      ) || s.before && s.children) && o("Invalid_request"), c((a) => a.moveBlock(n, i, s));
    },
    createPage(e, t, r = {}) {
      const n = C(e), i = f(r);
      if (n.trim() || o("Invalid_request"), t !== void 0) {
        const s = f(t);
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Object.keys(s).length && o("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const [s, a] of Object.entries(i))
        s === "customUUID" ? (typeof a != "string" && o("Invalid_request"), ie({ customUUID: a })) : s === "redirect" ? a !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(s) ? o("Unsupported") : o("Invalid_request");
      return c((s) => s.createPage(n, i));
    },
    renamePage(e, t) {
      const r = l(e), n = C(t);
      return n.trim() || o("Invalid_request"), c((i) => i.renamePage(r, n));
    },
    deletePage(e) {
      const t = l(e);
      return c((r) => r.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = l(e);
      return c((r) => r.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = l(e);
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
      const r = _e(t), n = l(e);
      return c(
        (i) => r ? i.getBlockTree(n) : i.getBlock(n)
      );
    },
    getPage(e, t) {
      _e(t) && o("Unsupported");
      const r = l(e);
      return c((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = l(e);
      return c((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = l(e), i = C(t), s = ie(r);
      return c((a) => a.insertBlock(n, i, s));
    },
    updateBlock(e, t, r = {}) {
      const n = l(e), i = C(t), s = f(r);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      for (const u of Object.keys(s))
        u === "schema" && o("Unsupported"), u !== "properties" && o("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && o("Invalid_request"), Object.keys(a).length > 32 && o("Resource_limit");
      for (const [u, m] of Object.entries(a))
        M(u), m !== null && !["string", "number", "boolean"].includes(typeof m) && o("Unsupported");
      return c(
        (u) => u.updateBlock(
          n,
          i,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const i = l(e), s = M(t), a = f(r);
      if (a === null && o("Invalid_request"), Array.isArray(a) || n?.reset || n?.entityId) {
        const u = f(n ?? {});
        for (const [m, g] of Object.entries(u))
          (!["reset", "entityId"].includes(m) || typeof g != "boolean") && o("Invalid_request");
        return k(
          "assignProperty",
          i,
          s,
          Array.isArray(a) ? a : [a],
          u.reset ?? !1,
          u.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && o("Unsupported"), Ze(n, ["reset", "entityId"], !0), c((u) => u.upsertBlockProperty(i, s, a));
    },
    removeBlockProperty(e, t) {
      const r = l(e), n = M(t);
      return c((i) => i.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = l(e);
      return c((r) => r.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return Q("block-context-menu", e, t);
    }
  }),
  DB: A({
    onChanged: xe,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), xe(({ blocks: r, txData: n, txMeta: i }) => {
        const s = r.find((a) => a.uuid === e);
        if (s) return t(s, n, i);
      });
    },
    q: qe,
    datascriptQuery: qe,
    querySimple: rt
  }),
  state: ut,
  ui: v,
  useSettingsSchema(e) {
    if (!z) return Promise.reject(new S("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((r) => {
      const n = f(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && o("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && o("Invalid_request"), n;
    });
    return c((r) => r.useSettingsSchema(t));
  },
  Settings: A({
    async all() {
      const e = await c((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    },
    async get(e) {
      const t = await c((n) => n.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
      const r = t;
      return Object.prototype.hasOwnProperty.call(r, e) ? r[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request");
      const r = f(t);
      return typeof r != "boolean" && typeof r != "number" && typeof r != "string" && o("Unsupported"), c((n) => n.updateSetting(e, r));
    }
  }),
  Network: A({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = je(e);
      return dt(await c((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = je(e), n = yt(t);
      await pt();
      const i = f(await c((a) => a.networkFetchStream(r)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && o("Invalid_request");
      const s = i.streamId;
      return G.set(s, n), A({
        streamId: s,
        async cancel() {
          G.delete(s), await c((a) => a.networkCancelStream(s));
        }
      });
    }
  }),
  UI: A({
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(e) {
      typeof e != "string" && o("Invalid_request"), await c((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, r) {
      const n = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(n)) && o("Invalid_request");
      const i = await c((a) => a.showToast(e, n)), s = f(i);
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
      await be(r, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && o("Invalid_request"), ae("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && o("Invalid_request"), ae("popup", e, t);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(e, t) {
      (typeof e != "string" || typeof t != "boolean") && o("Invalid_request"), await c((r) => r.setSurfaceVisible(e, t));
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
      await c((r) => r.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const r = se(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await c((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = se(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await c((n) => n.exportSurfaceSvg(r, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return B("key", e);
    }
  }),
  App: A({
    navigate(e) {
      return c((t) => t.navigate(Ae(e)));
    },
    openInSidebar(e) {
      return c((t) => t.openInSidebar(Ae(e)));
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
      return Q("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return Q("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return Q("command-palette", e, t);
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
      const e = f(await c((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    }
  }),
  Commands: A({
    registerEditorCommand(e, t) {
      if (!z) return Promise.reject(new S("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const r = f(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((i) => {
        const s = i.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && o("Invalid_request"), (q(r.key) > 64 || q(r.label) > 128) && o("Resource_limit");
      const n = { key: r.key, label: r.label };
      return c(
        (i) => i.registerEditorCommand(
          n,
          (s) => J(s, async () => {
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
  value: A({
    log: (...e) => E("info", e),
    info: (...e) => E("info", e),
    warn: (...e) => E("warn", e),
    error: (...e) => E("error", e),
    debug: (...e) => E("debug", e)
  })
});
async function Ue() {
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
async function J(e, t) {
  U && o("Invalid_request"), U = e;
  try {
    const r = await t();
    return ye && (ye = !1, Re()), await Ue(), r;
  } finally {
    try {
      for (; Z.length; ) {
        const r = Z.shift();
        await c((n) => n.log(r.level, r.text));
      }
      if (R) {
        const r = R;
        R = 0, await c(
          (n) => n.log("warn", `${r} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      Z.length = 0, le = 0, R = 0, U = null;
    }
  }
}
async function mt(e) {
  if (z && o("Invalid_request"), ce) return [];
  z = !0;
  try {
    return await J(e, async () => {
      L = Fe(await c((r) => r.getPluginInfo())), ce = !0;
      const t = [];
      for (const r of ue.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const n = r.callback?.(L);
            return r.resolve(), n;
          }).then(
            () => r.resolve(),
            (n) => {
              throw r.reject(n), n;
            }
          )
        );
      return await Promise.all(t), await Ue(), [];
    });
  } catch (t) {
    for (const r of ue.splice(0))
      r.reject(t);
    throw t;
  } finally {
    z = !1;
  }
}
const Y = "#e2e8f0", W = "#94a3b8", Se = "#0f172a", ee = "#334155", bt = {
  python: `total = sum(range(1, 11))
print(f"sum 1..10 = {total}")
print({"language": "python", "rows": 3})`,
  clojure: `(println "Hello from Clojure")
(reduce + (range 1 11))`,
  ocaml: `print_endline "Hello from OCaml";;
List.fold_left (+) 0 [1; 2; 3; 4];;`
};
function I(e) {
  return typeof e == "string" ? e : "";
}
function ze(e, t) {
  const r = Array.from(e);
  return r.length > t ? `${r.slice(0, t - 1).join("")}…` : e;
}
function Oe(e) {
  const r = e?.preferences?.themeMode ?? e?.themeMode ?? e?.mode;
  return r === "dark" || r === "light" ? r : null;
}
function Ce(e) {
  const t = e.match(/^[ \t]*```([A-Za-z0-9_-]+)?[ \t]*\r?\n([\s\S]*?)^[ \t]*```[ \t]*(?:\r?\n|$)/m);
  if (!t) return { code: e.trim(), language: null };
  const r = (t[1] || "").toLowerCase(), n = r === "python" || r === "py" ? "python" : r === "clojure" || r === "clj" || r === "cljs" ? "clojure" : r === "ocaml" || r === "ml" ? "ocaml" : null;
  return { code: (t[2] || "").trim(), language: n };
}
function vt(e) {
  const t = [];
  return I(e.error) && t.push(`error
${I(e.error)}`), I(e.stdout) && t.push(`stdout
${I(e.stdout)}`), I(e.stderr) && t.push(`stderr
${I(e.stderr)}`), t.length || t.push("(no output)"), typeof e.exitCode == "number" && t.push(`exit code ${e.exitCode}`), ze(t.join(`

`), 1800);
}
p.ready(async () => {
  await p.useSettingsSchema([
    {
      key: "executorUrl",
      type: "string",
      title: "Local executor URL",
      default: "http://127.0.0.1:8789",
      description: "Loopback executor service URL. Start executor_server.py before running code."
    },
    {
      key: "executorToken",
      type: "string",
      title: "Executor shared token",
      default: "",
      description: "Shared token required by executor_server.py. Start the executor with LANGUAGE_REPL_TOKEN and copy the same value here."
    }
  ]);
  const e = p.state(""), t = p.state("No source loaded"), r = p.state(""), n = p.state("python"), i = p.state(""), s = p.state(!1), a = p.state(null), u = p.state(!1), m = p.state(!1), g = p.state("Load the current block or insert an example, then run it."), w = p.state("light");
  function x() {
    return w.value === "dark" ? W : "#475569";
  }
  function T() {
    return w.value === "dark" ? "#fca5a5" : "#dc2626";
  }
  function P(d, h, O = "outline", _ = d) {
    return v.button({
      label: _,
      variant: O,
      onPress: h,
      children: [
        v.row({ paddingHorizontal: 12, paddingVertical: 8, main: "center", cross: "center" }, [
          v.text({ content: d, size: 13, weight: O === "primary" ? 650 : 550 })
        ])
      ]
    });
  }
  async function D() {
    const d = await p.Settings.all();
    return {
      base: (I(d.executorUrl).trim() || "http://127.0.0.1:8789").replace(/\/+$/, ""),
      token: I(d.executorToken).trim()
    };
  }
  function N() {
    i.value = "", s.value = !1, u.value = !1, a.value = null;
  }
  function ve(d) {
    for (const h of d ?? []) {
      if (Ce(I(h?.content)).language) return h;
      const _ = ve(h?.children ?? []);
      if (_) return _;
    }
    return null;
  }
  async function me() {
    N();
    try {
      let d = await p.Editor.getCurrentBlock(), h = !1;
      if (!I(d?.content).trim()) {
        const j = await p.Editor.getCurrentPageBlocksTree();
        d = ve(j), h = !0;
      }
      const O = I(d?.content).trim();
      if (!O) {
        g.value = "No focused or page code block was found. Add a fenced code block to the page, then reload.";
        return;
      }
      const _ = Ce(O);
      if (!_.code) {
        g.value = "The selected block does not contain runnable code.";
        return;
      }
      e.value = _.code, r.value = I(d?.uuid), _.language && (n.value = _.language), t.value = `${h ? "Page code block" : "Current block"}${_.language ? ` · detected ${_.language}` : " · plain text"}`, g.value = "Source loaded. Choose a language and run it.";
    } catch (d) {
      g.value = d instanceof Error ? d.message : String(d);
    }
  }
  function $e() {
    e.value = bt[n.value], r.value = "", t.value = `${n.value[0].toUpperCase()}${n.value.slice(1)} example`, N(), g.value = "Example loaded. Run it or choose another language.";
  }
  async function Le() {
    if (m.value) return;
    if (!e.value.trim()) {
      g.value = "There is no source to run.";
      return;
    }
    m.value = !0, N();
    const d = n.value;
    g.value = `Running ${d}…`;
    try {
      const { base: h, token: O } = await D(), _ = await p.Network.fetch({
        url: `${h}/execute`,
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Language-REPL-Token": O },
        body: JSON.stringify({ language: n.value, code: e.value })
      });
      let j = {};
      try {
        j = _.body ? JSON.parse(_.body) : {};
      } catch {
        j = { ok: !1, error: "The executor returned invalid JSON." };
      }
      (_.status < 200 || _.status >= 300) && (j = { ok: !1, error: I(j.error) || `Executor request failed with status ${_.status}.` }), i.value = vt(j), s.value = j.ok === !0, u.value = !0, a.value = d, g.value = j.ok ? `${d} finished in ${j.durationMs ?? 0} ms.` : I(j.error) || `${d} execution failed.`;
    } catch (h) {
      N(), g.value = `Executor unavailable or token rejected. Start executor_server.py with LANGUAGE_REPL_TOKEN and configure the same token. ${h instanceof Error ? h.message : String(h)}`;
    } finally {
      m.value = !1;
    }
  }
  async function De() {
    if (!u.value || !s.value || !r.value) {
      g.value = "Only a successful result loaded from a graph block can be appended.";
      return;
    }
    try {
      const d = `REPL ${a.value ?? n.value} result
\`\`\`text
${i.value}
\`\`\``;
      await p.Editor.insertBlock(r.value, d, { sibling: !0 }), g.value = "Result appended below the source block.";
    } catch (d) {
      g.value = d instanceof Error ? d.message : String(d);
    }
  }
  function oe(d, h) {
    return P(h, () => {
      n.value = d, g.value = `${h} selected.`;
    }, n.value === d ? "primary" : "outline", `Use ${h}`);
  }
  function Ne() {
    return v.column({ gap: 8, padding: 12, background: Se, borderColor: ee, borderWidth: 1, cornerRadius: 14 }, [
      v.row({ main: "space-between", cross: "center" }, [
        v.text({ content: "Source", size: 13, weight: 700, color: Y }),
        v.text({ content: t.value, size: 11, color: W })
      ]),
      v.column({ height: 112, padding: 10, background: "#020617", borderColor: ee, borderWidth: 1, cornerRadius: 10 }, [
        v.text({ content: e.value ? ze(e.value, 700) : "No code loaded.", size: 12, color: e.value ? Y : W, mono: !0, lineHeight: 17 })
      ]),
      v.row({ gap: 8, cross: "center", flexWrap: !0 }, [
        P("Load block", () => void me(), "outline", "Load current block"),
        P("Example", $e, "outline", "Insert example"),
        P("Clear output", () => {
          N(), g.value = "Output cleared.";
        }, "outline", "Clear output")
      ])
    ]);
  }
  function He() {
    return v.column({ gap: 8, padding: 12, background: Se, borderColor: ee, borderWidth: 1, cornerRadius: 14 }, [
      v.row({ main: "space-between", cross: "center" }, [
        v.text({ content: "Output", size: 13, weight: 700, color: Y }),
        v.text({ content: m.value ? "running" : u.value ? s.value ? "success" : "error" : "idle", size: 11, color: m.value ? "#93c5fd" : s.value ? "#86efac" : u.value ? "#fca5a5" : W })
      ]),
      v.column({ height: 158, padding: 10, background: "#020617", borderColor: ee, borderWidth: 1, cornerRadius: 10 }, [
        v.text({ content: i.value || "Run a snippet to see stdout, errors, exit status, and elapsed time here.", size: 12, color: i.value ? Y : W, mono: !0, lineHeight: 17 })
      ]),
      v.row({ gap: 8, cross: "center" }, [
        P("Append result block", () => void De(), "outline", "Append result block")
      ])
    ]);
  }
  try {
    const d = await p.App.getHostInfo(), h = Oe(d);
    h && (w.value = h);
  } catch {
  }
  p.App.onThemeModeChanged((d) => {
    const h = Oe(d);
    h && (w.value = h);
  }), await p.UI.popup({ key: "main", title: "Language REPL", width: 0.5, height: 0.82, chrome: "framed" }, () => v.column({ gap: 10, padding: 2 }, [
    v.text({ content: g.value, size: 12, color: g.value.includes("unavailable") || g.value.includes("failed") ? T() : x(), lineHeight: 17 }),
    Ne(),
    v.row({ gap: 8, cross: "center", flexWrap: !0 }, [
      oe("python", "Python"),
      oe("clojure", "Clojure"),
      oe("ocaml", "OCaml"),
      P(m.value ? "Running…" : "Run", () => void Le(), "primary", "Run source")
    ]),
    He(),
    v.text({
      content: "Execution uses the configured local service and can run arbitrary code. Start only an executor you trust; the portable plugin itself never spawns processes.",
      size: 11,
      color: x(),
      lineHeight: 16
    })
  ]));
  async function ke() {
    await p.UI.setPopupVisible("main", !0), e.value || me();
  }
  await p.App.registerToolbarItem(
    { key: "language-repl", label: "Open language REPL", icon: "terminal" },
    ke
  ), await p.App.registerCommandPalette(
    { key: "language-repl-open", label: "Language REPL: open runner" },
    ke
  );
});
export {
  mt as run
};
