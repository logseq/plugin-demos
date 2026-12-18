const ke = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class C extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const Xe = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function o(e) {
  throw new C(e);
}
function x(e) {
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
    const d = x(a);
    return n += d, (d > 32768 || n > 65536) && o("Resource_limit"), a;
  }
  function s(a, d) {
    if ((++t > 4096 || d > 16 || (n += 16) > 65536) && o("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return i(a);
    if (typeof a == "number")
      return Number.isFinite(a) || o("Invalid_request"), a;
    (typeof a != "object" || r.has(a)) && o("Invalid_request");
    const m = Array.isArray(a), b = Object.getPrototypeOf(a);
    (m ? b !== Array.prototype : b !== Object.prototype && b !== null) && o("Invalid_request"), r.add(a);
    try {
      const v = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(v).some((S) => typeof S != "string") && o("Invalid_request"), m)
        return a.length > 4096 && o("Resource_limit"), Object.keys(v).length !== a.length + 1 && o("Invalid_request"), Array.from({ length: a.length }, (S, O) => {
          const _ = v[String(O)];
          return (!_ || !("value" in _)) && o("Invalid_request"), s(_.value, d + 1);
        });
      const q = /* @__PURE__ */ Object.create(null);
      for (const S of Object.keys(v)) {
        const O = v[S];
        "value" in O || o("Invalid_request"), O.value !== void 0 && (q[i(S)] = s(O.value, d + 1));
      }
      return q;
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
function we(e) {
  if (e === void 0) return !1;
  const t = y(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function Ge(e) {
  typeof e != "string" && o("Invalid_request"), y(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || o("Invalid_request"), t;
}
function j(e) {
  return new Proxy(Object.freeze(e), {
    get(t, n, r) {
      if (n !== "then")
        return typeof n == "string" && !Object.prototype.hasOwnProperty.call(t, n) && o("Unsupported"), Reflect.get(t, n, r);
    }
  });
}
function je(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function se(e) {
  const t = y(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    ["properties", "schema"].includes(n) && o("Unsupported"), n === "customUUID" ? (typeof r != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      r
    )) && o("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(n) || typeof r != "boolean") && o("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && o("Invalid_request"), t;
}
function F(e, t = !1) {
  const n = y(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  const r = Object.entries(n);
  r.length > 32 && o("Resource_limit");
  for (const [i, s] of r)
    L(i), s === null ? t || o("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && o("Unsupported");
  return Object.fromEntries(r);
}
function Qe(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    (n === "uuid" || n === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof r != "boolean") && o("Invalid_request"), n === "keepUUID" && r && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function Ye(e) {
  const t = y(e);
  let n = 0, r = 0;
  const i = (s) => {
    ++n > 32 && o("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
    for (const d of Object.keys(s))
      (d === "uuid" || d === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(d) || o("Invalid_request");
    typeof s.content != "string" && o("Invalid_request");
    const a = F(
      "properties" in s ? s.properties : {}
    );
    return r += Object.keys(a).length, r > 32 && o("Resource_limit"), "children" in s && !Array.isArray(s.children) && o("Invalid_request"), {
      content: T(s.content),
      properties: a,
      children: Array.isArray(s.children) ? s.children.map(i) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(i);
}
function _e(e) {
  const t = y(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "properties")) && o("Invalid_request"), F("properties" in t ? t.properties : {});
}
function L(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && o("Invalid_request"), x(e) > 64 && o("Resource_limit"), e;
}
function T(e) {
  return typeof e != "string" && o("Invalid_request"), y(e);
}
function Je(e, t, n = !1) {
  if (e === void 0) return;
  const r = y(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  for (const [i, s] of Object.entries(r))
    t.includes(i) || o("Invalid_request"), n && typeof s != "boolean" && o("Invalid_request"), (!n || s !== !1) && o("Unsupported");
}
function et(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > ke.length || t.some((n) => !ke.includes(n)) || new Set(t).size !== t.length) && o("Invalid_request"), j({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let D = null, H = null, le = !1, M = !1;
const N = /* @__PURE__ */ new Set(), ue = [], Z = [];
let fe = 0;
function he(e) {
  return N.add(e), Promise.prototype.then.call(
    e,
    () => N.delete(e),
    () => N.delete(e)
  ), e;
}
class tt extends Promise {
  then(t, n) {
    return he(super.then(t, n));
  }
}
function u(e) {
  if (!D) return Promise.reject(new C("Invalid_request"));
  const t = e(D).catch((n) => {
    throw typeof n == "string" && Xe.has(n) ? new C(n) : n;
  });
  return he(t);
}
function nt(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new C("Unsupported")) : le ? e === void 0 ? Promise.resolve() : Promise.reject(new C("Unsupported")) : new tt(
    (t, n) => ue.push({ callback: e, resolve: t, reject: n })
  );
}
const rt = 32, it = 8192, ot = 2048;
let R = 0;
function st(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(y(e));
  } catch (t) {
    if (t instanceof C) return `<${t.code}>`;
    throw t;
  }
}
function at(e, t) {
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
function $(e, t) {
  if (Z.length >= rt) {
    R++;
    return;
  }
  const n = at(
    t.map(st).join(" "),
    ot
  ), r = x(n);
  if (fe + r > it) {
    R++;
    return;
  }
  fe += r, Z.push({ level: e, text: n });
}
function Ie(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const n = y({ query: e, inputs: t });
  return u(
    (r) => r.datascriptQuery(n.query, n.inputs)
  );
}
function ct(e) {
  const t = y(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const n of Object.keys(t)) n !== "text" && o("Unsupported");
  return u((n) => n.querySimple(t));
}
const me = /* @__PURE__ */ new Map(), ne = /* @__PURE__ */ new Map(), ee = /* @__PURE__ */ new Map();
function lt(e) {
  let t = "";
  for (const n of e) t += `${n.length}:${n}`;
  return t;
}
function ut(e) {
  return u(
    (t) => t.allocateCallback(
      (n, r) => Q(n, async () => (await e(r ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function ft(e, t, n) {
  const r = lt(e);
  n.set(r, t);
  let i = ne.get(r);
  return i || (i = ut((s) => {
    const a = me.get(r);
    if (a) return a(s);
  }), ne.set(r, i)), i;
}
function Oe(e) {
  me.delete(e);
  const t = ne.get(e);
  return t ? (ne.delete(e), t) : null;
}
function Be(e) {
  e.length !== 0 && Promise.all(e).then((t) => u((n) => n.releaseCallbacks(t))).catch(
    (t) => $("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function dt(e, t) {
  const n = ee.get(e), r = [];
  for (const i of t.keys())
    if (!n || !n.has(i)) {
      const s = Oe(i);
      s && r.push(s);
    }
  Be(r);
}
function gt(e, t) {
  const n = [];
  for (const r of [...ee.get(e) ?? []])
    if (!t.has(r)) {
      const i = Oe(r);
      i && n.push(i);
    }
  for (const [r, i] of t) me.set(r, i);
  t.size === 0 ? ee.delete(e) : ee.set(e, new Set(t.keys())), Be(n);
}
async function te(e, t, n, r) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && X.has(e))
    return await te(e.value, t, n, r);
  if (typeof e == "function")
    return { slot: await ft(n, e, r) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return x(e) > 65536 && o("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || o("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && o("Resource_limit");
    const i = [];
    for (let s = 0; s < e.length; s++)
      i.push(await te(e[s], t + 1, [...n, String(s)], r));
    return i;
  }
  if (typeof e == "object") {
    const i = Object.getPrototypeOf(e);
    i !== Object.prototype && i !== null && o("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e)) {
      x(a) > 128 && o("Resource_limit");
      const d = e[a];
      d !== void 0 && (s[a] = await te(d, t + 1, [...n, a], r));
    }
    return s;
  }
  o("Invalid_request");
}
const be = /* @__PURE__ */ new Map();
let de = !1, ge = !1, ye = !1;
function Ce() {
  if (be.size !== 0) {
    if (!D) {
      ye = !0;
      return;
    }
    ge = !0, !de && (de = !0, he(Promise.resolve().then(yt)));
  }
}
async function ve(e, t) {
  const n = /* @__PURE__ */ new Map();
  try {
    const r = await te(await t(), 0, [e], n);
    await u((i) => i.setUiTree(e, r)), gt(e, n);
  } catch (r) {
    throw dt(e, n), r;
  }
}
async function yt() {
  for (; ge; ) {
    ge = !1;
    for (const [e, t] of be)
      try {
        await ve(e, t);
      } catch (n) {
        $("error", [n instanceof Error ? n : String(n)]);
      }
  }
  de = !1;
}
const X = /* @__PURE__ */ new WeakSet();
function pt(e) {
  let t = e;
  const n = {
    get value() {
      return t;
    },
    set value(r) {
      Object.is(r, t) || (t = r, Ce());
    }
  };
  return X.add(n), n;
}
function ae(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), x(e) > 64 && o("Resource_limit"), e;
}
function I(e, t) {
  for (const n of Object.keys(e))
    t.includes(n) || o("Invalid_request");
}
function p(e, t) {
  return Object.freeze({ type: e, ...t });
}
const f = j({
  text(e) {
    return typeof e == "string" ? p("text", { content: e }) : (I(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), p("text", e));
  },
  button(e) {
    return I(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && o("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && o("Invalid_request"), p("button", e);
  },
  input(e) {
    return I(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && o("Invalid_request"), p("text-input", e);
  },
  checkbox(e) {
    return I(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && o("Invalid_request"), p("checkbox", e);
  },
  link(e) {
    return I(e, ["label", "url"]), p("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? p("column", { children: e }) : (I(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), p("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? p("row", { children: e }) : (I(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !X.has(e.flexWrap) && o("Invalid_request"), p("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return p("grid", { columns: 1, children: e });
    I(e, ["columns", "gap", "padding", "children"]);
    const n = e.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && X.has(n)) && o("Invalid_request"), p("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return I(e, ["diameter", "fill", "stroke", "strokeWidth"]), p("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return I(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && o("Invalid_request"), p("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? p("overlay", { children: e }) : (I(e, ["alignment", "children"]), p("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return I(e, ["alignment", "child"]), p("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return I(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && o("Invalid_request"), p("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && X.has(t)) && o("Invalid_request"), p("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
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
    return Array.isArray(e) ? p("canvas", { children: e }) : (I(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && o("Invalid_request"), p("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return I(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && o("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return I(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return I(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), p("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return I(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && o("Invalid_request"), p("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return I(e, ["tex", "display", "color", "fontSize"]), p("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? p("rich-text", { runs: e }) : (I(e, ["runs"]), p("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return I(e, ["key", "group", "child"]), p("drop-target", e);
  },
  dragSource(e) {
    I(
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
    return I(e, ["uuid", "editable"]), p("block", e);
  }
});
function Y(e, t, n) {
  if (!M) return Promise.reject(new C("Unsupported"));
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
      (a, d) => Q(a, async () => (await n(d), []))
    )
  );
}
function Ae(e) {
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
const K = {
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
function E(e, t) {
  return typeof t != "function" && o("Invalid_request"), K[e].push(t), Pe[e] ? Promise.resolve() : u(
    (n) => n.subscribeEvent(
      e,
      (r, i) => Q(r, async () => {
        const s = y(i);
        for (const a of K[e]) await a(s);
        return [];
      })
    )
  ).then(
    () => {
      Pe[e] = !0;
    },
    (n) => {
      const r = K[e].indexOf(t);
      throw r >= 0 && K[e].splice(r, 1), n;
    }
  );
}
const ht = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], mt = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function qe(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  for (const d of Object.keys(n))
    ["url", "method", "headers", "body"].includes(d) || o("Invalid_request");
  const r = typeof n.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(n.url)?.[1] : void 0;
  (typeof n.url != "string" || r === void 0 || r.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(r)) && o("Invalid_request"), x(n.url) > 2048 && o("Resource_limit");
  const i = n.method === void 0 ? "GET" : String(n.method).toUpperCase();
  ht.includes(i) || o("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (n.headers !== void 0) {
    (!n.headers || typeof n.headers != "object" || Array.isArray(n.headers)) && o("Invalid_request");
    const d = Object.entries(n.headers);
    d.length > 32 && o("Resource_limit");
    const m = /* @__PURE__ */ new Set();
    for (const [b, v] of d) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(b) || x(b) > 64 || typeof v != "string" || /[\u0000-\u001f\u007f]/.test(v)) && o("Invalid_request"), x(v) > 2048 && o("Resource_limit");
      const q = b.toLowerCase();
      (mt.has(q) || m.has(q)) && o("Invalid_request"), m.add(q), s[b] = v;
    }
  }
  n.body !== void 0 && (typeof n.body != "string" && o("Invalid_request"), x(n.body) > 24 * 1024 && o("Resource_limit"));
  const a = { url: n.url, method: i, headers: s };
  return typeof n.body == "string" && (a.body = n.body), y(a);
}
function bt(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  return (typeof n.status != "number" || !Number.isInteger(n.status) || !n.headers || typeof n.headers != "object" || Array.isArray(n.headers) || typeof n.body != "string") && o("Invalid_request"), j({
    status: n.status,
    headers: je(n.headers),
    body: n.body
  });
}
const G = /* @__PURE__ */ new Map();
let W = null;
function vt(e) {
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
async function kt(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const n = G.get(t);
  if (!n) return;
  const r = e.type;
  r === "response" && n.onResponse ? await n.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: je(
      e.headers || {}
    )
  }) : r === "chunk" && n.onChunk ? await n.onChunk(typeof e.chunk == "string" ? e.chunk : "") : r === "done" ? (G.delete(t), n.onDone && await n.onDone({ truncated: e.truncated === !0 })) : r === "error" && (G.delete(t), n.onError && await n.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function wt() {
  if (!W) {
    const e = E(
      "network",
      (t) => kt(t)
    );
    W = e, e.catch(() => {
      W === e && (W = null);
    });
  }
  return W;
}
function _t(e, t) {
  const n = y(t), r = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((s) => !r.includes(s)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && o("Invalid_request"), (x(n.key) > 64 || x(n.title) > 128) && o("Resource_limit");
  const i = { key: n.key, title: n.title, kind: e };
  return typeof n.width == "number" && (i.width = n.width), typeof n.height == "number" && (i.height = n.height), typeof n.chrome == "string" && (i.chrome = n.chrome), i;
}
async function ce(e, t, n) {
  n !== void 0 && typeof n != "function" && o("Invalid_request");
  const r = _t(e, t), i = r.key;
  await u((s) => s.registerSurface(r)), n !== void 0 && (await ve(i, n), be.set(i, n));
}
function P(e, ...t) {
  const n = y([e, ...t]);
  return u((r) => r.graphSchema(n));
}
const J = /* @__PURE__ */ new Set();
function xe(e) {
  typeof e != "function" && o("Invalid_request"), (!H?.grantedCapabilities.includes("graph_read") || !H.grantedCapabilities.includes("db_query")) && o("Permission_denied"), K.db.length || E("db", async (n) => {
    for (const r of [...J])
      J.has(r) && await r(n);
  });
  const t = (n) => e(n);
  return J.add(t), () => {
    J.delete(t);
  };
}
const h = j({
  ready: nt,
  get baseInfo() {
    return H || o("Invalid_request"), H;
  },
  Editor: j({
    getAllTags: () => P("getAllTags"),
    getAllProperties: () => P("getAllProperties"),
    getTagsByName: (e) => P("getTagsByName", e),
    getTag: (e) => P("getTag", g(e)),
    getTagObjects: (e) => P("getTagObjects", g(e)),
    getProperty: (e) => P("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: n, ...r } = t;
      if (n === void 0)
        return P("createTag", e, r);
      const i = y(n);
      Array.isArray(i) || o("Invalid_request"), i.length > 32 && o("Resource_limit");
      for (const s of i)
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), L(s.name);
      return P("createTagWithProperties", e, r, i);
    },
    upsertProperty(e, t = {}, n = {}) {
      return P("upsertProperty", e, t, n);
    },
    removeProperty: (e) => P("removeProperty", e),
    addBlockTag(e, t) {
      return P("addBlockTag", g(e), g(t));
    },
    removeBlockTag(e, t) {
      return P("removeBlockTag", g(e), g(t));
    },
    addTagProperty(e, t) {
      return P("addTagProperty", g(e), g(t));
    },
    removeTagProperty(e, t) {
      return P("removeTagProperty", g(e), g(t));
    },
    addTagExtends(e, t) {
      return P("addTagExtends", g(e), g(t));
    },
    removeTagExtends(e, t) {
      return P("removeTagExtends", g(e), g(t));
    },
    setPropertyNodeTags(e, t) {
      return P("setPropertyNodeTags", g(e), t);
    },
    addPropertyValueChoices(e, t) {
      return P("addPropertyValueChoices", g(e), t.map(g));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return E("macro-render", e);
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
      const r = g(e), i = Ye(t), s = Qe(n);
      return u((a) => a.insertBatchBlock(r, i, s));
    },
    prependBlockInPage(e, t, n = {}) {
      const r = g(e), i = T(t), s = _e(n);
      return u(
        (a) => a.insertPageBlock(r, i, "prepend", s)
      );
    },
    appendBlockInPage(e, t, n = {}) {
      const r = g(e), i = T(t), s = _e(n);
      return u(
        (a) => a.insertPageBlock(r, i, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const n = g(e), r = F(t, !0);
      return u((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const n = g(e), r = F(t);
      return u((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    createBlock(e, t, n = {}) {
      const r = g(e), i = T(t), s = y(n);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      const { properties: a = {}, ...d } = s, m = F(a), b = se(d);
      return u(
        (v) => v.createBlockWithProperties(r, i, b, m)
      );
    },
    getCurrentPageBlocksTree() {
      return u((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return u((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const n = g(e), r = Ge(t);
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
      const r = T(e), i = y(n);
      if (r.trim() || o("Invalid_request"), t !== void 0) {
        const s = y(t);
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Object.keys(s).length && o("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const [s, a] of Object.entries(i))
        s === "customUUID" ? (typeof a != "string" && o("Invalid_request"), se({ customUUID: a })) : s === "redirect" ? a !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(s) ? o("Unsupported") : o("Invalid_request");
      return u((s) => s.createPage(r, i));
    },
    renamePage(e, t) {
      const n = g(e), r = T(t);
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
      const n = we(t), r = g(e);
      return u(
        (i) => n ? i.getBlockTree(r) : i.getBlock(r)
      );
    },
    getPage(e, t) {
      we(t) && o("Unsupported");
      const n = g(e);
      return u((r) => r.getPage(n));
    },
    getBlockProperties(e) {
      const t = g(e);
      return u((n) => n.getBlockProperties(t));
    },
    insertBlock(e, t, n) {
      const r = g(e), i = T(t), s = se(n);
      return u((a) => a.insertBlock(r, i, s));
    },
    updateBlock(e, t, n = {}) {
      const r = g(e), i = T(t), s = y(n);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      for (const d of Object.keys(s))
        d === "schema" && o("Unsupported"), d !== "properties" && o("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && o("Invalid_request"), Object.keys(a).length > 32 && o("Resource_limit");
      for (const [d, m] of Object.entries(a))
        L(d), m !== null && !["string", "number", "boolean"].includes(typeof m) && o("Unsupported");
      return u(
        (d) => d.updateBlock(
          r,
          i,
          a
        )
      );
    },
    upsertBlockProperty(e, t, n, r) {
      const i = g(e), s = L(t), a = y(n);
      if (a === null && o("Invalid_request"), Array.isArray(a) || r?.reset || r?.entityId) {
        const d = y(r ?? {});
        for (const [m, b] of Object.entries(d))
          (!["reset", "entityId"].includes(m) || typeof b != "boolean") && o("Invalid_request");
        return P(
          "assignProperty",
          i,
          s,
          Array.isArray(a) ? a : [a],
          d.reset ?? !1,
          d.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && o("Unsupported"), Je(r, ["reset", "entityId"], !0), u((d) => d.upsertBlockProperty(i, s, a));
    },
    removeBlockProperty(e, t) {
      const n = g(e), r = L(t);
      return u((i) => i.removeBlockProperty(n, r));
    },
    getPageLinkedReferences(e) {
      const t = g(e);
      return u((n) => n.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return Y("block-context-menu", e, t);
    }
  }),
  DB: j({
    onChanged: xe,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), xe(({ blocks: n, txData: r, txMeta: i }) => {
        const s = n.find((a) => a.uuid === e);
        if (s) return t(s, r, i);
      });
    },
    q: Ie,
    datascriptQuery: Ie,
    querySimple: ct
  }),
  state: pt,
  ui: f,
  useSettingsSchema(e) {
    if (!M) return Promise.reject(new C("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((n) => {
      const r = y(n);
      return (!r || typeof r != "object" || Array.isArray(r) || typeof r.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !["boolean", "number", "string", "enum"].includes(String(r.type))) && o("Invalid_request"), r.type === "enum" && !Array.isArray(r.choices) && o("Invalid_request"), r;
    });
    return u((n) => n.useSettingsSchema(t));
  },
  Settings: j({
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
  Network: j({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = qe(e);
      return bt(await u((n) => n.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const n = qe(e), r = vt(t);
      await wt();
      const i = y(await u((a) => a.networkFetchStream(n)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && o("Invalid_request");
      const s = i.streamId;
      return G.set(s, r), j({
        streamId: s,
        async cancel() {
          G.delete(s), await u((a) => a.networkCancelStream(s));
        }
      });
    }
  }),
  UI: j({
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
      return ce("panel", e, t);
    },
    async setTree(e, t) {
      const n = ae(e);
      await ve(n, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && o("Invalid_request"), ce("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && o("Invalid_request"), ce("popup", e, t);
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
      const n = ae(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await u((r) => r.exportSurfacePng(n, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const n = ae(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await u((r) => r.exportSurfaceSvg(n, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return E("key", e);
    }
  }),
  App: j({
    navigate(e) {
      return u((t) => t.navigate(Ae(e)));
    },
    openInSidebar(e) {
      return u((t) => t.openInSidebar(Ae(e)));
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
      return E("settings", e);
    },
    onThemeModeChanged(e) {
      return E("theme", e);
    },
    onGraphChanged(e) {
      return E("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return E("link-hover", e);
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
  Commands: j({
    registerEditorCommand(e, t) {
      if (!M) return Promise.reject(new C("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const n = y(e);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((i) => {
        const s = i.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && o("Invalid_request"), (x(n.key) > 64 || x(n.label) > 128) && o("Resource_limit");
      const r = { key: n.key, label: n.label };
      return u(
        (i) => i.registerEditorCommand(
          r,
          (s) => Q(s, async () => {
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
  value: j({
    log: (...e) => $("info", e),
    info: (...e) => $("info", e),
    warn: (...e) => $("warn", e),
    error: (...e) => $("error", e),
    debug: (...e) => $("debug", e)
  })
});
async function Te() {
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
async function Q(e, t) {
  D && o("Invalid_request"), D = e;
  try {
    const n = await t();
    return ye && (ye = !1, Ce()), await Te(), n;
  } finally {
    try {
      for (; Z.length; ) {
        const n = Z.shift();
        await u((r) => r.log(n.level, n.text));
      }
      if (R) {
        const n = R;
        R = 0, await u(
          (r) => r.log("warn", `${n} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      Z.length = 0, fe = 0, R = 0, D = null;
    }
  }
}
async function Rt(e) {
  if (M && o("Invalid_request"), le) return [];
  M = !0;
  try {
    return await Q(e, async () => {
      H = et(await u((n) => n.getPluginInfo())), le = !0;
      const t = [];
      for (const n of ue.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const r = n.callback?.(H);
            return n.resolve(), r;
          }).then(
            () => n.resolve(),
            (r) => {
              throw n.reject(r), r;
            }
          )
        );
      return await Promise.all(t), await Te(), [];
    });
  } catch (t) {
    for (const n of ue.splice(0))
      n.reject(t);
    throw t;
  } finally {
    M = !1;
  }
}
const It = {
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
}, At = /!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/, Pt = /(?<!!)\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, qt = /\$\$([\s\S]+?)\$\$/, xt = /(?<![$\\])\$(?!\s)([^$\n]+?)(?<!\s)\$(?![\d$])/, St = /\.(mp4|webm|mov|m4v|mp3|wav|ogg|m4a)(\?.*)?$/i, jt = /\.(mp4|webm|mov|m4v)(\?.*)?$/i, Ot = /\.(mp3|wav|ogg|m4a)(\?.*)?$/i, pe = 24, Bt = 3;
function Ee(e) {
  const t = [];
  return { text: e.replace(/`([^`]*)`/g, (r, i) => (t.push(String(i)), `${t.length - 1}`)), codeSpans: t };
}
function Ue(e, t) {
  return e.replace(/\u0001(\d+)\u0001/g, (n, r) => t[Number(r)] ?? "");
}
function $e(e) {
  return e.replace(Pt, "$1").replace(/\[\[([^\]|]*)\|([^\]]*)\]\]/g, "$2").replace(/\[\[([^\]]*)\]\]/g, "$1").replace(/\(\(([^)]*)\)\)/g, "$1");
}
function ze(e) {
  const t = Ee(e), n = $e(t.text).replace(/(\*\*|__)(.*?)\1/g, "$2").replace(/(\*|_)(.*?)\1/g, "$2").replace(/~~(.*?)~~/g, "$1").replace(/==(.*?)==/g, "$1").replace(/`([^`]*)`/g, "$1").trim();
  return t.codeSpans.length ? Ue(n, t.codeSpans) : n;
}
function Re(e) {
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
function Ct(e) {
  const t = e.trim().replace(/^`+|`+$/g, "");
  return /^https?:\/\//i.test(t) || t.startsWith("asset:") ? t : t.startsWith("../assets/") ? `asset:${t.slice(10)}` : t.startsWith("assets/") ? `asset:${t.slice(7)}` : null;
}
function Tt(e) {
  const t = /^(#{1,6})\s+/.exec(e);
  return t ? t[1].length : 0;
}
function De(e) {
  return e.replace(/^#{1,6}\s+/, "").trim();
}
function Me(e, t) {
  const r = Re(String(e.content ?? "")).split(`
`).map((s) => s.trim()).find(Boolean) ?? "";
  return ze(De(r)) || t;
}
function Ne(e) {
  const t = String(e.content ?? "").toLowerCase(), n = e.properties ?? {};
  for (const r of Object.keys(n)) {
    const i = r.toLowerCase();
    if ((i.endsWith("visibility") || i.endsWith("hidden")) && n[r] === "hidden") return !0;
  }
  return /(?:data|slide)-visibility::\s*hidden/i.test(t);
}
function Et(e) {
  const t = e, n = t[":logseq.property.node/display-type"] ?? t.displayType;
  return typeof n == "string" ? n : null;
}
function Ut(e) {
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
function $t(e, t, n) {
  let r = !1, i = [];
  const s = () => {
    i.length && n.push({ kind: "code", text: i.join(`
`), depth: t }), i = [];
  }, a = (m, b, v = []) => {
    const q = Ue(ze(b), v);
    q && n.push({
      kind: "text",
      text: De(q),
      depth: t,
      heading: Tt(m),
      quote: /^\s*>\s?/.test(m)
    });
  }, d = (m) => {
    const b = Ee($e(m));
    let v = b.text;
    for (; v; ) {
      const q = At.exec(v), S = qt.exec(v), O = xt.exec(v);
      let _ = null;
      if (q && (_ = { kind: "image", match: q, display: !1 }), S && (!_ || S.index < _.match.index) && (_ = { kind: "math", match: S, display: !0 }), O && (!_ || O.index < _.match.index) && (_ = { kind: "math", match: O, display: !1 }), !_) {
        a(m, v, b.codeSpans);
        return;
      }
      if (a(m, v.slice(0, _.match.index), b.codeSpans), _.kind === "image") {
        const B = Ct(_.match[2]);
        if (B && St.test(B)) {
          const U = jt.test(B) ? "video" : Ot.test(B) ? "audio" : null;
          U && n.push({ kind: "media", url: B, mediaKind: U, depth: t });
        } else B ? n.push({ kind: "image", url: B, alt: _.match[1] || "slide image", depth: t }) : a(m, _.match[0], b.codeSpans);
      } else
        n.push({
          kind: "math",
          tex: String(_.match[1] ?? "").trim(),
          display: _.display,
          depth: t
        });
      v = v.slice(_.match.index + _.match[0].length);
    }
  };
  for (const m of e) {
    const b = m.trimEnd();
    if (/^```/.test(b.trim())) {
      r && s(), r = !r;
      continue;
    }
    if (r) {
      i.push(b);
      continue;
    }
    d(b);
  }
  r && s();
}
function He(e, t, n) {
  if (n.length >= pe || Ne(e)) return;
  const r = Re(String(e.content ?? ""));
  if (Et(e) === "math") {
    const i = r.trim();
    i && n.push({ kind: "math", tex: i, display: !0, depth: t });
  } else r && $t(Ut(r.split(`
`)), t, n);
  if (!(e.collapsed || t >= Bt))
    for (const i of e.children ?? []) {
      if (n.length >= pe) return;
      He(i, t + 1, n);
    }
}
function zt(e, t) {
  if (Ne(e)) return null;
  const n = [];
  for (const r of e.children ?? []) He(r, 0, n);
  return {
    key: e.uuid ?? `slide-${t}`,
    title: Me(e, `Slide ${t + 1}`),
    sourceUuid: e.uuid,
    blocks: n
  };
}
function Se(e) {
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
  const e = h.state([]), t = h.state(0), n = h.state(!1), r = h.state(""), i = h.state(!1), s = h.state(!1), a = h.state(!1), d = h.state("Untitled deck"), m = h.state("auto"), b = h.state(!0), v = h.state(!1), q = h.state(!1);
  async function S() {
    const c = await h.Settings.all(), l = String(c.themeMode ?? "auto");
    m.value = l === "light" || l === "dark" ? l : "auto", b.value = c.includeTitleSlide !== !1, v.value = c.largeType === !0;
  }
  async function O() {
    try {
      const l = (await h.App.getHostInfo()).preferences;
      q.value = l?.themeMode === "dark";
    } catch {
      q.value = !1;
    }
  }
  function _() {
    const c = m.value === "auto" ? q.value ? "dark" : "light" : m.value;
    return It[c];
  }
  async function B(c) {
    n.value = !0, r.value = "", i.value = !1, s.value = !1, a.value = !1;
    try {
      let l = [], k = "Untitled deck";
      if (c) {
        const w = await h.Editor.getBlock(c, { includeChildren: !0 });
        l = w?.children ?? [], k = w ? `${Me(w, "Block deck")} — block deck` : "Block deck";
      } else {
        const w = await h.Editor.getCurrentPage();
        k = String(w?.originalName ?? w?.title ?? w?.name ?? "Untitled deck"), l = await h.Editor.getCurrentPageBlocksTree();
      }
      const A = [];
      !c && b.value && A.push({ key: "cover", title: k, blocks: [], cover: !0 });
      for (const w of l) {
        const z = zt(w, A.length);
        z && A.push(z);
      }
      e.value = A, d.value = k, t.value = 0, A.length === 0 && (r.value = "No visible blocks are available for a deck.");
    } catch (l) {
      e.value = [], r.value = l instanceof Error ? l.message : String(l);
    } finally {
      n.value = !1;
    }
  }
  function U(c) {
    const l = Math.max(0, e.value.length - 1);
    t.value = Math.max(0, Math.min(l, c));
  }
  function re() {
    U(t.value + 1);
  }
  function ie() {
    U(t.value - 1);
  }
  async function V(c, l = !1) {
    await S(), await B(c), l && await h.UI.setPopupVisible("main", !0);
  }
  function oe() {
    h.UI.setPopupVisible("main", !1);
  }
  h.UI.onKey((c) => {
    if (c.ctrl || c.meta || c.alt) return;
    const l = c.key;
    l === "q" ? oe() : l === "b" || l === "." ? s.value = !s.value : l === "o" ? i.value = !i.value : l === "?" ? a.value = !a.value : i.value ? l === "ArrowRight" || l === "n" || l === " " ? re() : l === "ArrowLeft" || l === "p" ? ie() : l === "Enter" && (i.value = !1) : l === "ArrowRight" || l === "ArrowDown" || l === "PageDown" || l === " " || l === "n" ? re() : l === "ArrowLeft" || l === "ArrowUp" || l === "PageUp" || l === "p" ? ie() : l === "Home" ? U(0) : l === "End" && U(e.value.length - 1);
  });
  function Ve(c, l, k) {
    const A = [44, 38, 32, 28, 24, 22], w = c.heading ? A[c.heading - 1] : k, z = c.depth > 0 && !c.heading ? `${"  ".repeat(Math.min(c.depth, 3))}• ` : "";
    return f.text({
      content: `${z}${c.text}`,
      size: w,
      weight: c.heading ? 650 : c.depth === 0 ? 500 : 400,
      color: c.quote ? l.muted : l.foreground,
      lineHeight: Math.round(w * 1.34)
    });
  }
  function We(c, l, k) {
    return c.kind === "text" ? Ve(c, l, k) : c.kind === "code" ? f.column({
      gap: 2,
      padding: 12,
      maxWidth: 860,
      background: l.panel,
      borderColor: l.subtle,
      borderWidth: 1,
      cornerRadius: 10
    }, c.text.split(`
`).slice(0, 14).map(
      (A) => f.text({ content: A || " ", mono: !0, size: Math.max(14, k - 5), color: l.foreground, lineHeight: 20 })
    )) : c.kind === "image" ? f.image({ url: c.url, alt: c.alt, maxWidth: 760, maxHeight: 430 }) : c.kind === "media" ? f.media({ kind: c.mediaKind, url: c.url, width: c.mediaKind === "video" ? 760 : 520, height: c.mediaKind === "video" ? 420 : 54 }) : f.math({ tex: c.tex, display: c.display, color: l.foreground, fontSize: k + 4 });
  }
  function Le(c, l) {
    const k = Se(c.blocks), A = (v.value ? 28 : 24) + (k <= 5 ? 4 : k <= 10 ? 0 : k <= 16 ? -3 : -6), w = [];
    if (c.cover)
      w.push(f.text({ content: c.title, size: 58, weight: 750, color: l.foreground, align: "center", lineHeight: 70 })), w.push(f.text({ content: `${e.value.length - 1} content slides`, size: 18, color: l.muted, align: "center" }));
    else if (w.push(f.text({ content: c.title, size: 42, weight: 720, color: l.foreground, lineHeight: 52 })), c.blocks.length === 0)
      w.push(f.text({ content: "No nested content", size: A, color: l.muted }));
    else {
      for (const z of c.blocks) w.push(We(z, l, A));
      c.blocks.length >= pe && w.push(f.text({ content: "…", size: A + 4, color: l.muted }));
    }
    return f.column({ gap: c.cover ? 18 : 16, widthViewport: 0.84, maxWidth: 980, cross: c.cover ? "center" : "start", main: "center" }, w);
  }
  function Ke(c) {
    const l = Math.max(1, e.value.length), k = l <= 1 ? 1 : (t.value + 1) / l;
    return f.column({ gap: 4, widthViewport: 0.84 }, [
      f.progress(k),
      f.row({ main: "space-between" }, [
        f.text({ content: d.value, size: 12, color: c.muted }),
        f.text({ content: `${t.value + 1} / ${e.value.length}`, size: 12, color: c.muted })
      ])
    ]);
  }
  function Fe(c) {
    const l = e.value.map((k, A) => {
      const w = A === t.value;
      return f.button({
        label: `Open slide ${A + 1}: ${k.title}`,
        variant: w ? "primary" : "outline",
        onPress: () => {
          t.value = A, i.value = !1;
        },
        children: [f.column({ gap: 8, padding: 10, width: 220, height: 118, main: "space-between" }, [
          f.text({ content: String(A + 1).padStart(2, "0"), size: 12, weight: 700, color: w ? "#ffffff" : c.accent }),
          f.text({ content: k.title, size: 17, weight: 650, color: w ? "#ffffff" : c.foreground, lineHeight: 23 }),
          f.text({ content: k.cover ? "Cover" : `${Se(k.blocks)} elements`, size: 11, color: w ? "#e0edff" : c.muted })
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
  function Ze(c) {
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
        ([k, A]) => f.row({ main: "space-between", gap: 16 }, [
          f.text({ content: k, mono: !0, size: 13, weight: 650, color: c.accent }),
          f.text({ content: A, size: 13, color: c.foreground })
        ])
      ),
      f.button({ label: "Close help", variant: "outline", onPress: () => {
        a.value = !1;
      } })
    ]);
  }
  await h.UI.popup({ key: "main", title: "Slides", width: 1, height: 1, chrome: "frameless" }, () => {
    const c = _();
    if (n.value)
      return f.column({ widthViewport: 1, heightViewport: 1, background: c.background, main: "center", cross: "center" }, [
        f.text({ content: "Preparing deck…", size: 20, color: c.muted })
      ]);
    if (r.value)
      return f.column({ widthViewport: 1, heightViewport: 1, background: c.background, main: "center", cross: "center", gap: 14 }, [
        f.text({ content: "Could not create the deck", size: 28, weight: 700, color: c.foreground }),
        f.text({ content: r.value, size: 15, color: c.muted }),
        f.button({ label: "Close", variant: "outline", onPress: oe })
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
    if (i.value) return Fe(c);
    const l = e.value[t.value], k = l ? Le(l, c) : f.text({ content: "This page has no slides.", size: 22, color: c.muted }), A = f.row({ gap: 6, padding: 14 }, [
      f.button({ label: "←", variant: "ghost", onPress: ie }),
      f.button({ label: "→", variant: "ghost", onPress: re }),
      f.button({ label: "Overview", variant: "ghost", onPress: () => {
        i.value = !0;
      } }),
      f.button({ label: "Blackout", variant: "ghost", onPress: () => {
        s.value = !0;
      } }),
      f.button({ label: "?", variant: "ghost", onPress: () => {
        a.value = !a.value;
      } }),
      f.button({ label: "Quit", variant: "ghost", onPress: oe })
    ]);
    return f.overlay({ alignment: "center", children: [
      f.column({ widthViewport: 1, heightViewport: 1, background: c.background, main: "center", cross: "center" }, [k]),
      f.align({ alignment: "bottom", child: f.column({ paddingVertical: 12, cross: "center" }, [Ke(c)]) }),
      f.align({ alignment: "top-leading", child: A }),
      ...a.value ? [f.align({ alignment: "center", child: Ze(c) })] : []
    ] });
  }), await h.App.registerToolbarItem(
    { key: "slide-present", label: "Present page as slides", icon: "presentation" },
    () => void V()
  ), await h.App.registerShortcut(
    { key: "slide-open", label: "Present page as slides", binding: "ctrl+alt+s" },
    () => V(void 0, !0)
  ), await h.App.registerCommandPalette(
    { key: "slide-palette", label: "Slides: present current page" },
    () => V(void 0, !0)
  ), await h.Commands.registerEditorCommand(
    { key: "slide-present-page", label: "Slides: present page" },
    () => (V(void 0, !0), [])
  ), await h.Editor.registerBlockContextMenuItem(
    { key: "slide-present-block", label: "Present block as slides" },
    (c) => {
      const l = typeof c?.blockUuid == "string" ? c.blockUuid : void 0;
      V(l, !0);
    }
  ), await S(), await O(), h.App.onSettingsChanged(() => S()), h.App.onThemeModeChanged(() => O());
});
export {
  Rt as run
};
