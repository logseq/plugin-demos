const Ue = [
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
const at = /* @__PURE__ */ new Set([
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
function N(e) {
  let t = 0;
  for (const n of e) {
    const r = n.codePointAt(0);
    r >= 55296 && r <= 57343 && o("Invalid_request"), t += r < 128 ? 1 : r < 2048 ? 2 : r < 65536 ? 3 : 4;
  }
  return t;
}
function b(e) {
  let t = 0, n = 0;
  const r = /* @__PURE__ */ new Set();
  function i(a) {
    const v = N(a);
    return n += v, (v > 32768 || n > 65536) && o("Resource_limit"), a;
  }
  function s(a, v) {
    if ((++t > 4096 || v > 16 || (n += 16) > 65536) && o("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return i(a);
    if (typeof a == "number")
      return Number.isFinite(a) || o("Invalid_request"), a;
    (typeof a != "object" || r.has(a)) && o("Invalid_request");
    const B = Array.isArray(a), D = Object.getPrototypeOf(a);
    (B ? D !== Array.prototype : D !== Object.prototype && D !== null) && o("Invalid_request"), r.add(a);
    try {
      const _ = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(_).some((K) => typeof K != "string") && o("Invalid_request"), B)
        return a.length > 4096 && o("Resource_limit"), Object.keys(_).length !== a.length + 1 && o("Invalid_request"), Array.from({ length: a.length }, (K, V) => {
          const re = _[String(V)];
          return (!re || !("value" in re)) && o("Invalid_request"), s(re.value, v + 1);
        });
      const W = /* @__PURE__ */ Object.create(null);
      for (const K of Object.keys(_)) {
        const V = _[K];
        "value" in V || o("Invalid_request"), V.value !== void 0 && (W[i(K)] = s(V.value, v + 1));
      }
      return W;
    } finally {
      r.delete(a);
    }
  }
  return s(e, 0);
}
function p(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && o("Invalid_request"), e;
  if (typeof e == "string")
    return b(e), e.length || o("Invalid_request"), e;
  const t = b(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && o("Invalid_request"), { uuid: t.uuid };
}
function Re(e) {
  if (e === void 0) return !1;
  const t = b(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function ct(e) {
  typeof e != "string" && o("Invalid_request"), b(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || o("Invalid_request"), t;
}
function H(e) {
  return new Proxy(Object.freeze(e), {
    get(t, n, r) {
      if (n !== "then")
        return typeof n == "string" && !Object.prototype.hasOwnProperty.call(t, n) && o("Unsupported"), Reflect.get(t, n, r);
    }
  });
}
function Fe(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function Ie(e) {
  const t = b(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    ["properties", "schema"].includes(n) && o("Unsupported"), n === "customUUID" ? (typeof r != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      r
    )) && o("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(n) || typeof r != "boolean") && o("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && o("Invalid_request"), t;
}
function ae(e, t = !1) {
  const n = b(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  const r = Object.entries(n);
  r.length > 32 && o("Resource_limit");
  for (const [i, s] of r)
    ie(i), s === null ? t || o("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && o("Unsupported");
  return Object.fromEntries(r);
}
function lt(e) {
  const t = b(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    (n === "uuid" || n === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof r != "boolean") && o("Invalid_request"), n === "keepUUID" && r && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function ut(e) {
  const t = b(e);
  let n = 0, r = 0;
  const i = (s) => {
    ++n > 32 && o("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
    for (const v of Object.keys(s))
      (v === "uuid" || v === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(v) || o("Invalid_request");
    typeof s.content != "string" && o("Invalid_request");
    const a = ae(
      "properties" in s ? s.properties : {}
    );
    return r += Object.keys(a).length, r > 32 && o("Resource_limit"), "children" in s && !Array.isArray(s.children) && o("Invalid_request"), {
      content: X(s.content),
      properties: a,
      children: Array.isArray(s.children) ? s.children.map(i) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(i);
}
function $e(e) {
  const t = b(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "properties")) && o("Invalid_request"), ae("properties" in t ? t.properties : {});
}
function ie(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && o("Invalid_request"), N(e) > 64 && o("Resource_limit"), e;
}
function X(e) {
  return typeof e != "string" && o("Invalid_request"), b(e);
}
function ft(e, t, n = !1) {
  if (e === void 0) return;
  const r = b(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  for (const [i, s] of Object.entries(r))
    t.includes(i) || o("Invalid_request"), n && typeof s != "boolean" && o("Invalid_request"), (!n || s !== !1) && o("Unsupported");
}
function dt(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > Ue.length || t.some((n) => !Ue.includes(n)) || new Set(t).size !== t.length) && o("Invalid_request"), H({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let J = null, ne = null, Ae = !1, ee = !1;
const te = /* @__PURE__ */ new Set(), qe = [], ce = [];
let Pe = 0;
function Te(e) {
  return te.add(e), Promise.prototype.then.call(
    e,
    () => te.delete(e),
    () => te.delete(e)
  ), e;
}
class yt extends Promise {
  then(t, n) {
    return Te(super.then(t, n));
  }
}
function u(e) {
  if (!J) return Promise.reject(new Y("Invalid_request"));
  const t = e(J).catch((n) => {
    throw typeof n == "string" && at.has(n) ? new Y(n) : n;
  });
  return Te(t);
}
function gt(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new Y("Unsupported")) : Ae ? e === void 0 ? Promise.resolve() : Promise.reject(new Y("Unsupported")) : new yt(
    (t, n) => qe.push({ callback: e, resolve: t, reject: n })
  );
}
const ht = 32, pt = 8192, mt = 2048;
let Q = 0;
function vt(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(b(e));
  } catch (t) {
    if (t instanceof Y) return `<${t.code}>`;
    throw t;
  }
}
function bt(e, t) {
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
function Z(e, t) {
  if (ce.length >= ht) {
    Q++;
    return;
  }
  const n = bt(
    t.map(vt).join(" "),
    mt
  ), r = N(n);
  if (Pe + r > pt) {
    Q++;
    return;
  }
  Pe += r, ce.push({ level: e, text: n });
}
function De(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const n = b({ query: e, inputs: t });
  return u(
    (r) => r.datascriptQuery(n.query, n.inputs)
  );
}
function kt(e) {
  const t = b(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const n of Object.keys(t)) n !== "text" && o("Unsupported");
  return u((n) => n.querySimple(t));
}
const Oe = /* @__PURE__ */ new Map(), ke = /* @__PURE__ */ new Map(), ve = /* @__PURE__ */ new Map();
function wt(e) {
  let t = "";
  for (const n of e) t += `${n.length}:${n}`;
  return t;
}
function It(e) {
  return u(
    (t) => t.allocateCallback(
      (n, r) => fe(n, async () => (await e(r ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function _t(e, t, n) {
  const r = wt(e);
  n.set(r, t);
  let i = ke.get(r);
  return i || (i = It((s) => {
    const a = Oe.get(r);
    if (a) return a(s);
  }), ke.set(r, i)), i;
}
function Ge(e) {
  Oe.delete(e);
  const t = ke.get(e);
  return t ? (ke.delete(e), t) : null;
}
function Ze(e) {
  e.length !== 0 && Promise.all(e).then((t) => u((n) => n.releaseCallbacks(t))).catch(
    (t) => Z("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function xt(e, t) {
  const n = ve.get(e), r = [];
  for (const i of t.keys())
    if (!n || !n.has(i)) {
      const s = Ge(i);
      s && r.push(s);
    }
  Ze(r);
}
function At(e, t) {
  const n = [];
  for (const r of [...ve.get(e) ?? []])
    if (!t.has(r)) {
      const i = Ge(r);
      i && n.push(i);
    }
  for (const [r, i] of t) Oe.set(r, i);
  t.size === 0 ? ve.delete(e) : ve.set(e, new Set(t.keys())), Ze(n);
}
async function be(e, t, n, r) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && le.has(e))
    return await be(e.value, t, n, r);
  if (typeof e == "function")
    return { slot: await _t(n, e, r) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return N(e) > 65536 && o("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || o("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && o("Resource_limit");
    const i = [];
    for (let s = 0; s < e.length; s++)
      i.push(await be(e[s], t + 1, [...n, String(s)], r));
    return i;
  }
  if (typeof e == "object") {
    const i = Object.getPrototypeOf(e);
    i !== Object.prototype && i !== null && o("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e)) {
      N(a) > 128 && o("Resource_limit");
      const v = e[a];
      v !== void 0 && (s[a] = await be(v, t + 1, [...n, a], r));
    }
    return s;
  }
  o("Invalid_request");
}
const Ce = /* @__PURE__ */ new Map();
let je = !1, Se = !1, Me = !1;
function Qe() {
  if (Ce.size !== 0) {
    if (!J) {
      Me = !0;
      return;
    }
    Se = !0, !je && (je = !0, Te(Promise.resolve().then(qt)));
  }
}
async function ze(e, t) {
  const n = /* @__PURE__ */ new Map();
  try {
    const r = await be(await t(), 0, [e], n);
    await u((i) => i.setUiTree(e, r)), At(e, n);
  } catch (r) {
    throw xt(e, n), r;
  }
}
async function qt() {
  for (; Se; ) {
    Se = !1;
    for (const [e, t] of Ce)
      try {
        await ze(e, t);
      } catch (n) {
        Z("error", [n instanceof Error ? n : String(n)]);
      }
  }
  je = !1;
}
const le = /* @__PURE__ */ new WeakSet();
function Pt(e) {
  let t = e;
  const n = {
    get value() {
      return t;
    },
    set value(r) {
      Object.is(r, t) || (t = r, Qe());
    }
  };
  return le.add(n), n;
}
function _e(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), N(e) > 64 && o("Resource_limit"), e;
}
function z(e, t) {
  for (const n of Object.keys(e))
    t.includes(n) || o("Invalid_request");
}
function q(e, t) {
  return Object.freeze({ type: e, ...t });
}
const k = H({
  text(e) {
    return typeof e == "string" ? q("text", { content: e }) : (z(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), q("text", e));
  },
  button(e) {
    return z(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && o("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && o("Invalid_request"), q("button", e);
  },
  input(e) {
    return z(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && o("Invalid_request"), q("text-input", e);
  },
  checkbox(e) {
    return z(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && o("Invalid_request"), q("checkbox", e);
  },
  link(e) {
    return z(e, ["label", "url"]), q("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? q("column", { children: e }) : (z(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), q("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? q("row", { children: e }) : (z(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !le.has(e.flexWrap) && o("Invalid_request"), q("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return q("grid", { columns: 1, children: e });
    z(e, ["columns", "gap", "padding", "children"]);
    const n = e.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && le.has(n)) && o("Invalid_request"), q("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return z(e, ["diameter", "fill", "stroke", "strokeWidth"]), q("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return z(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && o("Invalid_request"), q("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? q("overlay", { children: e }) : (z(e, ["alignment", "children"]), q("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return z(e, ["alignment", "child"]), q("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return z(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && o("Invalid_request"), q("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && le.has(t)) && o("Invalid_request"), q("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
  },
  divider() {
    return q("divider", {});
  },
  spacer(e) {
    return q("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return q("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? q("canvas", { children: e }) : (z(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && o("Invalid_request"), q("canvas", {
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
    return z(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), q("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return z(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && o("Invalid_request"), q("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return z(e, ["tex", "display", "color", "fontSize"]), q("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? q("rich-text", { runs: e }) : (z(e, ["runs"]), q("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return z(e, ["key", "group", "child"]), q("drop-target", e);
  },
  dragSource(e) {
    z(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && o("Invalid_request");
    return q("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return z(e, ["uuid", "editable"]), q("block", e);
  }
});
function de(e, t, n) {
  if (!ee) return Promise.reject(new Y("Unsupported"));
  typeof n != "function" && o("Invalid_request");
  const r = b(t);
  (!r || typeof r.key != "string" || typeof r.label != "string" || !r.key.length || !r.label.length || r.key.length > 64 || r.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(r.key)) && o("Invalid_request"), e === "shortcut" && typeof r.binding != "string" && o("Invalid_request");
  const i = {
    kind: e,
    key: r.key,
    label: r.label
  };
  return typeof r.icon == "string" && (i.icon = r.icon), typeof r.text == "string" && r.text.length > 0 && r.text.length <= 8 && (i.text = r.text), r.flip === !0 && (i.flip = !0), typeof r.binding == "string" && (i.binding = r.binding), u(
    (s) => s.registerChrome(
      b(i),
      (a, v) => fe(a, async () => (await n(v), []))
    )
  );
}
function Ne(e) {
  const t = b(e);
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
const se = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, He = {
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function F(e, t) {
  return typeof t != "function" && o("Invalid_request"), se[e].push(t), He[e] ? Promise.resolve() : u(
    (n) => n.subscribeEvent(
      e,
      (r, i) => fe(r, async () => {
        const s = b(i);
        for (const a of se[e]) await a(s);
        return [];
      })
    )
  ).then(
    () => {
      He[e] = !0;
    },
    (n) => {
      const r = se[e].indexOf(t);
      throw r >= 0 && se[e].splice(r, 1), n;
    }
  );
}
const jt = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], St = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function We(e) {
  const t = b(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  for (const v of Object.keys(n))
    ["url", "method", "headers", "body"].includes(v) || o("Invalid_request");
  const r = typeof n.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(n.url)?.[1] : void 0;
  (typeof n.url != "string" || r === void 0 || r.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(r)) && o("Invalid_request"), N(n.url) > 2048 && o("Resource_limit");
  const i = n.method === void 0 ? "GET" : String(n.method).toUpperCase();
  jt.includes(i) || o("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (n.headers !== void 0) {
    (!n.headers || typeof n.headers != "object" || Array.isArray(n.headers)) && o("Invalid_request");
    const v = Object.entries(n.headers);
    v.length > 32 && o("Resource_limit");
    const B = /* @__PURE__ */ new Set();
    for (const [D, _] of v) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(D) || N(D) > 64 || typeof _ != "string" || /[\u0000-\u001f\u007f]/.test(_)) && o("Invalid_request"), N(_) > 2048 && o("Resource_limit");
      const W = D.toLowerCase();
      (St.has(W) || B.has(W)) && o("Invalid_request"), B.add(W), s[D] = _;
    }
  }
  n.body !== void 0 && (typeof n.body != "string" && o("Invalid_request"), N(n.body) > 24 * 1024 && o("Resource_limit"));
  const a = { url: n.url, method: i, headers: s };
  return typeof n.body == "string" && (a.body = n.body), b(a);
}
function Mt(e) {
  const t = b(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  return (typeof n.status != "number" || !Number.isInteger(n.status) || !n.headers || typeof n.headers != "object" || Array.isArray(n.headers) || typeof n.body != "string") && o("Invalid_request"), H({
    status: n.status,
    headers: Fe(n.headers),
    body: n.body
  });
}
const ue = /* @__PURE__ */ new Map();
let oe = null;
function Tt(e) {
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
async function Ot(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const n = ue.get(t);
  if (!n) return;
  const r = e.type;
  r === "response" && n.onResponse ? await n.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Fe(
      e.headers || {}
    )
  }) : r === "chunk" && n.onChunk ? await n.onChunk(typeof e.chunk == "string" ? e.chunk : "") : r === "done" ? (ue.delete(t), n.onDone && await n.onDone({ truncated: e.truncated === !0 })) : r === "error" && (ue.delete(t), n.onError && await n.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function Ct() {
  if (!oe) {
    const e = F(
      "network",
      (t) => Ot(t)
    );
    oe = e, e.catch(() => {
      oe === e && (oe = null);
    });
  }
  return oe;
}
function zt(e, t) {
  const n = b(t), r = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((s) => !r.includes(s)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && o("Invalid_request"), (N(n.key) > 64 || N(n.title) > 128) && o("Resource_limit");
  const i = { key: n.key, title: n.title, kind: e };
  return typeof n.width == "number" && (i.width = n.width), typeof n.height == "number" && (i.height = n.height), typeof n.chrome == "string" && (i.chrome = n.chrome), i;
}
async function xe(e, t, n) {
  n !== void 0 && typeof n != "function" && o("Invalid_request");
  const r = zt(e, t), i = r.key;
  await u((s) => s.registerSurface(r)), n !== void 0 && (await ze(i, n), Ce.set(i, n));
}
function U(e, ...t) {
  const n = b([e, ...t]);
  return u((r) => r.graphSchema(n));
}
const ye = /* @__PURE__ */ new Set();
function Ve(e) {
  typeof e != "function" && o("Invalid_request"), (!ne?.grantedCapabilities.includes("graph_read") || !ne.grantedCapabilities.includes("db_query")) && o("Permission_denied"), se.db.length || F("db", async (n) => {
    for (const r of [...ye])
      ye.has(r) && await r(n);
  });
  const t = (n) => e(n);
  return ye.add(t), () => {
    ye.delete(t);
  };
}
const E = H({
  ready: gt,
  get baseInfo() {
    return ne || o("Invalid_request"), ne;
  },
  Editor: H({
    getAllTags: () => U("getAllTags"),
    getAllProperties: () => U("getAllProperties"),
    getTagsByName: (e) => U("getTagsByName", e),
    getTag: (e) => U("getTag", p(e)),
    getTagObjects: (e) => U("getTagObjects", p(e)),
    getProperty: (e) => U("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: n, ...r } = t;
      if (n === void 0)
        return U("createTag", e, r);
      const i = b(n);
      Array.isArray(i) || o("Invalid_request"), i.length > 32 && o("Resource_limit");
      for (const s of i)
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), ie(s.name);
      return U("createTagWithProperties", e, r, i);
    },
    upsertProperty(e, t = {}, n = {}) {
      return U("upsertProperty", e, t, n);
    },
    removeProperty: (e) => U("removeProperty", e),
    addBlockTag(e, t) {
      return U("addBlockTag", p(e), p(t));
    },
    removeBlockTag(e, t) {
      return U("removeBlockTag", p(e), p(t));
    },
    addTagProperty(e, t) {
      return U("addTagProperty", p(e), p(t));
    },
    removeTagProperty(e, t) {
      return U("removeTagProperty", p(e), p(t));
    },
    addTagExtends(e, t) {
      return U("addTagExtends", p(e), p(t));
    },
    removeTagExtends(e, t) {
      return U("removeTagExtends", p(e), p(t));
    },
    setPropertyNodeTags(e, t) {
      return U("setPropertyNodeTags", p(e), t);
    },
    addPropertyValueChoices(e, t) {
      return U("addPropertyValueChoices", p(e), t.map(p));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return F("macro-render", e);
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
      const r = p(e), i = ut(t), s = lt(n);
      return u((a) => a.insertBatchBlock(r, i, s));
    },
    prependBlockInPage(e, t, n = {}) {
      const r = p(e), i = X(t), s = $e(n);
      return u(
        (a) => a.insertPageBlock(r, i, "prepend", s)
      );
    },
    appendBlockInPage(e, t, n = {}) {
      const r = p(e), i = X(t), s = $e(n);
      return u(
        (a) => a.insertPageBlock(r, i, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const n = p(e), r = ae(t, !0);
      return u((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const n = p(e), r = ae(t);
      return u((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    createBlock(e, t, n = {}) {
      const r = p(e), i = X(t), s = b(n);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      const { properties: a = {}, ...v } = s, B = ae(a), D = Ie(v);
      return u(
        (_) => _.createBlockWithProperties(r, i, D, B)
      );
    },
    getCurrentPageBlocksTree() {
      return u((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return u((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const n = p(e), r = ct(t);
      return u((i) => i.getBlockProperty(n, r));
    },
    getPageProperties(e) {
      const t = p(e);
      return u((n) => n.getPageProperties(t));
    },
    getTodayPage() {
      return u((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && o("Unsupported"), u((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = p(e);
      return u((n) => n.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = p(e);
      return u((n) => n.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = p(e);
      return u((n) => n.removeBlock(t));
    },
    moveBlock(e, t, n = {}) {
      const r = p(e), i = p(t), s = b(n);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([a, v]) => !["before", "children"].includes(a) || typeof v != "boolean"
      ) || s.before && s.children) && o("Invalid_request"), u((a) => a.moveBlock(r, i, s));
    },
    createPage(e, t, n = {}) {
      const r = X(e), i = b(n);
      if (r.trim() || o("Invalid_request"), t !== void 0) {
        const s = b(t);
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Object.keys(s).length && o("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const [s, a] of Object.entries(i))
        s === "customUUID" ? (typeof a != "string" && o("Invalid_request"), Ie({ customUUID: a })) : s === "redirect" ? a !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(s) ? o("Unsupported") : o("Invalid_request");
      return u((s) => s.createPage(r, i));
    },
    renamePage(e, t) {
      const n = p(e), r = X(t);
      return r.trim() || o("Invalid_request"), u((i) => i.renamePage(n, r));
    },
    deletePage(e) {
      const t = p(e);
      return u((n) => n.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = p(e);
      return u((n) => n.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = p(e);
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
      const n = Re(t), r = p(e);
      return u(
        (i) => n ? i.getBlockTree(r) : i.getBlock(r)
      );
    },
    getPage(e, t) {
      Re(t) && o("Unsupported");
      const n = p(e);
      return u((r) => r.getPage(n));
    },
    getBlockProperties(e) {
      const t = p(e);
      return u((n) => n.getBlockProperties(t));
    },
    insertBlock(e, t, n) {
      const r = p(e), i = X(t), s = Ie(n);
      return u((a) => a.insertBlock(r, i, s));
    },
    updateBlock(e, t, n = {}) {
      const r = p(e), i = X(t), s = b(n);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      for (const v of Object.keys(s))
        v === "schema" && o("Unsupported"), v !== "properties" && o("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && o("Invalid_request"), Object.keys(a).length > 32 && o("Resource_limit");
      for (const [v, B] of Object.entries(a))
        ie(v), B !== null && !["string", "number", "boolean"].includes(typeof B) && o("Unsupported");
      return u(
        (v) => v.updateBlock(
          r,
          i,
          a
        )
      );
    },
    upsertBlockProperty(e, t, n, r) {
      const i = p(e), s = ie(t), a = b(n);
      if (a === null && o("Invalid_request"), Array.isArray(a) || r?.reset || r?.entityId) {
        const v = b(r ?? {});
        for (const [B, D] of Object.entries(v))
          (!["reset", "entityId"].includes(B) || typeof D != "boolean") && o("Invalid_request");
        return U(
          "assignProperty",
          i,
          s,
          Array.isArray(a) ? a : [a],
          v.reset ?? !1,
          v.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && o("Unsupported"), ft(r, ["reset", "entityId"], !0), u((v) => v.upsertBlockProperty(i, s, a));
    },
    removeBlockProperty(e, t) {
      const n = p(e), r = ie(t);
      return u((i) => i.removeBlockProperty(n, r));
    },
    getPageLinkedReferences(e) {
      const t = p(e);
      return u((n) => n.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return de("block-context-menu", e, t);
    }
  }),
  DB: H({
    onChanged: Ve,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), Ve(({ blocks: n, txData: r, txMeta: i }) => {
        const s = n.find((a) => a.uuid === e);
        if (s) return t(s, r, i);
      });
    },
    q: De,
    datascriptQuery: De,
    querySimple: kt
  }),
  state: Pt,
  ui: k,
  useSettingsSchema(e) {
    if (!ee) return Promise.reject(new Y("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((n) => {
      const r = b(n);
      return (!r || typeof r != "object" || Array.isArray(r) || typeof r.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !["boolean", "number", "string", "enum"].includes(String(r.type))) && o("Invalid_request"), r.type === "enum" && !Array.isArray(r.choices) && o("Invalid_request"), r;
    });
    return u((n) => n.useSettingsSchema(t));
  },
  Settings: H({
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
      const n = b(t);
      return typeof n != "boolean" && typeof n != "number" && typeof n != "string" && o("Unsupported"), u((r) => r.updateSetting(e, n));
    }
  }),
  Network: H({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = We(e);
      return Mt(await u((n) => n.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const n = We(e), r = Tt(t);
      await Ct();
      const i = b(await u((a) => a.networkFetchStream(n)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && o("Invalid_request");
      const s = i.streamId;
      return ue.set(s, r), H({
        streamId: s,
        async cancel() {
          ue.delete(s), await u((a) => a.networkCancelStream(s));
        }
      });
    }
  }),
  UI: H({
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
      const i = await u((a) => a.showToast(e, r)), s = b(i);
      return typeof s.key == "string" ? s.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return xe("panel", e, t);
    },
    async setTree(e, t) {
      const n = _e(e);
      await ze(n, () => t);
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
      const n = _e(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await u((r) => r.exportSurfacePng(n, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const n = _e(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await u((r) => r.exportSurfaceSvg(n, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return F("key", e);
    }
  }),
  App: H({
    navigate(e) {
      return u((t) => t.navigate(Ne(e)));
    },
    openInSidebar(e) {
      return u((t) => t.openInSidebar(Ne(e)));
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
      return de("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return de("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return de("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return F("settings", e);
    },
    onThemeModeChanged(e) {
      return F("theme", e);
    },
    onGraphChanged(e) {
      return F("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return F("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = b(await u((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    }
  }),
  Commands: H({
    registerEditorCommand(e, t) {
      if (!ee) return Promise.reject(new Y("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const n = b(e);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((i) => {
        const s = i.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && o("Invalid_request"), (N(n.key) > 64 || N(n.label) > 128) && o("Resource_limit");
      const r = { key: n.key, label: n.label };
      return u(
        (i) => i.registerEditorCommand(
          r,
          (s) => fe(s, async () => {
            const a = await t();
            return b(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: E });
Object.defineProperty(globalThis, "console", {
  value: H({
    log: (...e) => Z("info", e),
    info: (...e) => Z("info", e),
    warn: (...e) => Z("warn", e),
    error: (...e) => Z("error", e),
    debug: (...e) => Z("debug", e)
  })
});
async function Je() {
  for (; ; ) {
    for (; te.size; ) await Promise.allSettled([...te]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), te.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function fe(e, t) {
  J && o("Invalid_request"), J = e;
  try {
    const n = await t();
    return Me && (Me = !1, Qe()), await Je(), n;
  } finally {
    try {
      for (; ce.length; ) {
        const n = ce.shift();
        await u((r) => r.log(n.level, n.text));
      }
      if (Q) {
        const n = Q;
        Q = 0, await u(
          (r) => r.log("warn", `${n} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      ce.length = 0, Pe = 0, Q = 0, J = null;
    }
  }
}
async function Yt(e) {
  if (ee && o("Invalid_request"), Ae) return [];
  ee = !0;
  try {
    return await fe(e, async () => {
      ne = dt(await u((n) => n.getPluginInfo())), Ae = !0;
      const t = [];
      for (const n of qe.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const r = n.callback?.(ne);
            return n.resolve(), r;
          }).then(
            () => n.resolve(),
            (r) => {
              throw n.reject(r), r;
            }
          )
        );
      return await Promise.all(t), await Je(), [];
    });
  } catch (t) {
    for (const n of qe.splice(0))
      n.reject(t);
    throw t;
  } finally {
    ee = !1;
  }
}
const Bt = `[:find ?st ?su ?tt ?tu
  :where
  [?b :block/page ?sp]
  [?b :block/refs ?tp]
  [?sp :block/title ?st]
  [?sp :block/uuid ?su]
  [?tp :block/title ?tt]
  [?tp :block/uuid ?tu]]`, Et = 60, Ut = 120, ge = ["#38bdf8", "#a78bfa", "#34d399", "#fbbf24", "#fb7185", "#22d3ee", "#c084fc", "#f97316"], Le = "#020617", Rt = "#0f172ae8", $t = "#334155", Ye = "#e2e8f0", L = "#94a3b8", Dt = "#1e3a5f", he = "#f8fafc", Ke = "#f59e0b";
function Nt(e) {
  return (Array.isArray(e) ? e : []).filter(
    (t) => Array.isArray(t) && t.length >= 4 && t.every((n) => typeof n == "string")
  );
}
function pe(e, t = 28) {
  const n = Array.from(e);
  return n.length > t ? `${n.slice(0, Math.max(1, t - 1)).join("")}…` : e;
}
function Ht(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n += 1)
    t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
  return t >>> 0;
}
function me(e) {
  const t = typeof e.createdAt == "number" && Number.isFinite(e.createdAt) ? e.createdAt : 0, n = typeof e.updatedAt == "number" && Number.isFinite(e.updatedAt) ? e.updatedAt : 0;
  return t > 1e9 ? t : n > 1e9 ? n : 0;
}
function Wt(e) {
  const t = `${e.title ?? ""} ${e.name ?? ""}`;
  return e.type === "journal" || /\d{1,2}(st|nd|rd|th), \d{4}/i.test(t) || /^\d{4}[-_]\d{2}[-_]\d{2}/.test(t);
}
function Vt(e) {
  const t = e.toLowerCase();
  if (t.includes("/")) {
    const r = t.split("/")[0].replace(/[^\p{L}\p{N}]+/gu, "");
    if (r.length >= 2) return r;
  }
  const n = /* @__PURE__ */ new Set(["the", "and", "for", "with", "notes", "note", "page"]);
  for (const r of t.split(/[^\p{L}\p{N}]+/gu))
    if (r.length >= 3 && !n.has(r)) return r;
  return "notes";
}
function Lt(e) {
  return e instanceof Error && e.message ? e.message : String(e ?? "unknown error");
}
function Xe(e) {
  if (!e) return "unknown time";
  try {
    return new Date(e).toISOString().slice(0, 10);
  } catch {
    return "unknown time";
  }
}
E.ready(async () => {
  const e = E.state(null), t = E.state(!1), n = E.state("Scan the graph to build its temporal constellation."), r = E.state(1), i = E.state(-0.38), s = E.state(0.58), a = E.state(null), v = E.state(0), B = { width: 1280, height: 820 };
  let D = [], _ = null, W = 0;
  async function K() {
    try {
      const d = (await E.App.getHostInfo())?.viewport;
      typeof d?.width == "number" && d.width > 0 && (B.width = d.width), typeof d?.height == "number" && d.height > 0 && (B.height = d.height);
    } catch {
    }
  }
  function V() {
    const c = Math.max(760, Math.round(B.width)), d = Math.max(280, Math.round(B.height)), w = c < 980 ? 224 : 286, h = Math.max(420, c - w - 24);
    return {
      width: c,
      height: d,
      universeWidth: h,
      centerX: Math.round(h / 2),
      centerY: Math.round((d - 96) / 2 + 16),
      timelineY: d - 62,
      railStart: 42,
      railEnd: Math.max(160, h - 56)
    };
  }
  function re(c, d) {
    const w = new Map(c.map((l) => [l.id, l])), h = /* @__PURE__ */ new Map();
    for (const l of d)
      h.has(l.source) || h.set(l.source, []), h.has(l.target) || h.set(l.target, []), h.get(l.source).push(l.target), h.get(l.target).push(l.source);
    for (let l = 0; l < 3; l += 1) {
      let M = !1;
      for (const $ of c) {
        const C = /* @__PURE__ */ new Map();
        for (const j of h.get($.id) ?? []) {
          const g = w.get(j);
          g && C.set(g.cluster, (C.get(g.cluster) ?? 0) + 1);
        }
        const R = [...C.entries()].sort((j, g) => g[1] - j[1] || j[0].localeCompare(g[0]))[0];
        R && R[1] >= 2 && R[0] !== $.cluster && ($.cluster = R[0], M = !0);
      }
      if (!M) break;
    }
    const I = /* @__PURE__ */ new Map();
    for (const l of c) I.set(l.cluster, (I.get(l.cluster) ?? 0) + 1);
    const m = [...I.entries()].sort((l, M) => M[1] - l[1] || l[0].localeCompare(M[0])).slice(0, 7).map(([l]) => l), x = new Set(m);
    for (const l of c)
      x.has(l.cluster) || (l.cluster = "deep field");
    const y = /* @__PURE__ */ new Map();
    for (const l of c) y.set(l.cluster, (y.get(l.cluster) ?? 0) + 1);
    const A = [...y.keys()].sort((l, M) => (y.get(M) ?? 0) - (y.get(l) ?? 0) || l.localeCompare(M)).map((l, M) => ({ key: l, color: ge[M % ge.length], count: y.get(l) ?? 0 })), T = new Map(A.map((l) => [l.key, l.color]));
    for (const l of c) l.color = T.get(l.cluster) ?? ge[0];
    return A;
  }
  function et(c, d, w) {
    const h = /* @__PURE__ */ new Map();
    w.forEach((m, x) => {
      const y = x * 2.399963 + 0.4, P = w.length <= 1 ? 0 : x / (w.length - 1) * 2 - 1, A = Math.sqrt(Math.max(0, 1 - P * P));
      h.set(m.key, {
        x: Math.cos(y) * A * 210,
        y: P * 145,
        z: Math.sin(y) * A * 210
      });
    });
    for (const m of c) {
      const x = h.get(m.cluster) ?? { x: 0, y: 0, z: 0 }, y = Ht(m.id), P = y % 628 / 100, A = 24 + y % 71;
      m.x = x.x + Math.cos(P) * A, m.y = x.y + ((y >>> 8) % 101 - 50), m.z = x.z + Math.sin(P) * A, m.vx = 0, m.vy = 0, m.vz = 0;
    }
    const I = d.map((m) => [c.findIndex((x) => x.id === m.source), c.findIndex((x) => x.id === m.target)]).filter(([m, x]) => m >= 0 && x >= 0);
    for (let m = 0; m < 78; m += 1) {
      const x = 1 - m / 92;
      for (let y = 0; y < c.length; y += 1)
        for (let P = y + 1; P < c.length; P += 1) {
          const A = c[y], T = c[P];
          let l = A.x - T.x, M = A.y - T.y, $ = A.z - T.z, C = l * l + M * M + $ * $;
          C < 4 && (l = 1, M = 0.5, $ = 0.25, C = 4);
          const R = Math.sqrt(C), j = Math.min(9, 2350 / C * x), g = l / R * j, S = M / R * j, f = $ / R * j;
          A.vx += g, A.vy += S, A.vz += f, T.vx -= g, T.vy -= S, T.vz -= f;
        }
      for (const [y, P] of I) {
        const A = c[y], T = c[P], l = T.x - A.x, M = T.y - A.y, $ = T.z - A.z, C = Math.max(1, Math.sqrt(l * l + M * M + $ * $)), R = (C - 104) * 0.014 * x, j = l / C * R, g = M / C * R, S = $ / C * R;
        A.vx += j, A.vy += g, A.vz += S, T.vx -= j, T.vy -= g, T.vz -= S;
      }
      for (const y of c) {
        const P = h.get(y.cluster) ?? { x: 0, y: 0, z: 0 };
        y.vx += (P.x - y.x) * 6e-3 * x - y.x * 15e-4, y.vy += (P.y - y.y) * 6e-3 * x - y.y * 15e-4, y.vz += (P.z - y.z) * 6e-3 * x - y.z * 15e-4, y.x += y.vx * 0.58, y.y += y.vy * 0.58, y.z += y.vz * 0.58, y.vx *= 0.62, y.vy *= 0.62, y.vz *= 0.62;
      }
    }
  }
  async function Be() {
    if (!t.value) {
      t.value = !0, n.value = "Measuring relationships, clusters, and page times…";
      try {
        await K();
        const c = (await E.Editor.getAllPages()).filter((g) => g?.uuid && (g.title || g.name)), d = Nt(await E.DB.q(Bt)), w = new Set(c.map((g) => g.uuid)), h = /* @__PURE__ */ new Map(), I = /* @__PURE__ */ new Set(), m = [];
        for (const g of d) {
          const [, S, , f] = g;
          if (!w.has(S) || !w.has(f) || S === f) continue;
          const O = S < f ? `${S}|${f}` : `${f}|${S}`;
          I.has(O) || (I.add(O), m.push({ source: S, target: f }), h.set(S, (h.get(S) ?? 0) + 1), h.set(f, (h.get(f) ?? 0) + 1));
        }
        const x = [...c].sort(
          (g, S) => (h.get(S.uuid) ?? 0) - (h.get(g.uuid) ?? 0) || me(S) - me(g) || String(g.title ?? g.name).localeCompare(String(S.title ?? S.name))
        ).slice(0, Et), y = new Set(x.map((g) => g.uuid)), P = m.filter((g) => y.has(g.source) && y.has(g.target)).slice(0, Ut), A = /* @__PURE__ */ new Map();
        for (const g of P)
          A.set(g.source, (A.get(g.source) ?? 0) + 1), A.set(g.target, (A.get(g.target) ?? 0) + 1);
        const T = x.map(me).filter((g) => g > 0).sort((g, S) => g - S), l = T[0] ?? 0, M = T[T.length - 1] ?? l, $ = l && M > l ? (M - l) / Math.max(1, x.length) : 864e5, C = x.map((g, S) => ({
          id: g.uuid,
          title: String(g.title ?? g.name ?? "Untitled"),
          cluster: Vt(String(g.title ?? g.name ?? "notes")),
          color: ge[0],
          createdAt: me(g) || (l ? l + S * $ : S * $),
          updatedAt: typeof g.updatedAt == "number" ? g.updatedAt : 0,
          degree: A.get(g.uuid) ?? 0,
          journal: Wt(g),
          x: 0,
          y: 0,
          z: 0,
          vx: 0,
          vy: 0,
          vz: 0
        })), R = re(C, P);
        et(C, P, R);
        const j = C.map((g) => g.createdAt).sort((g, S) => g - S);
        e.value = {
          nodes: C,
          edges: P,
          totalPages: c.length,
          totalEdges: m.length,
          minTime: j[0] ?? 0,
          maxTime: j[j.length - 1] ?? 0,
          clusters: R
        }, a.value = C.find((g) => g.degree > 0)?.id ?? C[0]?.id ?? null, n.value = `Mapped ${C.length}/${c.length} pages into ${R.length} galaxies. Drag to rotate; drag the time rail to travel.`;
      } catch (c) {
        n.value = `Universe scan failed: ${Lt(c)}`;
      } finally {
        t.value = !1;
      }
    }
  }
  function tt(c, d, w) {
    const h = Math.cos(s.value), I = Math.sin(s.value), m = Math.cos(i.value), x = Math.sin(i.value), y = c.x * h + c.z * I, P = -c.x * I + c.z * h, A = c.y * m - P * x, T = c.y * x + P * m, l = Math.max(0.38, Math.min(1.35, 520 / (520 + T)));
    return {
      ...c,
      sx: d + y * l,
      sy: w + A * l,
      scale: l,
      radius: Math.max(2, Math.round((c.journal ? 4.2 : 3.2 + Math.min(5, c.degree * 0.7)) * l))
    };
  }
  function we(c) {
    const d = V(), w = Math.max(0, Math.min(1, (c - d.railStart) / Math.max(1, d.railEnd - d.railStart)));
    Math.abs(w - r.value) > 4e-3 && (r.value = w);
  }
  function nt(c, d) {
    let w = null, h = Number.POSITIVE_INFINITY;
    for (const I of D) {
      const m = Math.sqrt((I.sx - c) ** 2 + (I.sy - d) ** 2);
      m <= Math.max(16, I.radius + 6) && m < h && (w = I, h = m);
    }
    return w;
  }
  function rt(c) {
    const d = c;
    if (typeof d.x != "number" || typeof d.y != "number") return;
    const w = V();
    if (d.type === "down") {
      if (W = 0, d.y >= w.timelineY - 18) {
        _ = { x: d.x, y: d.y, rotX: i.value, rotY: s.value, nodeId: null, mode: "timeline", moved: !0 }, we(d.x);
        return;
      }
      const h = nt(d.x, d.y);
      _ = {
        x: d.x,
        y: d.y,
        rotX: i.value,
        rotY: s.value,
        nodeId: h?.id ?? null,
        mode: h ? "node" : "rotate",
        moved: !1
      };
      return;
    }
    if (_) {
      if (d.type === "move") {
        if (W += 1, _.mode === "timeline") {
          W % 5 === 0 && we(d.x);
          return;
        }
        const h = d.x - _.x, I = d.y - _.y;
        Math.abs(h) + Math.abs(I) > 7 && (_.moved = !0), _.moved && W % 5 === 0 && (s.value = _.rotY + h * 8e-3, i.value = Math.max(-1.35, Math.min(1.35, _.rotX + I * 8e-3)));
        return;
      }
      if (d.type === "up" || d.type === "cancel") {
        const h = d.x - _.x, I = d.y - _.y;
        _.mode === "timeline" ? we(d.x) : _.moved && (s.value = _.rotY + h * 8e-3, i.value = Math.max(-1.35, Math.min(1.35, _.rotX + I * 8e-3))), d.type === "up" && _.nodeId && !_.moved && (a.value = _.nodeId), _ = null;
      }
    }
  }
  function ot() {
    const c = e.value, d = V();
    if (!c) return { nodes: [], edges: [], cutoff: 0, visibleCount: 0 };
    const w = Math.max(1, c.maxTime - c.minTime), h = r.value >= 0.999 ? c.maxTime : c.minTime + w * r.value, I = new Set(c.nodes.filter((y) => r.value >= 0.999 || y.createdAt <= h).map((y) => y.id)), m = c.nodes.filter((y) => I.has(y.id)).map((y) => tt(y, d.centerX, d.centerY)).sort((y, P) => y.scale - P.scale), x = c.edges.filter((y) => I.has(y.source) && I.has(y.target));
    return { nodes: m, edges: x, cutoff: h, visibleCount: m.length };
  }
  function it() {
    const c = e.value?.nodes.find((d) => d.id === a.value);
    c && (E.App.navigate({ kind: "page", uuid: c.id }), n.value = `Opened ${c.title}.`);
  }
  await E.UI.popup(
    { key: "main", title: "Temporal Knowledge Universe", width: 1, height: 1, chrome: "frameless" },
    () => {
      v.value;
      const c = e.value, d = V(), w = ot();
      D = w.nodes;
      const h = new Map(w.nodes.map((f) => [f.id, f])), I = [], m = [];
      let x = 0;
      const y = () => {
        m.length && (I.push(k.path({ key: `edges-${x}`, x: 0, y: 0, commands: [...m], stroke: Dt, strokeWidth: 1 })), m.length = 0, x += 1);
      };
      for (const f of w.edges) {
        const O = h.get(f.source), G = h.get(f.target);
        !O || !G || (m.push({ type: "move", x: Math.round(O.sx), y: Math.round(O.sy) }, { type: "line", x: Math.round(G.sx), y: Math.round(G.sy) }), m.length >= 240 && y());
      }
      y();
      const P = w.nodes.find((f) => f.id === a.value), A = [...w.nodes].sort((f, O) => O.degree - f.degree || f.title.localeCompare(O.title)).slice(0, 7), T = new Set(A.map((f) => f.id));
      P && T.add(P.id);
      for (const f of w.nodes) {
        const O = f.id === a.value, G = Math.max(2, f.radius * 2);
        if (I.push(k.positioned({
          key: `planet-${f.id}`,
          x: Math.round(f.sx - f.radius),
          y: Math.round(f.sy - f.radius),
          child: k.circle({
            diameter: G,
            fill: O ? he : f.journal ? Ke : f.color,
            stroke: O ? he : "#020617",
            strokeWidth: O ? 2 : 1
          })
        })), T.has(f.id) && f.scale > 0.48) {
          const st = pe(f.title, 22);
          I.push(k.positioned({
            key: `label-${f.id}`,
            x: Math.round(f.sx + f.radius + 4),
            y: Math.round(f.sy - 8),
            child: k.text({ content: st, size: O ? 12 : 10, weight: O ? 750 : 550, color: O ? he : L, lineHeight: 14 })
          }));
        }
      }
      const l = d.timelineY, M = d.railEnd - d.railStart, $ = d.railStart + M * r.value;
      I.push(k.path({
        key: "time-rail",
        x: 0,
        y: 0,
        commands: [
          { type: "move", x: d.railStart, y: l },
          { type: "line", x: d.railEnd, y: l }
        ],
        stroke: "#475569",
        strokeWidth: 3
      }));
      const C = [...w.nodes].sort((f, O) => f.createdAt - O.createdAt).filter((f, O) => O % Math.max(1, Math.floor(w.nodes.length / 12)) === 0).slice(0, 7), R = c ? Math.max(1, c.maxTime - c.minTime) : 1;
      for (const f of C) {
        if (!c) continue;
        const O = d.railStart + M * Math.max(0, Math.min(1, (f.createdAt - c.minTime) / R));
        I.push(k.positioned({
          key: `time-tick-${f.id}`,
          x: Math.round(O - 2),
          y: l - 2,
          child: k.circle({ diameter: 4, fill: f.journal ? Ke : f.color, stroke: Le, strokeWidth: 1 })
        }));
      }
      I.push(k.positioned({
        key: "time-knob",
        x: Math.round($ - 7),
        y: l - 7,
        child: k.circle({ diameter: 14, fill: he, stroke: "#38bdf8", strokeWidth: 2 })
      })), I.push(k.positioned({
        key: "time-caption",
        x: d.railStart,
        y: l + 14,
        child: k.text({
          content: c ? `time travel · ${Xe(w.cutoff)} · ${w.visibleCount}/${c.nodes.length} planets` : "time travel",
          size: 11,
          weight: 650,
          color: L,
          lineHeight: 15
        })
      }));
      const j = c?.nodes.find((f) => f.id === a.value) ?? null, g = j && c ? c.edges.filter((f) => f.source === j.id || f.target === j.id).map((f) => {
        const O = f.source === j.id ? f.target : f.source;
        return c.nodes.find((G) => G.id === O)?.title ?? "unknown";
      }).slice(0, 3) : [], S = k.column({ gap: 10, padding: 14, widthViewport: 0.22, background: Rt, borderColor: $t, borderWidth: 1, cornerRadius: 16, shadow: !0 }, [
        k.text({ content: "Knowledge Universe", size: 19, weight: 800, color: Ye, lineHeight: 24 }),
        k.text({ content: n.value, size: 11, color: n.value.includes("failed") ? "#fca5a5" : L, lineHeight: 15 }),
        k.row({ gap: 6, flexWrap: !0 }, [
          k.button({ label: t.value ? "Scanning…" : "Scan", variant: "primary", onPress: () => void Be() }),
          k.button({
            label: "Reset view",
            variant: "outline",
            onPress: () => {
              i.value = -0.38, s.value = 0.58;
            }
          }),
          k.button({ label: "Now", variant: "outline", onPress: () => {
            r.value = 1;
          } }),
          k.button({ label: "Close", variant: "ghost", onPress: () => void E.UI.setPopupVisible("main", !1) })
        ]),
        k.text({
          content: c ? `${c.nodes.length}/${c.totalPages} pages · ${w.edges.length}/${c.totalEdges} links · drag to rotate · click a planet` : "No universe yet",
          size: 11,
          weight: 650,
          color: Ye,
          lineHeight: 15
        }),
        k.text({ content: "GALAXIES", size: 10, weight: 800, color: L }),
        ...c ? c.clusters.slice(0, 5).map((f) => k.row({ gap: 7, cross: "center" }, [
          k.column({ width: 8, height: 8, background: f.color, cornerRadius: 4 }, []),
          k.text({ content: `${pe(f.key, 18)} · ${f.count}`, size: 11, color: L, lineHeight: 15 })
        ])) : [],
        k.text({ content: "SELECTED PLANET", size: 10, weight: 800, color: L }),
        k.text({ content: j ? pe(j.title, 34) : "Click a planet in the constellation.", size: 13, weight: 700, color: j ? j.color : L, lineHeight: 17 }),
        k.text({
          content: j ? `${j.cluster} · ${j.degree} links · born ${Xe(j.createdAt)}${j.journal ? " · journal event" : ""}` : "Timeline events and journal pages appear as amber bodies.",
          size: 11,
          color: L,
          lineHeight: 15
        }),
        ...g.length ? [k.text({ content: `Portal links: ${g.map((f) => pe(f, 18)).join(" · ")}`, size: 11, color: L, lineHeight: 15 })] : [],
        k.button({ label: "Open page", variant: "primary", onPress: it })
      ]);
      return k.overlay([
        k.canvas({
          children: I,
          background: Le,
          offsetX: 0,
          offsetY: 0,
          scale: 1,
          panEnabled: !1,
          onPointer: rt
        }),
        k.align({ alignment: "top-trailing", child: k.column({ padding: 12 }, [k.scroll(S)]) })
      ]);
    }
  );
  async function Ee() {
    const c = B.width, d = B.height;
    await K(), (B.width !== c || B.height !== d) && (v.value += 1), await E.UI.setPopupVisible("main", !0), e.value || await Be();
  }
  await E.App.registerToolbarItem(
    { key: "temporal-universe", label: "Open Temporal Universe", icon: "hierarchy" },
    Ee
  ), await E.App.registerCommandPalette(
    { key: "temporal-universe-open", label: "Temporal Universe: open constellation" },
    Ee
  ), E.App.onGraphChanged(() => {
    e.value && (n.value = "Graph changed. Scan again to refresh the universe.");
  });
});
export {
  Yt as run
};
