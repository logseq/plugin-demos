const bt = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class te extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const Kt = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function o(e) {
  throw new te(e);
}
function G(e) {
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
  function i(u) {
    const m = G(u);
    return n += m, (m > 32768 || n > 65536) && o("Resource_limit"), u;
  }
  function a(u, m) {
    if ((++t > 4096 || m > 16 || (n += 16) > 65536) && o("Resource_limit"), u === null) return null;
    if (typeof u == "boolean") return u;
    if (typeof u == "string") return i(u);
    if (typeof u == "number")
      return Number.isFinite(u) || o("Invalid_request"), u;
    (typeof u != "object" || r.has(u)) && o("Invalid_request");
    const C = Array.isArray(u), j = Object.getPrototypeOf(u);
    (C ? j !== Array.prototype : j !== Object.prototype && j !== null) && o("Invalid_request"), r.add(u);
    try {
      const k = Object.getOwnPropertyDescriptors(u);
      if (Reflect.ownKeys(k).some(($) => typeof $ != "string") && o("Invalid_request"), C)
        return u.length > 4096 && o("Resource_limit"), Object.keys(k).length !== u.length + 1 && o("Invalid_request"), Array.from({ length: u.length }, ($, M) => {
          const V = k[String(M)];
          return (!V || !("value" in V)) && o("Invalid_request"), a(V.value, m + 1);
        });
      const H = /* @__PURE__ */ Object.create(null);
      for (const $ of Object.keys(k)) {
        const M = k[$];
        "value" in M || o("Invalid_request"), M.value !== void 0 && (H[i($)] = a(M.value, m + 1));
      }
      return H;
    } finally {
      r.delete(u);
    }
  }
  return a(e, 0);
}
function _(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && o("Invalid_request"), e;
  if (typeof e == "string")
    return I(e), e.length || o("Invalid_request"), e;
  const t = I(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && o("Invalid_request"), { uuid: t.uuid };
}
function mt(e) {
  if (e === void 0) return !1;
  const t = I(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function Qt(e) {
  typeof e != "string" && o("Invalid_request"), I(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || o("Invalid_request"), t;
}
function Y(e) {
  return new Proxy(Object.freeze(e), {
    get(t, n, r) {
      if (n !== "then")
        return typeof n == "string" && !Object.prototype.hasOwnProperty.call(t, n) && o("Unsupported"), Reflect.get(t, n, r);
    }
  });
}
function Et(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function Je(e) {
  const t = I(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    ["properties", "schema"].includes(n) && o("Unsupported"), n === "customUUID" ? (typeof r != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      r
    )) && o("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(n) || typeof r != "boolean") && o("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && o("Invalid_request"), t;
}
function Se(e, t = !1) {
  const n = I(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  const r = Object.entries(n);
  r.length > 32 && o("Resource_limit");
  for (const [i, a] of r)
    xe(i), a === null ? t || o("Invalid_request") : typeof a != "string" && typeof a != "number" && typeof a != "boolean" && o("Unsupported");
  return Object.fromEntries(r);
}
function Jt(e) {
  const t = I(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    (n === "uuid" || n === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof r != "boolean") && o("Invalid_request"), n === "keepUUID" && r && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function en(e) {
  const t = I(e);
  let n = 0, r = 0;
  const i = (a) => {
    ++n > 32 && o("Resource_limit"), (!a || typeof a != "object" || Array.isArray(a)) && o("Invalid_request");
    for (const m of Object.keys(a))
      (m === "uuid" || m === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(m) || o("Invalid_request");
    typeof a.content != "string" && o("Invalid_request");
    const u = Se(
      "properties" in a ? a.properties : {}
    );
    return r += Object.keys(u).length, r > 32 && o("Resource_limit"), "children" in a && !Array.isArray(a.children) && o("Invalid_request"), {
      content: ie(a.content),
      properties: u,
      children: Array.isArray(a.children) ? a.children.map(i) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(i);
}
function wt(e) {
  const t = I(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "properties")) && o("Invalid_request"), Se("properties" in t ? t.properties : {});
}
function xe(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && o("Invalid_request"), G(e) > 64 && o("Resource_limit"), e;
}
function ie(e) {
  return typeof e != "string" && o("Invalid_request"), I(e);
}
function tn(e, t, n = !1) {
  if (e === void 0) return;
  const r = I(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  for (const [i, a] of Object.entries(r))
    t.includes(i) || o("Invalid_request"), n && typeof a != "boolean" && o("Invalid_request"), (!n || a !== !1) && o("Unsupported");
}
function nn(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > bt.length || t.some((n) => !bt.includes(n)) || new Set(t).size !== t.length) && o("Invalid_request"), Y({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let pe = null, we = null, rt = !1, be = !1;
const me = /* @__PURE__ */ new Set(), ot = [], je = [];
let it = 0;
function lt(e) {
  return me.add(e), Promise.prototype.then.call(
    e,
    () => me.delete(e),
    () => me.delete(e)
  ), e;
}
class rn extends Promise {
  then(t, n) {
    return lt(super.then(t, n));
  }
}
function p(e) {
  if (!pe) return Promise.reject(new te("Invalid_request"));
  const t = e(pe).catch((n) => {
    throw typeof n == "string" && Kt.has(n) ? new te(n) : n;
  });
  return lt(t);
}
function on(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new te("Unsupported")) : rt ? e === void 0 ? Promise.resolve() : Promise.reject(new te("Unsupported")) : new rn(
    (t, n) => ot.push({ callback: e, resolve: t, reject: n })
  );
}
const sn = 32, an = 8192, cn = 2048;
let ge = 0;
function ln(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(I(e));
  } catch (t) {
    if (t instanceof te) return `<${t.code}>`;
    throw t;
  }
}
function un(e, t) {
  let n = 0, r = "";
  for (const i of e) {
    const a = i.codePointAt(0);
    if (a >= 55296 && a <= 57343) continue;
    const u = a < 128 ? 1 : a < 2048 ? 2 : a < 65536 ? 3 : 4;
    if (n + u > t) break;
    r += i, n += u;
  }
  return r;
}
function le(e, t) {
  if (je.length >= sn) {
    ge++;
    return;
  }
  const n = un(
    t.map(ln).join(" "),
    cn
  ), r = G(n);
  if (it + r > an) {
    ge++;
    return;
  }
  it += r, je.push({ level: e, text: n });
}
function vt(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const n = I({ query: e, inputs: t });
  return p(
    (r) => r.datascriptQuery(n.query, n.inputs)
  );
}
function fn(e) {
  const t = I(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const n of Object.keys(t)) n !== "text" && o("Unsupported");
  return p((n) => n.querySimple(t));
}
const ut = /* @__PURE__ */ new Map(), Fe = /* @__PURE__ */ new Map(), Ve = /* @__PURE__ */ new Map();
function dn(e) {
  let t = "";
  for (const n of e) t += `${n.length}:${n}`;
  return t;
}
function gn(e) {
  return p(
    (t) => t.allocateCallback(
      (n, r) => Me(n, async () => (await e(r ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function hn(e, t, n) {
  const r = dn(e);
  n.set(r, t);
  let i = Fe.get(r);
  return i || (i = gn((a) => {
    const u = ut.get(r);
    if (u) return u(a);
  }), Fe.set(r, i)), i;
}
function Ot(e) {
  ut.delete(e);
  const t = Fe.get(e);
  return t ? (Fe.delete(e), t) : null;
}
function Mt(e) {
  e.length !== 0 && Promise.all(e).then((t) => p((n) => n.releaseCallbacks(t))).catch(
    (t) => le("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function yn(e, t) {
  const n = Ve.get(e), r = [];
  for (const i of t.keys())
    if (!n || !n.has(i)) {
      const a = Ot(i);
      a && r.push(a);
    }
  Mt(r);
}
function pn(e, t) {
  const n = [];
  for (const r of [...Ve.get(e) ?? []])
    if (!t.has(r)) {
      const i = Ot(r);
      i && n.push(i);
    }
  for (const [r, i] of t) ut.set(r, i);
  t.size === 0 ? Ve.delete(e) : Ve.set(e, new Set(t.keys())), Mt(n);
}
async function We(e, t, n, r) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && Ee.has(e))
    return await We(e.value, t, n, r);
  if (typeof e == "function")
    return { slot: await hn(n, e, r) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return G(e) > 65536 && o("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || o("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && o("Resource_limit");
    const i = [];
    for (let a = 0; a < e.length; a++)
      i.push(await We(e[a], t + 1, [...n, String(a)], r));
    return i;
  }
  if (typeof e == "object") {
    const i = Object.getPrototypeOf(e);
    i !== Object.prototype && i !== null && o("Invalid_request");
    const a = /* @__PURE__ */ Object.create(null);
    for (const u of Object.keys(e)) {
      G(u) > 128 && o("Resource_limit");
      const m = e[u];
      m !== void 0 && (a[u] = await We(m, t + 1, [...n, u], r));
    }
    return a;
  }
  o("Invalid_request");
}
const ft = /* @__PURE__ */ new Map();
let st = !1, at = !1, ct = !1;
function Tt() {
  if (ft.size !== 0) {
    if (!pe) {
      ct = !0;
      return;
    }
    at = !0, !st && (st = !0, lt(Promise.resolve().then(bn)));
  }
}
async function dt(e, t) {
  const n = /* @__PURE__ */ new Map();
  try {
    const r = await We(await t(), 0, [e], n);
    await p((i) => i.setUiTree(e, r)), pn(e, n);
  } catch (r) {
    throw yn(e, n), r;
  }
}
async function bn() {
  for (; at; ) {
    at = !1;
    for (const [e, t] of ft)
      try {
        await dt(e, t);
      } catch (n) {
        le("error", [n instanceof Error ? n : String(n)]);
      }
  }
  st = !1;
}
const Ee = /* @__PURE__ */ new WeakSet();
function mn(e) {
  let t = e;
  const n = {
    get value() {
      return t;
    },
    set value(r) {
      Object.is(r, t) || (t = r, Tt());
    }
  };
  return Ee.add(n), n;
}
function et(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), G(e) > 64 && o("Resource_limit"), e;
}
function R(e, t) {
  for (const n of Object.keys(e))
    t.includes(n) || o("Invalid_request");
}
function S(e, t) {
  return Object.freeze({ type: e, ...t });
}
const b = Y({
  text(e) {
    return typeof e == "string" ? S("text", { content: e }) : (R(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), S("text", e));
  },
  button(e) {
    return R(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && o("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && o("Invalid_request"), S("button", e);
  },
  input(e) {
    return R(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && o("Invalid_request"), S("text-input", e);
  },
  checkbox(e) {
    return R(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && o("Invalid_request"), S("checkbox", e);
  },
  link(e) {
    return R(e, ["label", "url"]), S("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? S("column", { children: e }) : (R(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), S("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? S("row", { children: e }) : (R(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !Ee.has(e.flexWrap) && o("Invalid_request"), S("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return S("grid", { columns: 1, children: e });
    R(e, ["columns", "gap", "padding", "children"]);
    const n = e.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && Ee.has(n)) && o("Invalid_request"), S("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return R(e, ["diameter", "fill", "stroke", "strokeWidth"]), S("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return R(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && o("Invalid_request"), S("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? S("overlay", { children: e }) : (R(e, ["alignment", "children"]), S("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return R(e, ["alignment", "child"]), S("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return R(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && o("Invalid_request"), S("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && Ee.has(t)) && o("Invalid_request"), S("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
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
    return Array.isArray(e) ? S("canvas", { children: e }) : (R(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "zoomEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || e.zoomEnabled !== void 0 && typeof e.zoomEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && o("Invalid_request"), S("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return R(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && o("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return R(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return R(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), S("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return R(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && o("Invalid_request"), S("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return R(e, ["tex", "display", "color", "fontSize"]), S("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? S("rich-text", { runs: e }) : (R(e, ["runs"]), S("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return R(e, ["key", "group", "child"]), S("drop-target", e);
  },
  dragSource(e) {
    R(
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
    return R(e, ["uuid", "editable"]), S("block", e);
  }
});
function De(e, t, n) {
  if (!be) return Promise.reject(new te("Unsupported"));
  typeof n != "function" && o("Invalid_request");
  const r = I(t);
  (!r || typeof r.key != "string" || typeof r.label != "string" || !r.key.length || !r.label.length || r.key.length > 64 || r.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(r.key)) && o("Invalid_request"), e === "shortcut" && typeof r.binding != "string" && o("Invalid_request");
  const i = {
    kind: e,
    key: r.key,
    label: r.label
  };
  return typeof r.icon == "string" && (i.icon = r.icon), typeof r.text == "string" && r.text.length > 0 && r.text.length <= 8 && (i.text = r.text), r.flip === !0 && (i.flip = !0), typeof r.binding == "string" && (i.binding = r.binding), p(
    (a) => a.registerChrome(
      I(i),
      (u, m) => Me(u, async () => (await n(m), []))
    )
  );
}
function kt(e) {
  const t = I(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t.kind, r = Object.keys(t);
  if (n === "page") {
    const i = t.title, a = t.uuid;
    if (typeof i == "string" && i.length > 0 && r.length === 2)
      return { kind: n, title: i };
    if (typeof a == "string" && r.length === 2) return { kind: n, uuid: a };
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
const Pe = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, _t = {
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function se(e, t) {
  return typeof t != "function" && o("Invalid_request"), Pe[e].push(t), _t[e] ? Promise.resolve() : p(
    (n) => n.subscribeEvent(
      e,
      (r, i) => Me(r, async () => {
        const a = I(i);
        for (const u of Pe[e]) await u(a);
        return [];
      })
    )
  ).then(
    () => {
      _t[e] = !0;
    },
    (n) => {
      const r = Pe[e].indexOf(t);
      throw r >= 0 && Pe[e].splice(r, 1), n;
    }
  );
}
const wn = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], vn = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function It(e) {
  const t = I(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  for (const m of Object.keys(n))
    ["url", "method", "headers", "body"].includes(m) || o("Invalid_request");
  const r = typeof n.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(n.url)?.[1] : void 0;
  (typeof n.url != "string" || r === void 0 || r.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(r)) && o("Invalid_request"), G(n.url) > 2048 && o("Resource_limit");
  const i = n.method === void 0 ? "GET" : String(n.method).toUpperCase();
  wn.includes(i) || o("Invalid_request");
  const a = /* @__PURE__ */ Object.create(null);
  if (n.headers !== void 0) {
    (!n.headers || typeof n.headers != "object" || Array.isArray(n.headers)) && o("Invalid_request");
    const m = Object.entries(n.headers);
    m.length > 32 && o("Resource_limit");
    const C = /* @__PURE__ */ new Set();
    for (const [j, k] of m) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(j) || G(j) > 64 || typeof k != "string" || /[\u0000-\u001f\u007f]/.test(k)) && o("Invalid_request"), G(k) > 2048 && o("Resource_limit");
      const H = j.toLowerCase();
      (vn.has(H) || C.has(H)) && o("Invalid_request"), C.add(H), a[j] = k;
    }
  }
  n.body !== void 0 && (typeof n.body != "string" && o("Invalid_request"), G(n.body) > 24 * 1024 && o("Resource_limit"));
  const u = { url: n.url, method: i, headers: a };
  return typeof n.body == "string" && (u.body = n.body), I(u);
}
function kn(e) {
  const t = I(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  return (typeof n.status != "number" || !Number.isInteger(n.status) || !n.headers || typeof n.headers != "object" || Array.isArray(n.headers) || typeof n.body != "string") && o("Invalid_request"), Y({
    status: n.status,
    headers: Et(n.headers),
    body: n.body
  });
}
const Oe = /* @__PURE__ */ new Map();
let Ae = null;
function _n(e) {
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
async function In(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const n = Oe.get(t);
  if (!n) return;
  const r = e.type;
  r === "response" && n.onResponse ? await n.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Et(
      e.headers || {}
    )
  }) : r === "chunk" && n.onChunk ? await n.onChunk(typeof e.chunk == "string" ? e.chunk : "") : r === "done" ? (Oe.delete(t), n.onDone && await n.onDone({ truncated: e.truncated === !0 })) : r === "error" && (Oe.delete(t), n.onError && await n.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function An() {
  if (!Ae) {
    const e = se(
      "network",
      (t) => In(t)
    );
    Ae = e, e.catch(() => {
      Ae === e && (Ae = null);
    });
  }
  return Ae;
}
function qn(e, t) {
  const n = I(t), r = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((a) => !r.includes(a)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && o("Invalid_request"), (G(n.key) > 64 || G(n.title) > 128) && o("Resource_limit");
  const i = { key: n.key, title: n.title, kind: e };
  return typeof n.width == "number" && (i.width = n.width), typeof n.height == "number" && (i.height = n.height), typeof n.chrome == "string" && (i.chrome = n.chrome), i;
}
async function tt(e, t, n) {
  n !== void 0 && typeof n != "function" && o("Invalid_request");
  const r = qn(e, t), i = r.key;
  await p((a) => a.registerSurface(r)), n !== void 0 && (await dt(i, n), ft.set(i, n));
}
function z(e, ...t) {
  const n = I([e, ...t]);
  return p((r) => r.graphSchema(n));
}
const ze = /* @__PURE__ */ new Set();
function At(e) {
  typeof e != "function" && o("Invalid_request"), (!we?.grantedCapabilities.includes("graph_read") || !we.grantedCapabilities.includes("db_query")) && o("Permission_denied"), Pe.db.length || se("db", async (n) => {
    for (const r of [...ze])
      ze.has(r) && await r(n);
  });
  const t = (n) => e(n);
  return ze.add(t), () => {
    ze.delete(t);
  };
}
const O = Y({
  ready: on,
  get baseInfo() {
    return we || o("Invalid_request"), we;
  },
  Editor: Y({
    getAllTags: () => z("getAllTags"),
    getAllProperties: () => z("getAllProperties"),
    getTagsByName: (e) => z("getTagsByName", e),
    getTag: (e) => z("getTag", _(e)),
    getTagObjects: (e) => z("getTagObjects", _(e)),
    getProperty: (e) => z("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: n, ...r } = t;
      if (n === void 0)
        return z("createTag", e, r);
      const i = I(n);
      Array.isArray(i) || o("Invalid_request"), i.length > 32 && o("Resource_limit");
      for (const a of i)
        (!a || typeof a != "object" || Array.isArray(a)) && o("Invalid_request"), xe(a.name);
      return z("createTagWithProperties", e, r, i);
    },
    upsertProperty(e, t = {}, n = {}) {
      return z("upsertProperty", e, t, n);
    },
    removeProperty: (e) => z("removeProperty", e),
    addBlockTag(e, t) {
      return z("addBlockTag", _(e), _(t));
    },
    removeBlockTag(e, t) {
      return z("removeBlockTag", _(e), _(t));
    },
    addTagProperty(e, t) {
      return z("addTagProperty", _(e), _(t));
    },
    removeTagProperty(e, t) {
      return z("removeTagProperty", _(e), _(t));
    },
    addTagExtends(e, t) {
      return z("addTagExtends", _(e), _(t));
    },
    removeTagExtends(e, t) {
      return z("removeTagExtends", _(e), _(t));
    },
    setPropertyNodeTags(e, t) {
      return z("setPropertyNodeTags", _(e), t);
    },
    addPropertyValueChoices(e, t) {
      return z("addPropertyValueChoices", _(e), t.map(_));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return se("macro-render", e);
    },
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(e) {
      (e === null || typeof e != "object") && o("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await p((n) => n.setBulletThreading(t));
    },
    insertBatchBlock(e, t, n = {}) {
      const r = _(e), i = en(t), a = Jt(n);
      return p((u) => u.insertBatchBlock(r, i, a));
    },
    prependBlockInPage(e, t, n = {}) {
      const r = _(e), i = ie(t), a = wt(n);
      return p(
        (u) => u.insertPageBlock(r, i, "prepend", a)
      );
    },
    appendBlockInPage(e, t, n = {}) {
      const r = _(e), i = ie(t), a = wt(n);
      return p(
        (u) => u.insertPageBlock(r, i, "append", a)
      );
    },
    patchBlockProperties(e, t) {
      const n = _(e), r = Se(t, !0);
      return p((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const n = _(e), r = Se(t);
      return p((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    createBlock(e, t, n = {}) {
      const r = _(e), i = ie(t), a = I(n);
      (!a || typeof a != "object" || Array.isArray(a)) && o("Invalid_request");
      const { properties: u = {}, ...m } = a, C = Se(u), j = Je(m);
      return p(
        (k) => k.createBlockWithProperties(r, i, j, C)
      );
    },
    getCurrentPageBlocksTree() {
      return p((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return p((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const n = _(e), r = Qt(t);
      return p((i) => i.getBlockProperty(n, r));
    },
    getPageProperties(e) {
      const t = _(e);
      return p((n) => n.getPageProperties(t));
    },
    getTodayPage() {
      return p((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && o("Unsupported"), p((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = _(e);
      return p((n) => n.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = _(e);
      return p((n) => n.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = _(e);
      return p((n) => n.removeBlock(t));
    },
    moveBlock(e, t, n = {}) {
      const r = _(e), i = _(t), a = I(n);
      return (!a || typeof a != "object" || Array.isArray(a) || Object.entries(a).some(
        ([u, m]) => !["before", "children"].includes(u) || typeof m != "boolean"
      ) || a.before && a.children) && o("Invalid_request"), p((u) => u.moveBlock(r, i, a));
    },
    createPage(e, t, n = {}) {
      const r = ie(e), i = I(n);
      if (r.trim() || o("Invalid_request"), t !== void 0) {
        const a = I(t);
        (!a || typeof a != "object" || Array.isArray(a)) && o("Invalid_request"), Object.keys(a).length && o("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const [a, u] of Object.entries(i))
        a === "customUUID" ? (typeof u != "string" && o("Invalid_request"), Je({ customUUID: u })) : a === "redirect" ? u !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(a) ? o("Unsupported") : o("Invalid_request");
      return p((a) => a.createPage(r, i));
    },
    renamePage(e, t) {
      const n = _(e), r = ie(t);
      return r.trim() || o("Invalid_request"), p((i) => i.renamePage(n, r));
    },
    deletePage(e) {
      const t = _(e);
      return p((n) => n.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = _(e);
      return p((n) => n.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = _(e);
      return p((n) => n.getSiblingBlock("next", t));
    },
    async checkEditing() {
      return (await p((e) => e.getEditingState()))?.blockUuid ?? !1;
    },
    async getEditingBlockContent() {
      return (await p((e) => e.getEditingState()))?.text ?? null;
    },
    getCurrentBlock: () => p((e) => e.getCurrentBlock()),
    getCurrentPage: () => p((e) => e.getCurrentPage()),
    getBlock(e, t) {
      const n = mt(t), r = _(e);
      return p(
        (i) => n ? i.getBlockTree(r) : i.getBlock(r)
      );
    },
    getPage(e, t) {
      mt(t) && o("Unsupported");
      const n = _(e);
      return p((r) => r.getPage(n));
    },
    getBlockProperties(e) {
      const t = _(e);
      return p((n) => n.getBlockProperties(t));
    },
    insertBlock(e, t, n) {
      const r = _(e), i = ie(t), a = Je(n);
      return p((u) => u.insertBlock(r, i, a));
    },
    updateBlock(e, t, n = {}) {
      const r = _(e), i = ie(t), a = I(n);
      (!a || typeof a != "object" || Array.isArray(a)) && o("Invalid_request");
      for (const m of Object.keys(a))
        m === "schema" && o("Unsupported"), m !== "properties" && o("Invalid_request");
      const u = "properties" in a ? a.properties : {};
      (!u || typeof u != "object" || Array.isArray(u)) && o("Invalid_request"), Object.keys(u).length > 32 && o("Resource_limit");
      for (const [m, C] of Object.entries(u))
        xe(m), C !== null && !["string", "number", "boolean"].includes(typeof C) && o("Unsupported");
      return p(
        (m) => m.updateBlock(
          r,
          i,
          u
        )
      );
    },
    upsertBlockProperty(e, t, n, r) {
      const i = _(e), a = xe(t), u = I(n);
      if (u === null && o("Invalid_request"), Array.isArray(u) || r?.reset || r?.entityId) {
        const m = I(r ?? {});
        for (const [C, j] of Object.entries(m))
          (!["reset", "entityId"].includes(C) || typeof j != "boolean") && o("Invalid_request");
        return z(
          "assignProperty",
          i,
          a,
          Array.isArray(u) ? u : [u],
          m.reset ?? !1,
          m.entityId ?? !1
        );
      }
      return typeof u != "string" && typeof u != "number" && typeof u != "boolean" && o("Unsupported"), tn(r, ["reset", "entityId"], !0), p((m) => m.upsertBlockProperty(i, a, u));
    },
    removeBlockProperty(e, t) {
      const n = _(e), r = xe(t);
      return p((i) => i.removeBlockProperty(n, r));
    },
    getPageLinkedReferences(e) {
      const t = _(e);
      return p((n) => n.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return De("block-context-menu", e, t);
    }
  }),
  DB: Y({
    onChanged: At,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), At(({ blocks: n, txData: r, txMeta: i }) => {
        const a = n.find((u) => u.uuid === e);
        if (a) return t(a, r, i);
      });
    },
    q: vt,
    datascriptQuery: vt,
    querySimple: fn
  }),
  state: mn,
  ui: b,
  useSettingsSchema(e) {
    if (!be) return Promise.reject(new te("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((n) => {
      const r = I(n);
      return (!r || typeof r != "object" || Array.isArray(r) || typeof r.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !["boolean", "number", "string", "enum"].includes(String(r.type))) && o("Invalid_request"), r.type === "enum" && !Array.isArray(r.choices) && o("Invalid_request"), r;
    });
    return p((n) => n.useSettingsSchema(t));
  },
  Settings: Y({
    async all() {
      const e = await p((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    },
    async get(e) {
      const t = await p((r) => r.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
      const n = t;
      return Object.prototype.hasOwnProperty.call(n, e) ? n[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request");
      const n = I(t);
      return typeof n != "boolean" && typeof n != "number" && typeof n != "string" && o("Unsupported"), p((r) => r.updateSetting(e, n));
    }
  }),
  Network: Y({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = It(e);
      return kn(await p((n) => n.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const n = It(e), r = _n(t);
      await An();
      const i = I(await p((u) => u.networkFetchStream(n)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && o("Invalid_request");
      const a = i.streamId;
      return Oe.set(a, r), Y({
        streamId: a,
        async cancel() {
          Oe.delete(a), await p((u) => u.networkCancelStream(a));
        }
      });
    }
  }),
  UI: Y({
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(e) {
      typeof e != "string" && o("Invalid_request"), await p((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, n) {
      const r = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(r)) && o("Invalid_request");
      const i = await p((u) => u.showToast(e, r)), a = I(i);
      return typeof a.key == "string" ? a.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return tt("panel", e, t);
    },
    async setTree(e, t) {
      const n = et(e);
      await dt(n, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && o("Invalid_request"), tt("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && o("Invalid_request"), tt("popup", e, t);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(e, t) {
      (typeof e != "string" || typeof t != "boolean") && o("Invalid_request"), await p((n) => n.setSurfaceVisible(e, t));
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
      await p((n) => n.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const n = et(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await p((r) => r.exportSurfacePng(n, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const n = et(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await p((r) => r.exportSurfaceSvg(n, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return se("key", e);
    }
  }),
  App: Y({
    navigate(e) {
      return p((t) => t.navigate(kt(e)));
    },
    openInSidebar(e) {
      return p((t) => t.openInSidebar(kt(e)));
    },
    /* Browser-style navigation history. These are the portable equivalent
       of Logseq's go/backward and go/forward command invocations. */
    navigateBack() {
      return p((e) => e.navigateBack());
    },
    navigateForward() {
      return p((e) => e.navigateForward());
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
      return De("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return De("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return De("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return se("settings", e);
    },
    onThemeModeChanged(e) {
      return se("theme", e);
    },
    onGraphChanged(e) {
      return se("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return se("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = I(await p((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    }
  }),
  Commands: Y({
    registerEditorCommand(e, t) {
      if (!be) return Promise.reject(new te("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const n = I(e);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((i) => {
        const a = i.codePointAt(0);
        return a < 32 || a >= 127 && a <= 159;
      })) && o("Invalid_request"), (G(n.key) > 64 || G(n.label) > 128) && o("Resource_limit");
      const r = { key: n.key, label: n.label };
      return p(
        (i) => i.registerEditorCommand(
          r,
          (a) => Me(a, async () => {
            const u = await t();
            return I(u), u;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: O });
Object.defineProperty(globalThis, "console", {
  value: Y({
    log: (...e) => le("info", e),
    info: (...e) => le("info", e),
    warn: (...e) => le("warn", e),
    error: (...e) => le("error", e),
    debug: (...e) => le("debug", e)
  })
});
async function Bt() {
  for (; ; ) {
    for (; me.size; ) await Promise.allSettled([...me]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), me.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function Me(e, t) {
  pe && o("Invalid_request"), pe = e;
  try {
    const n = await t();
    return ct && (ct = !1, Tt()), await Bt(), n;
  } finally {
    try {
      for (; je.length; ) {
        const n = je.shift();
        await p((r) => r.log(n.level, n.text));
      }
      if (ge) {
        const n = ge;
        ge = 0, await p(
          (r) => r.log("warn", `${n} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      je.length = 0, it = 0, ge = 0, pe = null;
    }
  }
}
async function zn(e) {
  if (be && o("Invalid_request"), rt) return [];
  be = !0;
  try {
    return await Me(e, async () => {
      we = nn(await p((n) => n.getPluginInfo())), rt = !0;
      const t = [];
      for (const n of ot.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const r = n.callback?.(we);
            return n.resolve(), r;
          }).then(
            () => n.resolve(),
            (r) => {
              throw n.reject(r), r;
            }
          )
        );
      return await Promise.all(t), await Bt(), [];
    });
  } catch (t) {
    for (const n of ot.splice(0))
      n.reject(t);
    throw t;
  } finally {
    be = !1;
  }
}
const he = 96, ye = 180, xn = 24, Pn = 80, Cn = 24, Sn = 640, jn = 80, En = 320, qt = 240, On = 1120, Mn = 680, ce = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/, Tn = "#33415566", He = "#7dd3fc", Bn = "#22d3ee", xt = "#c4b5fd", Pt = "#fbbf24", Ct = "#f472b6", Ne = "#e2e8f0", qe = "#94a3b8", St = "#020617", Le = "#0f172acc", nt = "#33415580";
function de(e) {
  return typeof e == "string" ? e : "";
}
function jt(e, t = 28) {
  const n = Array.from(e);
  return n.length > t ? `${n.slice(0, t - 1).join("")}…` : e;
}
function Rn(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n += 1)
    t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
  return t >>> 0;
}
function $n(e) {
  let t = e || 1;
  return () => (t = Math.imul(t ^ t >>> 15, t | 1), t ^= t + Math.imul(t ^ t >>> 7, t | 61), ((t ^ t >>> 14) >>> 0) / 4294967296);
}
function Ce(e, t) {
  return e < t ? `${e}->${t}` : `${t}->${e}`;
}
function Un(e, t, n, r) {
  const i = e.length, a = $n(Rn(e.join("|"))), u = /* @__PURE__ */ new Map();
  e.forEach((q, X) => u.set(q, X));
  const m = [...e].sort((q, X) => (t[X] ?? 0) - (t[q] ?? 0) || q.localeCompare(X)), C = r && u.has(r) ? r : "", j = Math.max(2, Math.min(10, Math.round(Math.sqrt(Math.max(1, i))))), k = m.filter((q) => q !== C).slice(0, j), H = new Set(k), $ = /* @__PURE__ */ new Map();
  k.forEach((q, X) => {
    $.set(q, Math.PI * 2 * X / Math.max(1, k.length) - Math.PI / 2);
  });
  const M = /* @__PURE__ */ new Map();
  for (const q of n)
    M.has(q.source) || M.set(q.source, []), M.has(q.target) || M.set(q.target, []), M.get(q.source).push(q.target), M.get(q.target).push(q.source);
  const V = 150 + Math.sqrt(i) * 10, ae = 285 + Math.sqrt(i) * 15;
  return e.map((q, X) => {
    let N = 0, ne = 0;
    if (q !== C)
      if (H.has(q)) {
        const Z = $.get(q) ?? 0;
        N = Math.cos(Z) * V, ne = Math.sin(Z) * V;
      } else {
        const Z = M.get(q) ?? [];
        let v = "", x = -1;
        for (const ee of Z) {
          const Re = t[ee] ?? 0;
          $.has(ee) && Re > x && (v = ee, x = Re);
        }
        const L = v ? $.get(v) ?? 0 : Math.PI * 2 * (X * 0.61803398875 % 1), W = (a() - 0.5) * (v ? 0.42 : 0.18), K = (a() - 0.5) * 72, Te = Math.min(46, Math.sqrt(Math.max(0, t[q] ?? 0)) * 9), J = ae + K - Te, Be = L + W;
        N = Math.cos(Be) * J, ne = Math.sin(Be) * J;
      }
    return {
      id: q,
      title: q,
      degree: t[q] ?? 0,
      x: N,
      y: ne,
      radius: 5 + Math.min(10, Math.sqrt(t[q] ?? 0) * 2.2)
    };
  });
}
function Dn(e, t, n, r, i, a, u, m = 0) {
  const C = {}, j = {}, k = /* @__PURE__ */ new Map();
  for (const [v, x, L, W] of e) {
    if (!x || !W || x === W) continue;
    C[x] = v || x, C[W] = L || W;
    const K = Ce(x, W);
    k.has(K) || (k.set(K, { id: K, source: x, target: W }), j[x] = (j[x] ?? 0) + 1, j[W] = (j[W] ?? 0) + 1);
  }
  if (t && !C[t] && (C[t] = n, j[t] = j[t] ?? 0), u)
    for (const [v, x] of u) j[v] = x;
  const H = [...k.values()], $ = /* @__PURE__ */ new Map();
  for (const v of H)
    $.has(v.source) || $.set(v.source, []), $.has(v.target) || $.set(v.target, []), $.get(v.source).push(v.target), $.get(v.target).push(v.source);
  let M = /* @__PURE__ */ new Set();
  if (r === "local") {
    M.add(t);
    let v = [t];
    for (let x = 0; x < i; x += 1) {
      const L = [];
      for (const W of v)
        for (const K of $.get(W) ?? [])
          M.has(K) || (M.add(K), L.push(K));
      v = L;
    }
  } else
    for (const v of Object.keys(C)) M.add(v);
  const V = a.trim().toLowerCase();
  if (V) {
    const v = /* @__PURE__ */ new Set();
    for (const x of M)
      if ((C[x] ?? "").toLowerCase().includes(V)) {
        v.add(x);
        for (const L of $.get(x) ?? []) v.add(L);
      }
    M = v;
  }
  const ae = M.size;
  let q = [...M];
  q.length > he && (q.sort((v, x) => v === t ? -1 : x === t ? 1 : (j[x] ?? 0) - (j[v] ?? 0) || (C[v] ?? "").localeCompare(C[x] ?? "")), q = q.slice(0, he));
  const X = new Set(q);
  let N = H.filter((v) => X.has(v.source) && X.has(v.target));
  const ne = N.length;
  if (N.length > ye) {
    const v = /* @__PURE__ */ new Map();
    N.forEach((x, L) => {
      v.set(x.id, (j[x.source] ?? 0) + (j[x.target] ?? 0) - L * 1e-4);
    }), N.sort((x, L) => (v.get(L.id) ?? 0) - (v.get(x.id) ?? 0)), N = N.slice(0, ye);
  }
  const Z = Un(q, j, N, t);
  for (const v of Z) v.title = C[v.id] ?? v.id;
  return {
    nodes: Z,
    edges: N,
    centerId: t,
    totalNodes: Math.max(ae, m),
    totalEdges: ne,
    truncated: ae > Z.length || ne > N.length,
    mode: r,
    depth: i,
    query: a
  };
}
O.ready(async () => {
  const e = O.state(null), t = O.state(!1), n = O.state(""), r = O.state("local"), i = O.state(1), a = O.state(""), u = O.state(null), m = O.state(null), C = O.state(1), j = O.state(0), k = { offsetX: 180, offsetY: 80, scale: 1 }, H = { width: On, height: Mn };
  let $ = !1, M = null, V = null;
  async function ae() {
    try {
      const l = await O.App.getHostInfo(), s = l?.viewport;
      typeof s?.width == "number" && s.width > 0 && (H.width = s.width), typeof s?.height == "number" && s.height > 0 && (H.height = s.height), $ = l?.features?.canvasZoom === !0;
    } catch {
    }
  }
  function q(l, s = "") {
    return `[:find (sample ${l} ?edge)
      :with ?b
      :where
      [?b :block/page ?sp]
      [?b :block/refs ?tp]
      [?sp :block/uuid ?su]
      [?tp :block/uuid ?tu]
      [?tp :block/name ?tn]
      ${s}
      [(tuple ?su ?tu) ?edge]]`;
  }
  function X(l) {
    let s = "";
    for (const f of l)
      f === "\\" || f === '"' ? s += `\\${f}` : f === `
` ? s += "\\n" : f === "\r" ? s += "\\r" : f === "	" ? s += "\\t" : s += f;
    return `"${s}"`;
  }
  function N(l) {
    let s = [""];
    for (const f of l) {
      const c = f.toLowerCase(), d = f.toUpperCase();
      f.codePointAt(0) > 127 && c !== d && s.length * 2 <= 16 ? s = [
        ...s.map((h) => h + c),
        ...s.map((h) => h + d)
      ] : s = s.map((h) => h + c);
    }
    return [...new Set(s)];
  }
  function ne(l) {
    const s = l.trim().toLowerCase();
    return s ? `[?sp :block/title ?stitle]
      [?tp :block/title ?ttitle]
      [(clojure.string/lower-case ?stitle) ?slow]
      [(clojure.string/lower-case ?ttitle) ?tlow]
      (or-join [?slow ?tlow]
        ${N(s).flatMap((d) => {
      const g = X(d);
      return [
        `[(clojure.string/includes? ?slow ${g})]`,
        `[(clojure.string/includes? ?tlow ${g})]`
      ];
    }).join(`
        `)})` : "";
  }
  const Z = 160;
  function v(l, s, f, c, d = [], g = Z) {
    const h = [...new Set(l.filter((F) => ce.test(F)))];
    if (!h.length) return null;
    const w = h.map((F) => `#uuid "${F}"`).join(" "), P = w, A = s === "outside" ? [...new Set(d.filter((F) => ce.test(F)))].map((F) => `#uuid "${F}"`).join(" ") : "", E = A ? `[(ground #{${A}}) ?target-exclusions]
        (not [(contains? ?target-exclusions ?tu)])` : "", B = A ? `[(ground #{${A}}) ?source-exclusions]
        (not [(contains? ?source-exclusions ?su)])` : "", D = c ? `[(tuple #uuid "${c[0]}" #uuid "${c[1]}") ?floor]
        [(> ?edge ?floor)]` : "", re = f === "outgoing" ? `[(ground [${P}]) [?su ...]]
        [?sp :block/uuid ?su]
        [?b :block/page ?sp]
        [?b :block/refs ?tp]
        [?tp :block/uuid ?tu]
        ${s === "both" ? `[(ground #{${w}}) ?target-scope]
        [(contains? ?target-scope ?tu)]` : ""}
        ${E}` : `[(ground [${P}]) [?tu ...]]
        [?tp :block/uuid ?tu]
        [?b :block/refs ?tp]
        [?b :block/page ?sp]
        [?sp :block/uuid ?su]
        ${s === "both" ? `[(ground #{${w}}) ?source-scope]
        [(contains? ?source-scope ?su)]` : ""}
        ${B}`;
    return `[:find (min ${g} ?edge)
      :where
      ${re}
      [?tp :block/name ?tn]
      [(tuple ?su ?tu) ?edge]
      ${D}]`;
  }
  function x(l, s) {
    if (Array.isArray(l)) {
      if (l.length === 2 && typeof l[0] == "string" && typeof l[1] == "string" && ce.test(l[0]) && ce.test(l[1])) {
        s.push([l[0], l[1]]);
        return;
      }
      for (const f of l) x(f, s);
    }
  }
  function L(l) {
    const s = [];
    x(l, s);
    const f = /* @__PURE__ */ new Set(), c = [];
    for (const [d, g] of s) {
      if (d === g) continue;
      const h = Ce(d, g);
      f.has(h) || (f.add(h), c.push([d, g]));
    }
    return c;
  }
  async function W(l) {
    return L(await O.DB.q(l));
  }
  function K(l, s) {
    const f = /* @__PURE__ */ new Set(), c = [], d = Math.max(l.length, s.length);
    for (let g = 0; g < d; g += 1)
      for (const h of [l[g], s[g]]) {
        if (!h) continue;
        const w = Ce(h[0], h[1]);
        f.has(w) || (f.add(w), c.push(h));
      }
    return c;
  }
  async function Te(l, s, f, c, d = [], g = Z) {
    const h = v(l, s, f, c, d, g);
    if (!h) return { pairs: [], rawCount: 0 };
    const w = [];
    if (x(await O.DB.q(h), w), !w.length) return { pairs: [], rawCount: 0 };
    const P = L(w);
    return P.sort((A, E) => A[0].localeCompare(E[0]) || A[1].localeCompare(E[1])), {
      pairs: P,
      rawCount: w.length,
      after: P[P.length - 1]
    };
  }
  async function J(l, s, f = [], c = ye, d = Z) {
    let g = [], h = [], w, P, A = !1, E = s === "both", B = [];
    for (; (!A || !E) && B.length < c; ) {
      if (!A) {
        const D = await Te(l, s, "outgoing", w, f, d);
        g = ee(g, D.pairs), w = D.after, A = D.rawCount < d;
      }
      if (!E) {
        const D = await Te(l, s, "incoming", P, f, d);
        h = ee(h, D.pairs), P = D.after, E = D.rawCount < d;
      }
      B = K(g, h);
    }
    return B.slice(0, c);
  }
  async function Be(l, s, f, c = ye) {
    const d = Math.max(1, Math.ceil(l.length / f)), g = Math.max(4, Math.ceil(c / d));
    let h = [];
    for (let w = 0; w < l.length && h.length < c; w += f) {
      const P = l.slice(w, w + f), A = await J(P, s, [], g, g);
      h = ee(h, A);
    }
    return h.slice(0, c);
  }
  function ee(...l) {
    const s = /* @__PURE__ */ new Set(), f = [];
    for (const c of l)
      for (const d of c) {
        const g = Ce(d[0], d[1]);
        s.has(g) || (s.add(g), f.push(d));
      }
    return f;
  }
  function Re(l) {
    const s = [...new Set(l.filter((c) => ce.test(c)))];
    return s.length ? `[:find ?title ?uuid
      :where
      [(ground [${s.map((c) => `#uuid "${c}"`).join(" ")}]) [?uuid ...]]
      [?page :block/uuid ?uuid]
      [?page :block/title ?title]]` : null;
  }
  function Rt(l) {
    return (Array.isArray(l) ? l : []).filter(
      (s) => Array.isArray(s) && s.length >= 2 && typeof s[0] == "string" && typeof s[1] == "string"
    );
  }
  async function $t(l, s) {
    const f = /* @__PURE__ */ new Map(), c = [...new Set(l.filter((g) => ce.test(g)))], d = [];
    for (const g of c) {
      const h = s?.get(g);
      h ? f.set(g, h) : d.push(g);
    }
    for (let g = 0; g < d.length; g += qt) {
      const h = Re(d.slice(g, g + qt));
      if (h)
        for (const [w, P] of Rt(await O.DB.q(h))) {
          const A = w || P;
          f.set(P, A), s?.set(P, A);
        }
    }
    return f;
  }
  async function ve(l, s = [], f) {
    const c = new Set(s);
    for (const [g, h] of l)
      c.add(g), c.add(h);
    const d = await $t([...c], f);
    return l.map(([g, h]) => [
      d.get(g) || g,
      g,
      d.get(h) || h,
      h
    ]);
  }
  function Ge(...l) {
    const s = /* @__PURE__ */ new Set(), f = [];
    for (const c of l)
      for (const d of c) {
        const g = Ce(d[1], d[3]);
        s.has(g) || (s.add(g), f.push(d));
      }
    return f;
  }
  function Ut(l, s) {
    const f = /* @__PURE__ */ new Map();
    for (const c of l)
      c[1] === s && c[3] !== s ? f.set(c[3], c[2] || c[3]) : c[3] === s && c[1] !== s && f.set(c[1], c[0] || c[1]);
    return [...f.entries()].map(([c, d]) => ({ id: c, title: d })).sort((c, d) => c.title.localeCompare(d.title) || c.id.localeCompare(d.id));
  }
  function Dt(l, s) {
    if (l.length <= s) return l;
    const f = [], c = /* @__PURE__ */ new Set(), d = (l.length - 1) / (s - 1);
    for (let g = 0; g < s; g += 1) {
      const h = Math.round(g * d);
      c.has(h) || (c.add(h), f.push(l[h]));
    }
    for (let g = 0; f.length < s && g < l.length; g += 1)
      c.has(g) || (c.add(g), f.push(l[g]));
    return f;
  }
  function zt(l, s, f) {
    const c = /* @__PURE__ */ new Map();
    for (const d of l)
      c.set(d[1], (c.get(d[1]) ?? 0) + 1), c.set(d[3], (c.get(d[3]) ?? 0) + 1);
    return [...c.keys()].sort((d, g) => d === s ? -1 : g === s ? 1 : (c.get(g) ?? 0) - (c.get(d) ?? 0) || (f.get(d) ?? d).localeCompare(f.get(g) ?? g) || d.localeCompare(g));
  }
  let ke = null;
  async function Ht(l, s, f = !1) {
    const c = /* @__PURE__ */ new Map();
    let d = f && ke?.centerId === l ? ke : null;
    if (!d) {
      const y = await J([l], "either", [], Sn), T = await ve(y, [l], c), U = T.length ? Ut(T, l) : [];
      if (d = {
        centerId: l,
        firstRows: T,
        direct: U,
        firstHopIds: [l, ...U.map((oe) => oe.id)]
      }, ke = d, !T.length) return T;
    }
    const g = d.firstRows, h = d.direct, w = d.firstHopIds, P = s === 2 ? w : w.slice(0, he), A = await ve(s === 2 ? await Be(P, "both", jn) : await J(P, "both"), [], c);
    if (s === 1) return Ge(g, A);
    const E = Dt(h, Pn).map((y) => y.id), B = E.length ? await ve(await J(E, "outside", w), [], c) : [], D = Ge(g, A, B), re = /* @__PURE__ */ new Map();
    for (const y of D)
      re.set(y[1], y[0] || y[1]), re.set(y[3], y[2] || y[3]);
    const F = zt(D, l, re), _e = new Set(w), Ie = F.filter((y) => !_e.has(y)).slice(0, Cn), Q = F.filter((y) => _e.has(y)).slice(0, he - Ie.length), $e = /* @__PURE__ */ new Set([...Q, ...Ie]), Ye = F.filter((y) => $e.has(y)), Ze = await ve(await J(Ye, "both"), [], c);
    return Ge(g, A, B, Ze);
  }
  function Nt(l, s) {
    const f = new Set(s), c = [], d = [];
    for (const g of l) {
      const h = f.has(g[0]), w = f.has(g[1]);
      h && w ? c.push(g) : (h || w) && d.push(g);
    }
    return ee(c, d).slice(0, ye);
  }
  async function Lt(l, s) {
    const f = await W(q(En, ne(s))), c = /* @__PURE__ */ new Map();
    for (const [A, E] of f)
      c.set(A, (c.get(A) ?? 0) + 1), c.set(E, (c.get(E) ?? 0) + 1);
    const d = [...c.entries()].sort((A, E) => E[1] - A[1] || A[0].localeCompare(E[0])).slice(0, he).map(([A]) => A);
    l && ce.test(l) && !d.includes(l) && (d.length >= he ? d[d.length - 1] = l : d.push(l));
    const g = Nt(f, d), h = s.trim() ? await J(d, "both") : [], w = ee(h, g).slice(0, ye);
    return { rows: await ve(w, d), degrees: c, scannedNodes: c.size };
  }
  async function ue(l = {}) {
    if (!t.value) {
      t.value = !0, n.value = "";
      try {
        let s = await O.Editor.getCurrentPage();
        const f = s?.page?.id;
        f != null && (s = await O.Editor.getPage(f));
        const c = de(s?.uuid) || de(s?.name) || de(s?.title), d = de(s?.title) || de(s?.originalName) || de(s?.name) || "Current page", g = r.value === "global" ? await Lt(c, a.value) : null, h = g ? g.rows : await Ht(c, i.value, l.reuseFirstHop === !0), w = c || h[0]?.[1] || "";
        e.value = Dn(h, w, d, r.value, i.value, a.value, g?.degrees, g?.scannedNodes ?? 0), m.value = w || null, await ae(), gt(!1);
      } catch (s) {
        n.value = s instanceof Error ? s.message : String(s);
      } finally {
        t.value = !1;
      }
    }
  }
  function gt(l = !0) {
    const s = e.value;
    if (!s || s.nodes.length === 0) return;
    let f = 1 / 0, c = -1 / 0, d = 1 / 0, g = -1 / 0;
    for (const A of s.nodes)
      f = Math.min(f, A.x), c = Math.max(c, A.x), d = Math.min(d, A.y), g = Math.max(g, A.y);
    const h = Math.max(120, c - f + 260), w = Math.max(120, g - d + 200), P = Math.max(0.25, Math.min(1.8, Math.min(H.width / h, H.height / w)));
    k.scale = P, k.offsetX = 70 + (H.width - h * P) / 2 - f * P, k.offsetY = 70 + (H.height - w * P) / 2 - d * P, C.value = k.scale >= 1.15 ? 2 : k.scale >= 0.7 ? 1 : 0, l && (j.value += 1);
  }
  function Vt(l, s) {
    const f = e.value;
    if (!f) return null;
    let c = null, d = 1 / 0;
    for (const g of f.nodes) {
      const h = Math.hypot(g.x - l, g.y - s), w = Math.max(12, g.radius + 5);
      h <= w && h < d && (c = g, d = h);
    }
    return c;
  }
  function Wt(l) {
    const s = l;
    if (!s || typeof s.x != "number" || typeof s.y != "number") return;
    const f = Vt(s.x, s.y);
    if (s.type === "down") {
      M = { x: s.x, y: s.y, id: f?.id ?? null };
      return;
    }
    if (s.type === "move") {
      const c = f?.id ?? null;
      u.value !== c && (u.value = c);
      return;
    }
    if (s.type === "up" && M) {
      const c = Math.hypot(s.x - M.x, s.y - M.y), d = f?.id ?? null, g = M.id;
      if (M = null, c < 7 && d && d === g) {
        m.value = d;
        const h = Date.now();
        V?.id === d && h - V.at < 450 ? (V = null, O.UI.setPopupVisible("main", !1).then(
          () => O.App.navigate({ kind: "page", uuid: d })
        )) : V = { id: d, at: h };
      }
    }
  }
  function Ft(l) {
    const s = l;
    if (!s || typeof s.deltaY != "number") return;
    const f = k.scale, c = Math.abs(s.deltaY), d = c >= 20 ? c / 100 : c, g = Math.min(2, d) * Math.sign(s.deltaY), h = Math.min(3.2, Math.max(0.25, f * Math.exp(g * 0.18)));
    if (Math.abs(h - f) < 1e-4) return;
    const w = typeof s.x == "number" ? s.x : 0, P = typeof s.y == "number" ? s.y : 0, A = k.offsetX + w * f, E = k.offsetY + P * f;
    k.scale = h, k.offsetX = A - w * h, k.offsetY = E - P * h;
    const B = h >= 1.15 ? 2 : h >= 0.7 ? 1 : 0;
    C.value !== B ? C.value = B : j.value += 1;
  }
  await O.UI.popup({ key: "main", title: "Graph View", width: 1, height: 1, chrome: "frameless" }, () => {
    j.value;
    const l = e.value, s = [], f = /* @__PURE__ */ new Map();
    if (l) {
      for (const y of l.edges)
        f.has(y.source) || f.set(y.source, /* @__PURE__ */ new Set()), f.has(y.target) || f.set(y.target, /* @__PURE__ */ new Set()), f.get(y.source).add(y.target), f.get(y.target).add(y.source);
      const E = new Map(l.nodes.map((y) => [y.id, y])), B = [], D = [];
      let re = 0;
      const F = (y, T, U, oe) => {
        y.length && (s.push(b.path({
          key: `${oe}-batch-${re}`,
          x: 0,
          y: 0,
          commands: [...y],
          stroke: T,
          strokeWidth: U
        })), y.length = 0, re += 1);
      }, _e = () => F(B, Tn, 1, "edge"), Ie = () => F(D, He, 2, "active-edge"), Q = u.value, $e = Q ? f.get(Q) ?? /* @__PURE__ */ new Set() : /* @__PURE__ */ new Set(), Ye = new Set([...l.nodes].sort((y, T) => T.degree - y.degree || y.title.localeCompare(T.title)).slice(0, C.value >= 2 ? 18 : 10).map((y) => y.id));
      for (const y of l.edges) {
        const T = E.get(y.source), U = E.get(y.target);
        if (!T || !U) continue;
        Q !== null && (y.source === Q || y.target === Q) ? (D.push(
          { type: "move", x: T.x, y: T.y },
          { type: "line", x: U.x, y: U.y }
        ), D.length >= 240 && Ie()) : (B.push(
          { type: "move", x: T.x, y: T.y },
          { type: "line", x: U.x, y: U.y }
        ), B.length >= 240 && _e());
      }
      _e(), Ie();
      const Ze = $e.size <= xn;
      for (const y of l.nodes) {
        const T = y.id === l.centerId, U = y.id === Q || y.id === m.value, oe = Q !== null && $e.has(y.id), ht = Q !== null && !U && !oe, Ke = Ye.has(y.id), Gt = T || U || oe && Ze || Ke, Qe = T ? Pt : U ? He : oe ? xt : Ke ? Ct : Bn, Xt = ht ? "#64748b" : Ne, Ue = Math.max(3, Math.round(y.radius * 2));
        if (T || U || Ke) {
          const fe = Ue + (U ? 12 : 8);
          s.push(b.positioned({
            key: `halo-${y.id}`,
            x: y.x - fe / 2,
            y: y.y - fe / 2,
            child: b.circle({ diameter: fe, fill: `${Qe}22`, stroke: `${Qe}44`, strokeWidth: 1 })
          }));
        }
        if (s.push(b.positioned({
          key: `node-${y.id}`,
          x: y.x - Ue / 2,
          y: y.y - Ue / 2,
          child: b.circle({
            diameter: Ue,
            fill: ht ? "#475569" : Qe,
            stroke: U ? "#f8fafc" : "#020617",
            strokeWidth: U ? 2 : 1
          })
        })), Gt) {
          const fe = jt(y.title, 24), yt = Math.max(34, Array.from(fe).length * 7 + 14), pt = l.nodes.find((Zt) => Zt.id === l.centerId), Yt = pt ? y.x > pt.x : !1;
          s.push(b.positioned({
            key: `label-${y.id}`,
            x: T ? y.x - yt / 2 : Yt ? y.x - y.radius - 10 - yt : y.x + y.radius + 10,
            y: T ? y.y + y.radius + 10 : y.y - 11,
            child: b.row({
              paddingHorizontal: 7,
              paddingVertical: 3,
              background: U ? "#0f172af2" : "#020617cc",
              borderColor: U ? `${He}88` : "#33415555",
              borderWidth: 1,
              cornerRadius: 8
            }, [b.text({ content: fe, size: T ? 13 : 11, weight: T || U ? 700 : 500, color: Xt, lineHeight: 15 })])
          }));
        }
      }
    }
    const c = l?.nodes.find((E) => E.id === m.value) ?? null, d = c ? f.get(c.id)?.size ?? 0 : 0, g = n.value || (l ? `${l.nodes.length} shown · ${l.edges.length} links · ${l.totalNodes} connected pages scanned${l.truncated ? " · ranked cap" : ""}` : t.value ? "Scanning graph relationships…" : "Open from a page to explore its local graph."), h = b.column({
      gap: 8,
      padding: 12,
      width: 318,
      background: Le,
      borderColor: nt,
      borderWidth: 1,
      cornerRadius: 14,
      shadow: !0
    }, [
      b.row({ gap: 8, cross: "center" }, [
        b.column({ gap: 2, shrink: 1 }, [
          b.text({ content: "Graph View", size: 17, weight: 700, color: Ne, lineHeight: 21 }),
          b.text({ content: r.value === "local" ? "Entity neighborhood" : "Ranked graph constellation", size: 11, color: qe, lineHeight: 14 })
        ]),
        b.button({
          label: r.value === "local" ? "Local" : "Global",
          variant: "outline",
          onPress: () => {
            r.value = r.value === "local" ? "global" : "local", ue();
          }
        })
      ]),
      b.row({ gap: 6, cross: "center" }, [
        b.input({
          value: a.value,
          placeholder: "Filter visible titles…",
          onChange: (E) => {
            a.value = String(E?.value ?? "");
          },
          onSubmit: () => void ue()
        }),
        b.button({ label: t.value ? "…" : "Apply", variant: "primary", onPress: () => void ue() })
      ]),
      b.text({ content: g, size: 11, color: n.value ? "#fca5a5" : qe, lineHeight: 15 })
    ]), w = b.row({
      gap: 6,
      padding: 8,
      cross: "center",
      background: Le,
      borderColor: nt,
      borderWidth: 1,
      cornerRadius: 12,
      shadow: !0
    }, [
      ...r.value === "local" ? [b.button({
        label: `Depth ${i.value}`,
        variant: "outline",
        onPress: () => {
          i.value = i.value === 1 ? 2 : 1, ue({ reuseFirstHop: !0 });
        }
      })] : [],
      b.button({ label: "Fit", variant: "outline", onPress: () => void ae().then(() => gt()) }),
      b.button({ label: "Close", variant: "ghost", onPress: () => void O.UI.setPopupVisible("main", !1) })
    ]), P = (E, B) => b.row({ gap: 7, cross: "center" }, [
      b.circle({ diameter: 8, fill: E }),
      b.text({ content: B, size: 11, color: qe, lineHeight: 14 })
    ]), A = c ? b.column({
      gap: 8,
      padding: 12,
      width: 292,
      background: Le,
      borderColor: `${He}66`,
      borderWidth: 1,
      cornerRadius: 14,
      shadow: !0
    }, [
      b.column({ gap: 3 }, [
        b.text({ content: jt(c.title, 38), size: 15, weight: 700, color: Ne, lineHeight: 19 }),
        b.text({ content: `${c.degree} references · ${d} visible neighbors`, size: 11, color: qe, lineHeight: 14 })
      ]),
      b.row({ gap: 6, flexWrap: !0 }, [
        b.button({
          label: "Open page",
          variant: "primary",
          onPress: () => void O.UI.setPopupVisible("main", !1).then(
            () => O.App.navigate({ kind: "page", uuid: c.id })
          )
        }),
        b.button({ label: "Clear", variant: "outline", onPress: () => {
          m.value = null;
        } })
      ]),
      b.text({ content: "Click another entity to inspect it. Double-click opens it directly.", size: 10, color: "#64748b", lineHeight: 13 })
    ]) : b.column({
      gap: 7,
      padding: 11,
      background: "#02061799",
      borderColor: "#33415544",
      borderWidth: 1,
      cornerRadius: 12
    }, [
      P(Pt, "Current page"),
      P(Ct, "Highly connected hub"),
      P(xt, "Neighbor of focus"),
      b.text({ content: "Drag to pan · wheel to zoom · click an entity", size: 10, color: "#64748b", lineHeight: 13 })
    ]);
    return !l || l.nodes.length === 0 ? b.overlay([
      b.column({ background: St, heightViewport: 1 }, []),
      b.align({ alignment: "top-leading", child: b.column({ padding: 16 }, [h]) }),
      b.align({ alignment: "top-trailing", child: b.column({ padding: 16 }, [w]) }),
      b.align({ alignment: "center", child: b.column({ gap: 8, padding: 18, width: 360, cross: "center", background: Le, borderColor: nt, borderWidth: 1, cornerRadius: 16, shadow: !0 }, [
        b.text({ content: t.value ? "Scanning relationships…" : "No connected entities in this scope", size: 15, weight: 700, color: Ne, align: "center" }),
        b.text({ content: n.value || "Try Global mode, depth 2, or clear the title filter.", size: 12, color: n.value ? "#fca5a5" : qe, align: "center", lineHeight: 16 })
      ]) })
    ]) : b.overlay([
      b.canvas({
        children: s,
        background: St,
        offsetX: k.offsetX,
        offsetY: k.offsetY,
        scale: k.scale,
        panEnabled: !0,
        ...$ ? { zoomEnabled: !0 } : { onWheel: Ft },
        onPointer: Wt,
        onViewport: (E) => {
          const B = E;
          if (!B || typeof B.offsetX != "number") return;
          k.offsetX = B.offsetX, k.offsetY = B.offsetY ?? k.offsetY, k.scale = B.scale ?? k.scale;
          const D = k.scale >= 1.15 ? 2 : k.scale >= 0.7 ? 1 : 0;
          C.value !== D && (C.value = D);
        }
      }),
      b.align({ alignment: "top-leading", child: b.column({ padding: 16 }, [h]) }),
      b.align({ alignment: "top-trailing", child: b.column({ padding: 16 }, [w]) }),
      b.align({ alignment: "bottom-leading", child: b.column({ padding: 16 }, [A]) })
    ]);
  });
  async function Xe() {
    await O.UI.setPopupVisible("main", !0), await ue();
  }
  await O.App.registerToolbarItem(
    { key: "graph-view", label: "Open graph view", icon: "hierarchy" },
    Xe
  ), await O.App.registerShortcut(
    { key: "graph-view-open", label: "Open graph view", binding: "ctrl+alt+g" },
    Xe
  ), await O.App.registerCommandPalette(
    { key: "graph-view-palette", label: "Graph View: open graph explorer" },
    Xe
  ), O.DB.onChanged(() => {
    ke = null;
  }), O.App.onGraphChanged(() => {
    ke = null, e.value && ue();
  });
});
export {
  zn as run
};
