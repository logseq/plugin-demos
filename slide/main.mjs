const Pe = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class z extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const Fe = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function o(e) {
  throw new z(e);
}
function B(e) {
  let t = 0;
  for (const n of e) {
    const r = n.codePointAt(0);
    r >= 55296 && r <= 57343 && o("Invalid_request"), t += r < 128 ? 1 : r < 2048 ? 2 : r < 65536 ? 3 : 4;
  }
  return t;
}
function y(e) {
  let t = 0, n = 0;
  const r = /* @__PURE__ */ new Set();
  function i(a) {
    const d = B(a);
    return n += d, (d > 32768 || n > 65536) && o("Resource_limit"), a;
  }
  function s(a, d) {
    if ((++t > 4096 || d > 16 || (n += 16) > 65536) && o("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return i(a);
    if (typeof a == "number")
      return Number.isFinite(a) || o("Invalid_request"), a;
    (typeof a != "object" || r.has(a)) && o("Invalid_request");
    const _ = Array.isArray(a), m = Object.getPrototypeOf(a);
    (_ ? m !== Array.prototype : m !== Object.prototype && m !== null) && o("Invalid_request"), r.add(a);
    try {
      const v = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(v).some((j) => typeof j != "string") && o("Invalid_request"), _)
        return a.length > 4096 && o("Resource_limit"), Object.keys(v).length !== a.length + 1 && o("Invalid_request"), Array.from({ length: a.length }, (j, C) => {
          const I = v[String(C)];
          return (!I || !("value" in I)) && o("Invalid_request"), s(I.value, d + 1);
        });
      const x = /* @__PURE__ */ Object.create(null);
      for (const j of Object.keys(v)) {
        const C = v[j];
        "value" in C || o("Invalid_request"), C.value !== void 0 && (x[i(j)] = s(C.value, d + 1));
      }
      return x;
    } finally {
      r.delete(a);
    }
  }
  return s(e, 0);
}
function g(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && o("Invalid_request"), e;
  if (typeof e == "string")
    return y(e), e.length || o("Invalid_request"), e;
  const t = y(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && o("Invalid_request"), { uuid: t.uuid };
}
function qe(e) {
  if (e === void 0) return !1;
  const t = y(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function Ze(e) {
  typeof e != "string" && o("Invalid_request"), y(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || o("Invalid_request"), t;
}
function E(e) {
  return new Proxy(Object.freeze(e), {
    get(t, n, r) {
      if (n !== "then")
        return typeof n == "string" && !Object.prototype.hasOwnProperty.call(t, n) && o("Unsupported"), Reflect.get(t, n, r);
    }
  });
}
function $e(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function fe(e) {
  const t = y(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    ["properties", "schema"].includes(n) && o("Unsupported"), n === "customUUID" ? (typeof r != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      r
    )) && o("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(n) || typeof r != "boolean") && o("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && o("Invalid_request"), t;
}
function te(e, t = !1) {
  const n = y(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  const r = Object.entries(n);
  r.length > 32 && o("Resource_limit");
  for (const [i, s] of r)
    J(i), s === null ? t || o("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && o("Unsupported");
  return Object.fromEntries(r);
}
function Ge(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    (n === "uuid" || n === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof r != "boolean") && o("Invalid_request"), n === "keepUUID" && r && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function Xe(e) {
  const t = y(e);
  let n = 0, r = 0;
  const i = (s) => {
    ++n > 32 && o("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
    for (const d of Object.keys(s))
      (d === "uuid" || d === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(d) || o("Invalid_request");
    typeof s.content != "string" && o("Invalid_request");
    const a = te(
      "properties" in s ? s.properties : {}
    );
    return r += Object.keys(a).length, r > 32 && o("Resource_limit"), "children" in s && !Array.isArray(s.children) && o("Invalid_request"), {
      content: R(s.content),
      properties: a,
      children: Array.isArray(s.children) ? s.children.map(i) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(i);
}
function Se(e) {
  const t = y(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "properties")) && o("Invalid_request"), te("properties" in t ? t.properties : {});
}
function J(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && o("Invalid_request"), B(e) > 64 && o("Resource_limit"), e;
}
function R(e) {
  return typeof e != "string" && o("Invalid_request"), y(e);
}
function Qe(e, t, n = !1) {
  if (e === void 0) return;
  const r = y(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  for (const [i, s] of Object.entries(r))
    t.includes(i) || o("Invalid_request"), n && typeof s != "boolean" && o("Invalid_request"), (!n || s !== !1) && o("Unsupported");
}
function Ye(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > Pe.length || t.some((n) => !Pe.includes(n)) || new Set(t).size !== t.length) && o("Invalid_request"), E({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let L = null, F = null, ye = !1, W = !1;
const K = /* @__PURE__ */ new Set(), pe = [], ne = [];
let he = 0;
function we(e) {
  return K.add(e), Promise.prototype.then.call(
    e,
    () => K.delete(e),
    () => K.delete(e)
  ), e;
}
class Je extends Promise {
  then(t, n) {
    return we(super.then(t, n));
  }
}
function u(e) {
  if (!L) return Promise.reject(new z("Invalid_request"));
  const t = e(L).catch((n) => {
    throw typeof n == "string" && Fe.has(n) ? new z(n) : n;
  });
  return we(t);
}
function et(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new z("Unsupported")) : ye ? e === void 0 ? Promise.resolve() : Promise.reject(new z("Unsupported")) : new Je(
    (t, n) => pe.push({ callback: e, resolve: t, reject: n })
  );
}
const tt = 32, nt = 8192, rt = 2048;
let V = 0;
function it(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(y(e));
  } catch (t) {
    if (t instanceof z) return `<${t.code}>`;
    throw t;
  }
}
function ot(e, t) {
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
function N(e, t) {
  if (ne.length >= tt) {
    V++;
    return;
  }
  const n = ot(
    t.map(it).join(" "),
    rt
  ), r = B(n);
  if (he + r > nt) {
    V++;
    return;
  }
  he += r, ne.push({ level: e, text: n });
}
function xe(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const n = y({ query: e, inputs: t });
  return u(
    (r) => r.datascriptQuery(n.query, n.inputs)
  );
}
function st(e) {
  const t = y(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const n of Object.keys(t)) n !== "text" && o("Unsupported");
  return u((n) => n.querySimple(t));
}
const _e = /* @__PURE__ */ new Map(), ue = /* @__PURE__ */ new Map(), ce = /* @__PURE__ */ new Map();
function at(e) {
  let t = "";
  for (const n of e) t += `${n.length}:${n}`;
  return t;
}
function ct(e) {
  return u(
    (t) => t.allocateCallback(
      (n, r) => oe(n, async () => (await e(r ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function lt(e, t, n) {
  const r = at(e);
  n.set(r, t);
  let i = ue.get(r);
  return i || (i = ct((s) => {
    const a = _e.get(r);
    if (a) return a(s);
  }), ue.set(r, i)), i;
}
function Ue(e) {
  _e.delete(e);
  const t = ue.get(e);
  return t ? (ue.delete(e), t) : null;
}
function ze(e) {
  e.length !== 0 && Promise.all(e).then((t) => u((n) => n.releaseCallbacks(t))).catch(
    (t) => N("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function ut(e, t) {
  const n = ce.get(e), r = [];
  for (const i of t.keys())
    if (!n || !n.has(i)) {
      const s = Ue(i);
      s && r.push(s);
    }
  ze(r);
}
function ft(e, t) {
  const n = [];
  for (const r of [...ce.get(e) ?? []])
    if (!t.has(r)) {
      const i = Ue(r);
      i && n.push(i);
    }
  for (const [r, i] of t) _e.set(r, i);
  t.size === 0 ? ce.delete(e) : ce.set(e, new Set(t.keys())), ze(n);
}
async function le(e, t, n, r) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && re.has(e))
    return await le(e.value, t, n, r);
  if (typeof e == "function")
    return { slot: await lt(n, e, r) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return B(e) > 65536 && o("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || o("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && o("Resource_limit");
    const i = [];
    for (let s = 0; s < e.length; s++)
      i.push(await le(e[s], t + 1, [...n, String(s)], r));
    return i;
  }
  if (typeof e == "object") {
    const i = Object.getPrototypeOf(e);
    i !== Object.prototype && i !== null && o("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e)) {
      B(a) > 128 && o("Resource_limit");
      const d = e[a];
      d !== void 0 && (s[a] = await le(d, t + 1, [...n, a], r));
    }
    return s;
  }
  o("Invalid_request");
}
const Ie = /* @__PURE__ */ new Map();
let me = !1, be = !1, ve = !1;
function Re() {
  if (Ie.size !== 0) {
    if (!L) {
      ve = !0;
      return;
    }
    be = !0, !me && (me = !0, we(Promise.resolve().then(dt)));
  }
}
async function Ae(e, t) {
  const n = /* @__PURE__ */ new Map();
  try {
    const r = await le(await t(), 0, [e], n);
    await u((i) => i.setUiTree(e, r)), ft(e, n);
  } catch (r) {
    throw ut(e, n), r;
  }
}
async function dt() {
  for (; be; ) {
    be = !1;
    for (const [e, t] of Ie)
      try {
        await Ae(e, t);
      } catch (n) {
        N("error", [n instanceof Error ? n : String(n)]);
      }
  }
  me = !1;
}
const re = /* @__PURE__ */ new WeakSet();
function gt(e) {
  let t = e;
  const n = {
    get value() {
      return t;
    },
    set value(r) {
      Object.is(r, t) || (t = r, Re());
    }
  };
  return re.add(n), n;
}
function de(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), B(e) > 64 && o("Resource_limit"), e;
}
function A(e, t) {
  for (const n of Object.keys(e))
    t.includes(n) || o("Invalid_request");
}
function p(e, t) {
  return Object.freeze({ type: e, ...t });
}
const f = E({
  text(e) {
    return typeof e == "string" ? p("text", { content: e }) : (A(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), p("text", e));
  },
  button(e) {
    return A(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && o("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && o("Invalid_request"), p("button", e);
  },
  input(e) {
    return A(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && o("Invalid_request"), p("text-input", e);
  },
  checkbox(e) {
    return A(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && o("Invalid_request"), p("checkbox", e);
  },
  link(e) {
    return A(e, ["label", "url"]), p("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? p("column", { children: e }) : (A(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), p("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? p("row", { children: e }) : (A(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !re.has(e.flexWrap) && o("Invalid_request"), p("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return p("grid", { columns: 1, children: e });
    A(e, ["columns", "gap", "padding", "children"]);
    const n = e.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && re.has(n)) && o("Invalid_request"), p("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return A(e, ["diameter", "fill", "stroke", "strokeWidth"]), p("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return A(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && o("Invalid_request"), p("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? p("overlay", { children: e }) : (A(e, ["alignment", "children"]), p("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return A(e, ["alignment", "child"]), p("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return A(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && o("Invalid_request"), p("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && re.has(t)) && o("Invalid_request"), p("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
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
    return Array.isArray(e) ? p("canvas", { children: e }) : (A(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && o("Invalid_request"), p("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return A(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && o("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return A(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return A(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), p("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return A(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && o("Invalid_request"), p("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return A(e, ["tex", "display", "color", "fontSize"]), p("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? p("rich-text", { runs: e }) : (A(e, ["runs"]), p("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return A(e, ["key", "group", "child"]), p("drop-target", e);
  },
  dragSource(e) {
    A(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && o("Invalid_request");
    return p("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return A(e, ["uuid", "editable"]), p("block", e);
  }
});
function se(e, t, n) {
  if (!W) return Promise.reject(new z("Unsupported"));
  typeof n != "function" && o("Invalid_request");
  const r = y(t);
  (!r || typeof r.key != "string" || typeof r.label != "string" || !r.key.length || !r.label.length || r.key.length > 64 || r.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(r.key)) && o("Invalid_request"), e === "shortcut" && typeof r.binding != "string" && o("Invalid_request");
  const i = {
    kind: e,
    key: r.key,
    label: r.label
  };
  return typeof r.icon == "string" && (i.icon = r.icon), typeof r.text == "string" && r.text.length > 0 && r.text.length <= 8 && (i.text = r.text), r.flip === !0 && (i.flip = !0), typeof r.binding == "string" && (i.binding = r.binding), u(
    (s) => s.registerChrome(
      y(i),
      (a, d) => oe(a, async () => (await n(d), []))
    )
  );
}
function je(e) {
  const t = y(e);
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
const ee = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, Oe = {
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function D(e, t) {
  return typeof t != "function" && o("Invalid_request"), ee[e].push(t), Oe[e] ? Promise.resolve() : u(
    (n) => n.subscribeEvent(
      e,
      (r, i) => oe(r, async () => {
        const s = y(i);
        for (const a of ee[e]) await a(s);
        return [];
      })
    )
  ).then(
    () => {
      Oe[e] = !0;
    },
    (n) => {
      const r = ee[e].indexOf(t);
      throw r >= 0 && ee[e].splice(r, 1), n;
    }
  );
}
const yt = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], pt = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function Be(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  for (const d of Object.keys(n))
    ["url", "method", "headers", "body"].includes(d) || o("Invalid_request");
  const r = typeof n.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(n.url)?.[1] : void 0;
  (typeof n.url != "string" || r === void 0 || r.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(r)) && o("Invalid_request"), B(n.url) > 2048 && o("Resource_limit");
  const i = n.method === void 0 ? "GET" : String(n.method).toUpperCase();
  yt.includes(i) || o("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (n.headers !== void 0) {
    (!n.headers || typeof n.headers != "object" || Array.isArray(n.headers)) && o("Invalid_request");
    const d = Object.entries(n.headers);
    d.length > 32 && o("Resource_limit");
    const _ = /* @__PURE__ */ new Set();
    for (const [m, v] of d) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(m) || B(m) > 64 || typeof v != "string" || /[\u0000-\u001f\u007f]/.test(v)) && o("Invalid_request"), B(v) > 2048 && o("Resource_limit");
      const x = m.toLowerCase();
      (pt.has(x) || _.has(x)) && o("Invalid_request"), _.add(x), s[m] = v;
    }
  }
  n.body !== void 0 && (typeof n.body != "string" && o("Invalid_request"), B(n.body) > 24 * 1024 && o("Resource_limit"));
  const a = { url: n.url, method: i, headers: s };
  return typeof n.body == "string" && (a.body = n.body), y(a);
}
function ht(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  return (typeof n.status != "number" || !Number.isInteger(n.status) || !n.headers || typeof n.headers != "object" || Array.isArray(n.headers) || typeof n.body != "string") && o("Invalid_request"), E({
    status: n.status,
    headers: $e(n.headers),
    body: n.body
  });
}
const ie = /* @__PURE__ */ new Map();
let Y = null;
function mt(e) {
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
async function bt(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const n = ie.get(t);
  if (!n) return;
  const r = e.type;
  r === "response" && n.onResponse ? await n.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: $e(
      e.headers || {}
    )
  }) : r === "chunk" && n.onChunk ? await n.onChunk(typeof e.chunk == "string" ? e.chunk : "") : r === "done" ? (ie.delete(t), n.onDone && await n.onDone({ truncated: e.truncated === !0 })) : r === "error" && (ie.delete(t), n.onError && await n.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function vt() {
  if (!Y) {
    const e = D(
      "network",
      (t) => bt(t)
    );
    Y = e, e.catch(() => {
      Y === e && (Y = null);
    });
  }
  return Y;
}
function kt(e, t) {
  const n = y(t), r = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((s) => !r.includes(s)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && o("Invalid_request"), (B(n.key) > 64 || B(n.title) > 128) && o("Resource_limit");
  const i = { key: n.key, title: n.title, kind: e };
  return typeof n.width == "number" && (i.width = n.width), typeof n.height == "number" && (i.height = n.height), typeof n.chrome == "string" && (i.chrome = n.chrome), i;
}
async function ge(e, t, n) {
  n !== void 0 && typeof n != "function" && o("Invalid_request");
  const r = kt(e, t), i = r.key;
  await u((s) => s.registerSurface(r)), n !== void 0 && (await Ae(i, n), Ie.set(i, n));
}
function S(e, ...t) {
  const n = y([e, ...t]);
  return u((r) => r.graphSchema(n));
}
const ae = /* @__PURE__ */ new Set();
function Ce(e) {
  typeof e != "function" && o("Invalid_request"), (!F?.grantedCapabilities.includes("graph_read") || !F.grantedCapabilities.includes("db_query")) && o("Permission_denied"), ee.db.length || D("db", async (n) => {
    for (const r of [...ae])
      ae.has(r) && await r(n);
  });
  const t = (n) => e(n);
  return ae.add(t), () => {
    ae.delete(t);
  };
}
const h = E({
  ready: et,
  get baseInfo() {
    return F || o("Invalid_request"), F;
  },
  Editor: E({
    getAllTags: () => S("getAllTags"),
    getAllProperties: () => S("getAllProperties"),
    getTagsByName: (e) => S("getTagsByName", e),
    getTag: (e) => S("getTag", g(e)),
    getTagObjects: (e) => S("getTagObjects", g(e)),
    getProperty: (e) => S("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: n, ...r } = t;
      if (n === void 0)
        return S("createTag", e, r);
      const i = y(n);
      Array.isArray(i) || o("Invalid_request"), i.length > 32 && o("Resource_limit");
      for (const s of i)
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), J(s.name);
      return S("createTagWithProperties", e, r, i);
    },
    upsertProperty(e, t = {}, n = {}) {
      return S("upsertProperty", e, t, n);
    },
    removeProperty: (e) => S("removeProperty", e),
    addBlockTag(e, t) {
      return S("addBlockTag", g(e), g(t));
    },
    removeBlockTag(e, t) {
      return S("removeBlockTag", g(e), g(t));
    },
    addTagProperty(e, t) {
      return S("addTagProperty", g(e), g(t));
    },
    removeTagProperty(e, t) {
      return S("removeTagProperty", g(e), g(t));
    },
    addTagExtends(e, t) {
      return S("addTagExtends", g(e), g(t));
    },
    removeTagExtends(e, t) {
      return S("removeTagExtends", g(e), g(t));
    },
    setPropertyNodeTags(e, t) {
      return S("setPropertyNodeTags", g(e), t);
    },
    addPropertyValueChoices(e, t) {
      return S("addPropertyValueChoices", g(e), t.map(g));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return D("macro-render", e);
    },
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(e) {
      (e === null || typeof e != "object") && o("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await u((n) => n.setBulletThreading(t));
    },
    insertBatchBlock(e, t, n = {}) {
      const r = g(e), i = Xe(t), s = Ge(n);
      return u((a) => a.insertBatchBlock(r, i, s));
    },
    prependBlockInPage(e, t, n = {}) {
      const r = g(e), i = R(t), s = Se(n);
      return u(
        (a) => a.insertPageBlock(r, i, "prepend", s)
      );
    },
    appendBlockInPage(e, t, n = {}) {
      const r = g(e), i = R(t), s = Se(n);
      return u(
        (a) => a.insertPageBlock(r, i, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const n = g(e), r = te(t, !0);
      return u((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const n = g(e), r = te(t);
      return u((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    createBlock(e, t, n = {}) {
      const r = g(e), i = R(t), s = y(n);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      const { properties: a = {}, ...d } = s, _ = te(a), m = fe(d);
      return u(
        (v) => v.createBlockWithProperties(r, i, m, _)
      );
    },
    getCurrentPageBlocksTree() {
      return u((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return u((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const n = g(e), r = Ze(t);
      return u((i) => i.getBlockProperty(n, r));
    },
    getPageProperties(e) {
      const t = g(e);
      return u((n) => n.getPageProperties(t));
    },
    getTodayPage() {
      return u((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && o("Unsupported"), u((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = g(e);
      return u((n) => n.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = g(e);
      return u((n) => n.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = g(e);
      return u((n) => n.removeBlock(t));
    },
    moveBlock(e, t, n = {}) {
      const r = g(e), i = g(t), s = y(n);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([a, d]) => !["before", "children"].includes(a) || typeof d != "boolean"
      ) || s.before && s.children) && o("Invalid_request"), u((a) => a.moveBlock(r, i, s));
    },
    createPage(e, t, n = {}) {
      const r = R(e), i = y(n);
      if (r.trim() || o("Invalid_request"), t !== void 0) {
        const s = y(t);
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Object.keys(s).length && o("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const [s, a] of Object.entries(i))
        s === "customUUID" ? (typeof a != "string" && o("Invalid_request"), fe({ customUUID: a })) : s === "redirect" ? a !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(s) ? o("Unsupported") : o("Invalid_request");
      return u((s) => s.createPage(r, i));
    },
    renamePage(e, t) {
      const n = g(e), r = R(t);
      return r.trim() || o("Invalid_request"), u((i) => i.renamePage(n, r));
    },
    deletePage(e) {
      const t = g(e);
      return u((n) => n.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = g(e);
      return u((n) => n.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = g(e);
      return u((n) => n.getSiblingBlock("next", t));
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
      const n = qe(t), r = g(e);
      return u(
        (i) => n ? i.getBlockTree(r) : i.getBlock(r)
      );
    },
    getPage(e, t) {
      qe(t) && o("Unsupported");
      const n = g(e);
      return u((r) => r.getPage(n));
    },
    getBlockProperties(e) {
      const t = g(e);
      return u((n) => n.getBlockProperties(t));
    },
    insertBlock(e, t, n) {
      const r = g(e), i = R(t), s = fe(n);
      return u((a) => a.insertBlock(r, i, s));
    },
    updateBlock(e, t, n = {}) {
      const r = g(e), i = R(t), s = y(n);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      for (const d of Object.keys(s))
        d === "schema" && o("Unsupported"), d !== "properties" && o("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && o("Invalid_request"), Object.keys(a).length > 32 && o("Resource_limit");
      for (const [d, _] of Object.entries(a))
        J(d), _ !== null && !["string", "number", "boolean"].includes(typeof _) && o("Unsupported");
      return u(
        (d) => d.updateBlock(
          r,
          i,
          a
        )
      );
    },
    upsertBlockProperty(e, t, n, r) {
      const i = g(e), s = J(t), a = y(n);
      if (a === null && o("Invalid_request"), Array.isArray(a) || r?.reset || r?.entityId) {
        const d = y(r ?? {});
        for (const [_, m] of Object.entries(d))
          (!["reset", "entityId"].includes(_) || typeof m != "boolean") && o("Invalid_request");
        return S(
          "assignProperty",
          i,
          s,
          Array.isArray(a) ? a : [a],
          d.reset ?? !1,
          d.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && o("Unsupported"), Qe(r, ["reset", "entityId"], !0), u((d) => d.upsertBlockProperty(i, s, a));
    },
    removeBlockProperty(e, t) {
      const n = g(e), r = J(t);
      return u((i) => i.removeBlockProperty(n, r));
    },
    getPageLinkedReferences(e) {
      const t = g(e);
      return u((n) => n.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return se("block-context-menu", e, t);
    }
  }),
  DB: E({
    onChanged: Ce,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), Ce(({ blocks: n, txData: r, txMeta: i }) => {
        const s = n.find((a) => a.uuid === e);
        if (s) return t(s, r, i);
      });
    },
    q: xe,
    datascriptQuery: xe,
    querySimple: st
  }),
  state: gt,
  ui: f,
  useSettingsSchema(e) {
    if (!W) return Promise.reject(new z("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((n) => {
      const r = y(n);
      return (!r || typeof r != "object" || Array.isArray(r) || typeof r.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !["boolean", "number", "string", "enum"].includes(String(r.type))) && o("Invalid_request"), r.type === "enum" && !Array.isArray(r.choices) && o("Invalid_request"), r;
    });
    return u((n) => n.useSettingsSchema(t));
  },
  Settings: E({
    async all() {
      const e = await u((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    },
    async get(e) {
      const t = await u((r) => r.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
      const n = t;
      return Object.prototype.hasOwnProperty.call(n, e) ? n[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request");
      const n = y(t);
      return typeof n != "boolean" && typeof n != "number" && typeof n != "string" && o("Unsupported"), u((r) => r.updateSetting(e, n));
    }
  }),
  Network: E({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = Be(e);
      return ht(await u((n) => n.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const n = Be(e), r = mt(t);
      await vt();
      const i = y(await u((a) => a.networkFetchStream(n)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && o("Invalid_request");
      const s = i.streamId;
      return ie.set(s, r), E({
        streamId: s,
        async cancel() {
          ie.delete(s), await u((a) => a.networkCancelStream(s));
        }
      });
    }
  }),
  UI: E({
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(e) {
      typeof e != "string" && o("Invalid_request"), await u((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, n) {
      const r = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(r)) && o("Invalid_request");
      const i = await u((a) => a.showToast(e, r)), s = y(i);
      return typeof s.key == "string" ? s.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return ge("panel", e, t);
    },
    async setTree(e, t) {
      const n = de(e);
      await Ae(n, () => t);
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
      (typeof e != "string" || typeof t != "boolean") && o("Invalid_request"), await u((n) => n.setSurfaceVisible(e, t));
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
      await u((n) => n.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const n = de(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await u((r) => r.exportSurfacePng(n, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const n = de(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await u((r) => r.exportSurfaceSvg(n, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return D("key", e);
    }
  }),
  App: E({
    navigate(e) {
      return u((t) => t.navigate(je(e)));
    },
    openInSidebar(e) {
      return u((t) => t.openInSidebar(je(e)));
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
      return D("settings", e);
    },
    onThemeModeChanged(e) {
      return D("theme", e);
    },
    onGraphChanged(e) {
      return D("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return D("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = y(await u((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    }
  }),
  Commands: E({
    registerEditorCommand(e, t) {
      if (!W) return Promise.reject(new z("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const n = y(e);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((i) => {
        const s = i.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && o("Invalid_request"), (B(n.key) > 64 || B(n.label) > 128) && o("Resource_limit");
      const r = { key: n.key, label: n.label };
      return u(
        (i) => i.registerEditorCommand(
          r,
          (s) => oe(s, async () => {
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
  value: E({
    log: (...e) => N("info", e),
    info: (...e) => N("info", e),
    warn: (...e) => N("warn", e),
    error: (...e) => N("error", e),
    debug: (...e) => N("debug", e)
  })
});
async function De() {
  for (; ; ) {
    for (; K.size; ) await Promise.allSettled([...K]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), K.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function oe(e, t) {
  L && o("Invalid_request"), L = e;
  try {
    const n = await t();
    return ve && (ve = !1, Re()), await De(), n;
  } finally {
    try {
      for (; ne.length; ) {
        const n = ne.shift();
        await u((r) => r.log(n.level, n.text));
      }
      if (V) {
        const n = V;
        V = 0, await u(
          (r) => r.log("warn", `${n} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      ne.length = 0, he = 0, V = 0, L = null;
    }
  }
}
async function Ht(e) {
  if (W && o("Invalid_request"), ye) return [];
  W = !0;
  try {
    return await oe(e, async () => {
      F = Ye(await u((n) => n.getPluginInfo())), ye = !0;
      const t = [];
      for (const n of pe.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const r = n.callback?.(F);
            return n.resolve(), r;
          }).then(
            () => n.resolve(),
            (r) => {
              throw n.reject(r), r;
            }
          )
        );
      return await Promise.all(t), await De(), [];
    });
  } catch (t) {
    for (const n of pe.splice(0))
      n.reject(t);
    throw t;
  } finally {
    W = !1;
  }
}
const wt = {
  light: {
    key: "light",
    background: "#f8fafc",
    foreground: "#0f172a",
    muted: "#475569",
    subtle: "#cbd5e1",
    accent: "#2563eb",
    panel: "#ffffff"
  },
  dark: {
    key: "dark",
    background: "#020617",
    foreground: "#f8fafc",
    muted: "#94a3b8",
    subtle: "#334155",
    accent: "#60a5fa",
    panel: "#0f172a"
  }
}, Te = /^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/, _t = /^\[(!\[[^\]]*\]\([^)\s]+(?:\s+"[^"]*")?\))\]\([^)\s]+(?:\s+"[^"]*")?\)/, It = /^\[([^\]]+)\]\([^)\s]+(?:\s+"[^"]*")?\)/, At = /^\$\$([\s\S]+?)\$\$/, Pt = /^\$(?!\s)([^$\n]+?)(?<!\s)\$(?![\d$])/, qt = /^\[\[([^\]|]*)\|([^\]]*)\]\]/, St = /^\[\[([^\]]*)\]\]/, xt = /^\(\(([^)]*)\)\)/, jt = /\.(mp4|webm|mov|m4v|mp3|wav|ogg|m4a)(\?.*)?$/i, Ot = /\.(mp4|webm|mov|m4v)(\?.*)?$/i, Bt = /\.(mp3|wav|ogg|m4a)(\?.*)?$/i, ke = 24, Ct = 3;
function Tt(e) {
  const t = [];
  return { text: e.replace(/`([^`]*)`/g, (r, i) => (t.push(String(i)), `${t.length - 1}`)), codeSpans: t };
}
function Et(e, t) {
  return e.replace(/\u0001(\d+)\u0001/g, (n, r) => t[Number(r)] ?? "");
}
function Me(e) {
  return e.replace(/\[\[([^\]|]*)\|([^\]]*)\]\]/g, "$2").replace(/\[\[([^\]]*)\]\]/g, "$1").replace(/\(\(([^)]*)\)\)/g, "$1");
}
function $t(e) {
  const t = Tt(e), n = Me(t.text).replace(/(\*\*|__)(.*?)\1/g, "$2").replace(/(\*|_)(.*?)\1/g, "$2").replace(/~~(.*?)~~/g, "$1").replace(/==(.*?)==/g, "$1").replace(/`([^`]*)`/g, "$1").trim();
  return t.codeSpans.length ? Et(n, t.codeSpans) : n;
}
function Ne(e) {
  const t = [];
  let n = !1, r = !1;
  for (const i of e.split(`
`)) {
    if (/^```/.test(i.trim())) {
      r || t.push(i), n = !n;
      continue;
    }
    if (r) {
      /^\s*:END:\s*$/.test(i) && (r = !1);
      continue;
    }
    if (!n && /^\s*:LOGBOOK:\s*$/.test(i)) {
      r = !0;
      continue;
    }
    !n && /^\s*collapsed::/.test(i) || !n && /^\s*[A-Za-z0-9_.-]+::\s*/.test(i) || t.push(i);
  }
  return t.join(`
`).trim();
}
function Ut(e) {
  const t = e.trim().replace(/^`+|`+$/g, "");
  return /^https?:\/\//i.test(t) || t.startsWith("asset:") ? t : t.startsWith("../assets/") ? `asset:${t.slice(10)}` : t.startsWith("assets/") ? `asset:${t.slice(7)}` : null;
}
function zt(e) {
  const t = /^(#{1,6})\s+/.exec(e);
  return t ? t[1].length : 0;
}
function He(e) {
  return e.replace(/^#{1,6}\s+/, "").trim();
}
function Ve(e, t) {
  const r = Ne(String(e.content ?? "")).split(`
`).map((s) => s.trim()).find(Boolean) ?? "";
  return $t(He(r)) || t;
}
function Le(e) {
  const t = String(e.content ?? "").toLowerCase(), n = e.properties ?? {};
  for (const r of Object.keys(n)) {
    const i = r.toLowerCase();
    if ((i.endsWith("visibility") || i.endsWith("hidden")) && n[r] === "hidden") return !0;
  }
  return /(?:data|slide)-visibility::\s*hidden/i.test(t);
}
function Rt(e) {
  const t = e, n = t[":logseq.property.node/display-type"] ?? t.displayType;
  return typeof n == "string" ? n : null;
}
function Dt(e) {
  const t = [];
  let n = null, r = !1;
  for (const i of e) {
    if (/^```/.test(i.trim())) {
      n && (t.push(...n), n = null), t.push(i), r = !r;
      continue;
    }
    if (r) {
      t.push(i);
      continue;
    }
    const s = (i.match(/\$\$/g) ?? []).length;
    if (n) {
      n.push(i), s % 2 === 1 && (t.push(n.join(`
`)), n = null);
      continue;
    }
    s % 2 === 1 ? n = [i] : t.push(i);
  }
  return n && t.push(...n), t;
}
function Mt(e, t, n) {
  let r = !1, i = [];
  const s = () => {
    i.length && n.push({ kind: "code", text: i.join(`
`), depth: t }), i = [];
  }, a = (_) => {
    const m = [], v = _.map((j) => j.literal ? (m.push(j.text), `${m.length - 1}`) : j.text).join("");
    return Me(v).replace(/(\*\*|__)(.*?)\1/g, "$2").replace(/(\*|_)(.*?)\1/g, "$2").replace(/~~(.*?)~~/g, "$1").replace(/==(.*?)==/g, "$1").replace(/`([^`]*)`/g, "$1").trim().replace(/\u0002(\d+)\u0002/g, (j, C) => m[Number(C)] ?? "");
  }, d = (_) => {
    let m = [];
    const v = (I, b = !1) => {
      if (!I) return;
      const q = m[m.length - 1];
      q && q.literal === b ? q.text += I : m.push({ text: I, literal: b });
    }, x = () => {
      const I = a(m);
      m = [], I && n.push({
        kind: "text",
        text: He(I),
        depth: t,
        heading: zt(_),
        quote: /^\s*>\s?/.test(_)
      });
    }, j = (I, b, q) => {
      const O = Ut(b);
      if (O && jt.test(O)) {
        const $ = Ot.test(O) ? "video" : Bt.test(O) ? "audio" : null;
        $ && n.push({ kind: "media", url: O, mediaKind: $, depth: t });
      } else O ? n.push({ kind: "image", url: O, alt: I || "slide image", depth: t }) : v(q);
    }, C = (I) => {
      let b = 0;
      for (; b < I.length; ) {
        const q = I.slice(b), O = I[b];
        if (O === "`") {
          const T = I.indexOf("`", b + 1);
          if (T > b) {
            v(I.slice(b + 1, T), !0), b = T + 1;
            continue;
          }
        }
        const $ = _t.exec(q);
        if ($) {
          const T = Te.exec($[1]);
          x(), T ? j(T[1], T[2], $[1]) : v($[0]), b += $[0].length;
          continue;
        }
        const U = Te.exec(q);
        if (U) {
          x(), j(U[1], U[2], U[0]), b += U[0].length;
          continue;
        }
        const M = At.exec(q);
        if (M) {
          x(), n.push({ kind: "math", tex: M[1].trim(), display: !0, depth: t }), b += M[0].length;
          continue;
        }
        if (O === "$" && I[b + 1] !== "$" && !(b > 0 && (I[b - 1] === "\\" || I[b - 1] === "$"))) {
          const T = Pt.exec(q);
          if (T) {
            x(), n.push({ kind: "math", tex: T[1].trim(), display: !1, depth: t }), b += T[0].length;
            continue;
          }
        }
        const Z = qt.exec(q);
        if (Z) {
          v(Z[2]), b += Z[0].length;
          continue;
        }
        const G = St.exec(q);
        if (G) {
          v(G[1]), b += G[0].length;
          continue;
        }
        const X = xt.exec(q);
        if (X) {
          v(X[1]), b += X[0].length;
          continue;
        }
        const Q = It.exec(q);
        if (Q) {
          C(Q[1]), b += Q[0].length;
          continue;
        }
        v(O), b += 1;
      }
    };
    C(_), x();
  };
  for (const _ of e) {
    const m = _.trimEnd();
    if (/^```/.test(m.trim())) {
      r && s(), r = !r;
      continue;
    }
    if (r) {
      i.push(m);
      continue;
    }
    d(m);
  }
  r && s();
}
function We(e, t, n) {
  if (n.length >= ke || Le(e)) return;
  const r = Ne(String(e.content ?? ""));
  if (Rt(e) === "math") {
    const i = r.trim();
    i && n.push({ kind: "math", tex: i, display: !0, depth: t });
  } else r && Mt(Dt(r.split(`
`)), t, n);
  if (!(e.collapsed || t >= Ct))
    for (const i of e.children ?? []) {
      if (n.length >= ke) return;
      We(i, t + 1, n);
    }
}
function Nt(e, t) {
  if (Le(e)) return null;
  const n = [];
  for (const r of e.children ?? []) We(r, 0, n);
  return {
    key: e.uuid ?? `slide-${t}`,
    title: Ve(e, `Slide ${t + 1}`),
    sourceUuid: e.uuid,
    blocks: n
  };
}
function Ee(e) {
  return e.reduce((t, n) => t + (n.kind === "code" ? n.text.split(`
`).length : 1), 0);
}
h.ready(async () => {
  await h.useSettingsSchema([
    {
      key: "themeMode",
      type: "enum",
      title: "Presentation theme",
      description: "Follow Logseq, or force a light/dark stage.",
      default: "auto",
      choices: ["auto", "light", "dark"]
    },
    {
      key: "includeTitleSlide",
      type: "boolean",
      title: "Include title slide",
      description: "Start every deck with the current page title.",
      default: !0
    },
    {
      key: "largeType",
      type: "boolean",
      title: "Large presentation type",
      description: "Use larger body text for projectors and small screens.",
      default: !1
    }
  ]);
  const e = h.state([]), t = h.state(0), n = h.state(!1), r = h.state(""), i = h.state(!1), s = h.state(!1), a = h.state(!1), d = h.state("Untitled deck"), _ = h.state("auto"), m = h.state(!0), v = h.state(!1), x = h.state(!1);
  async function j() {
    const c = await h.Settings.all(), l = String(c.themeMode ?? "auto");
    _.value = l === "light" || l === "dark" ? l : "auto", m.value = c.includeTitleSlide !== !1, v.value = c.largeType === !0;
  }
  async function C() {
    try {
      const l = (await h.App.getHostInfo()).preferences;
      x.value = l?.themeMode === "dark";
    } catch {
      x.value = !1;
    }
  }
  function I() {
    const c = _.value === "auto" ? x.value ? "dark" : "light" : _.value;
    return wt[c];
  }
  async function b(c) {
    n.value = !0, r.value = "", i.value = !1, s.value = !1, a.value = !1;
    try {
      let l = [], k = "Untitled deck";
      if (c) {
        const w = await h.Editor.getBlock(c, { includeChildren: !0 });
        l = w?.children ?? [], k = w ? `${Ve(w, "Block deck")} — block deck` : "Block deck";
      } else {
        const w = await h.Editor.getCurrentPage();
        k = String(w?.originalName ?? w?.title ?? w?.name ?? "Untitled deck"), l = await h.Editor.getCurrentPageBlocksTree();
      }
      const P = [];
      !c && m.value && P.push({ key: "cover", title: k, blocks: [], cover: !0 });
      for (const w of l) {
        const H = Nt(w, P.length);
        H && P.push(H);
      }
      e.value = P, d.value = k, t.value = 0, P.length === 0 && (r.value = "No visible blocks are available for a deck.");
    } catch (l) {
      e.value = [], r.value = l instanceof Error ? l.message : String(l);
    } finally {
      n.value = !1;
    }
  }
  function q(c) {
    const l = Math.max(0, e.value.length - 1);
    t.value = Math.max(0, Math.min(l, c));
  }
  function O() {
    q(t.value + 1);
  }
  function $() {
    q(t.value - 1);
  }
  async function U(c, l = !1) {
    await j(), await b(c), l && await h.UI.setPopupVisible("main", !0);
  }
  function M() {
    h.UI.setPopupVisible("main", !1);
  }
  h.UI.onKey((c) => {
    if (c.ctrl || c.meta || c.alt) return;
    const l = c.key;
    l === "q" ? M() : l === "b" || l === "." ? s.value = !s.value : l === "o" ? i.value = !i.value : l === "?" ? a.value = !a.value : i.value ? l === "ArrowRight" || l === "n" || l === " " ? O() : l === "ArrowLeft" || l === "p" ? $() : l === "Enter" && (i.value = !1) : l === "ArrowRight" || l === "ArrowDown" || l === "PageDown" || l === " " || l === "n" ? O() : l === "ArrowLeft" || l === "ArrowUp" || l === "PageUp" || l === "p" ? $() : l === "Home" ? q(0) : l === "End" && q(e.value.length - 1);
  });
  function Z(c, l, k) {
    const P = [44, 38, 32, 28, 24, 22], w = c.heading ? P[c.heading - 1] : k, H = c.depth > 0 && !c.heading ? `${"  ".repeat(Math.min(c.depth, 3))}• ` : "";
    return f.text({
      content: `${H}${c.text}`,
      size: w,
      weight: c.heading ? 650 : c.depth === 0 ? 500 : 400,
      color: c.quote ? l.muted : l.foreground,
      lineHeight: Math.round(w * 1.34)
    });
  }
  function G(c, l, k) {
    return c.kind === "text" ? Z(c, l, k) : c.kind === "code" ? f.column({
      gap: 2,
      padding: 12,
      maxWidth: 860,
      background: l.panel,
      borderColor: l.subtle,
      borderWidth: 1,
      cornerRadius: 10
    }, c.text.split(`
`).slice(0, 14).map(
      (P) => f.text({ content: P || " ", mono: !0, size: Math.max(14, k - 5), color: l.foreground, lineHeight: 20 })
    )) : c.kind === "image" ? f.image({ url: c.url, alt: c.alt, maxWidth: 760, maxHeight: 430 }) : c.kind === "media" ? f.media({ kind: c.mediaKind, url: c.url, width: c.mediaKind === "video" ? 760 : 520, height: c.mediaKind === "video" ? 420 : 54 }) : f.math({ tex: c.tex, display: c.display, color: l.foreground, fontSize: k + 4 });
  }
  function X(c, l) {
    const k = Ee(c.blocks), P = (v.value ? 28 : 24) + (k <= 5 ? 4 : k <= 10 ? 0 : k <= 16 ? -3 : -6), w = [];
    if (c.cover)
      w.push(f.text({ content: c.title, size: 58, weight: 750, color: l.foreground, align: "center", lineHeight: 70 })), w.push(f.text({ content: `${e.value.length - 1} content slides`, size: 18, color: l.muted, align: "center" }));
    else if (w.push(f.text({ content: c.title, size: 42, weight: 720, color: l.foreground, lineHeight: 52 })), c.blocks.length === 0)
      w.push(f.text({ content: "No nested content", size: P, color: l.muted }));
    else {
      for (const H of c.blocks) w.push(G(H, l, P));
      c.blocks.length >= ke && w.push(f.text({ content: "…", size: P + 4, color: l.muted }));
    }
    return f.column({ gap: c.cover ? 18 : 16, widthViewport: 0.84, maxWidth: 980, cross: c.cover ? "center" : "start", main: "center" }, w);
  }
  function Q(c) {
    const l = Math.max(1, e.value.length), k = l <= 1 ? 1 : (t.value + 1) / l;
    return f.column({ gap: 4, widthViewport: 0.84 }, [
      f.progress(k),
      f.row({ main: "space-between" }, [
        f.text({ content: d.value, size: 12, color: c.muted }),
        f.text({ content: `${t.value + 1} / ${e.value.length}`, size: 12, color: c.muted })
      ])
    ]);
  }
  function T(c) {
    const l = e.value.map((k, P) => {
      const w = P === t.value;
      return f.button({
        label: `Open slide ${P + 1}: ${k.title}`,
        variant: w ? "primary" : "outline",
        onPress: () => {
          t.value = P, i.value = !1;
        },
        children: [f.column({ gap: 8, padding: 10, width: 220, height: 118, main: "space-between" }, [
          f.text({ content: String(P + 1).padStart(2, "0"), size: 12, weight: 700, color: w ? "#ffffff" : c.accent }),
          f.text({ content: k.title, size: 17, weight: 650, color: w ? "#ffffff" : c.foreground, lineHeight: 23 }),
          f.text({ content: k.cover ? "Cover" : `${Ee(k.blocks)} elements`, size: 11, color: w ? "#e0edff" : c.muted })
        ])]
      });
    });
    return f.column({ gap: 18, padding: 28, widthViewport: 1, heightViewport: 1, background: c.background }, [
      f.row({ main: "space-between", cross: "center", widthViewport: 0.9 }, [
        f.column({ gap: 2 }, [
          f.text({ content: "Slide overview", size: 26, weight: 720, color: c.foreground }),
          f.text({ content: "Choose a slide. Press O to return to the stage.", size: 13, color: c.muted })
        ]),
        f.button({ label: "Back to stage", variant: "outline", onPress: () => {
          i.value = !1;
        } })
      ]),
      f.scroll(f.grid({ columns: 4, gap: 14, padding: 2 }, l))
    ]);
  }
  function Ke(c) {
    const l = [
      ["Space / → / N", "Next slide"],
      ["← / P", "Previous slide"],
      ["Home / End", "First or last slide"],
      ["O", "Slide overview"],
      ["B or .", "Blackout pause"],
      ["Q", "End presentation"],
      ["?", "Toggle this help"]
    ];
    return f.column({ gap: 12, padding: 22, width: 430, background: c.panel, borderColor: c.subtle, borderWidth: 1, cornerRadius: 14, shadow: !0 }, [
      f.text({ content: "Presentation controls", size: 21, weight: 720, color: c.foreground }),
      ...l.map(
        ([k, P]) => f.row({ main: "space-between", gap: 16 }, [
          f.text({ content: k, mono: !0, size: 13, weight: 650, color: c.accent }),
          f.text({ content: P, size: 13, color: c.foreground })
        ])
      ),
      f.button({ label: "Close help", variant: "outline", onPress: () => {
        a.value = !1;
      } })
    ]);
  }
  await h.UI.popup({ key: "main", title: "Slides", width: 1, height: 1, chrome: "frameless" }, () => {
    const c = I();
    if (n.value)
      return f.column({ widthViewport: 1, heightViewport: 1, background: c.background, main: "center", cross: "center" }, [
        f.text({ content: "Preparing deck…", size: 20, color: c.muted })
      ]);
    if (r.value)
      return f.column({ widthViewport: 1, heightViewport: 1, background: c.background, main: "center", cross: "center", gap: 14 }, [
        f.text({ content: "Could not create the deck", size: 28, weight: 700, color: c.foreground }),
        f.text({ content: r.value, size: 15, color: c.muted }),
        f.button({ label: "Close", variant: "outline", onPress: M })
      ]);
    if (s.value)
      return f.overlay({ alignment: "center", children: [
        f.column({ widthViewport: 1, heightViewport: 1, background: "#000000" }, []),
        f.align({ alignment: "bottom-trailing", child: f.column({ padding: 22 }, [
          f.button({ label: "Resume", variant: "outline", onPress: () => {
            s.value = !1;
          } })
        ]) })
      ] });
    if (i.value) return T(c);
    const l = e.value[t.value], k = l ? X(l, c) : f.text({ content: "This page has no slides.", size: 22, color: c.muted }), P = f.row({ gap: 6, padding: 14 }, [
      f.button({ label: "←", variant: "ghost", onPress: $ }),
      f.button({ label: "→", variant: "ghost", onPress: O }),
      f.button({ label: "Overview", variant: "ghost", onPress: () => {
        i.value = !0;
      } }),
      f.button({ label: "Blackout", variant: "ghost", onPress: () => {
        s.value = !0;
      } }),
      f.button({ label: "?", variant: "ghost", onPress: () => {
        a.value = !a.value;
      } }),
      f.button({ label: "Quit", variant: "ghost", onPress: M })
    ]);
    return f.overlay({ alignment: "center", children: [
      f.column({ widthViewport: 1, heightViewport: 1, background: c.background, main: "center", cross: "center" }, [k]),
      f.align({ alignment: "bottom", child: f.column({ paddingVertical: 12, cross: "center" }, [Q(c)]) }),
      f.align({ alignment: "top-leading", child: P }),
      ...a.value ? [f.align({ alignment: "center", child: Ke(c) })] : []
    ] });
  }), await h.App.registerToolbarItem(
    { key: "slide-present", label: "Present page as slides", icon: "presentation" },
    () => void U()
  ), await h.App.registerShortcut(
    { key: "slide-open", label: "Present page as slides", binding: "ctrl+alt+s" },
    () => U(void 0, !0)
  ), await h.App.registerCommandPalette(
    { key: "slide-palette", label: "Slides: present current page" },
    () => U(void 0, !0)
  ), await h.Commands.registerEditorCommand(
    { key: "slide-present-page", label: "Slides: present page" },
    () => (U(void 0, !0), [])
  ), await h.Editor.registerBlockContextMenuItem(
    { key: "slide-present-block", label: "Present block as slides" },
    (c) => {
      const l = typeof c?.blockUuid == "string" ? c.blockUuid : void 0;
      U(l, !0);
    }
  ), await j(), await C(), h.App.onSettingsChanged(() => j()), h.App.onThemeModeChanged(() => C());
});
export {
  Ht as run
};
