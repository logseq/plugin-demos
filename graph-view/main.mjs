const wt = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class ne extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const nn = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function o(e) {
  throw new ne(e);
}
function Y(e) {
  let t = 0;
  for (const n of e) {
    const r = n.codePointAt(0);
    r >= 55296 && r <= 57343 && o("Invalid_request"), t += r < 128 ? 1 : r < 2048 ? 2 : r < 65536 ? 3 : 4;
  }
  return t;
}
function I(e) {
  let t = 0, n = 0;
  const r = /* @__PURE__ */ new Set();
  function i(l) {
    const m = Y(l);
    return n += m, (m > 32768 || n > 65536) && o("Resource_limit"), l;
  }
  function s(l, m) {
    if ((++t > 4096 || m > 16 || (n += 16) > 65536) && o("Resource_limit"), l === null) return null;
    if (typeof l == "boolean") return l;
    if (typeof l == "string") return i(l);
    if (typeof l == "number")
      return Number.isFinite(l) || o("Invalid_request"), l;
    (typeof l != "object" || r.has(l)) && o("Invalid_request");
    const P = Array.isArray(l), C = Object.getPrototypeOf(l);
    (P ? C !== Array.prototype : C !== Object.prototype && C !== null) && o("Invalid_request"), r.add(l);
    try {
      const k = Object.getOwnPropertyDescriptors(l);
      if (Reflect.ownKeys(k).some((B) => typeof B != "string") && o("Invalid_request"), P)
        return l.length > 4096 && o("Resource_limit"), Object.keys(k).length !== l.length + 1 && o("Invalid_request"), Array.from({ length: l.length }, (B, O) => {
          const G = k[String(O)];
          return (!G || !("value" in G)) && o("Invalid_request"), s(G.value, m + 1);
        });
      const z = /* @__PURE__ */ Object.create(null);
      for (const B of Object.keys(k)) {
        const O = k[B];
        "value" in O || o("Invalid_request"), O.value !== void 0 && (z[i(B)] = s(O.value, m + 1));
      }
      return z;
    } finally {
      r.delete(l);
    }
  }
  return s(e, 0);
}
function _(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && o("Invalid_request"), e;
  if (typeof e == "string")
    return I(e), e.length || o("Invalid_request"), e;
  const t = I(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && o("Invalid_request"), { uuid: t.uuid };
}
function vt(e) {
  if (e === void 0) return !1;
  const t = I(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function rn(e) {
  typeof e != "string" && o("Invalid_request"), I(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || o("Invalid_request"), t;
}
function Z(e) {
  return new Proxy(Object.freeze(e), {
    get(t, n, r) {
      if (n !== "then")
        return typeof n == "string" && !Object.prototype.hasOwnProperty.call(t, n) && o("Unsupported"), Reflect.get(t, n, r);
    }
  });
}
function Mt(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function Ke(e) {
  const t = I(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    ["properties", "schema"].includes(n) && o("Unsupported"), n === "customUUID" ? (typeof r != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      r
    )) && o("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(n) || typeof r != "boolean") && o("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && o("Invalid_request"), t;
}
function xe(e, t = !1) {
  const n = I(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  const r = Object.entries(n);
  r.length > 32 && o("Resource_limit");
  for (const [i, s] of r)
    Pe(i), s === null ? t || o("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && o("Unsupported");
  return Object.fromEntries(r);
}
function on(e) {
  const t = I(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    (n === "uuid" || n === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof r != "boolean") && o("Invalid_request"), n === "keepUUID" && r && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function sn(e) {
  const t = I(e);
  let n = 0, r = 0;
  const i = (s) => {
    ++n > 32 && o("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
    for (const m of Object.keys(s))
      (m === "uuid" || m === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(m) || o("Invalid_request");
    typeof s.content != "string" && o("Invalid_request");
    const l = xe(
      "properties" in s ? s.properties : {}
    );
    return r += Object.keys(l).length, r > 32 && o("Resource_limit"), "children" in s && !Array.isArray(s.children) && o("Invalid_request"), {
      content: oe(s.content),
      properties: l,
      children: Array.isArray(s.children) ? s.children.map(i) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(i);
}
function kt(e) {
  const t = I(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "properties")) && o("Invalid_request"), xe("properties" in t ? t.properties : {});
}
function Pe(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && o("Invalid_request"), Y(e) > 64 && o("Resource_limit"), e;
}
function oe(e) {
  return typeof e != "string" && o("Invalid_request"), I(e);
}
function an(e, t, n = !1) {
  if (e === void 0) return;
  const r = I(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  for (const [i, s] of Object.entries(r))
    t.includes(i) || o("Invalid_request"), n && typeof s != "boolean" && o("Invalid_request"), (!n || s !== !1) && o("Unsupported");
}
function cn(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > wt.length || t.some((n) => !wt.includes(n)) || new Set(t).size !== t.length) && o("Invalid_request"), Z({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let me = null, _e = null, tt = !1, we = !1;
const ve = /* @__PURE__ */ new Set(), nt = [], Se = [];
let rt = 0;
function at(e) {
  return ve.add(e), Promise.prototype.then.call(
    e,
    () => ve.delete(e),
    () => ve.delete(e)
  ), e;
}
class ln extends Promise {
  then(t, n) {
    return at(super.then(t, n));
  }
}
function y(e) {
  if (!me) return Promise.reject(new ne("Invalid_request"));
  const t = e(me).catch((n) => {
    throw typeof n == "string" && nn.has(n) ? new ne(n) : n;
  });
  return at(t);
}
function un(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new ne("Unsupported")) : tt ? e === void 0 ? Promise.resolve() : Promise.reject(new ne("Unsupported")) : new ln(
    (t, n) => nt.push({ callback: e, resolve: t, reject: n })
  );
}
const fn = 32, dn = 8192, gn = 2048;
let be = 0;
function hn(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(I(e));
  } catch (t) {
    if (t instanceof ne) return `<${t.code}>`;
    throw t;
  }
}
function yn(e, t) {
  let n = 0, r = "";
  for (const i of e) {
    const s = i.codePointAt(0);
    if (s >= 55296 && s <= 57343) continue;
    const l = s < 128 ? 1 : s < 2048 ? 2 : s < 65536 ? 3 : 4;
    if (n + l > t) break;
    r += i, n += l;
  }
  return r;
}
function ce(e, t) {
  if (Se.length >= fn) {
    be++;
    return;
  }
  const n = yn(
    t.map(hn).join(" "),
    gn
  ), r = Y(n);
  if (rt + r > dn) {
    be++;
    return;
  }
  rt += r, Se.push({ level: e, text: n });
}
function _t(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const n = I({ query: e, inputs: t });
  return y(
    (r) => r.datascriptQuery(n.query, n.inputs)
  );
}
function pn(e) {
  const t = I(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const n of Object.keys(t)) n !== "text" && o("Unsupported");
  return y((n) => n.querySimple(t));
}
const ct = /* @__PURE__ */ new Map(), Fe = /* @__PURE__ */ new Map(), Ve = /* @__PURE__ */ new Map();
function bn(e) {
  let t = "";
  for (const n of e) t += `${n.length}:${n}`;
  return t;
}
function mn(e) {
  return y(
    (t) => t.allocateCallback(
      (n, r) => Ee(n, async () => (await e(r ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function wn(e, t, n) {
  const r = bn(e);
  n.set(r, t);
  let i = Fe.get(r);
  return i || (i = mn((s) => {
    const l = ct.get(r);
    if (l) return l(s);
  }), Fe.set(r, i)), i;
}
function Tt(e) {
  ct.delete(e);
  const t = Fe.get(e);
  return t ? (Fe.delete(e), t) : null;
}
function Bt(e) {
  e.length !== 0 && Promise.all(e).then((t) => y((n) => n.releaseCallbacks(t))).catch(
    (t) => ce("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function vn(e, t) {
  const n = Ve.get(e), r = [];
  for (const i of t.keys())
    if (!n || !n.has(i)) {
      const s = Tt(i);
      s && r.push(s);
    }
  Bt(r);
}
function kn(e, t) {
  const n = [];
  for (const r of [...Ve.get(e) ?? []])
    if (!t.has(r)) {
      const i = Tt(r);
      i && n.push(i);
    }
  for (const [r, i] of t) ct.set(r, i);
  t.size === 0 ? Ve.delete(e) : Ve.set(e, new Set(t.keys())), Bt(n);
}
async function We(e, t, n, r) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && Ce.has(e))
    return await We(e.value, t, n, r);
  if (typeof e == "function")
    return { slot: await wn(n, e, r) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return Y(e) > 65536 && o("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || o("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && o("Resource_limit");
    const i = [];
    for (let s = 0; s < e.length; s++)
      i.push(await We(e[s], t + 1, [...n, String(s)], r));
    return i;
  }
  if (typeof e == "object") {
    const i = Object.getPrototypeOf(e);
    i !== Object.prototype && i !== null && o("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const l of Object.keys(e)) {
      Y(l) > 128 && o("Resource_limit");
      const m = e[l];
      m !== void 0 && (s[l] = await We(m, t + 1, [...n, l], r));
    }
    return s;
  }
  o("Invalid_request");
}
const lt = /* @__PURE__ */ new Map();
let ot = !1, it = !1, st = !1;
function Rt() {
  if (lt.size !== 0) {
    if (!me) {
      st = !0;
      return;
    }
    it = !0, !ot && (ot = !0, at(Promise.resolve().then(_n)));
  }
}
async function ut(e, t) {
  const n = /* @__PURE__ */ new Map();
  try {
    const r = await We(await t(), 0, [e], n);
    await y((i) => i.setUiTree(e, r)), kn(e, n);
  } catch (r) {
    throw vn(e, n), r;
  }
}
async function _n() {
  for (; it; ) {
    it = !1;
    for (const [e, t] of lt)
      try {
        await ut(e, t);
      } catch (n) {
        ce("error", [n instanceof Error ? n : String(n)]);
      }
  }
  ot = !1;
}
const Ce = /* @__PURE__ */ new WeakSet();
function In(e) {
  let t = e;
  const n = {
    get value() {
      return t;
    },
    set value(r) {
      Object.is(r, t) || (t = r, Rt());
    }
  };
  return Ce.add(n), n;
}
function Qe(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), Y(e) > 64 && o("Resource_limit"), e;
}
function T(e, t) {
  for (const n of Object.keys(e))
    t.includes(n) || o("Invalid_request");
}
function S(e, t) {
  return Object.freeze({ type: e, ...t });
}
const p = Z({
  text(e) {
    return typeof e == "string" ? S("text", { content: e }) : (T(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), S("text", e));
  },
  button(e) {
    return T(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && o("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && o("Invalid_request"), S("button", e);
  },
  input(e) {
    return T(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && o("Invalid_request"), S("text-input", e);
  },
  checkbox(e) {
    return T(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && o("Invalid_request"), S("checkbox", e);
  },
  link(e) {
    return T(e, ["label", "url"]), S("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? S("column", { children: e }) : (T(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), S("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? S("row", { children: e }) : (T(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !Ce.has(e.flexWrap) && o("Invalid_request"), S("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return S("grid", { columns: 1, children: e });
    T(e, ["columns", "gap", "padding", "children"]);
    const n = e.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && Ce.has(n)) && o("Invalid_request"), S("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return T(e, ["diameter", "fill", "stroke", "strokeWidth"]), S("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return T(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && o("Invalid_request"), S("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? S("overlay", { children: e }) : (T(e, ["alignment", "children"]), S("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return T(e, ["alignment", "child"]), S("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return T(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && o("Invalid_request"), S("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && Ce.has(t)) && o("Invalid_request"), S("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
  },
  divider() {
    return S("divider", {});
  },
  spacer(e) {
    return S("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return S("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? S("canvas", { children: e }) : (T(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "zoomEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || e.zoomEnabled !== void 0 && typeof e.zoomEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && o("Invalid_request"), S("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return T(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && o("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return T(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return T(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), S("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return T(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && o("Invalid_request"), S("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return T(e, ["tex", "display", "color", "fontSize"]), S("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? S("rich-text", { runs: e }) : (T(e, ["runs"]), S("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return T(e, ["key", "group", "child"]), S("drop-target", e);
  },
  dragSource(e) {
    T(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && o("Invalid_request");
    return S("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return T(e, ["uuid", "editable"]), S("block", e);
  }
});
function $e(e, t, n) {
  if (!we) return Promise.reject(new ne("Unsupported"));
  typeof n != "function" && o("Invalid_request");
  const r = I(t);
  (!r || typeof r.key != "string" || typeof r.label != "string" || !r.key.length || !r.label.length || r.key.length > 64 || r.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(r.key)) && o("Invalid_request"), e === "shortcut" && typeof r.binding != "string" && o("Invalid_request");
  const i = {
    kind: e,
    key: r.key,
    label: r.label
  };
  return typeof r.icon == "string" && (i.icon = r.icon), typeof r.text == "string" && r.text.length > 0 && r.text.length <= 8 && (i.text = r.text), r.flip === !0 && (i.flip = !0), typeof r.binding == "string" && (i.binding = r.binding), y(
    (s) => s.registerChrome(
      I(i),
      (l, m) => Ee(l, async () => (await n(m), []))
    )
  );
}
function It(e) {
  const t = I(e);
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
const qe = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, At = {
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function ie(e, t) {
  return typeof t != "function" && o("Invalid_request"), qe[e].push(t), At[e] ? Promise.resolve() : y(
    (n) => n.subscribeEvent(
      e,
      (r, i) => Ee(r, async () => {
        const s = I(i);
        for (const l of qe[e]) await l(s);
        return [];
      })
    )
  ).then(
    () => {
      At[e] = !0;
    },
    (n) => {
      const r = qe[e].indexOf(t);
      throw r >= 0 && qe[e].splice(r, 1), n;
    }
  );
}
const An = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], Pn = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function Pt(e) {
  const t = I(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  for (const m of Object.keys(n))
    ["url", "method", "headers", "body"].includes(m) || o("Invalid_request");
  const r = typeof n.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(n.url)?.[1] : void 0;
  (typeof n.url != "string" || r === void 0 || r.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(r)) && o("Invalid_request"), Y(n.url) > 2048 && o("Resource_limit");
  const i = n.method === void 0 ? "GET" : String(n.method).toUpperCase();
  An.includes(i) || o("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (n.headers !== void 0) {
    (!n.headers || typeof n.headers != "object" || Array.isArray(n.headers)) && o("Invalid_request");
    const m = Object.entries(n.headers);
    m.length > 32 && o("Resource_limit");
    const P = /* @__PURE__ */ new Set();
    for (const [C, k] of m) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(C) || Y(C) > 64 || typeof k != "string" || /[\u0000-\u001f\u007f]/.test(k)) && o("Invalid_request"), Y(k) > 2048 && o("Resource_limit");
      const z = C.toLowerCase();
      (Pn.has(z) || P.has(z)) && o("Invalid_request"), P.add(z), s[C] = k;
    }
  }
  n.body !== void 0 && (typeof n.body != "string" && o("Invalid_request"), Y(n.body) > 24 * 1024 && o("Resource_limit"));
  const l = { url: n.url, method: i, headers: s };
  return typeof n.body == "string" && (l.body = n.body), I(l);
}
function qn(e) {
  const t = I(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  return (typeof n.status != "number" || !Number.isInteger(n.status) || !n.headers || typeof n.headers != "object" || Array.isArray(n.headers) || typeof n.body != "string") && o("Invalid_request"), Z({
    status: n.status,
    headers: Mt(n.headers),
    body: n.body
  });
}
const je = /* @__PURE__ */ new Map();
let Ie = null;
function xn(e) {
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
async function Sn(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const n = je.get(t);
  if (!n) return;
  const r = e.type;
  r === "response" && n.onResponse ? await n.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Mt(
      e.headers || {}
    )
  }) : r === "chunk" && n.onChunk ? await n.onChunk(typeof e.chunk == "string" ? e.chunk : "") : r === "done" ? (je.delete(t), n.onDone && await n.onDone({ truncated: e.truncated === !0 })) : r === "error" && (je.delete(t), n.onError && await n.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function Cn() {
  if (!Ie) {
    const e = ie(
      "network",
      (t) => Sn(t)
    );
    Ie = e, e.catch(() => {
      Ie === e && (Ie = null);
    });
  }
  return Ie;
}
function jn(e, t) {
  const n = I(t), r = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((s) => !r.includes(s)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && o("Invalid_request"), (Y(n.key) > 64 || Y(n.title) > 128) && o("Resource_limit");
  const i = { key: n.key, title: n.title, kind: e };
  return typeof n.width == "number" && (i.width = n.width), typeof n.height == "number" && (i.height = n.height), typeof n.chrome == "string" && (i.chrome = n.chrome), i;
}
async function Je(e, t, n) {
  n !== void 0 && typeof n != "function" && o("Invalid_request");
  const r = jn(e, t), i = r.key;
  await y((s) => s.registerSurface(r)), n !== void 0 && (await ut(i, n), lt.set(i, n));
}
function $(e, ...t) {
  const n = I([e, ...t]);
  return y((r) => r.graphSchema(n));
}
const ze = /* @__PURE__ */ new Set();
function qt(e) {
  typeof e != "function" && o("Invalid_request"), (!_e?.grantedCapabilities.includes("graph_read") || !_e.grantedCapabilities.includes("db_query")) && o("Permission_denied"), qe.db.length || ie("db", async (n) => {
    for (const r of [...ze])
      ze.has(r) && await r(n);
  });
  const t = (n) => e(n);
  return ze.add(t), () => {
    ze.delete(t);
  };
}
const j = Z({
  ready: un,
  get baseInfo() {
    return _e || o("Invalid_request"), _e;
  },
  Editor: Z({
    getAllTags: () => $("getAllTags"),
    getAllProperties: () => $("getAllProperties"),
    getTagsByName: (e) => $("getTagsByName", e),
    getTag: (e) => $("getTag", _(e)),
    getTagObjects: (e) => $("getTagObjects", _(e)),
    getProperty: (e) => $("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: n, ...r } = t;
      if (n === void 0)
        return $("createTag", e, r);
      const i = I(n);
      Array.isArray(i) || o("Invalid_request"), i.length > 32 && o("Resource_limit");
      for (const s of i)
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Pe(s.name);
      return $("createTagWithProperties", e, r, i);
    },
    upsertProperty(e, t = {}, n = {}) {
      return $("upsertProperty", e, t, n);
    },
    removeProperty: (e) => $("removeProperty", e),
    addBlockTag(e, t) {
      return $("addBlockTag", _(e), _(t));
    },
    removeBlockTag(e, t) {
      return $("removeBlockTag", _(e), _(t));
    },
    addTagProperty(e, t) {
      return $("addTagProperty", _(e), _(t));
    },
    removeTagProperty(e, t) {
      return $("removeTagProperty", _(e), _(t));
    },
    addTagExtends(e, t) {
      return $("addTagExtends", _(e), _(t));
    },
    removeTagExtends(e, t) {
      return $("removeTagExtends", _(e), _(t));
    },
    setPropertyNodeTags(e, t) {
      return $("setPropertyNodeTags", _(e), t);
    },
    addPropertyValueChoices(e, t) {
      return $("addPropertyValueChoices", _(e), t.map(_));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return ie("macro-render", e);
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
      const r = _(e), i = sn(t), s = on(n);
      return y((l) => l.insertBatchBlock(r, i, s));
    },
    prependBlockInPage(e, t, n = {}) {
      const r = _(e), i = oe(t), s = kt(n);
      return y(
        (l) => l.insertPageBlock(r, i, "prepend", s)
      );
    },
    appendBlockInPage(e, t, n = {}) {
      const r = _(e), i = oe(t), s = kt(n);
      return y(
        (l) => l.insertPageBlock(r, i, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const n = _(e), r = xe(t, !0);
      return y((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const n = _(e), r = xe(t);
      return y((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    createBlock(e, t, n = {}) {
      const r = _(e), i = oe(t), s = I(n);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      const { properties: l = {}, ...m } = s, P = xe(l), C = Ke(m);
      return y(
        (k) => k.createBlockWithProperties(r, i, C, P)
      );
    },
    getCurrentPageBlocksTree() {
      return y((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return y((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const n = _(e), r = rn(t);
      return y((i) => i.getBlockProperty(n, r));
    },
    getPageProperties(e) {
      const t = _(e);
      return y((n) => n.getPageProperties(t));
    },
    getTodayPage() {
      return y((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && o("Unsupported"), y((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = _(e);
      return y((n) => n.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = _(e);
      return y((n) => n.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = _(e);
      return y((n) => n.removeBlock(t));
    },
    moveBlock(e, t, n = {}) {
      const r = _(e), i = _(t), s = I(n);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([l, m]) => !["before", "children"].includes(l) || typeof m != "boolean"
      ) || s.before && s.children) && o("Invalid_request"), y((l) => l.moveBlock(r, i, s));
    },
    createPage(e, t, n = {}) {
      const r = oe(e), i = I(n);
      if (r.trim() || o("Invalid_request"), t !== void 0) {
        const s = I(t);
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Object.keys(s).length && o("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const [s, l] of Object.entries(i))
        s === "customUUID" ? (typeof l != "string" && o("Invalid_request"), Ke({ customUUID: l })) : s === "redirect" ? l !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(s) ? o("Unsupported") : o("Invalid_request");
      return y((s) => s.createPage(r, i));
    },
    renamePage(e, t) {
      const n = _(e), r = oe(t);
      return r.trim() || o("Invalid_request"), y((i) => i.renamePage(n, r));
    },
    deletePage(e) {
      const t = _(e);
      return y((n) => n.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = _(e);
      return y((n) => n.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = _(e);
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
      const n = vt(t), r = _(e);
      return y(
        (i) => n ? i.getBlockTree(r) : i.getBlock(r)
      );
    },
    getPage(e, t) {
      vt(t) && o("Unsupported");
      const n = _(e);
      return y((r) => r.getPage(n));
    },
    getBlockProperties(e) {
      const t = _(e);
      return y((n) => n.getBlockProperties(t));
    },
    insertBlock(e, t, n) {
      const r = _(e), i = oe(t), s = Ke(n);
      return y((l) => l.insertBlock(r, i, s));
    },
    updateBlock(e, t, n = {}) {
      const r = _(e), i = oe(t), s = I(n);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      for (const m of Object.keys(s))
        m === "schema" && o("Unsupported"), m !== "properties" && o("Invalid_request");
      const l = "properties" in s ? s.properties : {};
      (!l || typeof l != "object" || Array.isArray(l)) && o("Invalid_request"), Object.keys(l).length > 32 && o("Resource_limit");
      for (const [m, P] of Object.entries(l))
        Pe(m), P !== null && !["string", "number", "boolean"].includes(typeof P) && o("Unsupported");
      return y(
        (m) => m.updateBlock(
          r,
          i,
          l
        )
      );
    },
    upsertBlockProperty(e, t, n, r) {
      const i = _(e), s = Pe(t), l = I(n);
      if (l === null && o("Invalid_request"), Array.isArray(l) || r?.reset || r?.entityId) {
        const m = I(r ?? {});
        for (const [P, C] of Object.entries(m))
          (!["reset", "entityId"].includes(P) || typeof C != "boolean") && o("Invalid_request");
        return $(
          "assignProperty",
          i,
          s,
          Array.isArray(l) ? l : [l],
          m.reset ?? !1,
          m.entityId ?? !1
        );
      }
      return typeof l != "string" && typeof l != "number" && typeof l != "boolean" && o("Unsupported"), an(r, ["reset", "entityId"], !0), y((m) => m.upsertBlockProperty(i, s, l));
    },
    removeBlockProperty(e, t) {
      const n = _(e), r = Pe(t);
      return y((i) => i.removeBlockProperty(n, r));
    },
    getPageLinkedReferences(e) {
      const t = _(e);
      return y((n) => n.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return $e("block-context-menu", e, t);
    }
  }),
  DB: Z({
    onChanged: qt,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), qt(({ blocks: n, txData: r, txMeta: i }) => {
        const s = n.find((l) => l.uuid === e);
        if (s) return t(s, r, i);
      });
    },
    q: _t,
    datascriptQuery: _t,
    querySimple: pn
  }),
  state: In,
  ui: p,
  useSettingsSchema(e) {
    if (!we) return Promise.reject(new ne("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((n) => {
      const r = I(n);
      return (!r || typeof r != "object" || Array.isArray(r) || typeof r.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !["boolean", "number", "string", "enum"].includes(String(r.type))) && o("Invalid_request"), r.type === "enum" && !Array.isArray(r.choices) && o("Invalid_request"), r;
    });
    return y((n) => n.useSettingsSchema(t));
  },
  Settings: Z({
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
      const n = I(t);
      return typeof n != "boolean" && typeof n != "number" && typeof n != "string" && o("Unsupported"), y((r) => r.updateSetting(e, n));
    }
  }),
  Network: Z({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = Pt(e);
      return qn(await y((n) => n.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const n = Pt(e), r = xn(t);
      await Cn();
      const i = I(await y((l) => l.networkFetchStream(n)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && o("Invalid_request");
      const s = i.streamId;
      return je.set(s, r), Z({
        streamId: s,
        async cancel() {
          je.delete(s), await y((l) => l.networkCancelStream(s));
        }
      });
    }
  }),
  UI: Z({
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
      const i = await y((l) => l.showToast(e, r)), s = I(i);
      return typeof s.key == "string" ? s.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return Je("panel", e, t);
    },
    async setTree(e, t) {
      const n = Qe(e);
      await ut(n, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && o("Invalid_request"), Je("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && o("Invalid_request"), Je("popup", e, t);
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
      const n = Qe(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await y((r) => r.exportSurfacePng(n, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const n = Qe(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await y((r) => r.exportSurfaceSvg(n, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return ie("key", e);
    }
  }),
  App: Z({
    navigate(e) {
      return y((t) => t.navigate(It(e)));
    },
    openInSidebar(e) {
      return y((t) => t.openInSidebar(It(e)));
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
      return $e("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return $e("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return $e("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return ie("settings", e);
    },
    onThemeModeChanged(e) {
      return ie("theme", e);
    },
    onGraphChanged(e) {
      return ie("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return ie("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = I(await y((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    }
  }),
  Commands: Z({
    registerEditorCommand(e, t) {
      if (!we) return Promise.reject(new ne("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const n = I(e);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((i) => {
        const s = i.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && o("Invalid_request"), (Y(n.key) > 64 || Y(n.label) > 128) && o("Resource_limit");
      const r = { key: n.key, label: n.label };
      return y(
        (i) => i.registerEditorCommand(
          r,
          (s) => Ee(s, async () => {
            const l = await t();
            return I(l), l;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: j });
Object.defineProperty(globalThis, "console", {
  value: Z({
    log: (...e) => ce("info", e),
    info: (...e) => ce("info", e),
    warn: (...e) => ce("warn", e),
    error: (...e) => ce("error", e),
    debug: (...e) => ce("debug", e)
  })
});
async function Dt() {
  for (; ; ) {
    for (; ve.size; ) await Promise.allSettled([...ve]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), ve.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function Ee(e, t) {
  me && o("Invalid_request"), me = e;
  try {
    const n = await t();
    return st && (st = !1, Rt()), await Dt(), n;
  } finally {
    try {
      for (; Se.length; ) {
        const n = Se.shift();
        await y((r) => r.log(n.level, n.text));
      }
      if (be) {
        const n = be;
        be = 0, await y(
          (r) => r.log("warn", `${n} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      Se.length = 0, rt = 0, be = 0, me = null;
    }
  }
}
async function Wn(e) {
  if (we && o("Invalid_request"), tt) return [];
  we = !0;
  try {
    return await Ee(e, async () => {
      _e = cn(await y((n) => n.getPluginInfo())), tt = !0;
      const t = [];
      for (const n of nt.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const r = n.callback?.(_e);
            return n.resolve(), r;
          }).then(
            () => n.resolve(),
            (r) => {
              throw n.reject(r), r;
            }
          )
        );
      return await Promise.all(t), await Dt(), [];
    });
  } catch (t) {
    for (const n of nt.splice(0))
      n.reject(t);
    throw t;
  } finally {
    we = !1;
  }
}
const ke = 96, le = 180, En = 24, On = 360, Mn = 24, Tn = 640, Bn = 320, xt = 240, Rn = 1120, Dn = 680, Un = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/, $n = "#33415566", Ne = "#7dd3fc", zn = "#22d3ee", St = "#c4b5fd", Ct = "#fbbf24", jt = "#f472b6", He = "#e2e8f0", Ae = "#94a3b8", Et = "#020617", Le = "#0f172acc", et = "#33415580";
function pe(e) {
  return typeof e == "string" ? e : "";
}
function Ot(e, t = 28) {
  const n = Array.from(e);
  return n.length > t ? `${n.slice(0, t - 1).join("")}…` : e;
}
function Nn(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n += 1)
    t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
  return t >>> 0;
}
function Hn(e) {
  let t = e || 1;
  return () => (t = Math.imul(t ^ t >>> 15, t | 1), t ^= t + Math.imul(t ^ t >>> 7, t | 61), ((t ^ t >>> 14) >>> 0) / 4294967296);
}
function Ut(e, t) {
  return e < t ? `${e}->${t}` : `${t}->${e}`;
}
function Ln(e, t, n, r) {
  const i = e.length, s = Hn(Nn(e.join("|"))), l = /* @__PURE__ */ new Map();
  e.forEach((q, U) => l.set(q, U));
  const m = [...e].sort((q, U) => (t[U] ?? 0) - (t[q] ?? 0) || q.localeCompare(U)), P = r && l.has(r) ? r : "", C = Math.max(2, Math.min(10, Math.round(Math.sqrt(Math.max(1, i))))), k = m.filter((q) => q !== P).slice(0, C), z = new Set(k), B = /* @__PURE__ */ new Map();
  k.forEach((q, U) => {
    B.set(q, Math.PI * 2 * U / Math.max(1, k.length) - Math.PI / 2);
  });
  const O = /* @__PURE__ */ new Map();
  for (const q of n)
    O.has(q.source) || O.set(q.source, []), O.has(q.target) || O.set(q.target, []), O.get(q.source).push(q.target), O.get(q.target).push(q.source);
  const G = 150 + Math.sqrt(i) * 10, se = 285 + Math.sqrt(i) * 15;
  return e.map((q, U) => {
    let re = 0, X = 0;
    if (q !== P)
      if (z.has(q)) {
        const J = B.get(q) ?? 0;
        re = Math.cos(J) * G, X = Math.sin(J) * G;
      } else {
        const J = O.get(q) ?? [];
        let te = "", v = -1;
        for (const fe of J) {
          const Me = t[fe] ?? 0;
          B.has(fe) && Me > v && (te = fe, v = Me);
        }
        const A = te ? B.get(te) ?? 0 : Math.PI * 2 * (U * 0.61803398875 % 1), D = (s() - 0.5) * (te ? 0.42 : 0.18), W = (s() - 0.5) * 72, F = Math.min(46, Math.sqrt(Math.max(0, t[q] ?? 0)) * 9), Oe = se + W - F, ue = A + D;
        re = Math.cos(ue) * Oe, X = Math.sin(ue) * Oe;
      }
    return {
      id: q,
      title: q,
      degree: t[q] ?? 0,
      x: re,
      y: X,
      radius: 5 + Math.min(10, Math.sqrt(t[q] ?? 0) * 2.2)
    };
  });
}
function Vn(e, t, n, r, i, s, l, m = 0) {
  const P = {}, C = {}, k = /* @__PURE__ */ new Map();
  for (const [v, A, D, W] of e) {
    if (!A || !W || A === W) continue;
    P[A] = v || A, P[W] = D || W;
    const F = Ut(A, W);
    k.has(F) || (k.set(F, { id: F, source: A, target: W }), C[A] = (C[A] ?? 0) + 1, C[W] = (C[W] ?? 0) + 1);
  }
  if (t && !P[t] && (P[t] = n, C[t] = C[t] ?? 0), l)
    for (const [v, A] of l) C[v] = A;
  const z = [...k.values()], B = /* @__PURE__ */ new Map();
  for (const v of z)
    B.has(v.source) || B.set(v.source, []), B.has(v.target) || B.set(v.target, []), B.get(v.source).push(v.target), B.get(v.target).push(v.source);
  let O = /* @__PURE__ */ new Set();
  const G = /* @__PURE__ */ new Map();
  if (r === "local") {
    O.add(t), G.set(t, 0);
    let v = [t];
    for (let A = 0; A < i; A += 1) {
      const D = [];
      for (const W of v)
        for (const F of B.get(W) ?? [])
          O.has(F) || (O.add(F), G.set(F, A + 1), D.push(F));
      v = D;
    }
  } else
    for (const v of Object.keys(P)) O.add(v);
  const se = s.trim().toLowerCase();
  if (se) {
    const v = /* @__PURE__ */ new Set();
    for (const A of O)
      if ((P[A] ?? "").toLowerCase().includes(se)) {
        v.add(A);
        for (const D of B.get(A) ?? []) v.add(D);
      }
    O = v;
  }
  const q = O.size;
  let U = [...O];
  if (U.length > ke) {
    const v = (A, D) => A === t ? -1 : D === t ? 1 : (C[D] ?? 0) - (C[A] ?? 0) || (P[A] ?? "").localeCompare(P[D] ?? "");
    if (r === "local" && i === 2) {
      const A = U.filter((F) => G.get(F) === 2).sort(v).slice(0, Mn), D = new Set(A);
      U = [...U.filter((F) => !D.has(F)).sort(v).slice(0, ke - A.length), ...A];
    } else
      U = U.sort(v).slice(0, ke);
  }
  const re = new Set(U);
  let X = z.filter((v) => re.has(v.source) && re.has(v.target));
  const J = X.length;
  if (X.length > le) {
    const v = /* @__PURE__ */ new Map();
    X.forEach((A, D) => {
      v.set(A.id, (C[A.source] ?? 0) + (C[A.target] ?? 0) - D * 1e-4);
    }), X.sort((A, D) => (v.get(D.id) ?? 0) - (v.get(A.id) ?? 0)), X = X.slice(0, le);
  }
  const te = Ln(U, C, X, t);
  for (const v of te) v.title = P[v.id] ?? v.id;
  return {
    nodes: te,
    edges: X,
    centerId: t,
    totalNodes: Math.max(q, m),
    totalEdges: J,
    truncated: q > te.length || J > X.length,
    mode: r,
    depth: i,
    query: s
  };
}
j.ready(async () => {
  const e = j.state(null), t = j.state(!1), n = j.state(""), r = j.state("local"), i = j.state(1), s = j.state(""), l = j.state(null), m = j.state(null), P = j.state(1), C = j.state(0), k = { offsetX: 180, offsetY: 80, scale: 1 }, z = { width: Rn, height: Dn };
  let B = !1, O = null, G = null;
  async function se() {
    try {
      const a = await j.App.getHostInfo(), c = a?.viewport;
      typeof c?.width == "number" && c.width > 0 && (z.width = c.width), typeof c?.height == "number" && c.height > 0 && (z.height = c.height), B = a?.features?.canvasZoom === !0;
    } catch {
    }
  }
  function q(a, c = "") {
    return `[:find (sample ${a} ?edge)
      :with ?b
      :where
      [?b :block/page ?sp]
      [?b :block/refs ?tp]
      ${c}
      [(tuple ?sp ?tp) ?edge]]`;
  }
  function U(a) {
    let c = "";
    for (const u of a)
      u === "\\" || u === '"' ? c += `\\${u}` : u === `
` ? c += "\\n" : u === "\r" ? c += "\\r" : u === "	" ? c += "\\t" : c += u;
    return `"${c}"`;
  }
  function re(a) {
    let c = [""];
    for (const u of a) {
      const f = u.toLowerCase(), d = u.toUpperCase();
      u.codePointAt(0) > 127 && f !== d && c.length * 2 <= 16 ? c = [
        ...c.map((h) => h + f),
        ...c.map((h) => h + d)
      ] : c = c.map((h) => h + f);
    }
    return [...new Set(c)];
  }
  function X(a) {
    const c = a.trim().toLowerCase();
    return c ? `[?sp :block/title ?stitle]
      [?tp :block/title ?ttitle]
      [(clojure.string/lower-case ?stitle) ?slow]
      [(clojure.string/lower-case ?ttitle) ?tlow]
      (or-join [?slow ?tlow]
        ${re(c).flatMap((d) => {
      const g = U(d);
      return [
        `[(clojure.string/includes? ?slow ${g})]`,
        `[(clojure.string/includes? ?tlow ${g})]`
      ];
    }).join(`
        `)})` : "";
  }
  const J = 160, te = 4;
  function v(a, c) {
    return a < c ? `${a}->${c}` : `${c}->${a}`;
  }
  function A(a, c) {
    return a[0] - c[0] || a[1] - c[1];
  }
  function D(a) {
    return typeof a == "string" ? a : a && typeof a == "object" && typeof a.uuid == "string" ? a.uuid : "";
  }
  function W(a, c) {
    if (typeof a == "number" && Number.isFinite(a)) {
      c.push(a);
      return;
    }
    if (Array.isArray(a))
      for (const u of a) W(u, c);
  }
  async function F(a) {
    if (!Un.test(a)) return null;
    const c = await j.DB.datascriptQuery(`[:find ?page
      :where
      [?page :block/uuid #uuid "${a}"]]`), u = [];
    return W(c, u), u[0] ?? null;
  }
  function Oe(a, c, u = J) {
    const f = a === "outgoing" ? "?sp" : "?tp", d = a === "outgoing" ? `[?b :block/page ?sp]
        [?b :block/refs ?tp]` : `[?b :block/refs ?tp]
        [?b :block/page ?sp]`, g = c ? `[(tuple ${c[0]} ${c[1]}) ?floor]
        [(> ?edge ?floor)]` : "";
    return `[:find (min ${u} ?edge)
      :with ?b
      :in $ [${f} ...]
      :where
      ${d}
      [(tuple ?sp ?tp) ?edge]
      ${g}]`;
  }
  function ue(a, c) {
    if (Array.isArray(a)) {
      if (a.length === 2 && typeof a[0] == "number" && typeof a[1] == "number") {
        c.push([a[0], a[1]]);
        return;
      }
      for (const u of a) ue(u, c);
    }
  }
  function fe(a) {
    const c = [];
    ue(a, c);
    const u = /* @__PURE__ */ new Set(), f = [];
    for (const [d, g] of c) {
      if (d === g) continue;
      const h = v(d, g);
      u.has(h) || (u.add(h), f.push([d, g]));
    }
    return f;
  }
  async function Me(a) {
    return fe(await j.DB.datascriptQuery(a));
  }
  function $t(a, c) {
    const u = /* @__PURE__ */ new Set(), f = [], d = Math.max(a.length, c.length);
    for (let g = 0; g < d; g += 1)
      for (const h of [a[g], c[g]]) {
        if (!h) continue;
        const w = v(h[0], h[1]);
        u.has(w) || (u.add(w), f.push(h));
      }
    return f;
  }
  async function ft(a, c, u, f = J) {
    const d = [...new Set(a.filter((M) => Number.isFinite(M)))];
    if (!d.length) return { pairs: [], rawCount: 0 };
    const g = Oe(c, u, f), h = [];
    if (ue(await j.DB.datascriptQuery(g, d), h), !h.length) return { pairs: [], rawCount: 0 };
    const w = [...h].sort(A);
    return {
      pairs: fe(h),
      rawCount: h.length,
      after: w[w.length - 1]
    };
  }
  async function Te(a, c, u = [], f = le, d = J) {
    const g = [...new Set(a.filter((V) => Number.isFinite(V)))];
    if (!g.length) return [];
    const h = new Set(g), w = new Set((u.length ? u : g).filter((V) => Number.isFinite(V))), M = Math.max(f, Math.min(960, f * te));
    let R = [], x = [], E, L, K = !1, Q = c === "both", ge = [];
    for (; (!K || !Q) && ge.length < M; ) {
      if (!K) {
        const V = await ft(g, "outgoing", E, d);
        R = Be(R, V.pairs), E = V.after, K = V.rawCount < d;
      }
      if (!Q) {
        const V = await ft(g, "incoming", L, d);
        x = Be(x, V.pairs), L = V.after, Q = V.rawCount < d;
      }
      ge = $t(R, x);
    }
    return ge.filter(([V, ee]) => {
      const De = w.has(V), Xe = w.has(ee);
      return c === "both" ? h.has(V) && h.has(ee) : c === "outside" ? De !== Xe : !0;
    }).slice(0, f);
  }
  function Be(...a) {
    const c = /* @__PURE__ */ new Set(), u = [];
    for (const f of a)
      for (const d of f) {
        const g = v(d[0], d[1]);
        c.has(g) || (c.add(g), u.push(d));
      }
    return u;
  }
  const zt = `[:find ?title ?uuid ?page
    :in $ [?page ...]
    :where
    [?page :block/title ?title]
    [?page :block/uuid ?uuid]]`;
  function dt(a, c) {
    if (Array.isArray(a)) {
      if (a.length >= 3 && typeof a[0] == "string" && typeof a[2] == "number" && D(a[1])) {
        c.push([a[0], a[1], a[2]]);
        return;
      }
      for (const u of a) dt(u, c);
    }
  }
  async function Nt(a, c) {
    const u = /* @__PURE__ */ new Map(), f = [...new Set(a.filter((g) => Number.isFinite(g)))], d = [];
    for (const g of f) {
      const h = c?.get(g);
      h ? u.set(g, h) : d.push(g);
    }
    for (let g = 0; g < d.length; g += xt) {
      const h = d.slice(g, g + xt), w = [];
      dt(await j.DB.datascriptQuery(zt, h), w);
      for (const [M, R, x] of w) {
        const E = D(R), L = { title: M || E || String(x), uuid: E };
        u.set(x, L), c?.set(x, L);
      }
    }
    return u;
  }
  async function Re(a, c = [], u) {
    const f = new Set(c);
    for (const [h, w] of a)
      f.add(h), f.add(w);
    const d = await Nt([...f], u), g = /* @__PURE__ */ new Map();
    for (const [h, w] of d)
      w.uuid && g.set(w.uuid, h);
    return {
      rows: a.map(([h, w]) => {
        const M = d.get(h), R = d.get(w);
        return [
          M?.title || String(h),
          M?.uuid || "",
          R?.title || String(w),
          R?.uuid || ""
        ];
      }),
      pages: d,
      entitiesByUuid: g
    };
  }
  async function gt(a, c = [], u) {
    return (await Re(a, c, u)).rows;
  }
  function ht(...a) {
    const c = /* @__PURE__ */ new Set(), u = [];
    for (const f of a)
      for (const d of f) {
        const g = Ut(d[1], d[3]);
        c.has(g) || (c.add(g), u.push(d));
      }
    return u;
  }
  function Ht(a, c) {
    const u = /* @__PURE__ */ new Map();
    for (const f of a)
      f[1] === c && f[3] !== c ? u.set(f[3], f[2] || f[3]) : f[3] === c && f[1] !== c && u.set(f[1], f[0] || f[1]);
    return [...u.entries()].map(([f, d]) => ({ id: f, title: d })).sort((f, d) => f.title.localeCompare(d.title) || f.id.localeCompare(d.id));
  }
  function Lt(a, c = []) {
    const u = new Set(c);
    for (const [f, d] of a)
      u.add(f), u.add(d);
    return [...u];
  }
  let ae = null;
  async function Vt(a, c, u) {
    if (ae?.centerId === a && ae.centerEntity === c) {
      for (const [h, w] of ae.pages) u.set(h, w);
      return ae;
    }
    const f = await Te([c], "either", [], Tn), d = await Re(f, [c], u), g = {
      centerId: a,
      centerEntity: c,
      rows: d.rows,
      pages: d.pages,
      direct: Ht(d.rows, a),
      entityIds: Lt(f, [c])
    };
    return ae = g, g;
  }
  async function Wt(a, c, u) {
    const f = /* @__PURE__ */ new Map(), d = await Vt(a, u, f), g = d.rows;
    if (!g.length) return g;
    const h = d.entityIds, w = new Set(h);
    if (c === 1) {
      const K = await Te(h.slice(0, ke), "both"), Q = await gt(K, [], f);
      return ht(g, Q);
    }
    const M = await Te(h, "either", [], On), R = M.filter(([K, Q]) => w.has(K) && w.has(Q)).slice(0, le), x = M.filter(([K, Q]) => w.has(K) !== w.has(Q)).slice(0, le), E = await Re(R, [], f), L = await gt(x, [], f);
    return ht(g, E.rows, L);
  }
  function Ft(a, c) {
    const u = new Set(c), f = [], d = [];
    for (const g of a) {
      const h = u.has(g[0]), w = u.has(g[1]);
      h && w ? f.push(g) : (h || w) && d.push(g);
    }
    return Be(f, d).slice(0, le);
  }
  async function Gt(a, c) {
    const u = await Me(q(Bn, X(c))), f = /* @__PURE__ */ new Map();
    for (const [x, E] of u)
      f.set(x, (f.get(x) ?? 0) + 1), f.set(E, (f.get(E) ?? 0) + 1);
    const d = [...f.entries()].sort((x, E) => E[1] - x[1] || x[0] - E[0]).slice(0, ke).map(([x]) => x);
    a !== null && !d.includes(a) && (d.length >= ke ? d[d.length - 1] = a : d.push(a));
    const g = Ft(u, d), h = c.trim() ? await Te(d, "both") : [], w = Be(h, g).slice(0, le), M = await Re(w, d), R = /* @__PURE__ */ new Map();
    for (const [x, E] of f) {
      const L = M.pages.get(x)?.uuid;
      L && R.set(L, E);
    }
    return { rows: M.rows, degrees: R, scannedNodes: f.size };
  }
  async function de() {
    if (!t.value) {
      t.value = !0, n.value = "";
      try {
        let a = await j.Editor.getCurrentPage();
        const c = a?.page?.id;
        c != null && (a = await j.Editor.getPage(c));
        const u = pe(a?.uuid) || pe(a?.name) || pe(a?.title), f = pe(a?.title) || pe(a?.originalName) || pe(a?.name) || "Current page", d = await F(u), g = r.value === "global" ? await Gt(d, s.value) : null, h = g ? g.rows : d === null ? [] : await Wt(u, i.value, d), w = u || h[0]?.[1] || "";
        e.value = Vn(h, w, f, r.value, i.value, s.value, g?.degrees, g?.scannedNodes ?? 0), m.value = w || null, await se(), yt(!1);
      } catch (a) {
        n.value = a instanceof Error ? a.message : String(a);
      } finally {
        t.value = !1;
      }
    }
  }
  function yt(a = !0) {
    const c = e.value;
    if (!c || c.nodes.length === 0) return;
    let u = 1 / 0, f = -1 / 0, d = 1 / 0, g = -1 / 0;
    for (const R of c.nodes)
      u = Math.min(u, R.x), f = Math.max(f, R.x), d = Math.min(d, R.y), g = Math.max(g, R.y);
    const h = Math.max(120, f - u + 260), w = Math.max(120, g - d + 200), M = Math.max(0.25, Math.min(1.8, Math.min(z.width / h, z.height / w)));
    k.scale = M, k.offsetX = 70 + (z.width - h * M) / 2 - u * M, k.offsetY = 70 + (z.height - w * M) / 2 - d * M, P.value = k.scale >= 1.15 ? 2 : k.scale >= 0.7 ? 1 : 0, a && (C.value += 1);
  }
  function Xt(a, c) {
    const u = e.value;
    if (!u) return null;
    let f = null, d = 1 / 0;
    for (const g of u.nodes) {
      const h = Math.hypot(g.x - a, g.y - c), w = Math.max(12, g.radius + 5);
      h <= w && h < d && (f = g, d = h);
    }
    return f;
  }
  function Yt(a) {
    const c = a;
    if (!c || typeof c.x != "number" || typeof c.y != "number") return;
    const u = Xt(c.x, c.y);
    if (c.type === "down") {
      O = { x: c.x, y: c.y, id: u?.id ?? null };
      return;
    }
    if (c.type === "move") {
      const f = u?.id ?? null;
      l.value !== f && (l.value = f);
      return;
    }
    if (c.type === "up" && O) {
      const f = Math.hypot(c.x - O.x, c.y - O.y), d = u?.id ?? null, g = O.id;
      if (O = null, f < 7 && d && d === g) {
        m.value = d;
        const h = Date.now();
        G?.id === d && h - G.at < 450 ? (G = null, j.UI.setPopupVisible("main", !1).then(
          () => j.App.navigate({ kind: "page", uuid: d })
        )) : G = { id: d, at: h };
      }
    }
  }
  function Zt(a) {
    const c = a;
    if (!c || typeof c.deltaY != "number") return;
    const u = k.scale, f = Math.abs(c.deltaY), d = f >= 20 ? f / 100 : f, g = Math.min(2, d) * Math.sign(c.deltaY), h = Math.min(3.2, Math.max(0.25, u * Math.exp(g * 0.18)));
    if (Math.abs(h - u) < 1e-4) return;
    const w = typeof c.x == "number" ? c.x : 0, M = typeof c.y == "number" ? c.y : 0, R = k.offsetX + w * u, x = k.offsetY + M * u;
    k.scale = h, k.offsetX = R - w * h, k.offsetY = x - M * h;
    const E = h >= 1.15 ? 2 : h >= 0.7 ? 1 : 0;
    P.value !== E ? P.value = E : C.value += 1;
  }
  await j.UI.popup({ key: "main", title: "Graph View", width: 1, height: 1, chrome: "frameless" }, () => {
    C.value;
    const a = e.value, c = [], u = /* @__PURE__ */ new Map();
    if (a) {
      for (const b of a.edges)
        u.has(b.source) || u.set(b.source, /* @__PURE__ */ new Set()), u.has(b.target) || u.set(b.target, /* @__PURE__ */ new Set()), u.get(b.source).add(b.target), u.get(b.target).add(b.source);
      const x = new Map(a.nodes.map((b) => [b.id, b])), E = [], L = [];
      let K = 0;
      const Q = (b, N, H, he) => {
        b.length && (c.push(p.path({
          key: `${he}-batch-${K}`,
          x: 0,
          y: 0,
          commands: [...b],
          stroke: N,
          strokeWidth: H
        })), b.length = 0, K += 1);
      }, ge = () => Q(E, $n, 1, "edge"), V = () => Q(L, Ne, 2, "active-edge"), ee = l.value, De = ee ? u.get(ee) ?? /* @__PURE__ */ new Set() : /* @__PURE__ */ new Set(), Xe = new Set([...a.nodes].sort((b, N) => N.degree - b.degree || b.title.localeCompare(N.title)).slice(0, P.value >= 2 ? 18 : 10).map((b) => b.id));
      for (const b of a.edges) {
        const N = x.get(b.source), H = x.get(b.target);
        if (!N || !H) continue;
        ee !== null && (b.source === ee || b.target === ee) ? (L.push(
          { type: "move", x: N.x, y: N.y },
          { type: "line", x: H.x, y: H.y }
        ), L.length >= 240 && V()) : (E.push(
          { type: "move", x: N.x, y: N.y },
          { type: "line", x: H.x, y: H.y }
        ), E.length >= 240 && ge());
      }
      ge(), V();
      const Kt = De.size <= En;
      for (const b of a.nodes) {
        const N = b.id === a.centerId, H = b.id === ee || b.id === m.value, he = ee !== null && De.has(b.id), pt = ee !== null && !H && !he, Ye = Xe.has(b.id), Qt = N || H || he && Kt || Ye, Ze = N ? Ct : H ? Ne : he ? St : Ye ? jt : zn, Jt = pt ? "#64748b" : He, Ue = Math.max(3, Math.round(b.radius * 2));
        if (N || H || Ye) {
          const ye = Ue + (H ? 12 : 8);
          c.push(p.positioned({
            key: `halo-${b.id}`,
            x: b.x - ye / 2,
            y: b.y - ye / 2,
            child: p.circle({ diameter: ye, fill: `${Ze}22`, stroke: `${Ze}44`, strokeWidth: 1 })
          }));
        }
        if (c.push(p.positioned({
          key: `node-${b.id}`,
          x: b.x - Ue / 2,
          y: b.y - Ue / 2,
          child: p.circle({
            diameter: Ue,
            fill: pt ? "#475569" : Ze,
            stroke: H ? "#f8fafc" : "#020617",
            strokeWidth: H ? 2 : 1
          })
        })), Qt) {
          const ye = Ot(b.title, 24), bt = Math.max(34, Array.from(ye).length * 7 + 14), mt = a.nodes.find((tn) => tn.id === a.centerId), en = mt ? b.x > mt.x : !1;
          c.push(p.positioned({
            key: `label-${b.id}`,
            x: N ? b.x - bt / 2 : en ? b.x - b.radius - 10 - bt : b.x + b.radius + 10,
            y: N ? b.y + b.radius + 10 : b.y - 11,
            child: p.row({
              paddingHorizontal: 7,
              paddingVertical: 3,
              background: H ? "#0f172af2" : "#020617cc",
              borderColor: H ? `${Ne}88` : "#33415555",
              borderWidth: 1,
              cornerRadius: 8
            }, [p.text({ content: ye, size: N ? 13 : 11, weight: N || H ? 700 : 500, color: Jt, lineHeight: 15 })])
          }));
        }
      }
    }
    const f = a?.nodes.find((x) => x.id === m.value) ?? null, d = f ? u.get(f.id)?.size ?? 0 : 0, g = n.value || (a ? `${a.nodes.length} shown · ${a.edges.length} links · ${a.totalNodes} connected pages scanned${a.truncated ? " · ranked cap" : ""}` : t.value ? "Scanning graph relationships…" : "Open from a page to explore its local graph."), h = p.column({
      gap: 8,
      padding: 12,
      width: 318,
      background: Le,
      borderColor: et,
      borderWidth: 1,
      cornerRadius: 14,
      shadow: !0
    }, [
      p.row({ gap: 8, cross: "center" }, [
        p.column({ gap: 2, shrink: 1 }, [
          p.text({ content: "Graph View", size: 17, weight: 700, color: He, lineHeight: 21 }),
          p.text({ content: r.value === "local" ? "Entity neighborhood" : "Ranked graph constellation", size: 11, color: Ae, lineHeight: 14 })
        ]),
        p.button({
          label: r.value === "local" ? "Local" : "Global",
          variant: "outline",
          onPress: () => {
            r.value = r.value === "local" ? "global" : "local", de();
          }
        })
      ]),
      p.row({ gap: 6, cross: "center" }, [
        p.input({
          value: s.value,
          placeholder: "Filter visible titles…",
          onChange: (x) => {
            s.value = String(x?.value ?? "");
          },
          onSubmit: () => void de()
        }),
        p.button({ label: t.value ? "…" : "Apply", variant: "primary", onPress: () => void de() })
      ]),
      p.text({ content: g, size: 11, color: n.value ? "#fca5a5" : Ae, lineHeight: 15 })
    ]), w = p.row({
      gap: 6,
      padding: 8,
      cross: "center",
      background: Le,
      borderColor: et,
      borderWidth: 1,
      cornerRadius: 12,
      shadow: !0
    }, [
      ...r.value === "local" ? [p.button({
        label: `Depth ${i.value}`,
        variant: "outline",
        onPress: () => {
          i.value = i.value === 1 ? 2 : 1, de();
        }
      })] : [],
      p.button({ label: "Fit", variant: "outline", onPress: () => void se().then(() => yt()) }),
      p.button({ label: "Close", variant: "ghost", onPress: () => void j.UI.setPopupVisible("main", !1) })
    ]), M = (x, E) => p.row({ gap: 7, cross: "center" }, [
      p.circle({ diameter: 8, fill: x }),
      p.text({ content: E, size: 11, color: Ae, lineHeight: 14 })
    ]), R = f ? p.column({
      gap: 8,
      padding: 12,
      width: 292,
      background: Le,
      borderColor: `${Ne}66`,
      borderWidth: 1,
      cornerRadius: 14,
      shadow: !0
    }, [
      p.column({ gap: 3 }, [
        p.text({ content: Ot(f.title, 38), size: 15, weight: 700, color: He, lineHeight: 19 }),
        p.text({ content: `${f.degree} references · ${d} visible neighbors`, size: 11, color: Ae, lineHeight: 14 })
      ]),
      p.row({ gap: 6, flexWrap: !0 }, [
        p.button({
          label: "Open page",
          variant: "primary",
          onPress: () => void j.UI.setPopupVisible("main", !1).then(
            () => j.App.navigate({ kind: "page", uuid: f.id })
          )
        }),
        p.button({ label: "Clear", variant: "outline", onPress: () => {
          m.value = null;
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
      M(Ct, "Current page"),
      M(jt, "Highly connected hub"),
      M(St, "Neighbor of focus"),
      p.text({ content: "Drag to pan · wheel to zoom · click an entity", size: 10, color: "#64748b", lineHeight: 13 })
    ]);
    return !a || a.nodes.length === 0 ? p.overlay([
      p.column({ background: Et, heightViewport: 1 }, []),
      p.align({ alignment: "top-leading", child: p.column({ padding: 16 }, [h]) }),
      p.align({ alignment: "top-trailing", child: p.column({ padding: 16 }, [w]) }),
      p.align({ alignment: "center", child: p.column({ gap: 8, padding: 18, width: 360, cross: "center", background: Le, borderColor: et, borderWidth: 1, cornerRadius: 16, shadow: !0 }, [
        p.text({ content: t.value ? "Scanning relationships…" : "No connected entities in this scope", size: 15, weight: 700, color: He, align: "center" }),
        p.text({ content: n.value || "Try Global mode, depth 2, or clear the title filter.", size: 12, color: n.value ? "#fca5a5" : Ae, align: "center", lineHeight: 16 })
      ]) })
    ]) : p.overlay([
      p.canvas({
        children: c,
        background: Et,
        offsetX: k.offsetX,
        offsetY: k.offsetY,
        scale: k.scale,
        panEnabled: !0,
        ...B ? { zoomEnabled: !0 } : { onWheel: Zt },
        onPointer: Yt,
        onViewport: (x) => {
          const E = x;
          if (!E || typeof E.offsetX != "number") return;
          k.offsetX = E.offsetX, k.offsetY = E.offsetY ?? k.offsetY, k.scale = E.scale ?? k.scale;
          const L = k.scale >= 1.15 ? 2 : k.scale >= 0.7 ? 1 : 0;
          P.value !== L && (P.value = L);
        }
      }),
      p.align({ alignment: "top-leading", child: p.column({ padding: 16 }, [h]) }),
      p.align({ alignment: "top-trailing", child: p.column({ padding: 16 }, [w]) }),
      p.align({ alignment: "bottom-leading", child: p.column({ padding: 16 }, [R]) })
    ]);
  });
  async function Ge() {
    await j.UI.setPopupVisible("main", !0), await de();
  }
  await j.App.registerToolbarItem(
    { key: "graph-view", label: "Open graph view", icon: "hierarchy" },
    Ge
  ), await j.App.registerShortcut(
    { key: "graph-view-open", label: "Open graph view", binding: "ctrl+alt+g" },
    Ge
  ), await j.App.registerCommandPalette(
    { key: "graph-view-palette", label: "Graph View: open graph explorer" },
    Ge
  ), j.DB.onChanged(() => {
    ae = null;
  }), j.App.onGraphChanged(() => {
    ae = null, e.value && de();
  });
});
export {
  Wn as run
};
