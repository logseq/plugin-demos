const He = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class Y extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const pt = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function o(e) {
  throw new Y(e);
}
function F(e) {
  let t = 0;
  for (const n of e) {
    const r = n.codePointAt(0);
    r >= 55296 && r <= 57343 && o("Invalid_request"), t += r < 128 ? 1 : r < 2048 ? 2 : r < 65536 ? 3 : 4;
  }
  return t;
}
function _(e) {
  let t = 0, n = 0;
  const r = /* @__PURE__ */ new Set();
  function i(a) {
    const u = F(a);
    return n += u, (u > 32768 || n > 65536) && o("Resource_limit"), a;
  }
  function s(a, u) {
    if ((++t > 4096 || u > 16 || (n += 16) > 65536) && o("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return i(a);
    if (typeof a == "number")
      return Number.isFinite(a) || o("Invalid_request"), a;
    (typeof a != "object" || r.has(a)) && o("Invalid_request");
    const P = Array.isArray(a), p = Object.getPrototypeOf(a);
    (P ? p !== Array.prototype : p !== Object.prototype && p !== null) && o("Invalid_request"), r.add(a);
    try {
      const I = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(I).some((N) => typeof N != "string") && o("Invalid_request"), P)
        return a.length > 4096 && o("Resource_limit"), Object.keys(I).length !== a.length + 1 && o("Invalid_request"), Array.from({ length: a.length }, (N, U) => {
          const $ = I[String(U)];
          return (!$ || !("value" in $)) && o("Invalid_request"), s($.value, u + 1);
        });
      const q = /* @__PURE__ */ Object.create(null);
      for (const N of Object.keys(I)) {
        const U = I[N];
        "value" in U || o("Invalid_request"), U.value !== void 0 && (q[i(N)] = s(U.value, u + 1));
      }
      return q;
    } finally {
      r.delete(a);
    }
  }
  return s(e, 0);
}
function b(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && o("Invalid_request"), e;
  if (typeof e == "string")
    return _(e), e.length || o("Invalid_request"), e;
  const t = _(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && o("Invalid_request"), { uuid: t.uuid };
}
function Ve(e) {
  if (e === void 0) return !1;
  const t = _(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function bt(e) {
  typeof e != "string" && o("Invalid_request"), _(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || o("Invalid_request"), t;
}
function X(e) {
  return new Proxy(Object.freeze(e), {
    get(t, n, r) {
      if (n !== "then")
        return typeof n == "string" && !Object.prototype.hasOwnProperty.call(t, n) && o("Unsupported"), Reflect.get(t, n, r);
    }
  });
}
function nt(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function qe(e) {
  const t = _(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    ["properties", "schema"].includes(n) && o("Unsupported"), n === "customUUID" ? (typeof r != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      r
    )) && o("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(n) || typeof r != "boolean") && o("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && o("Invalid_request"), t;
}
function fe(e, t = !1) {
  const n = _(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  const r = Object.entries(n);
  r.length > 32 && o("Resource_limit");
  for (const [i, s] of r)
    le(i), s === null ? t || o("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && o("Unsupported");
  return Object.fromEntries(r);
}
function mt(e) {
  const t = _(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    (n === "uuid" || n === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof r != "boolean") && o("Invalid_request"), n === "keepUUID" && r && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function vt(e) {
  const t = _(e);
  let n = 0, r = 0;
  const i = (s) => {
    ++n > 32 && o("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
    for (const u of Object.keys(s))
      (u === "uuid" || u === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(u) || o("Invalid_request");
    typeof s.content != "string" && o("Invalid_request");
    const a = fe(
      "properties" in s ? s.properties : {}
    );
    return r += Object.keys(a).length, r > 32 && o("Resource_limit"), "children" in s && !Array.isArray(s.children) && o("Invalid_request"), {
      content: K(s.content),
      properties: a,
      children: Array.isArray(s.children) ? s.children.map(i) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(i);
}
function Le(e) {
  const t = _(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "properties")) && o("Invalid_request"), fe("properties" in t ? t.properties : {});
}
function le(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && o("Invalid_request"), F(e) > 64 && o("Resource_limit"), e;
}
function K(e) {
  return typeof e != "string" && o("Invalid_request"), _(e);
}
function wt(e, t, n = !1) {
  if (e === void 0) return;
  const r = _(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  for (const [i, s] of Object.entries(r))
    t.includes(i) || o("Invalid_request"), n && typeof s != "boolean" && o("Invalid_request"), (!n || s !== !1) && o("Unsupported");
}
function kt(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > He.length || t.some((n) => !He.includes(n)) || new Set(t).size !== t.length) && o("Invalid_request"), X({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let oe = null, ae = null, je = !1, ie = !1;
const se = /* @__PURE__ */ new Set(), Oe = [], de = [];
let Se = 0;
function Be(e) {
  return se.add(e), Promise.prototype.then.call(
    e,
    () => se.delete(e),
    () => se.delete(e)
  ), e;
}
class _t extends Promise {
  then(t, n) {
    return Be(super.then(t, n));
  }
}
function c(e) {
  if (!oe) return Promise.reject(new Y("Invalid_request"));
  const t = e(oe).catch((n) => {
    throw typeof n == "string" && pt.has(n) ? new Y(n) : n;
  });
  return Be(t);
}
function It(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new Y("Unsupported")) : je ? e === void 0 ? Promise.resolve() : Promise.reject(new Y("Unsupported")) : new _t(
    (t, n) => Oe.push({ callback: e, resolve: t, reject: n })
  );
}
const At = 32, qt = 8192, Pt = 2048;
let re = 0;
function xt(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(_(e));
  } catch (t) {
    if (t instanceof Y) return `<${t.code}>`;
    throw t;
  }
}
function jt(e, t) {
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
function ee(e, t) {
  if (de.length >= At) {
    re++;
    return;
  }
  const n = jt(
    t.map(xt).join(" "),
    Pt
  ), r = F(n);
  if (Se + r > qt) {
    re++;
    return;
  }
  Se += r, de.push({ level: e, text: n });
}
function Fe(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const n = _({ query: e, inputs: t });
  return c(
    (r) => r.datascriptQuery(n.query, n.inputs)
  );
}
function Ot(e) {
  const t = _(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const n of Object.keys(t)) n !== "text" && o("Unsupported");
  return c((n) => n.querySimple(t));
}
const Me = /* @__PURE__ */ new Map(), ke = /* @__PURE__ */ new Map(), ve = /* @__PURE__ */ new Map();
function St(e) {
  let t = "";
  for (const n of e) t += `${n.length}:${n}`;
  return t;
}
function Ct(e) {
  return c(
    (t) => t.allocateCallback(
      (n, r) => he(n, async () => (await e(r ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function Et(e, t, n) {
  const r = St(e);
  n.set(r, t);
  let i = ke.get(r);
  return i || (i = Ct((s) => {
    const a = Me.get(r);
    if (a) return a(s);
  }), ke.set(r, i)), i;
}
function rt(e) {
  Me.delete(e);
  const t = ke.get(e);
  return t ? (ke.delete(e), t) : null;
}
function ot(e) {
  e.length !== 0 && Promise.all(e).then((t) => c((n) => n.releaseCallbacks(t))).catch(
    (t) => ee("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function Tt(e, t) {
  const n = ve.get(e), r = [];
  for (const i of t.keys())
    if (!n || !n.has(i)) {
      const s = rt(i);
      s && r.push(s);
    }
  ot(r);
}
function Bt(e, t) {
  const n = [];
  for (const r of [...ve.get(e) ?? []])
    if (!t.has(r)) {
      const i = rt(r);
      i && n.push(i);
    }
  for (const [r, i] of t) Me.set(r, i);
  t.size === 0 ? ve.delete(e) : ve.set(e, new Set(t.keys())), ot(n);
}
async function we(e, t, n, r) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && ye.has(e))
    return await we(e.value, t, n, r);
  if (typeof e == "function")
    return { slot: await Et(n, e, r) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return F(e) > 65536 && o("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || o("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && o("Resource_limit");
    const i = [];
    for (let s = 0; s < e.length; s++)
      i.push(await we(e[s], t + 1, [...n, String(s)], r));
    return i;
  }
  if (typeof e == "object") {
    const i = Object.getPrototypeOf(e);
    i !== Object.prototype && i !== null && o("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e)) {
      F(a) > 128 && o("Resource_limit");
      const u = e[a];
      u !== void 0 && (s[a] = await we(u, t + 1, [...n, a], r));
    }
    return s;
  }
  o("Invalid_request");
}
const Re = /* @__PURE__ */ new Map();
let Ce = !1, Ee = !1, Te = !1;
function it() {
  if (Re.size !== 0) {
    if (!oe) {
      Te = !0;
      return;
    }
    Ee = !0, !Ce && (Ce = !0, Be(Promise.resolve().then(Mt)));
  }
}
async function Ue(e, t) {
  const n = /* @__PURE__ */ new Map();
  try {
    const r = await we(await t(), 0, [e], n);
    await c((i) => i.setUiTree(e, r)), Bt(e, n);
  } catch (r) {
    throw Tt(e, n), r;
  }
}
async function Mt() {
  for (; Ee; ) {
    Ee = !1;
    for (const [e, t] of Re)
      try {
        await Ue(e, t);
      } catch (n) {
        ee("error", [n instanceof Error ? n : String(n)]);
      }
  }
  Ce = !1;
}
const ye = /* @__PURE__ */ new WeakSet();
function Rt(e) {
  let t = e;
  const n = {
    get value() {
      return t;
    },
    set value(r) {
      Object.is(r, t) || (t = r, it());
    }
  };
  return ye.add(n), n;
}
function Pe(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), F(e) > 64 && o("Resource_limit"), e;
}
function C(e, t) {
  for (const n of Object.keys(e))
    t.includes(n) || o("Invalid_request");
}
function A(e, t) {
  return Object.freeze({ type: e, ...t });
}
const E = X({
  text(e) {
    return typeof e == "string" ? A("text", { content: e }) : (C(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), A("text", e));
  },
  button(e) {
    return C(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && o("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && o("Invalid_request"), A("button", e);
  },
  input(e) {
    return C(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && o("Invalid_request"), A("text-input", e);
  },
  checkbox(e) {
    return C(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && o("Invalid_request"), A("checkbox", e);
  },
  link(e) {
    return C(e, ["label", "url"]), A("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? A("column", { children: e }) : (C(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), A("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? A("row", { children: e }) : (C(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !ye.has(e.flexWrap) && o("Invalid_request"), A("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return A("grid", { columns: 1, children: e });
    C(e, ["columns", "gap", "padding", "children"]);
    const n = e.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && ye.has(n)) && o("Invalid_request"), A("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return C(e, ["diameter", "fill", "stroke", "strokeWidth"]), A("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return C(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && o("Invalid_request"), A("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? A("overlay", { children: e }) : (C(e, ["alignment", "children"]), A("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return C(e, ["alignment", "child"]), A("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return C(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && o("Invalid_request"), A("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && ye.has(t)) && o("Invalid_request"), A("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
  },
  divider() {
    return A("divider", {});
  },
  spacer(e) {
    return A("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return A("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? A("canvas", { children: e }) : (C(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && o("Invalid_request"), A("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return C(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && o("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return C(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return C(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), A("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return C(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && o("Invalid_request"), A("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return C(e, ["tex", "display", "color", "fontSize"]), A("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? A("rich-text", { runs: e }) : (C(e, ["runs"]), A("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return C(e, ["key", "group", "child"]), A("drop-target", e);
  },
  dragSource(e) {
    C(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && o("Invalid_request");
    return A("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return C(e, ["uuid", "editable"]), A("block", e);
  }
});
function be(e, t, n) {
  if (!ie) return Promise.reject(new Y("Unsupported"));
  typeof n != "function" && o("Invalid_request");
  const r = _(t);
  (!r || typeof r.key != "string" || typeof r.label != "string" || !r.key.length || !r.label.length || r.key.length > 64 || r.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(r.key)) && o("Invalid_request"), e === "shortcut" && typeof r.binding != "string" && o("Invalid_request");
  const i = {
    kind: e,
    key: r.key,
    label: r.label
  };
  return typeof r.icon == "string" && (i.icon = r.icon), typeof r.text == "string" && r.text.length > 0 && r.text.length <= 8 && (i.text = r.text), r.flip === !0 && (i.flip = !0), typeof r.binding == "string" && (i.binding = r.binding), c(
    (s) => s.registerChrome(
      _(i),
      (a, u) => he(a, async () => (await n(u), []))
    )
  );
}
function We(e) {
  const t = _(e);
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
const ue = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, Xe = {
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function Z(e, t) {
  return typeof t != "function" && o("Invalid_request"), ue[e].push(t), Xe[e] ? Promise.resolve() : c(
    (n) => n.subscribeEvent(
      e,
      (r, i) => he(r, async () => {
        const s = _(i);
        for (const a of ue[e]) await a(s);
        return [];
      })
    )
  ).then(
    () => {
      Xe[e] = !0;
    },
    (n) => {
      const r = ue[e].indexOf(t);
      throw r >= 0 && ue[e].splice(r, 1), n;
    }
  );
}
const Ut = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], Dt = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function Ge(e) {
  const t = _(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  for (const u of Object.keys(n))
    ["url", "method", "headers", "body"].includes(u) || o("Invalid_request");
  const r = typeof n.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(n.url)?.[1] : void 0;
  (typeof n.url != "string" || r === void 0 || r.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(r)) && o("Invalid_request"), F(n.url) > 2048 && o("Resource_limit");
  const i = n.method === void 0 ? "GET" : String(n.method).toUpperCase();
  Ut.includes(i) || o("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (n.headers !== void 0) {
    (!n.headers || typeof n.headers != "object" || Array.isArray(n.headers)) && o("Invalid_request");
    const u = Object.entries(n.headers);
    u.length > 32 && o("Resource_limit");
    const P = /* @__PURE__ */ new Set();
    for (const [p, I] of u) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(p) || F(p) > 64 || typeof I != "string" || /[\u0000-\u001f\u007f]/.test(I)) && o("Invalid_request"), F(I) > 2048 && o("Resource_limit");
      const q = p.toLowerCase();
      (Dt.has(q) || P.has(q)) && o("Invalid_request"), P.add(q), s[p] = I;
    }
  }
  n.body !== void 0 && (typeof n.body != "string" && o("Invalid_request"), F(n.body) > 24 * 1024 && o("Resource_limit"));
  const a = { url: n.url, method: i, headers: s };
  return typeof n.body == "string" && (a.body = n.body), _(a);
}
function zt(e) {
  const t = _(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  return (typeof n.status != "number" || !Number.isInteger(n.status) || !n.headers || typeof n.headers != "object" || Array.isArray(n.headers) || typeof n.body != "string") && o("Invalid_request"), X({
    status: n.status,
    headers: nt(n.headers),
    body: n.body
  });
}
const ge = /* @__PURE__ */ new Map();
let ce = null;
function Nt(e) {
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
async function $t(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const n = ge.get(t);
  if (!n) return;
  const r = e.type;
  r === "response" && n.onResponse ? await n.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: nt(
      e.headers || {}
    )
  }) : r === "chunk" && n.onChunk ? await n.onChunk(typeof e.chunk == "string" ? e.chunk : "") : r === "done" ? (ge.delete(t), n.onDone && await n.onDone({ truncated: e.truncated === !0 })) : r === "error" && (ge.delete(t), n.onError && await n.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function Ht() {
  if (!ce) {
    const e = Z(
      "network",
      (t) => $t(t)
    );
    ce = e, e.catch(() => {
      ce === e && (ce = null);
    });
  }
  return ce;
}
function Vt(e, t) {
  const n = _(t), r = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((s) => !r.includes(s)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && o("Invalid_request"), (F(n.key) > 64 || F(n.title) > 128) && o("Resource_limit");
  const i = { key: n.key, title: n.title, kind: e };
  return typeof n.width == "number" && (i.width = n.width), typeof n.height == "number" && (i.height = n.height), typeof n.chrome == "string" && (i.chrome = n.chrome), i;
}
async function xe(e, t, n) {
  n !== void 0 && typeof n != "function" && o("Invalid_request");
  const r = Vt(e, t), i = r.key;
  await c((s) => s.registerSurface(r)), n !== void 0 && (await Ue(i, n), Re.set(i, n));
}
function M(e, ...t) {
  const n = _([e, ...t]);
  return c((r) => r.graphSchema(n));
}
const me = /* @__PURE__ */ new Set();
function Ye(e) {
  typeof e != "function" && o("Invalid_request"), (!ae?.grantedCapabilities.includes("graph_read") || !ae.grantedCapabilities.includes("db_query")) && o("Permission_denied"), ue.db.length || Z("db", async (n) => {
    for (const r of [...me])
      me.has(r) && await r(n);
  });
  const t = (n) => e(n);
  return me.add(t), () => {
    me.delete(t);
  };
}
const O = X({
  ready: It,
  get baseInfo() {
    return ae || o("Invalid_request"), ae;
  },
  Editor: X({
    getAllTags: () => M("getAllTags"),
    getAllProperties: () => M("getAllProperties"),
    getTagsByName: (e) => M("getTagsByName", e),
    getTag: (e) => M("getTag", b(e)),
    getTagObjects: (e) => M("getTagObjects", b(e)),
    getProperty: (e) => M("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: n, ...r } = t;
      if (n === void 0)
        return M("createTag", e, r);
      const i = _(n);
      Array.isArray(i) || o("Invalid_request"), i.length > 32 && o("Resource_limit");
      for (const s of i)
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), le(s.name);
      return M("createTagWithProperties", e, r, i);
    },
    upsertProperty(e, t = {}, n = {}) {
      return M("upsertProperty", e, t, n);
    },
    removeProperty: (e) => M("removeProperty", e),
    addBlockTag(e, t) {
      return M("addBlockTag", b(e), b(t));
    },
    removeBlockTag(e, t) {
      return M("removeBlockTag", b(e), b(t));
    },
    addTagProperty(e, t) {
      return M("addTagProperty", b(e), b(t));
    },
    removeTagProperty(e, t) {
      return M("removeTagProperty", b(e), b(t));
    },
    addTagExtends(e, t) {
      return M("addTagExtends", b(e), b(t));
    },
    removeTagExtends(e, t) {
      return M("removeTagExtends", b(e), b(t));
    },
    setPropertyNodeTags(e, t) {
      return M("setPropertyNodeTags", b(e), t);
    },
    addPropertyValueChoices(e, t) {
      return M("addPropertyValueChoices", b(e), t.map(b));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return Z("macro-render", e);
    },
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(e) {
      (e === null || typeof e != "object") && o("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await c((n) => n.setBulletThreading(t));
    },
    insertBatchBlock(e, t, n = {}) {
      const r = b(e), i = vt(t), s = mt(n);
      return c((a) => a.insertBatchBlock(r, i, s));
    },
    prependBlockInPage(e, t, n = {}) {
      const r = b(e), i = K(t), s = Le(n);
      return c(
        (a) => a.insertPageBlock(r, i, "prepend", s)
      );
    },
    appendBlockInPage(e, t, n = {}) {
      const r = b(e), i = K(t), s = Le(n);
      return c(
        (a) => a.insertPageBlock(r, i, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const n = b(e), r = fe(t, !0);
      return c((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const n = b(e), r = fe(t);
      return c((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    createBlock(e, t, n = {}) {
      const r = b(e), i = K(t), s = _(n);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      const { properties: a = {}, ...u } = s, P = fe(a), p = qe(u);
      return c(
        (I) => I.createBlockWithProperties(r, i, p, P)
      );
    },
    getCurrentPageBlocksTree() {
      return c((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return c((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const n = b(e), r = bt(t);
      return c((i) => i.getBlockProperty(n, r));
    },
    getPageProperties(e) {
      const t = b(e);
      return c((n) => n.getPageProperties(t));
    },
    getTodayPage() {
      return c((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && o("Unsupported"), c((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = b(e);
      return c((n) => n.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = b(e);
      return c((n) => n.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = b(e);
      return c((n) => n.removeBlock(t));
    },
    moveBlock(e, t, n = {}) {
      const r = b(e), i = b(t), s = _(n);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([a, u]) => !["before", "children"].includes(a) || typeof u != "boolean"
      ) || s.before && s.children) && o("Invalid_request"), c((a) => a.moveBlock(r, i, s));
    },
    createPage(e, t, n = {}) {
      const r = K(e), i = _(n);
      if (r.trim() || o("Invalid_request"), t !== void 0) {
        const s = _(t);
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Object.keys(s).length && o("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const [s, a] of Object.entries(i))
        s === "customUUID" ? (typeof a != "string" && o("Invalid_request"), qe({ customUUID: a })) : s === "redirect" ? a !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(s) ? o("Unsupported") : o("Invalid_request");
      return c((s) => s.createPage(r, i));
    },
    renamePage(e, t) {
      const n = b(e), r = K(t);
      return r.trim() || o("Invalid_request"), c((i) => i.renamePage(n, r));
    },
    deletePage(e) {
      const t = b(e);
      return c((n) => n.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = b(e);
      return c((n) => n.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = b(e);
      return c((n) => n.getSiblingBlock("next", t));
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
      const n = Ve(t), r = b(e);
      return c(
        (i) => n ? i.getBlockTree(r) : i.getBlock(r)
      );
    },
    getPage(e, t) {
      Ve(t) && o("Unsupported");
      const n = b(e);
      return c((r) => r.getPage(n));
    },
    getBlockProperties(e) {
      const t = b(e);
      return c((n) => n.getBlockProperties(t));
    },
    insertBlock(e, t, n) {
      const r = b(e), i = K(t), s = qe(n);
      return c((a) => a.insertBlock(r, i, s));
    },
    updateBlock(e, t, n = {}) {
      const r = b(e), i = K(t), s = _(n);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      for (const u of Object.keys(s))
        u === "schema" && o("Unsupported"), u !== "properties" && o("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && o("Invalid_request"), Object.keys(a).length > 32 && o("Resource_limit");
      for (const [u, P] of Object.entries(a))
        le(u), P !== null && !["string", "number", "boolean"].includes(typeof P) && o("Unsupported");
      return c(
        (u) => u.updateBlock(
          r,
          i,
          a
        )
      );
    },
    upsertBlockProperty(e, t, n, r) {
      const i = b(e), s = le(t), a = _(n);
      if (a === null && o("Invalid_request"), Array.isArray(a) || r?.reset || r?.entityId) {
        const u = _(r ?? {});
        for (const [P, p] of Object.entries(u))
          (!["reset", "entityId"].includes(P) || typeof p != "boolean") && o("Invalid_request");
        return M(
          "assignProperty",
          i,
          s,
          Array.isArray(a) ? a : [a],
          u.reset ?? !1,
          u.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && o("Unsupported"), wt(r, ["reset", "entityId"], !0), c((u) => u.upsertBlockProperty(i, s, a));
    },
    removeBlockProperty(e, t) {
      const n = b(e), r = le(t);
      return c((i) => i.removeBlockProperty(n, r));
    },
    getPageLinkedReferences(e) {
      const t = b(e);
      return c((n) => n.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return be("block-context-menu", e, t);
    }
  }),
  DB: X({
    onChanged: Ye,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), Ye(({ blocks: n, txData: r, txMeta: i }) => {
        const s = n.find((a) => a.uuid === e);
        if (s) return t(s, r, i);
      });
    },
    q: Fe,
    datascriptQuery: Fe,
    querySimple: Ot
  }),
  state: Rt,
  ui: E,
  useSettingsSchema(e) {
    if (!ie) return Promise.reject(new Y("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((n) => {
      const r = _(n);
      return (!r || typeof r != "object" || Array.isArray(r) || typeof r.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !["boolean", "number", "string", "enum"].includes(String(r.type))) && o("Invalid_request"), r.type === "enum" && !Array.isArray(r.choices) && o("Invalid_request"), r;
    });
    return c((n) => n.useSettingsSchema(t));
  },
  Settings: X({
    async all() {
      const e = await c((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    },
    async get(e) {
      const t = await c((r) => r.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
      const n = t;
      return Object.prototype.hasOwnProperty.call(n, e) ? n[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request");
      const n = _(t);
      return typeof n != "boolean" && typeof n != "number" && typeof n != "string" && o("Unsupported"), c((r) => r.updateSetting(e, n));
    }
  }),
  Network: X({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = Ge(e);
      return zt(await c((n) => n.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const n = Ge(e), r = Nt(t);
      await Ht();
      const i = _(await c((a) => a.networkFetchStream(n)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && o("Invalid_request");
      const s = i.streamId;
      return ge.set(s, r), X({
        streamId: s,
        async cancel() {
          ge.delete(s), await c((a) => a.networkCancelStream(s));
        }
      });
    }
  }),
  UI: X({
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(e) {
      typeof e != "string" && o("Invalid_request"), await c((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, n) {
      const r = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(r)) && o("Invalid_request");
      const i = await c((a) => a.showToast(e, r)), s = _(i);
      return typeof s.key == "string" ? s.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return xe("panel", e, t);
    },
    async setTree(e, t) {
      const n = Pe(e);
      await Ue(n, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && o("Invalid_request"), xe("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && o("Invalid_request"), xe("popup", e, t);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(e, t) {
      (typeof e != "string" || typeof t != "boolean") && o("Invalid_request"), await c((n) => n.setSurfaceVisible(e, t));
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
      await c((n) => n.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const n = Pe(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await c((r) => r.exportSurfacePng(n, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const n = Pe(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await c((r) => r.exportSurfaceSvg(n, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return Z("key", e);
    }
  }),
  App: X({
    navigate(e) {
      return c((t) => t.navigate(We(e)));
    },
    openInSidebar(e) {
      return c((t) => t.openInSidebar(We(e)));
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
      return be("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return be("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return be("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return Z("settings", e);
    },
    onThemeModeChanged(e) {
      return Z("theme", e);
    },
    onGraphChanged(e) {
      return Z("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return Z("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = _(await c((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    }
  }),
  Commands: X({
    registerEditorCommand(e, t) {
      if (!ie) return Promise.reject(new Y("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const n = _(e);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((i) => {
        const s = i.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && o("Invalid_request"), (F(n.key) > 64 || F(n.label) > 128) && o("Resource_limit");
      const r = { key: n.key, label: n.label };
      return c(
        (i) => i.registerEditorCommand(
          r,
          (s) => he(s, async () => {
            const a = await t();
            return _(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: O });
Object.defineProperty(globalThis, "console", {
  value: X({
    log: (...e) => ee("info", e),
    info: (...e) => ee("info", e),
    warn: (...e) => ee("warn", e),
    error: (...e) => ee("error", e),
    debug: (...e) => ee("debug", e)
  })
});
async function st() {
  for (; ; ) {
    for (; se.size; ) await Promise.allSettled([...se]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), se.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function he(e, t) {
  oe && o("Invalid_request"), oe = e;
  try {
    const n = await t();
    return Te && (Te = !1, it()), await st(), n;
  } finally {
    try {
      for (; de.length; ) {
        const n = de.shift();
        await c((r) => r.log(n.level, n.text));
      }
      if (re) {
        const n = re;
        re = 0, await c(
          (r) => r.log("warn", `${n} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      de.length = 0, Se = 0, re = 0, oe = null;
    }
  }
}
async function sn(e) {
  if (ie && o("Invalid_request"), je) return [];
  ie = !0;
  try {
    return await he(e, async () => {
      ae = kt(await c((n) => n.getPluginInfo())), je = !0;
      const t = [];
      for (const n of Oe.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const r = n.callback?.(ae);
            return n.resolve(), r;
          }).then(
            () => n.resolve(),
            (r) => {
              throw n.reject(r), r;
            }
          )
        );
      return await Promise.all(t), await st(), [];
    });
  } catch (t) {
    for (const n of Oe.splice(0))
      n.reject(t);
    throw t;
  } finally {
    ie = !1;
  }
}
const _e = 180, Ke = 540, Lt = 24, Ft = 80, Wt = 1120, Xt = 680, Ze = `[:find ?st ?su ?tt ?tu
  :where
  [?b :block/page ?sp]
  [?b :block/refs ?tp]
  [?sp :block/name ?sn]
  [?tp :block/name ?tn]
  [?sp :block/title ?st]
  [?sp :block/uuid ?su]
  [?tp :block/title ?tt]
  [?tp :block/uuid ?tu]`, Qe = "]", Gt = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/, Yt = "#334155", Je = "#60a5fa", Kt = "#38bdf8", Zt = "#a78bfa", Qt = "#fbbf24", et = "#e2e8f0", Jt = "#94a3b8", tt = "#020617";
function ne(e) {
  return typeof e == "string" ? e : "";
}
function en(e, t = 28) {
  const n = Array.from(e);
  return n.length > t ? `${n.slice(0, t - 1).join("")}…` : e;
}
function tn(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n += 1)
    t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
  return t >>> 0;
}
function nn(e) {
  let t = e || 1;
  return () => (t = Math.imul(t ^ t >>> 15, t | 1), t ^= t + Math.imul(t ^ t >>> 7, t | 61), ((t ^ t >>> 14) >>> 0) / 4294967296);
}
function at(e, t) {
  return e < t ? `${e}->${t}` : `${t}->${e}`;
}
function rn(e, t, n, r) {
  const i = e.length, s = nn(tn(e.join("|"))), a = 130 + Math.sqrt(i) * 18, u = /* @__PURE__ */ new Map(), P = new Float64Array(i), p = new Float64Array(i), I = new Float64Array(i), q = new Float64Array(i);
  e.forEach((R, x) => {
    u.set(R, x);
    const w = Math.PI * 2 * x / Math.max(1, i), S = (s() - 0.5) * 40;
    P[x] = R === r ? 0 : Math.cos(w) * (a + S), p[x] = R === r ? 0 : Math.sin(w) * (a + S);
  });
  const N = i <= 80 ? 120 : 80, U = u.get(r) ?? -1, $ = 135;
  for (let R = 0; R < N; R += 1) {
    const x = 1 - R / N;
    for (let w = 0; w < i; w += 1)
      for (let S = w + 1; S < i; S += 1) {
        let g = P[w] - P[S], k = p[w] - p[S], j = g * g + k * k;
        j < 1 && (g = (s() - 0.5) * 2, k = (s() - 0.5) * 2, j = g * g + k * k + 0.01);
        const T = Math.sqrt(j), D = Math.min(8, 1650 / j) * x, Q = g / T * D, J = k / T * D;
        w !== U && (I[w] += Q, q[w] += J), S !== U && (I[S] -= Q, q[S] -= J);
      }
    for (const w of n) {
      const S = u.get(w.source), g = u.get(w.target);
      if (S === void 0 || g === void 0) continue;
      const k = P[g] - P[S], j = p[g] - p[S], T = Math.max(1, Math.sqrt(k * k + j * j)), D = (T - $) * 0.018 * x, Q = k / T * D, J = j / T * D;
      S !== U && (I[S] += Q, q[S] += J), g !== U && (I[g] -= Q, q[g] -= J);
    }
    for (let w = 0; w < i; w += 1)
      I[w] = (I[w] - P[w] * 6e-3 * x) * 0.78, q[w] = (q[w] - p[w] * 6e-3 * x) * 0.78, w === U ? (P[w] = 0, p[w] = 0, I[w] = 0, q[w] = 0) : (P[w] += Math.max(-18, Math.min(18, I[w])), p[w] += Math.max(-18, Math.min(18, q[w])));
  }
  return e.map((R, x) => ({
    id: R,
    title: R,
    degree: t[R] ?? 0,
    x: P[x],
    y: p[x],
    radius: 5 + Math.min(10, Math.sqrt(t[R] ?? 0) * 2.2)
  }));
}
function on(e, t, n, r, i, s) {
  const a = {}, u = {}, P = /* @__PURE__ */ new Map();
  for (const [g, k, j, T] of e) {
    if (!k || !T || k === T) continue;
    a[k] = g || k, a[T] = j || T;
    const D = at(k, T);
    P.has(D) || (P.set(D, { id: D, source: k, target: T }), u[k] = (u[k] ?? 0) + 1, u[T] = (u[T] ?? 0) + 1);
  }
  t && !a[t] && (a[t] = n, u[t] = u[t] ?? 0);
  const p = [...P.values()], I = /* @__PURE__ */ new Map();
  for (const g of p)
    I.has(g.source) || I.set(g.source, []), I.has(g.target) || I.set(g.target, []), I.get(g.source).push(g.target), I.get(g.target).push(g.source);
  let q = /* @__PURE__ */ new Set();
  if (r === "local") {
    q.add(t);
    let g = [t];
    for (let k = 0; k < i; k += 1) {
      const j = [];
      for (const T of g)
        for (const D of I.get(T) ?? [])
          q.has(D) || (q.add(D), j.push(D));
      g = j;
    }
  } else
    for (const g of Object.keys(a)) q.add(g);
  const N = s.trim().toLowerCase();
  if (N) {
    const g = /* @__PURE__ */ new Set();
    for (const k of q)
      if ((a[k] ?? "").toLowerCase().includes(N)) {
        g.add(k);
        for (const j of I.get(k) ?? []) g.add(j);
      }
    q = g;
  }
  const U = q.size;
  let $ = [...q];
  $.length > _e && ($.sort((g, k) => g === t ? -1 : k === t ? 1 : (u[k] ?? 0) - (u[g] ?? 0) || (a[g] ?? "").localeCompare(a[k] ?? "")), $ = $.slice(0, _e));
  const R = new Set($);
  let x = p.filter((g) => R.has(g.source) && R.has(g.target));
  const w = x.length;
  if (x.length > Ke) {
    const g = /* @__PURE__ */ new Map();
    x.forEach((k, j) => {
      g.set(k.id, (u[k.source] ?? 0) + (u[k.target] ?? 0) - j * 1e-4);
    }), x.sort((k, j) => (g.get(j.id) ?? 0) - (g.get(k.id) ?? 0)), x = x.slice(0, Ke);
  }
  const S = rn($, u, x, t);
  for (const g of S) g.title = a[g.id] ?? g.id;
  return {
    nodes: S,
    edges: x,
    centerId: t,
    totalNodes: U,
    totalEdges: w,
    truncated: U > S.length || w > x.length,
    mode: r,
    depth: i,
    query: s
  };
}
O.ready(async () => {
  const e = O.state(null), t = O.state(!1), n = O.state(""), r = O.state("local"), i = O.state(1), s = O.state(""), a = O.state(null), u = O.state(1), P = O.state(0), p = { offsetX: 180, offsetY: 80, scale: 1 }, I = { width: Wt, height: Xt };
  let q = null;
  async function N() {
    try {
      const l = (await O.App.getHostInfo())?.viewport;
      typeof l?.width == "number" && l.width > 0 && (I.width = l.width), typeof l?.height == "number" && l.height > 0 && (I.height = l.height);
    } catch {
    }
  }
  function U(f) {
    return (Array.isArray(f) ? f : []).filter(
      (l) => Array.isArray(l) && l.length >= 4 && l.every((y) => typeof y == "string")
    );
  }
  function $(f, l) {
    const y = [...new Set(f.filter((m) => Gt.test(m)))];
    if (!y.length) return null;
    const d = y.map((m) => `#uuid "${m}"`).join(" ");
    return `${Ze}
      [(ground #{${d}}) ?ids]
      ${l === "both" ? `[(contains? ?ids ?su)]
        [(contains? ?ids ?tu)]` : `(or-join [?su ?tu ?ids]
        [(contains? ?ids ?su)]
        [(contains? ?ids ?tu)])`}${Qe}`;
  }
  async function R(f) {
    return U(await O.DB.q(f));
  }
  async function x(f, l) {
    const y = $(f, l);
    return y ? R(y) : [];
  }
  function w(...f) {
    const l = /* @__PURE__ */ new Set(), y = [];
    for (const d of f)
      for (const h of d) {
        const m = at(h[1], h[3]);
        l.has(m) || (l.add(m), y.push(h));
      }
    return y;
  }
  function S(f, l) {
    const y = /* @__PURE__ */ new Map();
    for (const d of f)
      d[1] === l && d[3] !== l ? y.set(d[3], d[2] || d[3]) : d[3] === l && d[1] !== l && y.set(d[1], d[0] || d[1]);
    return [...y.entries()].map(([d, h]) => ({ id: d, title: h })).sort((d, h) => d.title.localeCompare(h.title) || d.id.localeCompare(h.id));
  }
  function g(f, l, y) {
    const d = /* @__PURE__ */ new Map();
    for (const h of f)
      d.set(h[1], (d.get(h[1]) ?? 0) + 1), d.set(h[3], (d.get(h[3]) ?? 0) + 1);
    return [...d.keys()].sort((h, m) => h === l ? -1 : m === l ? 1 : (d.get(m) ?? 0) - (d.get(h) ?? 0) || (y.get(h) ?? h).localeCompare(y.get(m) ?? m) || h.localeCompare(m));
  }
  async function k(f, l) {
    const y = await x([f], "either");
    if (!y.length) return y;
    const d = S(y, f), h = [f, ...d.slice(0, _e - 1).map((B) => B.id)], m = await x(h, "both");
    if (l === 1) return w(y, m);
    const H = [f, ...d.slice(0, Ft).map((B) => B.id)], W = await x(H, "either"), z = /* @__PURE__ */ new Map();
    for (const B of W)
      z.set(B[1], B[0] || B[1]), z.set(B[3], B[2] || B[3]);
    const G = g(W, f, z).slice(0, _e), pe = await x(G, "both");
    return w(y, W, pe);
  }
  async function j() {
    if (!t.value) {
      t.value = !0, n.value = "";
      try {
        let f = await O.Editor.getCurrentPage();
        const l = f?.page?.id;
        l != null && (f = await O.Editor.getPage(l));
        const y = ne(f?.uuid) || ne(f?.name) || ne(f?.title), d = ne(f?.title) || ne(f?.originalName) || ne(f?.name) || "Current page", h = r.value === "global" ? await R(`${Ze}${Qe}`) : await k(y, i.value), m = y || h[0]?.[1] || "";
        e.value = on(h, m, d, r.value, i.value, s.value), await N(), T(!1);
      } catch (f) {
        n.value = f instanceof Error ? f.message : String(f);
      } finally {
        t.value = !1;
      }
    }
  }
  function T(f = !0) {
    const l = e.value;
    if (!l || l.nodes.length === 0) return;
    let y = 1 / 0, d = -1 / 0, h = 1 / 0, m = -1 / 0;
    for (const G of l.nodes)
      y = Math.min(y, G.x), d = Math.max(d, G.x), h = Math.min(h, G.y), m = Math.max(m, G.y);
    const H = Math.max(120, d - y + 180), W = Math.max(120, m - h + 140), z = Math.max(0.25, Math.min(1.8, Math.min(I.width / H, I.height / W)));
    p.scale = z, p.offsetX = 70 + (I.width - H * z) / 2 - y * z, p.offsetY = 70 + (I.height - W * z) / 2 - h * z, u.value = p.scale >= 1.15 ? 2 : p.scale >= 0.7 ? 1 : 0, f && (P.value += 1);
  }
  function D(f, l) {
    const y = e.value;
    if (!y) return null;
    let d = null, h = 1 / 0;
    for (const m of y.nodes) {
      const H = Math.hypot(m.x - f, m.y - l), W = Math.max(12, m.radius + 5);
      H <= W && H < h && (d = m, h = H);
    }
    return d;
  }
  function Q(f) {
    const l = f;
    if (!l || typeof l.x != "number" || typeof l.y != "number") return;
    const y = D(l.x, l.y);
    if (l.type === "down") {
      q = { x: l.x, y: l.y, id: y?.id ?? null };
      return;
    }
    if (l.type === "move") {
      const d = y?.id ?? null;
      a.value !== d && (a.value = d);
      return;
    }
    if (l.type === "up" && q) {
      const d = Math.hypot(l.x - q.x, l.y - q.y), h = y?.id ?? null, m = q.id;
      q = null, d < 7 && h && h === m && O.UI.setPopupVisible("main", !1).then(
        () => O.App.navigate({ kind: "page", uuid: h })
      );
    }
  }
  function J(f) {
    const l = f;
    if (!l || typeof l.deltaY != "number") return;
    const y = p.scale, d = Math.min(3.2, Math.max(0.25, y * Math.exp(l.deltaY * 15e-4)));
    if (Math.abs(d - y) < 1e-4) return;
    const h = typeof l.x == "number" ? l.x : 0, m = typeof l.y == "number" ? l.y : 0, H = p.offsetX + h * y, W = p.offsetY + m * y;
    p.scale = d, p.offsetX = H - h * d, p.offsetY = W - m * d;
    const z = d >= 1.15 ? 2 : d >= 0.7 ? 1 : 0;
    u.value !== z ? u.value = z : P.value += 1;
  }
  await O.UI.popup({ key: "main", title: "Graph View", width: 1, height: 1, chrome: "frameless" }, () => {
    P.value;
    const f = e.value, l = [], y = /* @__PURE__ */ new Map();
    if (f) {
      for (const v of f.edges)
        y.has(v.source) || y.set(v.source, /* @__PURE__ */ new Set()), y.has(v.target) || y.set(v.target, /* @__PURE__ */ new Set()), y.get(v.source).add(v.target), y.get(v.target).add(v.source);
      const h = new Map(f.nodes.map((v) => [v.id, v])), m = [], H = [];
      let W = 0;
      const z = (v, V, L, te) => {
        v.length && (l.push(E.path({
          key: `${te}-batch-${W}`,
          x: 0,
          y: 0,
          commands: [...v],
          stroke: V,
          strokeWidth: L
        })), v.length = 0, W += 1);
      }, G = () => z(m, Yt, 1, "edge"), pe = () => z(H, Je, 2, "active-edge"), B = a.value, De = B ? y.get(B) ?? /* @__PURE__ */ new Set() : /* @__PURE__ */ new Set(), ct = u.value >= 2;
      for (const v of f.edges) {
        const V = h.get(v.source), L = h.get(v.target);
        if (!V || !L) continue;
        B !== null && (v.source === B || v.target === B) ? (H.push(
          { type: "move", x: V.x, y: V.y },
          { type: "line", x: L.x, y: L.y }
        ), H.length >= 240 && pe()) : (m.push(
          { type: "move", x: V.x, y: V.y },
          { type: "line", x: L.x, y: L.y }
        ), m.length >= 240 && G());
      }
      G(), pe();
      const lt = De.size <= Lt;
      for (const v of f.nodes) {
        const V = v.id === f.centerId, L = v.id === B, te = B !== null && De.has(v.id), ut = B !== null && !L && !te, ft = ct || V || L || te && lt || v.degree >= 5, dt = V ? Qt : L ? Je : te ? Zt : Kt, yt = ut ? "#475569" : et, Ae = Math.max(2, Math.round(v.radius * 2));
        if (l.push(E.positioned({
          key: `node-${v.id}`,
          x: v.x - Ae / 2,
          y: v.y - Ae / 2,
          child: E.circle({
            diameter: Ae,
            fill: dt,
            stroke: L ? "#f8fafc" : "#0f172a",
            strokeWidth: L ? 2 : 1
          })
        })), ft) {
          const ze = en(v.title), Ne = Math.max(24, Array.from(ze).length * 7), $e = f.nodes.find((ht) => ht.id === f.centerId), gt = $e ? v.x < $e.x : !1;
          l.push(E.positioned({
            key: `label-${v.id}`,
            x: V ? v.x - Ne / 2 : gt ? v.x - v.radius - 8 - Ne : v.x + v.radius + 8,
            y: V ? v.y + v.radius + 8 : v.y - 9,
            child: E.text({ content: ze, size: V ? 14 : 12, weight: V || L ? 700 : 500, color: yt, lineHeight: 16 })
          }));
        }
      }
    }
    const d = E.column({ gap: 8, padding: 12, background: "#020617" }, [
      E.row({ gap: 8, cross: "center", flexWrap: !0 }, [
        E.text({ content: "Graph View", size: 18, weight: 700, color: et, lineHeight: 24 }),
        E.button({
          label: r.value === "local" ? "Neighborhood" : "Global ranked",
          variant: "outline",
          onPress: () => {
            r.value = r.value === "local" ? "global" : "local", j();
          }
        }),
        E.button({
          label: `Depth ${i.value}`,
          variant: "outline",
          onPress: () => {
            i.value = i.value === 1 ? 2 : 1, r.value === "local" && j();
          }
        }),
        E.input({
          value: s.value,
          placeholder: "Filter titles…",
          onChange: (h) => {
            s.value = String(h?.value ?? "");
          },
          onSubmit: () => void j()
        }),
        E.button({ label: t.value ? "Loading…" : "Apply", variant: "primary", onPress: () => void j() }),
        E.button({ label: "Fit", variant: "outline", onPress: () => void N().then(() => T()) }),
        E.button({ label: "Close", variant: "outline", onPress: () => void O.UI.setPopupVisible("main", !1) })
      ]),
      E.text({
        content: n.value || (f ? `${f.nodes.length}/${f.totalNodes} nodes · ${f.edges.length}/${f.totalEdges} links${f.truncated ? " · ranked cap applied" : ""} · click a node to open it` : t.value ? "Loading graph relationships…" : "Open from a page to explore its local graph."),
        size: 12,
        color: n.value ? "#fca5a5" : Jt,
        lineHeight: 16
      })
    ]);
    return !f || f.nodes.length === 0 ? E.overlay([
      E.column({ background: tt, heightViewport: 1 }, []),
      E.align({ alignment: "top-leading", child: d })
    ]) : E.overlay([
      E.canvas({
        children: l,
        background: tt,
        offsetX: p.offsetX,
        offsetY: p.offsetY,
        scale: p.scale,
        panEnabled: !0,
        onPointer: Q,
        onWheel: J,
        onViewport: (h) => {
          const m = h;
          !m || typeof m.offsetX != "number" || (p.offsetX = m.offsetX, p.offsetY = m.offsetY ?? p.offsetY, p.scale = m.scale ?? p.scale);
        }
      }),
      E.align({ alignment: "top-leading", child: d })
    ]);
  });
  async function Ie() {
    await O.UI.setPopupVisible("main", !0), await j();
  }
  await O.App.registerToolbarItem(
    { key: "graph-view", label: "Open graph view", icon: "hierarchy" },
    Ie
  ), await O.App.registerShortcut(
    { key: "graph-view-open", label: "Open graph view", binding: "ctrl+alt+g" },
    Ie
  ), await O.App.registerCommandPalette(
    { key: "graph-view-palette", label: "Graph View: open graph explorer" },
    Ie
  ), O.App.onGraphChanged(() => {
    e.value && j();
  });
});
export {
  sn as run
};
