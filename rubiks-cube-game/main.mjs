const Me = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class j extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const dt = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function o(e) {
  throw new j(e);
}
function _(e) {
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
    const l = _(a);
    return r += l, (l > 32768 || r > 65536) && o("Resource_limit"), a;
  }
  function s(a, l) {
    if ((++t > 4096 || l > 16 || (r += 16) > 65536) && o("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return i(a);
    if (typeof a == "number")
      return Number.isFinite(a) || o("Invalid_request"), a;
    (typeof a != "object" || n.has(a)) && o("Invalid_request");
    const p = Array.isArray(a), m = Object.getPrototypeOf(a);
    (p ? m !== Array.prototype : m !== Object.prototype && m !== null) && o("Invalid_request"), n.add(a);
    try {
      const k = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(k).some((E) => typeof E != "string") && o("Invalid_request"), p)
        return a.length > 4096 && o("Resource_limit"), Object.keys(k).length !== a.length + 1 && o("Invalid_request"), Array.from({ length: a.length }, (E, U) => {
          const g = k[String(U)];
          return (!g || !("value" in g)) && o("Invalid_request"), s(g.value, l + 1);
        });
      const C = /* @__PURE__ */ Object.create(null);
      for (const E of Object.keys(k)) {
        const U = k[E];
        "value" in U || o("Invalid_request"), U.value !== void 0 && (C[i(E)] = s(U.value, l + 1));
      }
      return C;
    } finally {
      n.delete(a);
    }
  }
  return s(e, 0);
}
function u(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && o("Invalid_request"), e;
  if (typeof e == "string")
    return f(e), e.length || o("Invalid_request"), e;
  const t = f(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && o("Invalid_request"), { uuid: t.uuid };
}
function We(e) {
  if (e === void 0) return !1;
  const t = f(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function yt(e) {
  typeof e != "string" && o("Invalid_request"), f(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || o("Invalid_request"), t;
}
function q(e) {
  return new Proxy(Object.freeze(e), {
    get(t, r, n) {
      if (r !== "then")
        return typeof r == "string" && !Object.prototype.hasOwnProperty.call(t, r) && o("Unsupported"), Reflect.get(t, r, n);
    }
  });
}
function Ye(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function pe(e) {
  const t = f(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema"].includes(r) && o("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && o("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(r) || typeof n != "boolean") && o("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && o("Invalid_request"), t;
}
function re(e, t = !1) {
  const r = f(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && o("Resource_limit");
  for (const [i, s] of n)
    Y(i), s === null ? t || o("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && o("Unsupported");
  return Object.fromEntries(n);
}
function gt(e) {
  const t = f(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && o("Invalid_request"), r === "keepUUID" && n && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function ht(e) {
  const t = f(e);
  let r = 0, n = 0;
  const i = (s) => {
    ++r > 32 && o("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
    for (const l of Object.keys(s))
      (l === "uuid" || l === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(l) || o("Invalid_request");
    typeof s.content != "string" && o("Invalid_request");
    const a = re(
      "properties" in s ? s.properties : {}
    );
    return n += Object.keys(a).length, n > 32 && o("Resource_limit"), "children" in s && !Array.isArray(s.children) && o("Invalid_request"), {
      content: T(s.content),
      properties: a,
      children: Array.isArray(s.children) ? s.children.map(i) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(i);
}
function Ne(e) {
  const t = f(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && o("Invalid_request"), re("properties" in t ? t.properties : {});
}
function Y(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && o("Invalid_request"), _(e) > 64 && o("Resource_limit"), e;
}
function T(e) {
  return typeof e != "string" && o("Invalid_request"), f(e);
}
function pt(e, t, r = !1) {
  if (e === void 0) return;
  const n = f(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  for (const [i, s] of Object.entries(n))
    t.includes(i) || o("Invalid_request"), r && typeof s != "boolean" && o("Invalid_request"), (!r || s !== !1) && o("Unsupported");
}
function bt(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > Me.length || t.some((r) => !Me.includes(r)) || new Set(t).size !== t.length) && o("Invalid_request"), q({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let F = null, K = null, Ie = !1, V = !1;
const L = /* @__PURE__ */ new Set(), _e = [], ne = [];
let qe = 0;
function Oe(e) {
  return L.add(e), Promise.prototype.then.call(
    e,
    () => L.delete(e),
    () => L.delete(e)
  ), e;
}
class mt extends Promise {
  then(t, r) {
    return Oe(super.then(t, r));
  }
}
function c(e) {
  if (!F) return Promise.reject(new j("Invalid_request"));
  const t = e(F).catch((r) => {
    throw typeof r == "string" && dt.has(r) ? new j(r) : r;
  });
  return Oe(t);
}
function vt(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new j("Unsupported")) : Ie ? e === void 0 ? Promise.resolve() : Promise.reject(new j("Unsupported")) : new mt(
    (t, r) => _e.push({ callback: e, resolve: t, reject: r })
  );
}
const kt = 32, wt = 8192, It = 2048;
let N = 0;
function _t(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(f(e));
  } catch (t) {
    if (t instanceof j) return `<${t.code}>`;
    throw t;
  }
}
function qt(e, t) {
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
function D(e, t) {
  if (ne.length >= kt) {
    N++;
    return;
  }
  const r = qt(
    t.map(_t).join(" "),
    It
  ), n = _(r);
  if (qe + n > wt) {
    N++;
    return;
  }
  qe += n, ne.push({ level: e, text: r });
}
function He(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const r = f({ query: e, inputs: t });
  return c(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function At(e) {
  const t = f(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const r of Object.keys(t)) r !== "text" && o("Unsupported");
  return c((r) => r.querySimple(t));
}
const Te = /* @__PURE__ */ new Map(), ge = /* @__PURE__ */ new Map(), de = /* @__PURE__ */ new Map();
function Pt(e) {
  let t = "";
  for (const r of e) t += `${r.length}:${r}`;
  return t;
}
function xt(e) {
  return c(
    (t) => t.allocateCallback(
      (r, n) => se(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function jt(e, t, r) {
  const n = Pt(e);
  r.set(n, t);
  let i = ge.get(n);
  return i || (i = xt((s) => {
    const a = Te.get(n);
    if (a) return a(s);
  }), ge.set(n, i)), i;
}
function Qe(e) {
  Te.delete(e);
  const t = ge.get(e);
  return t ? (ge.delete(e), t) : null;
}
function Je(e) {
  e.length !== 0 && Promise.all(e).then((t) => c((r) => r.releaseCallbacks(t))).catch(
    (t) => D("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function St(e, t) {
  const r = de.get(e), n = [];
  for (const i of t.keys())
    if (!r || !r.has(i)) {
      const s = Qe(i);
      s && n.push(s);
    }
  Je(n);
}
function Ct(e, t) {
  const r = [];
  for (const n of [...de.get(e) ?? []])
    if (!t.has(n)) {
      const i = Qe(n);
      i && r.push(i);
    }
  for (const [n, i] of t) Te.set(n, i);
  t.size === 0 ? de.delete(e) : de.set(e, new Set(t.keys())), Je(r);
}
async function ye(e, t, r, n) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && oe.has(e))
    return await ye(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await jt(r, e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return _(e) > 65536 && o("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || o("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && o("Resource_limit");
    const i = [];
    for (let s = 0; s < e.length; s++)
      i.push(await ye(e[s], t + 1, [...r, String(s)], n));
    return i;
  }
  if (typeof e == "object") {
    const i = Object.getPrototypeOf(e);
    i !== Object.prototype && i !== null && o("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e)) {
      _(a) > 128 && o("Resource_limit");
      const l = e[a];
      l !== void 0 && (s[a] = await ye(l, t + 1, [...r, a], n));
    }
    return s;
  }
  o("Invalid_request");
}
const Be = /* @__PURE__ */ new Map();
let Ae = !1, Pe = !1, xe = !1;
function et() {
  if (Be.size !== 0) {
    if (!F) {
      xe = !0;
      return;
    }
    Pe = !0, !Ae && (Ae = !0, Oe(Promise.resolve().then(Ot)));
  }
}
async function Ee(e, t) {
  const r = /* @__PURE__ */ new Map();
  try {
    const n = await ye(await t(), 0, [e], r);
    await c((i) => i.setUiTree(e, n)), Ct(e, r);
  } catch (n) {
    throw St(e, r), n;
  }
}
async function Ot() {
  for (; Pe; ) {
    Pe = !1;
    for (const [e, t] of Be)
      try {
        await Ee(e, t);
      } catch (r) {
        D("error", [r instanceof Error ? r : String(r)]);
      }
  }
  Ae = !1;
}
const oe = /* @__PURE__ */ new WeakSet();
function Tt(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, et());
    }
  };
  return oe.add(r), r;
}
function be(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), _(e) > 64 && o("Resource_limit"), e;
}
function h(e, t) {
  for (const r of Object.keys(e))
    t.includes(r) || o("Invalid_request");
}
function y(e, t) {
  return Object.freeze({ type: e, ...t });
}
const d = q({
  text(e) {
    return typeof e == "string" ? y("text", { content: e }) : (h(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), y("text", e));
  },
  button(e) {
    return h(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && o("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && o("Invalid_request"), y("button", e);
  },
  input(e) {
    return h(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && o("Invalid_request"), y("text-input", e);
  },
  checkbox(e) {
    return h(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && o("Invalid_request"), y("checkbox", e);
  },
  link(e) {
    return h(e, ["label", "url"]), y("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? y("column", { children: e }) : (h(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), y("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? y("row", { children: e }) : (h(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !oe.has(e.flexWrap) && o("Invalid_request"), y("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return y("grid", { columns: 1, children: e });
    h(e, ["columns", "gap", "padding", "children"]);
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && oe.has(r)) && o("Invalid_request"), y("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return h(e, ["diameter", "fill", "stroke", "strokeWidth"]), y("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return h(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && o("Invalid_request"), y("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? y("overlay", { children: e }) : (h(e, ["alignment", "children"]), y("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return h(e, ["alignment", "child"]), y("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return h(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && o("Invalid_request"), y("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && oe.has(t)) && o("Invalid_request"), y("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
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
    return Array.isArray(e) ? y("canvas", { children: e }) : (h(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && o("Invalid_request"), y("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return h(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && o("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return h(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return h(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), y("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return h(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && o("Invalid_request"), y("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return h(e, ["tex", "display", "color", "fontSize"]), y("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? y("rich-text", { runs: e }) : (h(e, ["runs"]), y("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return h(e, ["key", "group", "child"]), y("drop-target", e);
  },
  dragSource(e) {
    h(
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
    return h(e, ["uuid", "editable"]), y("block", e);
  }
});
function le(e, t, r) {
  if (!V) return Promise.reject(new j("Unsupported"));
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
      (a, l) => se(a, async () => (await r(l), []))
    )
  );
}
function $e(e) {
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
const Q = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, Fe = {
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
  return typeof t != "function" && o("Invalid_request"), Q[e].push(t), Fe[e] ? Promise.resolve() : c(
    (r) => r.subscribeEvent(
      e,
      (n, i) => se(n, async () => {
        const s = f(i);
        for (const a of Q[e]) await a(s);
        return [];
      })
    )
  ).then(
    () => {
      Fe[e] = !0;
    },
    (r) => {
      const n = Q[e].indexOf(t);
      throw n >= 0 && Q[e].splice(n, 1), r;
    }
  );
}
const Bt = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], Et = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function Ve(e) {
  const t = f(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t;
  for (const l of Object.keys(r))
    ["url", "method", "headers", "body"].includes(l) || o("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && o("Invalid_request"), _(r.url) > 2048 && o("Resource_limit");
  const i = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  Bt.includes(i) || o("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && o("Invalid_request");
    const l = Object.entries(r.headers);
    l.length > 32 && o("Resource_limit");
    const p = /* @__PURE__ */ new Set();
    for (const [m, k] of l) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(m) || _(m) > 64 || typeof k != "string" || /[\u0000-\u001f\u007f]/.test(k)) && o("Invalid_request"), _(k) > 2048 && o("Resource_limit");
      const C = m.toLowerCase();
      (Et.has(C) || p.has(C)) && o("Invalid_request"), p.add(C), s[m] = k;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && o("Invalid_request"), _(r.body) > 24 * 1024 && o("Resource_limit"));
  const a = { url: r.url, method: i, headers: s };
  return typeof r.body == "string" && (a.body = r.body), f(a);
}
function Ut(e) {
  const t = f(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && o("Invalid_request"), q({
    status: r.status,
    headers: Ye(r.headers),
    body: r.body
  });
}
const ie = /* @__PURE__ */ new Map();
let Z = null;
function Rt(e) {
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
async function zt(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = ie.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Ye(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (ie.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (ie.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function Dt() {
  if (!Z) {
    const e = B(
      "network",
      (t) => zt(t)
    );
    Z = e, e.catch(() => {
      Z === e && (Z = null);
    });
  }
  return Z;
}
function Mt(e, t) {
  const r = f(t), n = ["key", "title", "width", "height", "chrome"];
  (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => !n.includes(s)) || typeof r.key != "string" || typeof r.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.title.length || r.width !== void 0 && (typeof r.width != "number" || r.width <= 0 || r.width > 1) || r.height !== void 0 && (typeof r.height != "number" || r.height <= 0 || r.height > 1) || r.chrome !== void 0 && r.chrome !== "framed" && r.chrome !== "frameless") && o("Invalid_request"), (_(r.key) > 64 || _(r.title) > 128) && o("Resource_limit");
  const i = { key: r.key, title: r.title, kind: e };
  return typeof r.width == "number" && (i.width = r.width), typeof r.height == "number" && (i.height = r.height), typeof r.chrome == "string" && (i.chrome = r.chrome), i;
}
async function me(e, t, r) {
  r !== void 0 && typeof r != "function" && o("Invalid_request");
  const n = Mt(e, t), i = n.key;
  await c((s) => s.registerSurface(n)), r !== void 0 && (await Ee(i, r), Be.set(i, r));
}
function b(e, ...t) {
  const r = f([e, ...t]);
  return c((n) => n.graphSchema(r));
}
const ue = /* @__PURE__ */ new Set();
function Le(e) {
  typeof e != "function" && o("Invalid_request"), (!K?.grantedCapabilities.includes("graph_read") || !K.grantedCapabilities.includes("db_query")) && o("Permission_denied"), Q.db.length || B("db", async (r) => {
    for (const n of [...ue])
      ue.has(n) && await n(r);
  });
  const t = (r) => e(r);
  return ue.add(t), () => {
    ue.delete(t);
  };
}
const I = q({
  ready: vt,
  get baseInfo() {
    return K || o("Invalid_request"), K;
  },
  Editor: q({
    getAllTags: () => b("getAllTags"),
    getAllProperties: () => b("getAllProperties"),
    getTagsByName: (e) => b("getTagsByName", e),
    getTag: (e) => b("getTag", u(e)),
    getTagObjects: (e) => b("getTagObjects", u(e)),
    getProperty: (e) => b("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: r, ...n } = t;
      if (r === void 0)
        return b("createTag", e, n);
      const i = f(r);
      Array.isArray(i) || o("Invalid_request"), i.length > 32 && o("Resource_limit");
      for (const s of i)
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Y(s.name);
      return b("createTagWithProperties", e, n, i);
    },
    upsertProperty(e, t = {}, r = {}) {
      return b("upsertProperty", e, t, r);
    },
    removeProperty: (e) => b("removeProperty", e),
    addBlockTag(e, t) {
      return b("addBlockTag", u(e), u(t));
    },
    removeBlockTag(e, t) {
      return b("removeBlockTag", u(e), u(t));
    },
    addTagProperty(e, t) {
      return b("addTagProperty", u(e), u(t));
    },
    removeTagProperty(e, t) {
      return b("removeTagProperty", u(e), u(t));
    },
    addTagExtends(e, t) {
      return b("addTagExtends", u(e), u(t));
    },
    removeTagExtends(e, t) {
      return b("removeTagExtends", u(e), u(t));
    },
    setPropertyNodeTags(e, t) {
      return b("setPropertyNodeTags", u(e), t);
    },
    addPropertyValueChoices(e, t) {
      return b("addPropertyValueChoices", u(e), t.map(u));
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
      const n = u(e), i = ht(t), s = gt(r);
      return c((a) => a.insertBatchBlock(n, i, s));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = u(e), i = T(t), s = Ne(r);
      return c(
        (a) => a.insertPageBlock(n, i, "prepend", s)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = u(e), i = T(t), s = Ne(r);
      return c(
        (a) => a.insertPageBlock(n, i, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const r = u(e), n = re(t, !0);
      return c((i) => i.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = u(e), n = re(t);
      return c((i) => i.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = u(e), i = T(t), s = f(r);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      const { properties: a = {}, ...l } = s, p = re(a), m = pe(l);
      return c(
        (k) => k.createBlockWithProperties(n, i, m, p)
      );
    },
    getCurrentPageBlocksTree() {
      return c((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return c((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = u(e), n = yt(t);
      return c((i) => i.getBlockProperty(r, n));
    },
    getPageProperties(e) {
      const t = u(e);
      return c((r) => r.getPageProperties(t));
    },
    getTodayPage() {
      return c((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && o("Unsupported"), c((t) => t.getAllPages());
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
      const n = u(e), i = u(t), s = f(r);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([a, l]) => !["before", "children"].includes(a) || typeof l != "boolean"
      ) || s.before && s.children) && o("Invalid_request"), c((a) => a.moveBlock(n, i, s));
    },
    createPage(e, t, r = {}) {
      const n = T(e), i = f(r);
      if (n.trim() || o("Invalid_request"), t !== void 0) {
        const s = f(t);
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Object.keys(s).length && o("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const [s, a] of Object.entries(i))
        s === "customUUID" ? (typeof a != "string" && o("Invalid_request"), pe({ customUUID: a })) : s === "redirect" ? a !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(s) ? o("Unsupported") : o("Invalid_request");
      return c((s) => s.createPage(n, i));
    },
    renamePage(e, t) {
      const r = u(e), n = T(t);
      return n.trim() || o("Invalid_request"), c((i) => i.renamePage(r, n));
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
      const r = We(t), n = u(e);
      return c(
        (i) => r ? i.getBlockTree(n) : i.getBlock(n)
      );
    },
    getPage(e, t) {
      We(t) && o("Unsupported");
      const r = u(e);
      return c((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = u(e);
      return c((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = u(e), i = T(t), s = pe(r);
      return c((a) => a.insertBlock(n, i, s));
    },
    updateBlock(e, t, r = {}) {
      const n = u(e), i = T(t), s = f(r);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      for (const l of Object.keys(s))
        l === "schema" && o("Unsupported"), l !== "properties" && o("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && o("Invalid_request"), Object.keys(a).length > 32 && o("Resource_limit");
      for (const [l, p] of Object.entries(a))
        Y(l), p !== null && !["string", "number", "boolean"].includes(typeof p) && o("Unsupported");
      return c(
        (l) => l.updateBlock(
          n,
          i,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const i = u(e), s = Y(t), a = f(r);
      if (a === null && o("Invalid_request"), Array.isArray(a) || n?.reset || n?.entityId) {
        const l = f(n ?? {});
        for (const [p, m] of Object.entries(l))
          (!["reset", "entityId"].includes(p) || typeof m != "boolean") && o("Invalid_request");
        return b(
          "assignProperty",
          i,
          s,
          Array.isArray(a) ? a : [a],
          l.reset ?? !1,
          l.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && o("Unsupported"), pt(n, ["reset", "entityId"], !0), c((l) => l.upsertBlockProperty(i, s, a));
    },
    removeBlockProperty(e, t) {
      const r = u(e), n = Y(t);
      return c((i) => i.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = u(e);
      return c((r) => r.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return le("block-context-menu", e, t);
    }
  }),
  DB: q({
    onChanged: Le,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), Le(({ blocks: r, txData: n, txMeta: i }) => {
        const s = r.find((a) => a.uuid === e);
        if (s) return t(s, n, i);
      });
    },
    q: He,
    datascriptQuery: He,
    querySimple: At
  }),
  state: Tt,
  ui: d,
  useSettingsSchema(e) {
    if (!V) return Promise.reject(new j("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((r) => {
      const n = f(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && o("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && o("Invalid_request"), n;
    });
    return c((r) => r.useSettingsSchema(t));
  },
  Settings: q({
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
  Network: q({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = Ve(e);
      return Ut(await c((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = Ve(e), n = Rt(t);
      await Dt();
      const i = f(await c((a) => a.networkFetchStream(r)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && o("Invalid_request");
      const s = i.streamId;
      return ie.set(s, n), q({
        streamId: s,
        async cancel() {
          ie.delete(s), await c((a) => a.networkCancelStream(s));
        }
      });
    }
  }),
  UI: q({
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
      return me("panel", e, t);
    },
    async setTree(e, t) {
      const r = be(e);
      await Ee(r, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && o("Invalid_request"), me("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && o("Invalid_request"), me("popup", e, t);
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
      const r = be(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await c((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = be(e);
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
  App: q({
    navigate(e) {
      return c((t) => t.navigate($e(e)));
    },
    openInSidebar(e) {
      return c((t) => t.openInSidebar($e(e)));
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
      return le("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return le("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return le("command-palette", e, t);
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
  Commands: q({
    registerEditorCommand(e, t) {
      if (!V) return Promise.reject(new j("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const r = f(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((i) => {
        const s = i.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && o("Invalid_request"), (_(r.key) > 64 || _(r.label) > 128) && o("Resource_limit");
      const n = { key: r.key, label: r.label };
      return c(
        (i) => i.registerEditorCommand(
          n,
          (s) => se(s, async () => {
            const a = await t();
            return f(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: I });
Object.defineProperty(globalThis, "console", {
  value: q({
    log: (...e) => D("info", e),
    info: (...e) => D("info", e),
    warn: (...e) => D("warn", e),
    error: (...e) => D("error", e),
    debug: (...e) => D("debug", e)
  })
});
async function tt() {
  for (; ; ) {
    for (; L.size; ) await Promise.allSettled([...L]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), L.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function se(e, t) {
  F && o("Invalid_request"), F = e;
  try {
    const r = await t();
    return xe && (xe = !1, et()), await tt(), r;
  } finally {
    try {
      for (; ne.length; ) {
        const r = ne.shift();
        await c((n) => n.log(r.level, r.text));
      }
      if (N) {
        const r = N;
        N = 0, await c(
          (n) => n.log("warn", `${r} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      ne.length = 0, qe = 0, N = 0, F = null;
    }
  }
}
async function rr(e) {
  if (V && o("Invalid_request"), Ie) return [];
  V = !0;
  try {
    return await se(e, async () => {
      K = bt(await c((r) => r.getPluginInfo())), Ie = !0;
      const t = [];
      for (const r of _e.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const n = r.callback?.(K);
            return r.resolve(), n;
          }).then(
            () => r.resolve(),
            (n) => {
              throw r.reject(n), n;
            }
          )
        );
      return await Promise.all(t), await tt(), [];
    });
  } catch (t) {
    for (const r of _e.splice(0))
      r.reject(t);
    throw t;
  } finally {
    V = !1;
  }
}
const A = ["U", "R", "F", "D", "L", "B"], Ke = ["", "'", "2"], z = 34, J = 4, M = z * 3 + J * 2, Ue = 12, x = M + Ue, w = 20, je = w * 2 + M * 4 + Ue * 3, Se = w * 2 + M * 3 + Ue * 2, Wt = "#111c2df2", Nt = "#31445f", ee = "#e5edf7", te = "#91a4bd", Ge = "#38bdf8", Ht = "#172335", $t = "#0f172a", W = I.state(0), rt = I.state(0), S = I.state([]), he = I.state([]), R = I.state("U"), G = I.state("Solved cube. Scramble it or click a face/button to turn."), v = { scale: 1, offsetX: 0, offsetY: 0, panelWidth: 272 };
let ve = 2654435769;
const Xe = {
  U: "#f8fafc",
  R: "#dc2626",
  F: "#16a34a",
  D: "#facc15",
  L: "#f97316",
  B: "#2563eb"
}, Ft = /* @__PURE__ */ new Set(["U", "D"]), Vt = { U: 0, R: 1, F: 2, D: 3, L: 4, B: 5 }, nt = [
  { face: "U", x: w + x, y: w },
  { face: "L", x: w, y: w + x },
  { face: "F", x: w + x, y: w + x },
  { face: "R", x: w + x * 2, y: w + x },
  { face: "B", x: w + x * 3, y: w + x },
  { face: "D", x: w + x, y: w + x * 2 }
], ot = {
  U: { normal: [0, 1, 0], right: [1, 0, 0], down: [0, 0, 1] },
  R: { normal: [1, 0, 0], right: [0, 0, -1], down: [0, -1, 0] },
  F: { normal: [0, 0, 1], right: [1, 0, 0], down: [0, -1, 0] },
  D: { normal: [0, -1, 0], right: [1, 0, 0], down: [0, 0, -1] },
  L: { normal: [-1, 0, 0], right: [0, 0, 1], down: [0, -1, 0] },
  B: { normal: [0, 0, -1], right: [-1, 0, 0], down: [0, -1, 0] }
}, it = (e, t) => e[0] * t[0] + e[1] * t[1] + e[2] * t[2], Lt = (e, t) => [
  e[1] * t[2] - e[2] * t[1],
  e[2] * t[0] - e[0] * t[2],
  e[0] * t[1] - e[1] * t[0]
], Ze = (e, t) => {
  const r = Lt(e, t), n = it(e, t);
  return [
    -r[0] + e[0] * n,
    -r[1] + e[1] * n,
    -r[2] + e[2] * n
  ];
}, st = (e, t) => `${e.join(",")}|${t.join(",")}`, Ce = [], at = /* @__PURE__ */ new Map();
for (const e of A) {
  const t = ot[e];
  for (let r = 0; r < 3; r += 1)
    for (let n = 0; n < 3; n += 1) {
      const i = [0, 0, 0];
      for (let s = 0; s < 3; s += 1)
        i[s] = t.normal[s] + (n - 1) * t.right[s] + (r - 1) * t.down[s];
      at.set(st(i, t.normal), Ce.length), Ce.push({ position: i, normal: [...t.normal] });
    }
}
function Re() {
  return A.flatMap((e) => Array(9).fill(e));
}
let X = Re();
function Kt(e, t) {
  const r = ot[t].normal, n = [...e];
  return Ce.forEach((i, s) => {
    if (it(i.position, r) !== 1) return;
    const a = Ze(r, i.position), l = Ze(r, i.normal), p = at.get(st(a, l));
    p !== void 0 && (n[p] = e[s]);
  }), n;
}
function ze(e) {
  const t = e.endsWith("2") ? 2 : e.endsWith("'") ? 3 : 1;
  for (let r = 0; r < t; r += 1) X = Kt(X, e[0]);
}
function H() {
  return X.every((e, t) => e === A[Math.floor(t / 9)]);
}
function ke() {
  return ve = Math.imul(ve, 1664525) + 1013904223 >>> 0, ve / 4294967296;
}
function $(e, t) {
  return `${e}${t}`;
}
function Gt(e) {
  if (e.endsWith("2")) return e;
  const t = e[0];
  return $(t, e.endsWith("'") ? "" : "'");
}
function Xt() {
  const e = {};
  for (const t of A) {
    const r = Vt[t] * 9;
    e[t] = X.slice(r, r + 9);
  }
  return e;
}
function ct(e) {
  if (H()) {
    G.value = S.value.length ? `Solved in ${S.value.length} turns. Scramble again or reset.` : "Solved cube. Scramble it or click a face/button to turn.";
    return;
  }
  G.value = e ?? "Keep turning. Click a sticker for a clockwise face turn, or use notation buttons.";
}
function fe(e) {
  ze(e), S.value = [...S.value, e], W.value += 1, ct(`${e} applied. ${H() ? "Solved!" : "Cube is still mixed."}`);
}
function Zt() {
  const e = S.value, t = e[e.length - 1];
  if (!t) {
    G.value = "Nothing to undo yet.", W.value += 1;
    return;
  }
  ze(Gt(t)), S.value = e.slice(0, -1), W.value += 1, ct(`Undid ${t}.`);
}
function Yt() {
  X = Re(), S.value = [], he.value = [], W.value += 1, G.value = "Solved cube. Scramble it or click a face/button to turn.";
}
function Qt() {
  X = Re();
  const e = [];
  let t = null;
  for (let r = 0; r < 18; r += 1) {
    let n = A[Math.floor(ke() * A.length)];
    for (; n === t; ) n = A[Math.floor(ke() * A.length)];
    const i = Ke[Math.floor(ke() * Ke.length)];
    e.push($(n, i)), t = n;
  }
  for (const r of e) ze(r);
  S.value = [], he.value = e, W.value += 1, G.value = "Scrambled. Solve it with face clicks or notation buttons.";
}
function Jt(e, t) {
  for (const r of nt)
    if (e >= r.x && e < r.x + M && t >= r.y && t < r.y + M) return r;
  return null;
}
function er(e) {
  const t = e;
  if (!t || typeof t.x != "number" || typeof t.y != "number") return null;
  const r = v.scale || 1;
  return Jt(t.x / r, t.y / r)?.face ?? null;
}
async function tr() {
  try {
    const t = (await I.App.getHostInfo())?.viewport, r = typeof t?.width == "number" && t.width > 0 ? t.width : 1150, n = typeof t?.height == "number" && t.height > 0 ? t.height : 760, i = r < 560 ? 150 : r < 760 ? 200 : 292;
    v.panelWidth = i;
    const s = Math.max(80, r - i - 54), a = Math.max(180, n - 16), l = Math.max(0.18, Math.min(1.08, Math.min(s / je, a / Se)));
    v.scale = l, v.offsetX = 12 + Math.max(0, (s - je * l) / 2), v.offsetY = 8 + Math.max(0, (a - Se * l) / 2);
  } catch {
    v.scale = 0.9, v.offsetX = 20, v.offsetY = 8;
  }
  rt.value += 1;
}
function O(e, t, r = "outline") {
  return d.button({ label: e, variant: r, onPress: t });
}
function we(e, t) {
  return d.row({ main: "space-between", cross: "center" }, [
    d.text({ content: e, size: 12, color: te }),
    d.text({ content: t, size: 12, weight: 650, color: ee })
  ]);
}
I.ready(async () => {
  async function e() {
    await tr(), await I.UI.setPopupVisible("main", !0);
  }
  await I.App.registerToolbarItem(
    { key: "rubiks-cube-game", label: "Open Rubik's Cube", icon: "grid-3x3" },
    e
  ), await I.App.registerCommandPalette(
    { key: "rubiks-cube-game-open", label: "Rubik's Cube: open game" },
    e
  ), await I.UI.popup({ key: "main", title: "Rubik's Cube", width: 1, height: 1, chrome: "frameless" }, () => {
    W.value, rt.value;
    const t = v.scale, r = (g) => g * t, n = (g) => Math.max(1, Math.round(r(g))), i = Xt(), s = S.value, a = s.length ? s[s.length - 1] : null, l = a ? a[0] : null, p = [
      d.positioned({
        key: "net-surface",
        x: 0,
        y: 0,
        child: d.column({ width: n(je), height: n(Se), background: Ht, borderColor: "#29415f", borderWidth: n(2), cornerRadius: n(14) }, [])
      })
    ];
    for (const g of nt) {
      const P = g.face === l;
      p.push(d.positioned({
        key: `face-shell-${g.face}`,
        x: r(g.x - 3),
        y: r(g.y - 3),
        child: d.column({
          width: n(M + 6),
          height: n(M + 6),
          background: P ? "#0ea5e733" : "#00000000",
          borderColor: P ? Ge : "#26374f",
          borderWidth: n(P ? 3 : 1),
          cornerRadius: n(8)
        }, [])
      })), i[g.face].forEach((ae, ce) => {
        const lt = Math.floor(ce / 3), ut = ce % 3, De = ae, ft = ce === 4;
        p.push(d.positioned({
          key: `sticker-${g.face}-${ce}`,
          x: r(g.x + ut * (z + J)),
          y: r(g.y + lt * (z + J)),
          child: d.column({
            width: n(z),
            height: n(z),
            background: Xe[De],
            borderColor: $t,
            borderWidth: n(1),
            cornerRadius: n(5)
          }, [])
        })), ft && p.push(d.positioned({
          key: `center-${g.face}`,
          x: r(g.x + z + J + 12),
          y: r(g.y + z + J + 9),
          child: d.text({ content: g.face, size: n(12), weight: 800, color: Ft.has(De) ? "#111827" : "#f8fafc" })
        }));
      });
    }
    const m = s.slice(-10), k = m.length ? m.join(" ") : "No turns yet.", C = he.value.length ? he.value.join(" ") : "No active scramble.", E = [
      d.row({ gap: 6, flexWrap: !0, cross: "center" }, [
        d.text({ content: `Face: ${R.value}`, size: 12, weight: 800, color: Xe[R.value] }),
        O("Change", () => {
          const g = A.indexOf(R.value);
          R.value = A[(g + 1) % A.length], W.value += 1;
        }, "outline")
      ]),
      d.row({ gap: 6, flexWrap: !0 }, [
        O("Clockwise", () => fe($(R.value, "")), "primary"),
        O("Inverse", () => fe($(R.value, "'")), "outline"),
        O("Half turn", () => fe($(R.value, "2")), "outline")
      ])
    ], U = d.column({ gap: 11, padding: 16, width: v.panelWidth, heightViewport: 0.94, background: Wt, borderColor: Nt, borderWidth: 1, cornerRadius: 16 }, [
      d.row({ main: "space-between", cross: "center" }, [
        d.text({ content: "Rubik's Cube", size: 20, weight: 750, color: ee }),
        d.text({ content: H() ? "solved" : "mixed", size: 11, weight: 700, color: H() ? "#34d399" : Ge })
      ]),
      d.text({ content: G.value, size: 13, color: H() && s.length ? "#6ee7b7" : ee, lineHeight: 19 }),
      d.column({ gap: 7 }, [
        we("Turns", String(s.length)),
        we("Last turn", a ?? "—"),
        we("State", H() ? "Solved" : "Mixed")
      ]),
      d.row({ gap: 8, flexWrap: !0 }, [
        O("Scramble", Qt, "primary"),
        O("Undo", Zt, "outline"),
        O("Reset", Yt, "outline")
      ]),
      d.column({ gap: 7 }, [
        d.text({ content: "Face turns", size: 11, weight: 700, color: te }),
        ...E
      ]),
      d.column({ gap: 6 }, [
        d.text({ content: "Scramble", size: 11, weight: 700, color: te }),
        d.text({ content: C, size: 11, color: ee, mono: !0, lineHeight: 16 })
      ]),
      d.column({ gap: 6 }, [
        d.text({ content: "Latest turns", size: 11, weight: 700, color: te }),
        d.text({ content: k, size: 11, color: ee, mono: !0, lineHeight: 16 })
      ]),
      d.text({ content: "Click any sticker to turn that face clockwise, or select a face and apply clockwise, inverse, or half turns in standard notation.", size: 11, color: te, lineHeight: 16 }),
      O("Close", () => void I.UI.setPopupVisible("main", !1), "outline")
    ]);
    return d.overlay([
      d.canvas({
        children: p,
        background: "#1f2937",
        offsetX: v.offsetX,
        offsetY: v.offsetY,
        scale: 1,
        panEnabled: !0,
        onViewport: (g) => {
          const P = g;
          !P || typeof P.offsetX != "number" || (v.offsetX = P.offsetX, v.offsetY = P.offsetY ?? v.offsetY);
        },
        onPointer: (g) => {
          const P = g, ae = er(g);
          P?.type === "up" && ae && fe($(ae, ""));
        }
      }),
      d.align({ alignment: "top-trailing", child: d.column({ padding: 18 }, [d.scroll(U)]) })
    ]);
  });
});
export {
  rr as run
};
