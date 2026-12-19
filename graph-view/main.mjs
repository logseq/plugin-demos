const vt = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class ie extends Error {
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
  throw new ie(e);
}
function K(e) {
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
  function i(l) {
    const m = K(l);
    return n += m, (m > 32768 || n > 65536) && o("Resource_limit"), l;
  }
  function s(l, m) {
    if ((++t > 4096 || m > 16 || (n += 16) > 65536) && o("Resource_limit"), l === null) return null;
    if (typeof l == "boolean") return l;
    if (typeof l == "string") return i(l);
    if (typeof l == "number")
      return Number.isFinite(l) || o("Invalid_request"), l;
    (typeof l != "object" || r.has(l)) && o("Invalid_request");
    const x = Array.isArray(l), E = Object.getPrototypeOf(l);
    (x ? E !== Array.prototype : E !== Object.prototype && E !== null) && o("Invalid_request"), r.add(l);
    try {
      const k = Object.getOwnPropertyDescriptors(l);
      if (Reflect.ownKeys(k).some((N) => typeof N != "string") && o("Invalid_request"), x)
        return l.length > 4096 && o("Resource_limit"), Object.keys(k).length !== l.length + 1 && o("Invalid_request"), Array.from({ length: l.length }, (N, T) => {
          const H = k[String(T)];
          return (!H || !("value" in H)) && o("Invalid_request"), s(H.value, m + 1);
        });
      const W = /* @__PURE__ */ Object.create(null);
      for (const N of Object.keys(k)) {
        const T = k[N];
        "value" in T || o("Invalid_request"), T.value !== void 0 && (W[i(N)] = s(T.value, m + 1));
      }
      return W;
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
    return A(e), e.length || o("Invalid_request"), e;
  const t = A(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && o("Invalid_request"), { uuid: t.uuid };
}
function kt(e) {
  if (e === void 0) return !1;
  const t = A(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function rn(e) {
  typeof e != "string" && o("Invalid_request"), A(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || o("Invalid_request"), t;
}
function J(e) {
  return new Proxy(Object.freeze(e), {
    get(t, n, r) {
      if (n !== "then")
        return typeof n == "string" && !Object.prototype.hasOwnProperty.call(t, n) && o("Unsupported"), Reflect.get(t, n, r);
    }
  });
}
function Tt(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function et(e) {
  const t = A(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    ["properties", "schema"].includes(n) && o("Unsupported"), n === "customUUID" ? (typeof r != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      r
    )) && o("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(n) || typeof r != "boolean") && o("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && o("Invalid_request"), t;
}
function Te(e, t = !1) {
  const n = A(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  const r = Object.entries(n);
  r.length > 32 && o("Resource_limit");
  for (const [i, s] of r)
    Oe(i), s === null ? t || o("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && o("Unsupported");
  return Object.fromEntries(r);
}
function on(e) {
  const t = A(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    (n === "uuid" || n === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof r != "boolean") && o("Invalid_request"), n === "keepUUID" && r && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function sn(e) {
  const t = A(e);
  let n = 0, r = 0;
  const i = (s) => {
    ++n > 32 && o("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
    for (const m of Object.keys(s))
      (m === "uuid" || m === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(m) || o("Invalid_request");
    typeof s.content != "string" && o("Invalid_request");
    const l = Te(
      "properties" in s ? s.properties : {}
    );
    return r += Object.keys(l).length, r > 32 && o("Resource_limit"), "children" in s && !Array.isArray(s.children) && o("Invalid_request"), {
      content: le(s.content),
      properties: l,
      children: Array.isArray(s.children) ? s.children.map(i) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(i);
}
function _t(e) {
  const t = A(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "properties")) && o("Invalid_request"), Te("properties" in t ? t.properties : {});
}
function Oe(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && o("Invalid_request"), K(e) > 64 && o("Resource_limit"), e;
}
function le(e) {
  return typeof e != "string" && o("Invalid_request"), A(e);
}
function an(e, t, n = !1) {
  if (e === void 0) return;
  const r = A(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  for (const [i, s] of Object.entries(r))
    t.includes(i) || o("Invalid_request"), n && typeof s != "boolean" && o("Invalid_request"), (!n || s !== !1) && o("Unsupported");
}
function cn(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > vt.length || t.some((n) => !vt.includes(n)) || new Set(t).size !== t.length) && o("Invalid_request"), J({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let Ae = null, Se = null, ot = !1, Pe = !1;
const qe = /* @__PURE__ */ new Set(), it = [], Be = [];
let st = 0;
function ut(e) {
  return qe.add(e), Promise.prototype.then.call(
    e,
    () => qe.delete(e),
    () => qe.delete(e)
  ), e;
}
class ln extends Promise {
  then(t, n) {
    return ut(super.then(t, n));
  }
}
function y(e) {
  if (!Ae) return Promise.reject(new ie("Invalid_request"));
  const t = e(Ae).catch((n) => {
    throw typeof n == "string" && nn.has(n) ? new ie(n) : n;
  });
  return ut(t);
}
function un(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new ie("Unsupported")) : ot ? e === void 0 ? Promise.resolve() : Promise.reject(new ie("Unsupported")) : new ln(
    (t, n) => it.push({ callback: e, resolve: t, reject: n })
  );
}
const fn = 32, dn = 8192, gn = 2048;
let Ie = 0;
function hn(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(A(e));
  } catch (t) {
    if (t instanceof ie) return `<${t.code}>`;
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
function ye(e, t) {
  if (Be.length >= fn) {
    Ie++;
    return;
  }
  const n = yn(
    t.map(hn).join(" "),
    gn
  ), r = K(n);
  if (st + r > dn) {
    Ie++;
    return;
  }
  st += r, Be.push({ level: e, text: n });
}
function It(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const n = A({ query: e, inputs: t });
  return y(
    (r) => r.datascriptQuery(n.query, n.inputs)
  );
}
function pn(e) {
  const t = A(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const n of Object.keys(t)) n !== "text" && o("Unsupported");
  return y((n) => n.querySimple(t));
}
const ft = /* @__PURE__ */ new Map(), Ye = /* @__PURE__ */ new Map(), Ge = /* @__PURE__ */ new Map();
function bn(e) {
  let t = "";
  for (const n of e) t += `${n.length}:${n}`;
  return t;
}
function mn(e) {
  return y(
    (t) => t.allocateCallback(
      (n, r) => Ue(n, async () => (await e(r ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function wn(e, t, n) {
  const r = bn(e);
  n.set(r, t);
  let i = Ye.get(r);
  return i || (i = mn((s) => {
    const l = ft.get(r);
    if (l) return l(s);
  }), Ye.set(r, i)), i;
}
function Bt(e) {
  ft.delete(e);
  const t = Ye.get(e);
  return t ? (Ye.delete(e), t) : null;
}
function Rt(e) {
  e.length !== 0 && Promise.all(e).then((t) => y((n) => n.releaseCallbacks(t))).catch(
    (t) => ye("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function vn(e, t) {
  const n = Ge.get(e), r = [];
  for (const i of t.keys())
    if (!n || !n.has(i)) {
      const s = Bt(i);
      s && r.push(s);
    }
  Rt(r);
}
function kn(e, t) {
  const n = [];
  for (const r of [...Ge.get(e) ?? []])
    if (!t.has(r)) {
      const i = Bt(r);
      i && n.push(i);
    }
  for (const [r, i] of t) ft.set(r, i);
  t.size === 0 ? Ge.delete(e) : Ge.set(e, new Set(t.keys())), Rt(n);
}
async function Xe(e, t, n, r) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && Re.has(e))
    return await Xe(e.value, t, n, r);
  if (typeof e == "function")
    return { slot: await wn(n, e, r) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return K(e) > 65536 && o("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || o("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && o("Resource_limit");
    const i = [];
    for (let s = 0; s < e.length; s++)
      i.push(await Xe(e[s], t + 1, [...n, String(s)], r));
    return i;
  }
  if (typeof e == "object") {
    const i = Object.getPrototypeOf(e);
    i !== Object.prototype && i !== null && o("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const l of Object.keys(e)) {
      K(l) > 128 && o("Resource_limit");
      const m = e[l];
      m !== void 0 && (s[l] = await Xe(m, t + 1, [...n, l], r));
    }
    return s;
  }
  o("Invalid_request");
}
const dt = /* @__PURE__ */ new Map();
let at = !1, ct = !1, lt = !1;
function Dt() {
  if (dt.size !== 0) {
    if (!Ae) {
      lt = !0;
      return;
    }
    ct = !0, !at && (at = !0, ut(Promise.resolve().then(_n)));
  }
}
async function gt(e, t) {
  const n = /* @__PURE__ */ new Map();
  try {
    const r = await Xe(await t(), 0, [e], n);
    await y((i) => i.setUiTree(e, r)), kn(e, n);
  } catch (r) {
    throw vn(e, n), r;
  }
}
async function _n() {
  for (; ct; ) {
    ct = !1;
    for (const [e, t] of dt)
      try {
        await gt(e, t);
      } catch (n) {
        ye("error", [n instanceof Error ? n : String(n)]);
      }
  }
  at = !1;
}
const Re = /* @__PURE__ */ new WeakSet();
function In(e) {
  let t = e;
  const n = {
    get value() {
      return t;
    },
    set value(r) {
      Object.is(r, t) || (t = r, Dt());
    }
  };
  return Re.add(n), n;
}
function tt(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), K(e) > 64 && o("Resource_limit"), e;
}
function $(e, t) {
  for (const n of Object.keys(e))
    t.includes(n) || o("Invalid_request");
}
function j(e, t) {
  return Object.freeze({ type: e, ...t });
}
const p = J({
  text(e) {
    return typeof e == "string" ? j("text", { content: e }) : ($(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), j("text", e));
  },
  button(e) {
    return $(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && o("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && o("Invalid_request"), j("button", e);
  },
  input(e) {
    return $(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && o("Invalid_request"), j("text-input", e);
  },
  checkbox(e) {
    return $(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && o("Invalid_request"), j("checkbox", e);
  },
  link(e) {
    return $(e, ["label", "url"]), j("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? j("column", { children: e }) : ($(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), j("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? j("row", { children: e }) : ($(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !Re.has(e.flexWrap) && o("Invalid_request"), j("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return j("grid", { columns: 1, children: e });
    $(e, ["columns", "gap", "padding", "children"]);
    const n = e.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && Re.has(n)) && o("Invalid_request"), j("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return $(e, ["diameter", "fill", "stroke", "strokeWidth"]), j("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return $(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && o("Invalid_request"), j("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? j("overlay", { children: e }) : ($(e, ["alignment", "children"]), j("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return $(e, ["alignment", "child"]), j("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return $(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && o("Invalid_request"), j("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && Re.has(t)) && o("Invalid_request"), j("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
  },
  divider() {
    return j("divider", {});
  },
  spacer(e) {
    return j("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return j("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? j("canvas", { children: e }) : ($(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "zoomEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || e.zoomEnabled !== void 0 && typeof e.zoomEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && o("Invalid_request"), j("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return $(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && o("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return $(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return $(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), j("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return $(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && o("Invalid_request"), j("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return $(e, ["tex", "display", "color", "fontSize"]), j("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? j("rich-text", { runs: e }) : ($(e, ["runs"]), j("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return $(e, ["key", "group", "child"]), j("drop-target", e);
  },
  dragSource(e) {
    $(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && o("Invalid_request");
    return j("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return $(e, ["uuid", "editable"]), j("block", e);
  }
});
function He(e, t, n) {
  if (!Pe) return Promise.reject(new ie("Unsupported"));
  typeof n != "function" && o("Invalid_request");
  const r = A(t);
  (!r || typeof r.key != "string" || typeof r.label != "string" || !r.key.length || !r.label.length || r.key.length > 64 || r.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(r.key)) && o("Invalid_request"), e === "shortcut" && typeof r.binding != "string" && o("Invalid_request");
  const i = {
    kind: e,
    key: r.key,
    label: r.label
  };
  return typeof r.icon == "string" && (i.icon = r.icon), typeof r.text == "string" && r.text.length > 0 && r.text.length <= 8 && (i.text = r.text), r.flip === !0 && (i.flip = !0), typeof r.binding == "string" && (i.binding = r.binding), y(
    (s) => s.registerChrome(
      A(i),
      (l, m) => Ue(l, async () => (await n(m), []))
    )
  );
}
function At(e) {
  const t = A(e);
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
const Me = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, Pt = {
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function ue(e, t) {
  return typeof t != "function" && o("Invalid_request"), Me[e].push(t), Pt[e] ? Promise.resolve() : y(
    (n) => n.subscribeEvent(
      e,
      (r, i) => Ue(r, async () => {
        const s = A(i);
        for (const l of Me[e]) await l(s);
        return [];
      })
    )
  ).then(
    () => {
      Pt[e] = !0;
    },
    (n) => {
      const r = Me[e].indexOf(t);
      throw r >= 0 && Me[e].splice(r, 1), n;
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
function qt(e) {
  const t = A(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  for (const m of Object.keys(n))
    ["url", "method", "headers", "body"].includes(m) || o("Invalid_request");
  const r = typeof n.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(n.url)?.[1] : void 0;
  (typeof n.url != "string" || r === void 0 || r.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(r)) && o("Invalid_request"), K(n.url) > 2048 && o("Resource_limit");
  const i = n.method === void 0 ? "GET" : String(n.method).toUpperCase();
  An.includes(i) || o("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (n.headers !== void 0) {
    (!n.headers || typeof n.headers != "object" || Array.isArray(n.headers)) && o("Invalid_request");
    const m = Object.entries(n.headers);
    m.length > 32 && o("Resource_limit");
    const x = /* @__PURE__ */ new Set();
    for (const [E, k] of m) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(E) || K(E) > 64 || typeof k != "string" || /[\u0000-\u001f\u007f]/.test(k)) && o("Invalid_request"), K(k) > 2048 && o("Resource_limit");
      const W = E.toLowerCase();
      (Pn.has(W) || x.has(W)) && o("Invalid_request"), x.add(W), s[E] = k;
    }
  }
  n.body !== void 0 && (typeof n.body != "string" && o("Invalid_request"), K(n.body) > 24 * 1024 && o("Resource_limit"));
  const l = { url: n.url, method: i, headers: s };
  return typeof n.body == "string" && (l.body = n.body), A(l);
}
function qn(e) {
  const t = A(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  return (typeof n.status != "number" || !Number.isInteger(n.status) || !n.headers || typeof n.headers != "object" || Array.isArray(n.headers) || typeof n.body != "string") && o("Invalid_request"), J({
    status: n.status,
    headers: Tt(n.headers),
    body: n.body
  });
}
const De = /* @__PURE__ */ new Map();
let je = null;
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
  const n = De.get(t);
  if (!n) return;
  const r = e.type;
  r === "response" && n.onResponse ? await n.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Tt(
      e.headers || {}
    )
  }) : r === "chunk" && n.onChunk ? await n.onChunk(typeof e.chunk == "string" ? e.chunk : "") : r === "done" ? (De.delete(t), n.onDone && await n.onDone({ truncated: e.truncated === !0 })) : r === "error" && (De.delete(t), n.onError && await n.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function Cn() {
  if (!je) {
    const e = ue(
      "network",
      (t) => Sn(t)
    );
    je = e, e.catch(() => {
      je === e && (je = null);
    });
  }
  return je;
}
function jn(e, t) {
  const n = A(t), r = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((s) => !r.includes(s)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && o("Invalid_request"), (K(n.key) > 64 || K(n.title) > 128) && o("Resource_limit");
  const i = { key: n.key, title: n.title, kind: e };
  return typeof n.width == "number" && (i.width = n.width), typeof n.height == "number" && (i.height = n.height), typeof n.chrome == "string" && (i.chrome = n.chrome), i;
}
async function nt(e, t, n) {
  n !== void 0 && typeof n != "function" && o("Invalid_request");
  const r = jn(e, t), i = r.key;
  await y((s) => s.registerSurface(r)), n !== void 0 && (await gt(i, n), dt.set(i, n));
}
function V(e, ...t) {
  const n = A([e, ...t]);
  return y((r) => r.graphSchema(n));
}
const Le = /* @__PURE__ */ new Set();
function xt(e) {
  typeof e != "function" && o("Invalid_request"), (!Se?.grantedCapabilities.includes("graph_read") || !Se.grantedCapabilities.includes("db_query")) && o("Permission_denied"), Me.db.length || ue("db", async (n) => {
    for (const r of [...Le])
      Le.has(r) && await r(n);
  });
  const t = (n) => e(n);
  return Le.add(t), () => {
    Le.delete(t);
  };
}
const M = J({
  ready: un,
  get baseInfo() {
    return Se || o("Invalid_request"), Se;
  },
  Editor: J({
    getAllTags: () => V("getAllTags"),
    getAllProperties: () => V("getAllProperties"),
    getTagsByName: (e) => V("getTagsByName", e),
    getTag: (e) => V("getTag", _(e)),
    getTagObjects: (e) => V("getTagObjects", _(e)),
    getProperty: (e) => V("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: n, ...r } = t;
      if (n === void 0)
        return V("createTag", e, r);
      const i = A(n);
      Array.isArray(i) || o("Invalid_request"), i.length > 32 && o("Resource_limit");
      for (const s of i)
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Oe(s.name);
      return V("createTagWithProperties", e, r, i);
    },
    upsertProperty(e, t = {}, n = {}) {
      return V("upsertProperty", e, t, n);
    },
    removeProperty: (e) => V("removeProperty", e),
    addBlockTag(e, t) {
      return V("addBlockTag", _(e), _(t));
    },
    removeBlockTag(e, t) {
      return V("removeBlockTag", _(e), _(t));
    },
    addTagProperty(e, t) {
      return V("addTagProperty", _(e), _(t));
    },
    removeTagProperty(e, t) {
      return V("removeTagProperty", _(e), _(t));
    },
    addTagExtends(e, t) {
      return V("addTagExtends", _(e), _(t));
    },
    removeTagExtends(e, t) {
      return V("removeTagExtends", _(e), _(t));
    },
    setPropertyNodeTags(e, t) {
      return V("setPropertyNodeTags", _(e), t);
    },
    addPropertyValueChoices(e, t) {
      return V("addPropertyValueChoices", _(e), t.map(_));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return ue("macro-render", e);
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
      const r = _(e), i = le(t), s = _t(n);
      return y(
        (l) => l.insertPageBlock(r, i, "prepend", s)
      );
    },
    appendBlockInPage(e, t, n = {}) {
      const r = _(e), i = le(t), s = _t(n);
      return y(
        (l) => l.insertPageBlock(r, i, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const n = _(e), r = Te(t, !0);
      return y((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const n = _(e), r = Te(t);
      return y((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    createBlock(e, t, n = {}) {
      const r = _(e), i = le(t), s = A(n);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      const { properties: l = {}, ...m } = s, x = Te(l), E = et(m);
      return y(
        (k) => k.createBlockWithProperties(r, i, E, x)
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
      const r = _(e), i = _(t), s = A(n);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([l, m]) => !["before", "children"].includes(l) || typeof m != "boolean"
      ) || s.before && s.children) && o("Invalid_request"), y((l) => l.moveBlock(r, i, s));
    },
    createPage(e, t, n = {}) {
      const r = le(e), i = A(n);
      if (r.trim() || o("Invalid_request"), t !== void 0) {
        const s = A(t);
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Object.keys(s).length && o("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const [s, l] of Object.entries(i))
        s === "customUUID" ? (typeof l != "string" && o("Invalid_request"), et({ customUUID: l })) : s === "redirect" ? l !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(s) ? o("Unsupported") : o("Invalid_request");
      return y((s) => s.createPage(r, i));
    },
    renamePage(e, t) {
      const n = _(e), r = le(t);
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
      const n = kt(t), r = _(e);
      return y(
        (i) => n ? i.getBlockTree(r) : i.getBlock(r)
      );
    },
    getPage(e, t) {
      kt(t) && o("Unsupported");
      const n = _(e);
      return y((r) => r.getPage(n));
    },
    getBlockProperties(e) {
      const t = _(e);
      return y((n) => n.getBlockProperties(t));
    },
    insertBlock(e, t, n) {
      const r = _(e), i = le(t), s = et(n);
      return y((l) => l.insertBlock(r, i, s));
    },
    updateBlock(e, t, n = {}) {
      const r = _(e), i = le(t), s = A(n);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      for (const m of Object.keys(s))
        m === "schema" && o("Unsupported"), m !== "properties" && o("Invalid_request");
      const l = "properties" in s ? s.properties : {};
      (!l || typeof l != "object" || Array.isArray(l)) && o("Invalid_request"), Object.keys(l).length > 32 && o("Resource_limit");
      for (const [m, x] of Object.entries(l))
        Oe(m), x !== null && !["string", "number", "boolean"].includes(typeof x) && o("Unsupported");
      return y(
        (m) => m.updateBlock(
          r,
          i,
          l
        )
      );
    },
    upsertBlockProperty(e, t, n, r) {
      const i = _(e), s = Oe(t), l = A(n);
      if (l === null && o("Invalid_request"), Array.isArray(l) || r?.reset || r?.entityId) {
        const m = A(r ?? {});
        for (const [x, E] of Object.entries(m))
          (!["reset", "entityId"].includes(x) || typeof E != "boolean") && o("Invalid_request");
        return V(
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
      const n = _(e), r = Oe(t);
      return y((i) => i.removeBlockProperty(n, r));
    },
    getPageLinkedReferences(e) {
      const t = _(e);
      return y((n) => n.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return He("block-context-menu", e, t);
    }
  }),
  DB: J({
    onChanged: xt,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), xt(({ blocks: n, txData: r, txMeta: i }) => {
        const s = n.find((l) => l.uuid === e);
        if (s) return t(s, r, i);
      });
    },
    q: It,
    datascriptQuery: It,
    querySimple: pn
  }),
  state: In,
  ui: p,
  useSettingsSchema(e) {
    if (!Pe) return Promise.reject(new ie("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((n) => {
      const r = A(n);
      return (!r || typeof r != "object" || Array.isArray(r) || typeof r.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !["boolean", "number", "string", "enum"].includes(String(r.type))) && o("Invalid_request"), r.type === "enum" && !Array.isArray(r.choices) && o("Invalid_request"), r;
    });
    return y((n) => n.useSettingsSchema(t));
  },
  Settings: J({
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
  Network: J({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = qt(e);
      return qn(await y((n) => n.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const n = qt(e), r = xn(t);
      await Cn();
      const i = A(await y((l) => l.networkFetchStream(n)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && o("Invalid_request");
      const s = i.streamId;
      return De.set(s, r), J({
        streamId: s,
        async cancel() {
          De.delete(s), await y((l) => l.networkCancelStream(s));
        }
      });
    }
  }),
  UI: J({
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
      const i = await y((l) => l.showToast(e, r)), s = A(i);
      return typeof s.key == "string" ? s.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return nt("panel", e, t);
    },
    async setTree(e, t) {
      const n = tt(e);
      await gt(n, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && o("Invalid_request"), nt("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && o("Invalid_request"), nt("popup", e, t);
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
      const n = tt(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await y((r) => r.exportSurfacePng(n, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const n = tt(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await y((r) => r.exportSurfaceSvg(n, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return ue("key", e);
    }
  }),
  App: J({
    navigate(e) {
      return y((t) => t.navigate(At(e)));
    },
    openInSidebar(e) {
      return y((t) => t.openInSidebar(At(e)));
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
      return He("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return He("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return He("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return ue("settings", e);
    },
    onThemeModeChanged(e) {
      return ue("theme", e);
    },
    onGraphChanged(e) {
      return ue("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return ue("link-hover", e);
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
  Commands: J({
    registerEditorCommand(e, t) {
      if (!Pe) return Promise.reject(new ie("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const n = A(e);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((i) => {
        const s = i.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && o("Invalid_request"), (K(n.key) > 64 || K(n.label) > 128) && o("Resource_limit");
      const r = { key: n.key, label: n.label };
      return y(
        (i) => i.registerEditorCommand(
          r,
          (s) => Ue(s, async () => {
            const l = await t();
            return A(l), l;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: M });
Object.defineProperty(globalThis, "console", {
  value: J({
    log: (...e) => ye("info", e),
    info: (...e) => ye("info", e),
    warn: (...e) => ye("warn", e),
    error: (...e) => ye("error", e),
    debug: (...e) => ye("debug", e)
  })
});
async function Ut() {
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
async function Ue(e, t) {
  Ae && o("Invalid_request"), Ae = e;
  try {
    const n = await t();
    return lt && (lt = !1, Dt()), await Ut(), n;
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
      Be.length = 0, st = 0, Ie = 0, Ae = null;
    }
  }
}
async function Fn(e) {
  if (Pe && o("Invalid_request"), ot) return [];
  Pe = !0;
  try {
    return await Ue(e, async () => {
      Se = cn(await y((n) => n.getPluginInfo())), ot = !0;
      const t = [];
      for (const n of it.splice(0))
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
      return await Promise.all(t), await Ut(), [];
    });
  } catch (t) {
    for (const n of it.splice(0))
      n.reject(t);
    throw t;
  } finally {
    Pe = !1;
  }
}
const xe = 96, pe = 180, En = 24, On = 360, Mn = 64, Tn = 24, Bn = 640, Rn = 320, St = 240, Dn = 1120, Un = 680, Nn = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/, $n = "#33415566", Ve = "#7dd3fc", zn = "#22d3ee", Ct = "#c4b5fd", jt = "#fbbf24", Et = "#f472b6", We = "#e2e8f0", Ee = "#94a3b8", Ot = "#020617", Fe = "#0f172acc", rt = "#33415580";
function _e(e) {
  return typeof e == "string" ? e : "";
}
function Mt(e, t = 28) {
  const n = Array.from(e);
  return n.length > t ? `${n.slice(0, t - 1).join("")}…` : e;
}
function Hn(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n += 1)
    t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
  return t >>> 0;
}
function Ln(e) {
  let t = e || 1;
  return () => (t = Math.imul(t ^ t >>> 15, t | 1), t ^= t + Math.imul(t ^ t >>> 7, t | 61), ((t ^ t >>> 14) >>> 0) / 4294967296);
}
function Nt(e, t) {
  return e < t ? `${e}->${t}` : `${t}->${e}`;
}
function Vn(e, t, n, r) {
  const i = e.length, s = Ln(Hn(e.join("|"))), l = /* @__PURE__ */ new Map();
  e.forEach((S, L) => l.set(S, L));
  const m = [...e].sort((S, L) => (t[L] ?? 0) - (t[S] ?? 0) || S.localeCompare(L)), x = r && l.has(r) ? r : "", E = Math.max(2, Math.min(10, Math.round(Math.sqrt(Math.max(1, i))))), k = m.filter((S) => S !== x).slice(0, E), W = new Set(k), N = /* @__PURE__ */ new Map();
  k.forEach((S, L) => {
    N.set(S, Math.PI * 2 * L / Math.max(1, k.length) - Math.PI / 2);
  });
  const T = /* @__PURE__ */ new Map();
  for (const S of n)
    T.has(S.source) || T.set(S.source, []), T.has(S.target) || T.set(S.target, []), T.get(S.source).push(S.target), T.get(S.target).push(S.source);
  const H = 150 + Math.sqrt(i) * 10, fe = 285 + Math.sqrt(i) * 15;
  return e.map((S, L) => {
    let se = 0, X = 0;
    if (S !== x)
      if (W.has(S)) {
        const ee = N.get(S) ?? 0;
        se = Math.cos(ee) * H, X = Math.sin(ee) * H;
      } else {
        const ee = T.get(S) ?? [];
        let re = "", w = -1;
        for (const Q of ee) {
          const de = t[Q] ?? 0;
          N.has(Q) && de > w && (re = Q, w = de);
        }
        const q = re ? N.get(re) ?? 0 : Math.PI * 2 * (L * 0.61803398875 % 1), B = (s() - 0.5) * (re ? 0.42 : 0.18), R = (s() - 0.5) * 72, z = Math.min(46, Math.sqrt(Math.max(0, t[S] ?? 0)) * 9), be = fe + R - z, ae = q + B;
        se = Math.cos(ae) * be, X = Math.sin(ae) * be;
      }
    return {
      id: S,
      title: S,
      degree: t[S] ?? 0,
      x: se,
      y: X,
      radius: 5 + Math.min(10, Math.sqrt(t[S] ?? 0) * 2.2)
    };
  });
}
function Wn(e, t, n, r, i, s, l, m = 0) {
  const x = {}, E = {}, k = /* @__PURE__ */ new Map();
  for (const [w, q, B, R] of e) {
    if (!q || !R || q === R) continue;
    x[q] = w || q, x[R] = B || R;
    const z = Nt(q, R);
    k.has(z) || (k.set(z, { id: z, source: q, target: R }), E[q] = (E[q] ?? 0) + 1, E[R] = (E[R] ?? 0) + 1);
  }
  if (t && !x[t] && (x[t] = n, E[t] = E[t] ?? 0), l)
    for (const [w, q] of l) E[w] = q;
  const W = [...k.values()], N = /* @__PURE__ */ new Map();
  for (const w of W)
    N.has(w.source) || N.set(w.source, []), N.has(w.target) || N.set(w.target, []), N.get(w.source).push(w.target), N.get(w.target).push(w.source);
  let T = /* @__PURE__ */ new Set();
  const H = /* @__PURE__ */ new Map();
  if (r === "local") {
    T.add(t), H.set(t, 0);
    let w = [t];
    for (let q = 0; q < i; q += 1) {
      const B = [];
      for (const R of w)
        for (const z of N.get(R) ?? [])
          T.has(z) || (T.add(z), H.set(z, q + 1), B.push(z));
      w = B;
    }
  } else
    for (const w of Object.keys(x)) T.add(w);
  const fe = s.trim().toLowerCase();
  if (fe) {
    const w = /* @__PURE__ */ new Set();
    for (const q of T)
      if ((x[q] ?? "").toLowerCase().includes(fe)) {
        w.add(q);
        for (const B of N.get(q) ?? []) w.add(B);
      }
    T = w;
  }
  const S = T.size;
  let L = [...T];
  if (L.length > xe) {
    const w = (q, B) => q === t ? -1 : B === t ? 1 : (E[B] ?? 0) - (E[q] ?? 0) || (x[q] ?? "").localeCompare(x[B] ?? "");
    if (r === "local" && i === 2) {
      const q = L.filter((Q) => H.get(Q) === 2).sort(w).slice(0, Tn), B = new Set(q), R = /* @__PURE__ */ new Set();
      for (const Q of q) {
        const de = (N.get(Q) ?? []).filter((Ne) => H.get(Ne) === 1 && T.has(Ne)).sort(w)[0];
        de && R.add(de);
      }
      const z = [...R].sort(w), be = xe - q.length - z.length, ae = L.filter((Q) => !B.has(Q) && !R.has(Q)).sort(w).slice(0, Math.max(0, be));
      L = [...z, ...ae, ...q];
    } else
      L = L.sort(w).slice(0, xe);
  }
  const se = new Set(L);
  let X = W.filter((w) => se.has(w.source) && se.has(w.target));
  const ee = X.length;
  if (X.length > pe) {
    const w = /* @__PURE__ */ new Set();
    if (r === "local" && i === 2)
      for (const B of L) {
        if (H.get(B) !== 2) continue;
        const R = X.find((z) => z.source === B && H.get(z.target) === 1 || z.target === B && H.get(z.source) === 1);
        R && w.add(R.id);
      }
    const q = /* @__PURE__ */ new Map();
    X.forEach((B, R) => {
      q.set(B.id, (E[B.source] ?? 0) + (E[B.target] ?? 0) - R * 1e-4);
    }), X.sort((B, R) => Number(w.has(R.id)) - Number(w.has(B.id)) || (q.get(R.id) ?? 0) - (q.get(B.id) ?? 0)), X = X.slice(0, pe);
  }
  const re = Vn(L, E, X, t);
  for (const w of re)
    w.title = x[w.id] ?? w.id, w.distance = H.get(w.id);
  return {
    nodes: re,
    edges: X,
    centerId: t,
    totalNodes: Math.max(S, m),
    totalEdges: ee,
    truncated: S > re.length || ee > X.length,
    mode: r,
    depth: i,
    query: s
  };
}
M.ready(async () => {
  const e = M.state(null), t = M.state(!1), n = M.state(""), r = M.state("local"), i = M.state(1), s = M.state(""), l = M.state(null), m = M.state(null), x = M.state(1), E = M.state(0), k = { offsetX: 180, offsetY: 80, scale: 1 }, W = { width: Dn, height: Un };
  let N = !1, T = null, H = null;
  async function fe() {
    try {
      const a = await M.App.getHostInfo(), c = a?.viewport;
      typeof c?.width == "number" && c.width > 0 && (W.width = c.width), typeof c?.height == "number" && c.height > 0 && (W.height = c.height), N = a?.features?.canvasZoom === !0;
    } catch {
    }
  }
  function S(a, c = "") {
    return `[:find (sample ${a} ?edge)
      :with ?b
      :where
      [?b :block/page ?sp]
      [?b :block/refs ?tp]
      [?tp :block/name ?tn]
      ${c}
      [(tuple ?sp ?tp) ?edge]]`;
  }
  function L(a) {
    let c = "";
    for (const u of a)
      u === "\\" || u === '"' ? c += `\\${u}` : u === `
` ? c += "\\n" : u === "\r" ? c += "\\r" : u === "	" ? c += "\\t" : c += u;
    return `"${c}"`;
  }
  function se(a) {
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
        ${se(c).flatMap((d) => {
      const g = L(d);
      return [
        `[(clojure.string/includes? ?slow ${g})]`,
        `[(clojure.string/includes? ?tlow ${g})]`
      ];
    }).join(`
        `)})` : "";
  }
  const ee = 160, re = 4;
  function w(a, c) {
    return a < c ? `${a}->${c}` : `${c}->${a}`;
  }
  function q(a, c) {
    return a[0] - c[0] || a[1] - c[1];
  }
  function B(a) {
    return typeof a == "string" ? a : a && typeof a == "object" && typeof a.uuid == "string" ? a.uuid : "";
  }
  function R(a, c) {
    if (typeof a == "number" && Number.isFinite(a)) {
      c.push(a);
      return;
    }
    if (Array.isArray(a))
      for (const u of a) R(u, c);
  }
  async function z(a) {
    if (!Nn.test(a)) return null;
    const c = await M.DB.datascriptQuery(`[:find ?page
      :where
      [?page :block/uuid #uuid "${a}"]]`), u = [];
    return R(c, u), u[0] ?? null;
  }
  function be(a, c, u = ee) {
    const f = a === "outgoing" ? "?sp" : "?tp", d = a === "outgoing" ? `[?b :block/page ?sp]
        [?b :block/refs ?tp]` : `[?b :block/refs ?tp]
        [?b :block/page ?sp]`, g = c ? `[(tuple ${c[0]} ${c[1]}) ?floor]
        [(> ?edge ?floor)]` : "";
    return `[:find (min ${u} ?edge)
      :with ?b
      :in $ [${f} ...]
      :where
      ${d}
      [?tp :block/name ?tn]
      [(tuple ?sp ?tp) ?edge]
      ${g}]`;
  }
  function ae(a, c) {
    if (Array.isArray(a)) {
      if (a.length === 2 && typeof a[0] == "number" && typeof a[1] == "number") {
        c.push([a[0], a[1]]);
        return;
      }
      for (const u of a) ae(u, c);
    }
  }
  function Q(a) {
    const c = [];
    ae(a, c);
    const u = /* @__PURE__ */ new Set(), f = [];
    for (const [d, g] of c) {
      if (d === g) continue;
      const h = w(d, g);
      u.has(h) || (u.add(h), f.push([d, g]));
    }
    return f;
  }
  async function de(a) {
    return Q(await M.DB.datascriptQuery(a));
  }
  function Ne(a, c) {
    const u = /* @__PURE__ */ new Set(), f = [], d = Math.max(a.length, c.length);
    for (let g = 0; g < d; g += 1)
      for (const h of [a[g], c[g]]) {
        if (!h) continue;
        const v = w(h[0], h[1]);
        u.has(v) || (u.add(v), f.push(h));
      }
    return f;
  }
  async function ht(a, c, u, f = ee) {
    const d = [...new Set(a.filter((C) => Number.isFinite(C)))];
    if (!d.length) return { pairs: [], rawCount: 0 };
    const g = be(c, u, f), h = [];
    if (ae(await M.DB.datascriptQuery(g, d), h), !h.length) return { pairs: [], rawCount: 0 };
    const v = [...h].sort(q);
    return {
      pairs: Q(h),
      rawCount: h.length,
      after: v[v.length - 1]
    };
  }
  async function Ce(a, c, u = [], f = pe, d = ee) {
    const g = [...new Set(a.filter((O) => Number.isFinite(O)))];
    if (!g.length) return [];
    const h = new Set(g), v = new Set((u.length ? u : g).filter((O) => Number.isFinite(O))), C = Math.max(f, Math.min(960, f * re));
    let D = [], P = [], I, U, te = !1, ne = c === "both", oe = [];
    const ce = ([O, Y]) => {
      const he = v.has(O), b = v.has(Y);
      return c === "both" ? h.has(O) && h.has(Y) : c === "outside" ? he !== b : !0;
    };
    let Z = 0;
    for (; (!te || !ne) && oe.length < C && Z < f; ) {
      if (!te) {
        const O = await ht(g, "outgoing", I, d);
        D = $e(D, O.pairs), I = O.after, te = O.rawCount < d;
      }
      if (!ne) {
        const O = await ht(g, "incoming", U, d);
        P = $e(P, O.pairs), U = O.after, ne = O.rawCount < d;
      }
      oe = Ne(D, P), Z = oe.reduce((O, Y) => O + (ce(Y) ? 1 : 0), 0);
    }
    return oe.filter(ce).slice(0, f);
  }
  function $e(...a) {
    const c = /* @__PURE__ */ new Set(), u = [];
    for (const f of a)
      for (const d of f) {
        const g = w(d[0], d[1]);
        c.has(g) || (c.add(g), u.push(d));
      }
    return u;
  }
  const $t = `[:find ?title ?uuid ?page
    :in $ [?page ...]
    :where
    [?page :block/title ?title]
    [?page :block/uuid ?uuid]]`;
  function yt(a, c) {
    if (Array.isArray(a)) {
      if (a.length >= 3 && typeof a[0] == "string" && typeof a[2] == "number" && B(a[1])) {
        c.push([a[0], a[1], a[2]]);
        return;
      }
      for (const u of a) yt(u, c);
    }
  }
  async function zt(a, c) {
    const u = /* @__PURE__ */ new Map(), f = [...new Set(a.filter((g) => Number.isFinite(g)))], d = [];
    for (const g of f) {
      const h = c?.get(g);
      h ? u.set(g, h) : d.push(g);
    }
    for (let g = 0; g < d.length; g += St) {
      const h = d.slice(g, g + St), v = [];
      yt(await M.DB.datascriptQuery($t, h), v);
      for (const [C, D, P] of v) {
        const I = B(D), U = { title: C || I || String(P), uuid: I };
        u.set(P, U), c?.set(P, U);
      }
    }
    return u;
  }
  async function me(a, c = [], u) {
    const f = new Set(c);
    for (const [h, v] of a)
      f.add(h), f.add(v);
    const d = await zt([...f], u), g = /* @__PURE__ */ new Map();
    for (const [h, v] of d)
      v.uuid && g.set(v.uuid, h);
    return {
      rows: a.map(([h, v]) => {
        const C = d.get(h), D = d.get(v);
        return [
          C?.title || String(h),
          C?.uuid || "",
          D?.title || String(v),
          D?.uuid || ""
        ];
      }),
      pages: d,
      entitiesByUuid: g
    };
  }
  async function Ht(a, c = [], u) {
    return (await me(a, c, u)).rows;
  }
  function Ze(...a) {
    const c = /* @__PURE__ */ new Set(), u = [];
    for (const f of a)
      for (const d of f) {
        const g = Nt(d[1], d[3]);
        c.has(g) || (c.add(g), u.push(d));
      }
    return u;
  }
  function Lt(a, c) {
    const u = /* @__PURE__ */ new Map();
    for (const f of a)
      f[1] === c && f[3] !== c ? u.set(f[3], f[2] || f[3]) : f[3] === c && f[1] !== c && u.set(f[1], f[0] || f[1]);
    return [...u.entries()].map(([f, d]) => ({ id: f, title: d })).sort((f, d) => f.title.localeCompare(d.title) || f.id.localeCompare(d.id));
  }
  function Vt(a, c = []) {
    const u = new Set(c);
    for (const [f, d] of a)
      u.add(f), u.add(d);
    return [...u];
  }
  let ge = null;
  async function Wt(a, c, u) {
    if (ge?.centerId === a && ge.centerEntity === c) {
      for (const [h, v] of ge.pages) u.set(h, v);
      return ge;
    }
    const f = await Ce([c], "either", [], Bn), d = await me(f, [c], u), g = {
      centerId: a,
      centerEntity: c,
      rows: d.rows,
      pages: d.pages,
      direct: Lt(d.rows, a),
      entityIds: Vt(f, [c])
    };
    return ge = g, g;
  }
  async function Ft(a, c, u) {
    const f = /* @__PURE__ */ new Map(), d = await Wt(a, u, f), g = d.rows, h = new Map(d.pages), v = /* @__PURE__ */ new Map(), C = (O) => {
      for (const [Y, he] of O)
        h.set(Y, he), he.uuid && v.set(he.uuid, Y);
    };
    C(d.pages);
    const D = (O) => ({ rows: O, pages: h, entitiesByUuid: v });
    if (!g.length) return D(g);
    const P = d.entityIds, I = new Set(P), U = P.filter((O) => O !== u);
    if (c === 1) {
      const O = await Ce(U.slice(0, xe), "both"), Y = await me(O, [], f);
      return C(Y.pages), D(Ze(g, Y.rows));
    }
    const te = await Ce(U, "either", [], On), ne = te.filter(([O, Y]) => I.has(O) && I.has(Y)).slice(0, pe), oe = te.filter(([O, Y]) => I.has(O) !== I.has(Y)).slice(0, pe), ce = await me(ne, [], f), Z = await me(oe, [], f);
    return C(ce.pages), C(Z.pages), D(Ze(g, ce.rows, Z.rows));
  }
  function Gt(a, c) {
    const u = new Set(c), f = [], d = [];
    for (const g of a) {
      const h = u.has(g[0]), v = u.has(g[1]);
      h && v ? f.push(g) : (h || v) && d.push(g);
    }
    return $e(f, d).slice(0, pe);
  }
  async function Xt(a, c) {
    const u = await de(S(Rn, X(c))), f = /* @__PURE__ */ new Map();
    for (const [P, I] of u)
      f.set(P, (f.get(P) ?? 0) + 1), f.set(I, (f.get(I) ?? 0) + 1);
    const d = [...f.entries()].sort((P, I) => I[1] - P[1] || P[0] - I[0]).slice(0, xe).map(([P]) => P);
    a !== null && !d.includes(a) && (d.length >= xe ? d[d.length - 1] = a : d.push(a));
    const g = Gt(u, d), h = c.trim() ? await Ce(d, "both") : [], v = $e(h, g).slice(0, pe), C = await me(v, d), D = /* @__PURE__ */ new Map();
    for (const [P, I] of f) {
      const U = C.pages.get(P)?.uuid;
      U && D.set(U, I);
    }
    return { rows: C.rows, degrees: D, scannedNodes: f.size };
  }
  async function we() {
    if (!t.value) {
      t.value = !0, n.value = "";
      try {
        let a = await M.Editor.getCurrentPage();
        const c = a?.page?.id;
        c != null && (a = await M.Editor.getPage(c));
        const u = _e(a?.uuid) || _e(a?.name) || _e(a?.title), f = _e(a?.title) || _e(a?.originalName) || _e(a?.name) || "Current page", d = await z(u), g = r.value === "global" ? await Xt(d, s.value) : null, h = !g && d !== null ? await Ft(u, i.value, d) : null;
        let v = g ? g.rows : h?.rows ?? [];
        const C = u || v[0]?.[1] || "", D = (I) => Wn(I, C, f, r.value, i.value, s.value, g?.degrees, g?.scannedNodes ?? 0);
        let P = D(v);
        if (h && i.value === 2) {
          const I = P.nodes.filter((U) => U.distance === 2).map((U) => h.entitiesByUuid.get(U.id)).filter((U) => typeof U == "number");
          if (I.length) {
            const U = await Ce(I, "both", [], Mn), te = await Ht(U, [], new Map(h.pages)), ne = Ze(v, te);
            ne.length !== v.length && (v = ne, P = D(v));
          }
        }
        e.value = P, m.value = C || null, await fe(), pt(!1);
      } catch (a) {
        n.value = a instanceof Error ? a.message : String(a);
      } finally {
        t.value = !1;
      }
    }
  }
  function pt(a = !0) {
    const c = e.value;
    if (!c || c.nodes.length === 0) return;
    let u = 1 / 0, f = -1 / 0, d = 1 / 0, g = -1 / 0;
    for (const D of c.nodes)
      u = Math.min(u, D.x), f = Math.max(f, D.x), d = Math.min(d, D.y), g = Math.max(g, D.y);
    const h = Math.max(120, f - u + 260), v = Math.max(120, g - d + 200), C = Math.max(0.25, Math.min(1.8, Math.min(W.width / h, W.height / v)));
    k.scale = C, k.offsetX = 70 + (W.width - h * C) / 2 - u * C, k.offsetY = 70 + (W.height - v * C) / 2 - d * C, x.value = k.scale >= 1.15 ? 2 : k.scale >= 0.7 ? 1 : 0, a && (E.value += 1);
  }
  function Yt(a, c) {
    const u = e.value;
    if (!u) return null;
    let f = null, d = 1 / 0;
    for (const g of u.nodes) {
      const h = Math.hypot(g.x - a, g.y - c), v = Math.max(12, g.radius + 5);
      h <= v && h < d && (f = g, d = h);
    }
    return f;
  }
  function Zt(a) {
    const c = a;
    if (!c || typeof c.x != "number" || typeof c.y != "number") return;
    const u = Yt(c.x, c.y);
    if (c.type === "down") {
      T = { x: c.x, y: c.y, id: u?.id ?? null };
      return;
    }
    if (c.type === "move") {
      const f = u?.id ?? null;
      l.value !== f && (l.value = f);
      return;
    }
    if (c.type === "up" && T) {
      const f = Math.hypot(c.x - T.x, c.y - T.y), d = u?.id ?? null, g = T.id;
      if (T = null, f < 7 && d && d === g) {
        m.value = d;
        const h = Date.now();
        H?.id === d && h - H.at < 450 ? (H = null, M.UI.setPopupVisible("main", !1).then(
          () => M.App.navigate({ kind: "page", uuid: d })
        )) : H = { id: d, at: h };
      }
    }
  }
  function Kt(a) {
    const c = a;
    if (!c || typeof c.deltaY != "number") return;
    const u = k.scale, f = Math.abs(c.deltaY), d = f >= 20 ? f / 100 : f, g = Math.min(2, d) * Math.sign(c.deltaY), h = Math.min(3.2, Math.max(0.25, u * Math.exp(g * 0.18)));
    if (Math.abs(h - u) < 1e-4) return;
    const v = typeof c.x == "number" ? c.x : 0, C = typeof c.y == "number" ? c.y : 0, D = k.offsetX + v * u, P = k.offsetY + C * u;
    k.scale = h, k.offsetX = D - v * h, k.offsetY = P - C * h;
    const I = h >= 1.15 ? 2 : h >= 0.7 ? 1 : 0;
    x.value !== I ? x.value = I : E.value += 1;
  }
  await M.UI.popup({ key: "main", title: "Graph View", width: 1, height: 1, chrome: "frameless" }, () => {
    E.value;
    const a = e.value, c = [], u = /* @__PURE__ */ new Map();
    if (a) {
      for (const b of a.edges)
        u.has(b.source) || u.set(b.source, /* @__PURE__ */ new Set()), u.has(b.target) || u.set(b.target, /* @__PURE__ */ new Set()), u.get(b.source).add(b.target), u.get(b.target).add(b.source);
      const P = new Map(a.nodes.map((b) => [b.id, b])), I = [], U = [];
      let te = 0;
      const ne = (b, F, G, ve) => {
        b.length && (c.push(p.path({
          key: `${ve}-batch-${te}`,
          x: 0,
          y: 0,
          commands: [...b],
          stroke: F,
          strokeWidth: G
        })), b.length = 0, te += 1);
      }, oe = () => ne(I, $n, 1, "edge"), ce = () => ne(U, Ve, 2, "active-edge"), Z = l.value, O = Z ? u.get(Z) ?? /* @__PURE__ */ new Set() : /* @__PURE__ */ new Set(), Y = new Set([...a.nodes].sort((b, F) => F.degree - b.degree || b.title.localeCompare(F.title)).slice(0, x.value >= 2 ? 18 : 10).map((b) => b.id));
      for (const b of a.edges) {
        const F = P.get(b.source), G = P.get(b.target);
        if (!F || !G) continue;
        Z !== null && (b.source === Z || b.target === Z) ? (U.push(
          { type: "move", x: F.x, y: F.y },
          { type: "line", x: G.x, y: G.y }
        ), U.length >= 240 && ce()) : (I.push(
          { type: "move", x: F.x, y: F.y },
          { type: "line", x: G.x, y: G.y }
        ), I.length >= 240 && oe());
      }
      oe(), ce();
      const he = O.size <= En;
      for (const b of a.nodes) {
        const F = b.id === a.centerId, G = b.id === Z || b.id === m.value, ve = Z !== null && O.has(b.id), bt = Z !== null && !G && !ve, Qe = Y.has(b.id), Qt = F || G || ve && he || Qe, Je = F ? jt : G ? Ve : ve ? Ct : Qe ? Et : zn, Jt = bt ? "#64748b" : We, ze = Math.max(3, Math.round(b.radius * 2));
        if (F || G || Qe) {
          const ke = ze + (G ? 12 : 8);
          c.push(p.positioned({
            key: `halo-${b.id}`,
            x: b.x - ke / 2,
            y: b.y - ke / 2,
            child: p.circle({ diameter: ke, fill: `${Je}22`, stroke: `${Je}44`, strokeWidth: 1 })
          }));
        }
        if (c.push(p.positioned({
          key: `node-${b.id}`,
          x: b.x - ze / 2,
          y: b.y - ze / 2,
          child: p.circle({
            diameter: ze,
            fill: bt ? "#475569" : Je,
            stroke: G ? "#f8fafc" : "#020617",
            strokeWidth: G ? 2 : 1
          })
        })), Qt) {
          const ke = Mt(b.title, 24), mt = Math.max(34, Array.from(ke).length * 7 + 14), wt = a.nodes.find((tn) => tn.id === a.centerId), en = wt ? b.x > wt.x : !1;
          c.push(p.positioned({
            key: `label-${b.id}`,
            x: F ? b.x - mt / 2 : en ? b.x - b.radius - 10 - mt : b.x + b.radius + 10,
            y: F ? b.y + b.radius + 10 : b.y - 11,
            child: p.row({
              paddingHorizontal: 7,
              paddingVertical: 3,
              background: G ? "#0f172af2" : "#020617cc",
              borderColor: G ? `${Ve}88` : "#33415555",
              borderWidth: 1,
              cornerRadius: 8
            }, [p.text({ content: ke, size: F ? 13 : 11, weight: F || G ? 700 : 500, color: Jt, lineHeight: 15 })])
          }));
        }
      }
    }
    const f = a?.nodes.find((P) => P.id === m.value) ?? null, d = f ? u.get(f.id)?.size ?? 0 : 0, g = n.value || (a ? `${a.nodes.length} shown · ${a.edges.length} links · ${a.totalNodes} connected pages scanned${a.truncated ? " · ranked cap" : ""}` : t.value ? "Scanning graph relationships…" : "Open from a page to explore its local graph."), h = p.column({
      gap: 8,
      padding: 12,
      width: 318,
      background: Fe,
      borderColor: rt,
      borderWidth: 1,
      cornerRadius: 14,
      shadow: !0
    }, [
      p.row({ gap: 8, cross: "center" }, [
        p.column({ gap: 2, shrink: 1 }, [
          p.text({ content: "Graph View", size: 17, weight: 700, color: We, lineHeight: 21 }),
          p.text({ content: r.value === "local" ? "Entity neighborhood" : "Ranked graph constellation", size: 11, color: Ee, lineHeight: 14 })
        ]),
        p.button({
          label: r.value === "local" ? "Local" : "Global",
          variant: "outline",
          onPress: () => {
            r.value = r.value === "local" ? "global" : "local", we();
          }
        })
      ]),
      p.row({ gap: 6, cross: "center" }, [
        p.input({
          value: s.value,
          placeholder: "Filter visible titles…",
          onChange: (P) => {
            s.value = String(P?.value ?? "");
          },
          onSubmit: () => void we()
        }),
        p.button({ label: t.value ? "…" : "Apply", variant: "primary", onPress: () => void we() })
      ]),
      p.text({ content: g, size: 11, color: n.value ? "#fca5a5" : Ee, lineHeight: 15 })
    ]), v = p.row({
      gap: 6,
      padding: 8,
      cross: "center",
      background: Fe,
      borderColor: rt,
      borderWidth: 1,
      cornerRadius: 12,
      shadow: !0
    }, [
      ...r.value === "local" ? [p.button({
        label: `Depth ${i.value}`,
        variant: "outline",
        onPress: () => {
          i.value = i.value === 1 ? 2 : 1, we();
        }
      })] : [],
      p.button({ label: "Fit", variant: "outline", onPress: () => void fe().then(() => pt()) }),
      p.button({ label: "Close", variant: "ghost", onPress: () => void M.UI.setPopupVisible("main", !1) })
    ]), C = (P, I) => p.row({ gap: 7, cross: "center" }, [
      p.circle({ diameter: 8, fill: P }),
      p.text({ content: I, size: 11, color: Ee, lineHeight: 14 })
    ]), D = f ? p.column({
      gap: 8,
      padding: 12,
      width: 292,
      background: Fe,
      borderColor: `${Ve}66`,
      borderWidth: 1,
      cornerRadius: 14,
      shadow: !0
    }, [
      p.column({ gap: 3 }, [
        p.text({ content: Mt(f.title, 38), size: 15, weight: 700, color: We, lineHeight: 19 }),
        p.text({ content: `${f.degree} references · ${d} visible neighbors`, size: 11, color: Ee, lineHeight: 14 })
      ]),
      p.row({ gap: 6, flexWrap: !0 }, [
        p.button({
          label: "Open page",
          variant: "primary",
          onPress: () => void M.UI.setPopupVisible("main", !1).then(
            () => M.App.navigate({ kind: "page", uuid: f.id })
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
      C(jt, "Current page"),
      C(Et, "Highly connected hub"),
      C(Ct, "Neighbor of focus"),
      p.text({ content: "Drag to pan · wheel to zoom · click an entity", size: 10, color: "#64748b", lineHeight: 13 })
    ]);
    return !a || a.nodes.length === 0 ? p.overlay([
      p.column({ background: Ot, heightViewport: 1 }, []),
      p.align({ alignment: "top-leading", child: p.column({ padding: 16 }, [h]) }),
      p.align({ alignment: "top-trailing", child: p.column({ padding: 16 }, [v]) }),
      p.align({ alignment: "center", child: p.column({ gap: 8, padding: 18, width: 360, cross: "center", background: Fe, borderColor: rt, borderWidth: 1, cornerRadius: 16, shadow: !0 }, [
        p.text({ content: t.value ? "Scanning relationships…" : "No connected entities in this scope", size: 15, weight: 700, color: We, align: "center" }),
        p.text({ content: n.value || "Try Global mode, depth 2, or clear the title filter.", size: 12, color: n.value ? "#fca5a5" : Ee, align: "center", lineHeight: 16 })
      ]) })
    ]) : p.overlay([
      p.canvas({
        children: c,
        background: Ot,
        offsetX: k.offsetX,
        offsetY: k.offsetY,
        scale: k.scale,
        panEnabled: !0,
        ...N ? { zoomEnabled: !0 } : { onWheel: Kt },
        onPointer: Zt,
        onViewport: (P) => {
          const I = P;
          if (!I || typeof I.offsetX != "number") return;
          k.offsetX = I.offsetX, k.offsetY = I.offsetY ?? k.offsetY, k.scale = I.scale ?? k.scale;
          const U = k.scale >= 1.15 ? 2 : k.scale >= 0.7 ? 1 : 0;
          x.value !== U && (x.value = U);
        }
      }),
      p.align({ alignment: "top-leading", child: p.column({ padding: 16 }, [h]) }),
      p.align({ alignment: "top-trailing", child: p.column({ padding: 16 }, [v]) }),
      p.align({ alignment: "bottom-leading", child: p.column({ padding: 16 }, [D]) })
    ]);
  });
  async function Ke() {
    await M.UI.setPopupVisible("main", !0), await we();
  }
  await M.App.registerToolbarItem(
    { key: "graph-view", label: "Open graph view", icon: "hierarchy" },
    Ke
  ), await M.App.registerShortcut(
    { key: "graph-view-open", label: "Open graph view", binding: "ctrl+alt+g" },
    Ke
  ), await M.App.registerCommandPalette(
    { key: "graph-view-palette", label: "Graph View: open graph explorer" },
    Ke
  ), M.DB.onChanged(() => {
    ge = null;
  }), M.App.onGraphChanged(() => {
    ge = null, e.value && we();
  });
});
export {
  Fn as run
};
