const _e = [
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
const Ve = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function o(e) {
  throw new O(e);
}
function q(e) {
  let t = 0;
  for (const r of e) {
    const n = r.codePointAt(0);
    n >= 55296 && n <= 57343 && o("Invalid_request"), t += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return t;
}
function d(e) {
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
    const k = Array.isArray(a), y = Object.getPrototypeOf(a);
    (k ? y !== Array.prototype : y !== Object.prototype && y !== null) && o("Invalid_request"), n.add(a);
    try {
      const m = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(m).some((x) => typeof x != "string") && o("Invalid_request"), k)
        return a.length > 4096 && o("Resource_limit"), Object.keys(m).length !== a.length + 1 && o("Invalid_request"), Array.from({ length: a.length }, (x, C) => {
          const U = m[String(C)];
          return (!U || !("value" in U)) && o("Invalid_request"), s(U.value, u + 1);
        });
      const _ = /* @__PURE__ */ Object.create(null);
      for (const x of Object.keys(m)) {
        const C = m[x];
        "value" in C || o("Invalid_request"), C.value !== void 0 && (_[i(x)] = s(C.value, u + 1));
      }
      return _;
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
    return d(e), e.length || o("Invalid_request"), e;
  const t = d(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && o("Invalid_request"), { uuid: t.uuid };
}
function Ie(e) {
  if (e === void 0) return !1;
  const t = d(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function Ke(e) {
  typeof e != "string" && o("Invalid_request"), d(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || o("Invalid_request"), t;
}
function P(e) {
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
function oe(e) {
  const t = d(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema"].includes(r) && o("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && o("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(r) || typeof n != "boolean") && o("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && o("Invalid_request"), t;
}
function Z(e, t = !1) {
  const r = d(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && o("Resource_limit");
  for (const [i, s] of n)
    V(i), s === null ? t || o("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && o("Unsupported");
  return Object.fromEntries(n);
}
function Ze(e) {
  const t = d(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && o("Invalid_request"), r === "keepUUID" && n && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function Fe(e) {
  const t = d(e);
  let r = 0, n = 0;
  const i = (s) => {
    ++r > 32 && o("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
    for (const u of Object.keys(s))
      (u === "uuid" || u === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(u) || o("Invalid_request");
    typeof s.content != "string" && o("Invalid_request");
    const a = Z(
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
function qe(e) {
  const t = d(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && o("Invalid_request"), Z("properties" in t ? t.properties : {});
}
function V(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && o("Invalid_request"), q(e) > 64 && o("Resource_limit"), e;
}
function T(e) {
  return typeof e != "string" && o("Invalid_request"), d(e);
}
function Ge(e, t, r = !1) {
  if (e === void 0) return;
  const n = d(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  for (const [i, s] of Object.entries(n))
    t.includes(i) || o("Invalid_request"), r && typeof s != "boolean" && o("Invalid_request"), (!r || s !== !1) && o("Unsupported");
}
function Je(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > _e.length || t.some((r) => !_e.includes(r)) || new Set(t).size !== t.length) && o("Invalid_request"), P({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let L = null, H = null, ae = !1, D = !1;
const N = /* @__PURE__ */ new Set(), ce = [], F = [];
let ue = 0;
function ye(e) {
  return N.add(e), Promise.prototype.then.call(
    e,
    () => N.delete(e),
    () => N.delete(e)
  ), e;
}
class Qe extends Promise {
  then(t, r) {
    return ye(super.then(t, r));
  }
}
function c(e) {
  if (!L) return Promise.reject(new O("Invalid_request"));
  const t = e(L).catch((r) => {
    throw typeof r == "string" && Ve.has(r) ? new O(r) : r;
  });
  return ye(t);
}
function Xe(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new O("Unsupported")) : ae ? e === void 0 ? Promise.resolve() : Promise.reject(new O("Unsupported")) : new Qe(
    (t, r) => ce.push({ callback: e, resolve: t, reject: r })
  );
}
const Ye = 32, et = 8192, tt = 2048;
let $ = 0;
function rt(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(d(e));
  } catch (t) {
    if (t instanceof O) return `<${t.code}>`;
    throw t;
  }
}
function nt(e, t) {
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
function R(e, t) {
  if (F.length >= Ye) {
    $++;
    return;
  }
  const r = nt(
    t.map(rt).join(" "),
    tt
  ), n = q(r);
  if (ue + n > et) {
    $++;
    return;
  }
  ue += n, F.push({ level: e, text: r });
}
function Ae(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const r = d({ query: e, inputs: t });
  return c(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function ot(e) {
  const t = d(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const r of Object.keys(t)) r !== "text" && o("Unsupported");
  return c((r) => r.querySimple(t));
}
const ge = /* @__PURE__ */ new Map(), re = /* @__PURE__ */ new Map(), ee = /* @__PURE__ */ new Map();
function it(e) {
  let t = "";
  for (const r of e) t += `${r.length}:${r}`;
  return t;
}
function st(e) {
  return c(
    (t) => t.allocateCallback(
      (r, n) => Q(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function at(e, t, r) {
  const n = it(e);
  r.set(n, t);
  let i = re.get(n);
  return i || (i = st((s) => {
    const a = ge.get(n);
    if (a) return a(s);
  }), re.set(n, i)), i;
}
function Ee(e) {
  ge.delete(e);
  const t = re.get(e);
  return t ? (re.delete(e), t) : null;
}
function Re(e) {
  e.length !== 0 && Promise.all(e).then((t) => c((r) => r.releaseCallbacks(t))).catch(
    (t) => R("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function ct(e, t) {
  const r = ee.get(e), n = [];
  for (const i of t.keys())
    if (!r || !r.has(i)) {
      const s = Ee(i);
      s && n.push(s);
    }
  Re(n);
}
function ut(e, t) {
  const r = [];
  for (const n of [...ee.get(e) ?? []])
    if (!t.has(n)) {
      const i = Ee(n);
      i && r.push(i);
    }
  for (const [n, i] of t) ge.set(n, i);
  t.size === 0 ? ee.delete(e) : ee.set(e, new Set(t.keys())), Re(r);
}
async function te(e, t, r, n) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && G.has(e))
    return await te(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await at(r, e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return q(e) > 65536 && o("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || o("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && o("Resource_limit");
    const i = [];
    for (let s = 0; s < e.length; s++)
      i.push(await te(e[s], t + 1, [...r, String(s)], n));
    return i;
  }
  if (typeof e == "object") {
    const i = Object.getPrototypeOf(e);
    i !== Object.prototype && i !== null && o("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e)) {
      q(a) > 128 && o("Resource_limit");
      const u = e[a];
      u !== void 0 && (s[a] = await te(u, t + 1, [...r, a], n));
    }
    return s;
  }
  o("Invalid_request");
}
const pe = /* @__PURE__ */ new Map();
let le = !1, fe = !1, de = !1;
function Ue() {
  if (pe.size !== 0) {
    if (!L) {
      de = !0;
      return;
    }
    fe = !0, !le && (le = !0, ye(Promise.resolve().then(lt)));
  }
}
async function he(e, t) {
  const r = /* @__PURE__ */ new Map();
  try {
    const n = await te(await t(), 0, [e], r);
    await c((i) => i.setUiTree(e, n)), ut(e, r);
  } catch (n) {
    throw ct(e, r), n;
  }
}
async function lt() {
  for (; fe; ) {
    fe = !1;
    for (const [e, t] of pe)
      try {
        await he(e, t);
      } catch (r) {
        R("error", [r instanceof Error ? r : String(r)]);
      }
  }
  le = !1;
}
const G = /* @__PURE__ */ new WeakSet();
function ft(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, Ue());
    }
  };
  return G.add(r), r;
}
function ie(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), q(e) > 64 && o("Resource_limit"), e;
}
function b(e, t) {
  for (const r of Object.keys(e))
    t.includes(r) || o("Invalid_request");
}
function g(e, t) {
  return Object.freeze({ type: e, ...t });
}
const v = P({
  text(e) {
    return typeof e == "string" ? g("text", { content: e }) : (b(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), g("text", e));
  },
  button(e) {
    return b(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && o("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && o("Invalid_request"), g("button", e);
  },
  input(e) {
    return b(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && o("Invalid_request"), g("text-input", e);
  },
  checkbox(e) {
    return b(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && o("Invalid_request"), g("checkbox", e);
  },
  link(e) {
    return b(e, ["label", "url"]), g("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? g("column", { children: e }) : (b(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), g("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? g("row", { children: e }) : (b(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !G.has(e.flexWrap) && o("Invalid_request"), g("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return g("grid", { columns: 1, children: e });
    b(e, ["columns", "gap", "padding", "children"]);
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && G.has(r)) && o("Invalid_request"), g("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return b(e, ["diameter", "fill", "stroke", "strokeWidth"]), g("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return b(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && o("Invalid_request"), g("slider", e);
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
    return b(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && o("Invalid_request"), g("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && G.has(t)) && o("Invalid_request"), g("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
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
    return Array.isArray(e) ? g("canvas", { children: e }) : (b(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && o("Invalid_request"), g("canvas", {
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
    return b(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), g("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return b(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && o("Invalid_request"), g("media", e);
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
      t !== void 0 && typeof t != "function" && o("Invalid_request");
    return g("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return b(e, ["uuid", "editable"]), g("block", e);
  }
});
function X(e, t, r) {
  if (!D) return Promise.reject(new O("Unsupported"));
  typeof r != "function" && o("Invalid_request");
  const n = d(t);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && o("Invalid_request"), e === "shortcut" && typeof n.binding != "string" && o("Invalid_request");
  const i = {
    kind: e,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (i.icon = n.icon), typeof n.text == "string" && n.text.length > 0 && n.text.length <= 8 && (i.text = n.text), n.flip === !0 && (i.flip = !0), typeof n.binding == "string" && (i.binding = n.binding), c(
    (s) => s.registerChrome(
      d(i),
      (a, u) => Q(a, async () => (await r(u), []))
    )
  );
}
function Pe(e) {
  const t = d(e);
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
const K = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, je = {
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
  return typeof t != "function" && o("Invalid_request"), K[e].push(t), je[e] ? Promise.resolve() : c(
    (r) => r.subscribeEvent(
      e,
      (n, i) => Q(n, async () => {
        const s = d(i);
        for (const a of K[e]) await a(s);
        return [];
      })
    )
  ).then(
    () => {
      je[e] = !0;
    },
    (r) => {
      const n = K[e].indexOf(t);
      throw n >= 0 && K[e].splice(n, 1), r;
    }
  );
}
const dt = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], yt = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function xe(e) {
  const t = d(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t;
  for (const u of Object.keys(r))
    ["url", "method", "headers", "body"].includes(u) || o("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && o("Invalid_request"), q(r.url) > 2048 && o("Resource_limit");
  const i = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  dt.includes(i) || o("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && o("Invalid_request");
    const u = Object.entries(r.headers);
    u.length > 32 && o("Resource_limit");
    const k = /* @__PURE__ */ new Set();
    for (const [y, m] of u) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(y) || q(y) > 64 || typeof m != "string" || /[\u0000-\u001f\u007f]/.test(m)) && o("Invalid_request"), q(m) > 2048 && o("Resource_limit");
      const _ = y.toLowerCase();
      (yt.has(_) || k.has(_)) && o("Invalid_request"), k.add(_), s[y] = m;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && o("Invalid_request"), q(r.body) > 24 * 1024 && o("Resource_limit"));
  const a = { url: r.url, method: i, headers: s };
  return typeof r.body == "string" && (a.body = r.body), d(a);
}
function gt(e) {
  const t = d(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && o("Invalid_request"), P({
    status: r.status,
    headers: Be(r.headers),
    body: r.body
  });
}
const J = /* @__PURE__ */ new Map();
let M = null;
function pt(e) {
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
async function ht(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = J.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Be(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (J.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (J.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function bt() {
  if (!M) {
    const e = B(
      "network",
      (t) => ht(t)
    );
    M = e, e.catch(() => {
      M === e && (M = null);
    });
  }
  return M;
}
function vt(e, t) {
  const r = d(t), n = ["key", "title", "width", "height", "chrome"];
  (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => !n.includes(s)) || typeof r.key != "string" || typeof r.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.title.length || r.width !== void 0 && (typeof r.width != "number" || r.width <= 0 || r.width > 1) || r.height !== void 0 && (typeof r.height != "number" || r.height <= 0 || r.height > 1) || r.chrome !== void 0 && r.chrome !== "framed" && r.chrome !== "frameless") && o("Invalid_request"), (q(r.key) > 64 || q(r.title) > 128) && o("Resource_limit");
  const i = { key: r.key, title: r.title, kind: e };
  return typeof r.width == "number" && (i.width = r.width), typeof r.height == "number" && (i.height = r.height), typeof r.chrome == "string" && (i.chrome = r.chrome), i;
}
async function se(e, t, r) {
  r !== void 0 && typeof r != "function" && o("Invalid_request");
  const n = vt(e, t), i = n.key;
  await c((s) => s.registerSurface(n)), r !== void 0 && (await he(i, r), pe.set(i, r));
}
function w(e, ...t) {
  const r = d([e, ...t]);
  return c((n) => n.graphSchema(r));
}
const Y = /* @__PURE__ */ new Set();
function Se(e) {
  typeof e != "function" && o("Invalid_request"), (!H?.grantedCapabilities.includes("graph_read") || !H.grantedCapabilities.includes("db_query")) && o("Permission_denied"), K.db.length || B("db", async (r) => {
    for (const n of [...Y])
      Y.has(n) && await n(r);
  });
  const t = (r) => e(r);
  return Y.add(t), () => {
    Y.delete(t);
  };
}
const p = P({
  ready: Xe,
  get baseInfo() {
    return H || o("Invalid_request"), H;
  },
  Editor: P({
    getAllTags: () => w("getAllTags"),
    getAllProperties: () => w("getAllProperties"),
    getTagsByName: (e) => w("getTagsByName", e),
    getTag: (e) => w("getTag", l(e)),
    getTagObjects: (e) => w("getTagObjects", l(e)),
    getProperty: (e) => w("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: r, ...n } = t;
      if (r === void 0)
        return w("createTag", e, n);
      const i = d(r);
      Array.isArray(i) || o("Invalid_request"), i.length > 32 && o("Resource_limit");
      for (const s of i)
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), V(s.name);
      return w("createTagWithProperties", e, n, i);
    },
    upsertProperty(e, t = {}, r = {}) {
      return w("upsertProperty", e, t, r);
    },
    removeProperty: (e) => w("removeProperty", e),
    addBlockTag(e, t) {
      return w("addBlockTag", l(e), l(t));
    },
    removeBlockTag(e, t) {
      return w("removeBlockTag", l(e), l(t));
    },
    addTagProperty(e, t) {
      return w("addTagProperty", l(e), l(t));
    },
    removeTagProperty(e, t) {
      return w("removeTagProperty", l(e), l(t));
    },
    addTagExtends(e, t) {
      return w("addTagExtends", l(e), l(t));
    },
    removeTagExtends(e, t) {
      return w("removeTagExtends", l(e), l(t));
    },
    setPropertyNodeTags(e, t) {
      return w("setPropertyNodeTags", l(e), t);
    },
    addPropertyValueChoices(e, t) {
      return w("addPropertyValueChoices", l(e), t.map(l));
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
      const n = l(e), i = Fe(t), s = Ze(r);
      return c((a) => a.insertBatchBlock(n, i, s));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = l(e), i = T(t), s = qe(r);
      return c(
        (a) => a.insertPageBlock(n, i, "prepend", s)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = l(e), i = T(t), s = qe(r);
      return c(
        (a) => a.insertPageBlock(n, i, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const r = l(e), n = Z(t, !0);
      return c((i) => i.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = l(e), n = Z(t);
      return c((i) => i.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = l(e), i = T(t), s = d(r);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      const { properties: a = {}, ...u } = s, k = Z(a), y = oe(u);
      return c(
        (m) => m.createBlockWithProperties(n, i, y, k)
      );
    },
    getCurrentPageBlocksTree() {
      return c((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return c((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = l(e), n = Ke(t);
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
      const n = l(e), i = l(t), s = d(r);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([a, u]) => !["before", "children"].includes(a) || typeof u != "boolean"
      ) || s.before && s.children) && o("Invalid_request"), c((a) => a.moveBlock(n, i, s));
    },
    createPage(e, t, r = {}) {
      const n = T(e), i = d(r);
      if (n.trim() || o("Invalid_request"), t !== void 0) {
        const s = d(t);
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Object.keys(s).length && o("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const [s, a] of Object.entries(i))
        s === "customUUID" ? (typeof a != "string" && o("Invalid_request"), oe({ customUUID: a })) : s === "redirect" ? a !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(s) ? o("Unsupported") : o("Invalid_request");
      return c((s) => s.createPage(n, i));
    },
    renamePage(e, t) {
      const r = l(e), n = T(t);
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
      const r = Ie(t), n = l(e);
      return c(
        (i) => r ? i.getBlockTree(n) : i.getBlock(n)
      );
    },
    getPage(e, t) {
      Ie(t) && o("Unsupported");
      const r = l(e);
      return c((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = l(e);
      return c((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = l(e), i = T(t), s = oe(r);
      return c((a) => a.insertBlock(n, i, s));
    },
    updateBlock(e, t, r = {}) {
      const n = l(e), i = T(t), s = d(r);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      for (const u of Object.keys(s))
        u === "schema" && o("Unsupported"), u !== "properties" && o("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && o("Invalid_request"), Object.keys(a).length > 32 && o("Resource_limit");
      for (const [u, k] of Object.entries(a))
        V(u), k !== null && !["string", "number", "boolean"].includes(typeof k) && o("Unsupported");
      return c(
        (u) => u.updateBlock(
          n,
          i,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const i = l(e), s = V(t), a = d(r);
      if (a === null && o("Invalid_request"), Array.isArray(a) || n?.reset || n?.entityId) {
        const u = d(n ?? {});
        for (const [k, y] of Object.entries(u))
          (!["reset", "entityId"].includes(k) || typeof y != "boolean") && o("Invalid_request");
        return w(
          "assignProperty",
          i,
          s,
          Array.isArray(a) ? a : [a],
          u.reset ?? !1,
          u.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && o("Unsupported"), Ge(n, ["reset", "entityId"], !0), c((u) => u.upsertBlockProperty(i, s, a));
    },
    removeBlockProperty(e, t) {
      const r = l(e), n = V(t);
      return c((i) => i.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = l(e);
      return c((r) => r.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return X("block-context-menu", e, t);
    }
  }),
  DB: P({
    onChanged: Se,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), Se(({ blocks: r, txData: n, txMeta: i }) => {
        const s = r.find((a) => a.uuid === e);
        if (s) return t(s, n, i);
      });
    },
    q: Ae,
    datascriptQuery: Ae,
    querySimple: ot
  }),
  state: ft,
  ui: v,
  useSettingsSchema(e) {
    if (!D) return Promise.reject(new O("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((r) => {
      const n = d(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && o("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && o("Invalid_request"), n;
    });
    return c((r) => r.useSettingsSchema(t));
  },
  Settings: P({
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
      const r = d(t);
      return typeof r != "boolean" && typeof r != "number" && typeof r != "string" && o("Unsupported"), c((n) => n.updateSetting(e, r));
    }
  }),
  Network: P({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = xe(e);
      return gt(await c((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = xe(e), n = pt(t);
      await bt();
      const i = d(await c((a) => a.networkFetchStream(r)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && o("Invalid_request");
      const s = i.streamId;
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
      typeof e != "string" && o("Invalid_request"), await c((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, r) {
      const n = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(n)) && o("Invalid_request");
      const i = await c((a) => a.showToast(e, n)), s = d(i);
      return typeof s.key == "string" ? s.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return se("panel", e, t);
    },
    async setTree(e, t) {
      const r = ie(e);
      await he(r, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && o("Invalid_request"), se("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && o("Invalid_request"), se("popup", e, t);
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
      const r = ie(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await c((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = ie(e);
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
  App: P({
    navigate(e) {
      return c((t) => t.navigate(Pe(e)));
    },
    openInSidebar(e) {
      return c((t) => t.openInSidebar(Pe(e)));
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
      return X("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return X("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return X("command-palette", e, t);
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
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    }
  }),
  Commands: P({
    registerEditorCommand(e, t) {
      if (!D) return Promise.reject(new O("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const r = d(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((i) => {
        const s = i.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && o("Invalid_request"), (q(r.key) > 64 || q(r.label) > 128) && o("Resource_limit");
      const n = { key: r.key, label: r.label };
      return c(
        (i) => i.registerEditorCommand(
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
Object.defineProperty(globalThis, "logseq", { value: p });
Object.defineProperty(globalThis, "console", {
  value: P({
    log: (...e) => R("info", e),
    info: (...e) => R("info", e),
    warn: (...e) => R("warn", e),
    error: (...e) => R("error", e),
    debug: (...e) => R("debug", e)
  })
});
async function ze() {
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
  L && o("Invalid_request"), L = e;
  try {
    const r = await t();
    return de && (de = !1, Ue()), await ze(), r;
  } finally {
    try {
      for (; F.length; ) {
        const r = F.shift();
        await c((n) => n.log(r.level, r.text));
      }
      if ($) {
        const r = $;
        $ = 0, await c(
          (n) => n.log("warn", `${r} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      F.length = 0, ue = 0, $ = 0, L = null;
    }
  }
}
async function At(e) {
  if (D && o("Invalid_request"), ae) return [];
  D = !0;
  try {
    return await Q(e, async () => {
      H = Je(await c((r) => r.getPluginInfo())), ae = !0;
      const t = [];
      for (const r of ce.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const n = r.callback?.(H);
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
    for (const r of ce.splice(0))
      r.reject(t);
    throw t;
  } finally {
    D = !1;
  }
}
const mt = "#e2e8f0", kt = "#94a3b8", wt = "#0f172a", _t = "#334155", It = {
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
function $e(e, t) {
  const r = Array.from(e);
  return r.length > t ? `${r.slice(0, t - 1).join("")}…` : e;
}
function Oe(e) {
  let t = 0;
  for (const r of e) {
    const n = r.codePointAt(0) ?? 0;
    t += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return t;
}
function Ce(e) {
  const r = e?.preferences?.themeMode ?? e?.themeMode ?? e?.mode;
  return r === "dark" || r === "light" ? r : null;
}
function Te(e) {
  const t = e.split(/\r?\n/);
  for (let r = 0; r < t.length; r++) {
    const n = t[r].match(/^[ \t]{0,3}(`{3,})([A-Za-z0-9_-]+)?[ \t]*$/);
    if (!n) continue;
    const i = new RegExp("^[ \\t]{0,3}`{" + n[1].length + ",}[ \\t]*$");
    for (let s = r + 1; s < t.length; s++) {
      if (!i.test(t[s])) continue;
      const a = (n[2] || "").toLowerCase(), u = a === "python" || a === "py" ? "python" : a === "clojure" || a === "clj" || a === "cljs" ? "clojure" : a === "ocaml" || a === "ml" ? "ocaml" : null;
      return { code: t.slice(r + 1, s).join(`
`).trim(), language: u };
    }
  }
  return { code: e.trim(), language: null };
}
function qt(e) {
  const t = [];
  return I(e.error) && t.push(`error
${I(e.error)}`), I(e.stdout) && t.push(`stdout
${I(e.stdout)}`), I(e.stderr) && t.push(`stderr
${I(e.stderr)}`), (e.stdoutTruncated || e.stderrTruncated) && t.push("output truncated by executor to fit the portable bridge"), t.length || t.push("(no output)"), typeof e.exitCode == "number" && t.push(`exit code ${e.exitCode}`), $e(t.join(`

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
  const e = p.state(""), t = p.state("No source loaded"), r = p.state(""), n = p.state("python"), i = p.state(""), s = p.state(!1), a = p.state(null), u = p.state(!1), k = p.state(!1), y = p.state("Load the current block or insert an example, then run it."), m = p.state("light");
  function _() {
    return m.value === "dark" ? kt : "#475569";
  }
  function x() {
    return m.value === "dark" ? _t : "#cbd5e1";
  }
  function C() {
    return m.value === "dark" ? "#fca5a5" : "#dc2626";
  }
  function U() {
    return m.value === "dark" ? wt : "#f8fafc";
  }
  function be() {
    return m.value === "dark" ? "#020617" : "#eef2f7";
  }
  function ve() {
    return m.value === "dark" ? mt : "#1e293b";
  }
  function z(f, h, j = "outline", A = f) {
    return v.button({
      label: A,
      variant: j,
      onPress: h,
      children: [
        v.row({ paddingHorizontal: 12, paddingVertical: 8, main: "center", cross: "center" }, [
          v.text({ content: f, size: 13, weight: j === "primary" ? 650 : 550 })
        ])
      ]
    });
  }
  async function Le() {
    const f = await p.Settings.all();
    return {
      base: (I(f.executorUrl).trim() || "http://127.0.0.1:8789").replace(/\/+$/, ""),
      token: I(f.executorToken).trim()
    };
  }
  function W() {
    i.value = "", s.value = !1, u.value = !1, a.value = null;
  }
  function me(f) {
    for (const h of f ?? []) {
      if (Te(I(h?.content)).language) return h;
      const A = me(h?.children ?? []);
      if (A) return A;
    }
    return null;
  }
  async function ke() {
    try {
      let f = await p.Editor.getCurrentBlock(), h = !1;
      if (!I(f?.content).trim()) {
        const E = await p.Editor.getCurrentPageBlocksTree();
        f = me(E), h = !0;
      }
      const j = I(f?.content).trim();
      if (!j) {
        y.value = "No focused or page code block was found. Add a fenced code block to the page, then reload.";
        return;
      }
      const A = Te(j);
      if (!A.code) {
        y.value = "The selected block does not contain runnable code.";
        return;
      }
      W(), e.value = A.code, r.value = I(f?.uuid), A.language && (n.value = A.language), t.value = `${h ? "Page code block" : "Current block"}${A.language ? ` · detected ${A.language}` : " · plain text"}`, y.value = "Source loaded. Choose a language and run it.";
    } catch (f) {
      y.value = f instanceof Error ? f.message : String(f);
    }
  }
  function De() {
    e.value = It[n.value], r.value = "", t.value = `${n.value[0].toUpperCase()}${n.value.slice(1)} example`, W(), y.value = "Example loaded. Run it or choose another language.";
  }
  async function Ne() {
    if (k.value) return;
    if (!e.value.trim()) {
      y.value = "There is no source to run.";
      return;
    }
    const f = n.value;
    if (Oe(e.value) > 8 * 1024) {
      y.value = "Source exceeds the executor snippet limit of 8 KiB. Split it into smaller snippets.";
      return;
    }
    const h = JSON.stringify({ language: f, code: e.value });
    if (Oe(h) > 24 * 1024) {
      y.value = "Source is too large for the portable network bridge. Split it into smaller snippets.";
      return;
    }
    k.value = !0, W(), y.value = `Running ${f}…`;
    try {
      const { base: j, token: A } = await Le(), E = await p.Network.fetch({
        url: `${j}/execute`,
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Language-REPL-Token": A },
        body: h
      });
      let S = {};
      try {
        S = E.body ? JSON.parse(E.body) : {};
      } catch {
        S = { ok: !1, error: "The executor returned invalid JSON." };
      }
      (E.status < 200 || E.status >= 300) && (S = { ok: !1, error: I(S.error) || `Executor request failed with status ${E.status}.` }), i.value = qt(S), s.value = S.ok === !0, u.value = !0, a.value = f, y.value = S.ok ? `${f} finished in ${S.durationMs ?? 0} ms.` : I(S.error) || `${f} execution failed.`;
    } catch (j) {
      W(), y.value = `Executor unavailable or token rejected. Start executor_server.py with LANGUAGE_REPL_TOKEN and configure the same token. ${j instanceof Error ? j.message : String(j)}`;
    } finally {
      k.value = !1;
    }
  }
  async function He() {
    if (!u.value || !s.value || !r.value) {
      y.value = "Only a successful result loaded from a graph block can be appended.";
      return;
    }
    try {
      const f = `REPL ${a.value ?? n.value} result
\`\`\`text
${i.value}
\`\`\``;
      await p.Editor.insertBlock(r.value, f, { sibling: !0 }), y.value = "Result appended below the source block.";
    } catch (f) {
      y.value = f instanceof Error ? f.message : String(f);
    }
  }
  function ne(f, h) {
    return z(h, () => {
      n.value = f, y.value = `${h} selected.`;
    }, n.value === f ? "primary" : "outline", `Use ${h}`);
  }
  function We() {
    return v.column({ gap: 10, padding: 14, background: U(), borderColor: x(), borderWidth: 1, cornerRadius: 16 }, [
      v.row({ main: "space-between", cross: "center" }, [
        v.text({ content: "SOURCE CELL", size: 10, weight: 750, color: _() }),
        v.text({ content: t.value, size: 11, color: _() })
      ]),
      v.column({ height: 126, padding: 12, background: be(), borderColor: x(), borderWidth: 1, cornerRadius: 12 }, [
        v.text({ content: e.value ? $e(e.value, 700) : "No code loaded.", size: 12, color: e.value ? ve() : _(), mono: !0, lineHeight: 17 })
      ]),
      v.row({ gap: 8, cross: "center", flexWrap: !0 }, [
        z("Load block", () => void ke(), "outline", "Load current block"),
        z("Example", De, "outline", "Insert example"),
        z("Clear output", () => {
          W(), y.value = "Output cleared.";
        }, "outline", "Clear output")
      ])
    ]);
  }
  function Me() {
    const f = m.value === "dark", h = k.value ? f ? "#93c5fd" : "#1d4ed8" : u.value ? s.value ? f ? "#86efac" : "#15803d" : C() : _();
    return v.column({ gap: 10, padding: 14, background: U(), borderColor: x(), borderWidth: 1, cornerRadius: 16 }, [
      v.row({ main: "space-between", cross: "center" }, [
        v.text({ content: "OUTPUT", size: 10, weight: 750, color: _() }),
        v.text({ content: k.value ? "running" : u.value ? s.value ? "success" : "error" : "idle", size: 11, weight: 700, color: h })
      ]),
      v.column({ height: 148, padding: 12, background: be(), borderColor: x(), borderWidth: 1, cornerRadius: 12 }, [
        v.text({ content: i.value || "Run a snippet to see stdout, errors, exit status, and elapsed time here.", size: 12, color: i.value ? ve() : _(), mono: !0, lineHeight: 17 })
      ]),
      v.row({ gap: 8, cross: "center" }, [
        z("Append result block", () => void He(), "outline", "Append result block")
      ])
    ]);
  }
  try {
    const f = await p.App.getHostInfo(), h = Ce(f);
    h && (m.value = h);
  } catch {
  }
  p.App.onThemeModeChanged((f) => {
    const h = Ce(f);
    h && (m.value = h);
  }), await p.UI.popup({ key: "main", title: "Language REPL", width: 0.44, height: 0.68, chrome: "framed" }, () => v.column({ gap: 12, padding: 4 }, [
    v.text({ content: y.value, size: 12, color: y.value.includes("unavailable") || y.value.includes("failed") ? C() : _(), lineHeight: 17 }),
    We(),
    v.row({ main: "space-between", cross: "center", flexWrap: !0 }, [
      v.row({ gap: 8, cross: "center" }, [
        ne("python", "Python"),
        ne("clojure", "Clojure"),
        ne("ocaml", "OCaml")
      ]),
      z(k.value ? "Running…" : "Run cell", () => void Ne(), "primary", "Run source")
    ]),
    Me(),
    v.text({
      content: "Runs through the configured local executor; start only one you trust.",
      size: 11,
      color: _(),
      lineHeight: 16
    })
  ]));
  async function we() {
    await p.UI.setPopupVisible("main", !0), e.value || ke();
  }
  await p.App.registerToolbarItem(
    { key: "language-repl", label: "Open language REPL", icon: "terminal" },
    we
  ), await p.App.registerCommandPalette(
    { key: "language-repl-open", label: "Language REPL: open runner" },
    we
  );
});
export {
  At as run
};
