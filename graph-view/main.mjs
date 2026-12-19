const vt = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class ae extends Error {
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
  throw new ae(e);
}
function K(e) {
  let t = 0;
  for (const n of e) {
    const r = n.codePointAt(0);
    r >= 55296 && r <= 57343 && o("Invalid_request"), t += r < 128 ? 1 : r < 2048 ? 2 : r < 65536 ? 3 : 4;
  }
  return t;
}
function P(e) {
  let t = 0, n = 0;
  const r = /* @__PURE__ */ new Set();
  function i(l) {
    const w = K(l);
    return n += w, (w > 32768 || n > 65536) && o("Resource_limit"), l;
  }
  function s(l, w) {
    if ((++t > 4096 || w > 16 || (n += 16) > 65536) && o("Resource_limit"), l === null) return null;
    if (typeof l == "boolean") return l;
    if (typeof l == "string") return i(l);
    if (typeof l == "number")
      return Number.isFinite(l) || o("Invalid_request"), l;
    (typeof l != "object" || r.has(l)) && o("Invalid_request");
    const D = Array.isArray(l), M = Object.getPrototypeOf(l);
    (D ? M !== Array.prototype : M !== Object.prototype && M !== null) && o("Invalid_request"), r.add(l);
    try {
      const b = Object.getOwnPropertyDescriptors(l);
      if (Reflect.ownKeys(b).some((G) => typeof G != "string") && o("Invalid_request"), D)
        return l.length > 4096 && o("Resource_limit"), Object.keys(b).length !== l.length + 1 && o("Invalid_request"), Array.from({ length: l.length }, (G, O) => {
          const $ = b[String(O)];
          return (!$ || !("value" in $)) && o("Invalid_request"), s($.value, w + 1);
        });
      const H = /* @__PURE__ */ Object.create(null);
      for (const G of Object.keys(b)) {
        const O = b[G];
        "value" in O || o("Invalid_request"), O.value !== void 0 && (H[i(G)] = s(O.value, w + 1));
      }
      return H;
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
    return P(e), e.length || o("Invalid_request"), e;
  const t = P(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && o("Invalid_request"), { uuid: t.uuid };
}
function kt(e) {
  if (e === void 0) return !1;
  const t = P(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function rn(e) {
  typeof e != "string" && o("Invalid_request"), P(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || o("Invalid_request"), t;
}
function ee(e) {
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
function tt(e) {
  const t = P(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    ["properties", "schema"].includes(n) && o("Unsupported"), n === "customUUID" ? (typeof r != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      r
    )) && o("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(n) || typeof r != "boolean") && o("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && o("Invalid_request"), t;
}
function Be(e, t = !1) {
  const n = P(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  const r = Object.entries(n);
  r.length > 32 && o("Resource_limit");
  for (const [i, s] of r)
    Me(i), s === null ? t || o("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && o("Unsupported");
  return Object.fromEntries(r);
}
function on(e) {
  const t = P(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    (n === "uuid" || n === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof r != "boolean") && o("Invalid_request"), n === "keepUUID" && r && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function sn(e) {
  const t = P(e);
  let n = 0, r = 0;
  const i = (s) => {
    ++n > 32 && o("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
    for (const w of Object.keys(s))
      (w === "uuid" || w === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(w) || o("Invalid_request");
    typeof s.content != "string" && o("Invalid_request");
    const l = Be(
      "properties" in s ? s.properties : {}
    );
    return r += Object.keys(l).length, r > 32 && o("Resource_limit"), "children" in s && !Array.isArray(s.children) && o("Invalid_request"), {
      content: de(s.content),
      properties: l,
      children: Array.isArray(s.children) ? s.children.map(i) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(i);
}
function _t(e) {
  const t = P(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "properties")) && o("Invalid_request"), Be("properties" in t ? t.properties : {});
}
function Me(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && o("Invalid_request"), K(e) > 64 && o("Resource_limit"), e;
}
function de(e) {
  return typeof e != "string" && o("Invalid_request"), P(e);
}
function an(e, t, n = !1) {
  if (e === void 0) return;
  const r = P(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  for (const [i, s] of Object.entries(r))
    t.includes(i) || o("Invalid_request"), n && typeof s != "boolean" && o("Invalid_request"), (!n || s !== !1) && o("Unsupported");
}
function cn(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > vt.length || t.some((n) => !vt.includes(n)) || new Set(t).size !== t.length) && o("Invalid_request"), ee({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let Ae = null, Se = null, it = !1, Pe = !1;
const qe = /* @__PURE__ */ new Set(), st = [], Re = [];
let at = 0;
function ft(e) {
  return qe.add(e), Promise.prototype.then.call(
    e,
    () => qe.delete(e),
    () => qe.delete(e)
  ), e;
}
class ln extends Promise {
  then(t, n) {
    return ft(super.then(t, n));
  }
}
function y(e) {
  if (!Ae) return Promise.reject(new ae("Invalid_request"));
  const t = e(Ae).catch((n) => {
    throw typeof n == "string" && nn.has(n) ? new ae(n) : n;
  });
  return ft(t);
}
function un(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new ae("Unsupported")) : it ? e === void 0 ? Promise.resolve() : Promise.reject(new ae("Unsupported")) : new ln(
    (t, n) => st.push({ callback: e, resolve: t, reject: n })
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
    return JSON.stringify(P(e));
  } catch (t) {
    if (t instanceof ae) return `<${t.code}>`;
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
function pe(e, t) {
  if (Re.length >= fn) {
    Ie++;
    return;
  }
  const n = yn(
    t.map(hn).join(" "),
    gn
  ), r = K(n);
  if (at + r > dn) {
    Ie++;
    return;
  }
  at += r, Re.push({ level: e, text: n });
}
function It(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const n = P({ query: e, inputs: t });
  return y(
    (r) => r.datascriptQuery(n.query, n.inputs)
  );
}
function pn(e) {
  const t = P(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const n of Object.keys(t)) n !== "text" && o("Unsupported");
  return y((n) => n.querySimple(t));
}
const dt = /* @__PURE__ */ new Map(), Ze = /* @__PURE__ */ new Map(), Xe = /* @__PURE__ */ new Map();
function bn(e) {
  let t = "";
  for (const n of e) t += `${n.length}:${n}`;
  return t;
}
function mn(e) {
  return y(
    (t) => t.allocateCallback(
      (n, r) => Ne(n, async () => (await e(r ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function wn(e, t, n) {
  const r = bn(e);
  n.set(r, t);
  let i = Ze.get(r);
  return i || (i = mn((s) => {
    const l = dt.get(r);
    if (l) return l(s);
  }), Ze.set(r, i)), i;
}
function Bt(e) {
  dt.delete(e);
  const t = Ze.get(e);
  return t ? (Ze.delete(e), t) : null;
}
function Rt(e) {
  e.length !== 0 && Promise.all(e).then((t) => y((n) => n.releaseCallbacks(t))).catch(
    (t) => pe("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function vn(e, t) {
  const n = Xe.get(e), r = [];
  for (const i of t.keys())
    if (!n || !n.has(i)) {
      const s = Bt(i);
      s && r.push(s);
    }
  Rt(r);
}
function kn(e, t) {
  const n = [];
  for (const r of [...Xe.get(e) ?? []])
    if (!t.has(r)) {
      const i = Bt(r);
      i && n.push(i);
    }
  for (const [r, i] of t) dt.set(r, i);
  t.size === 0 ? Xe.delete(e) : Xe.set(e, new Set(t.keys())), Rt(n);
}
async function Ye(e, t, n, r) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && De.has(e))
    return await Ye(e.value, t, n, r);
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
      i.push(await Ye(e[s], t + 1, [...n, String(s)], r));
    return i;
  }
  if (typeof e == "object") {
    const i = Object.getPrototypeOf(e);
    i !== Object.prototype && i !== null && o("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const l of Object.keys(e)) {
      K(l) > 128 && o("Resource_limit");
      const w = e[l];
      w !== void 0 && (s[l] = await Ye(w, t + 1, [...n, l], r));
    }
    return s;
  }
  o("Invalid_request");
}
const gt = /* @__PURE__ */ new Map();
let ct = !1, lt = !1, ut = !1;
function Dt() {
  if (gt.size !== 0) {
    if (!Ae) {
      ut = !0;
      return;
    }
    lt = !0, !ct && (ct = !0, ft(Promise.resolve().then(_n)));
  }
}
async function ht(e, t) {
  const n = /* @__PURE__ */ new Map();
  try {
    const r = await Ye(await t(), 0, [e], n);
    await y((i) => i.setUiTree(e, r)), kn(e, n);
  } catch (r) {
    throw vn(e, n), r;
  }
}
async function _n() {
  for (; lt; ) {
    lt = !1;
    for (const [e, t] of gt)
      try {
        await ht(e, t);
      } catch (n) {
        pe("error", [n instanceof Error ? n : String(n)]);
      }
  }
  ct = !1;
}
const De = /* @__PURE__ */ new WeakSet();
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
  return De.add(n), n;
}
function nt(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), K(e) > 64 && o("Resource_limit"), e;
}
function N(e, t) {
  for (const n of Object.keys(e))
    t.includes(n) || o("Invalid_request");
}
function C(e, t) {
  return Object.freeze({ type: e, ...t });
}
const p = ee({
  text(e) {
    return typeof e == "string" ? C("text", { content: e }) : (N(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), C("text", e));
  },
  button(e) {
    return N(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && o("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && o("Invalid_request"), C("button", e);
  },
  input(e) {
    return N(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && o("Invalid_request"), C("text-input", e);
  },
  checkbox(e) {
    return N(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && o("Invalid_request"), C("checkbox", e);
  },
  link(e) {
    return N(e, ["label", "url"]), C("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? C("column", { children: e }) : (N(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), C("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? C("row", { children: e }) : (N(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !De.has(e.flexWrap) && o("Invalid_request"), C("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return C("grid", { columns: 1, children: e });
    N(e, ["columns", "gap", "padding", "children"]);
    const n = e.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && De.has(n)) && o("Invalid_request"), C("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return N(e, ["diameter", "fill", "stroke", "strokeWidth"]), C("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return N(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && o("Invalid_request"), C("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? C("overlay", { children: e }) : (N(e, ["alignment", "children"]), C("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return N(e, ["alignment", "child"]), C("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return N(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && o("Invalid_request"), C("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && De.has(t)) && o("Invalid_request"), C("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
  },
  divider() {
    return C("divider", {});
  },
  spacer(e) {
    return C("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return C("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? C("canvas", { children: e }) : (N(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "zoomEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || e.zoomEnabled !== void 0 && typeof e.zoomEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && o("Invalid_request"), C("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return N(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && o("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return N(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return N(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), C("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return N(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && o("Invalid_request"), C("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return N(e, ["tex", "display", "color", "fontSize"]), C("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? C("rich-text", { runs: e }) : (N(e, ["runs"]), C("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return N(e, ["key", "group", "child"]), C("drop-target", e);
  },
  dragSource(e) {
    N(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && o("Invalid_request");
    return C("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return N(e, ["uuid", "editable"]), C("block", e);
  }
});
function Le(e, t, n) {
  if (!Pe) return Promise.reject(new ae("Unsupported"));
  typeof n != "function" && o("Invalid_request");
  const r = P(t);
  (!r || typeof r.key != "string" || typeof r.label != "string" || !r.key.length || !r.label.length || r.key.length > 64 || r.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(r.key)) && o("Invalid_request"), e === "shortcut" && typeof r.binding != "string" && o("Invalid_request");
  const i = {
    kind: e,
    key: r.key,
    label: r.label
  };
  return typeof r.icon == "string" && (i.icon = r.icon), typeof r.text == "string" && r.text.length > 0 && r.text.length <= 8 && (i.text = r.text), r.flip === !0 && (i.flip = !0), typeof r.binding == "string" && (i.binding = r.binding), y(
    (s) => s.registerChrome(
      P(i),
      (l, w) => Ne(l, async () => (await n(w), []))
    )
  );
}
function At(e) {
  const t = P(e);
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
const Te = {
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
function ge(e, t) {
  return typeof t != "function" && o("Invalid_request"), Te[e].push(t), Pt[e] ? Promise.resolve() : y(
    (n) => n.subscribeEvent(
      e,
      (r, i) => Ne(r, async () => {
        const s = P(i);
        for (const l of Te[e]) await l(s);
        return [];
      })
    )
  ).then(
    () => {
      Pt[e] = !0;
    },
    (n) => {
      const r = Te[e].indexOf(t);
      throw r >= 0 && Te[e].splice(r, 1), n;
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
  const t = P(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  for (const w of Object.keys(n))
    ["url", "method", "headers", "body"].includes(w) || o("Invalid_request");
  const r = typeof n.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(n.url)?.[1] : void 0;
  (typeof n.url != "string" || r === void 0 || r.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(r)) && o("Invalid_request"), K(n.url) > 2048 && o("Resource_limit");
  const i = n.method === void 0 ? "GET" : String(n.method).toUpperCase();
  An.includes(i) || o("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (n.headers !== void 0) {
    (!n.headers || typeof n.headers != "object" || Array.isArray(n.headers)) && o("Invalid_request");
    const w = Object.entries(n.headers);
    w.length > 32 && o("Resource_limit");
    const D = /* @__PURE__ */ new Set();
    for (const [M, b] of w) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(M) || K(M) > 64 || typeof b != "string" || /[\u0000-\u001f\u007f]/.test(b)) && o("Invalid_request"), K(b) > 2048 && o("Resource_limit");
      const H = M.toLowerCase();
      (Pn.has(H) || D.has(H)) && o("Invalid_request"), D.add(H), s[M] = b;
    }
  }
  n.body !== void 0 && (typeof n.body != "string" && o("Invalid_request"), K(n.body) > 24 * 1024 && o("Resource_limit"));
  const l = { url: n.url, method: i, headers: s };
  return typeof n.body == "string" && (l.body = n.body), P(l);
}
function qn(e) {
  const t = P(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  return (typeof n.status != "number" || !Number.isInteger(n.status) || !n.headers || typeof n.headers != "object" || Array.isArray(n.headers) || typeof n.body != "string") && o("Invalid_request"), ee({
    status: n.status,
    headers: Tt(n.headers),
    body: n.body
  });
}
const Ue = /* @__PURE__ */ new Map();
let Ee = null;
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
  const n = Ue.get(t);
  if (!n) return;
  const r = e.type;
  r === "response" && n.onResponse ? await n.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Tt(
      e.headers || {}
    )
  }) : r === "chunk" && n.onChunk ? await n.onChunk(typeof e.chunk == "string" ? e.chunk : "") : r === "done" ? (Ue.delete(t), n.onDone && await n.onDone({ truncated: e.truncated === !0 })) : r === "error" && (Ue.delete(t), n.onError && await n.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function Cn() {
  if (!Ee) {
    const e = ge(
      "network",
      (t) => Sn(t)
    );
    Ee = e, e.catch(() => {
      Ee === e && (Ee = null);
    });
  }
  return Ee;
}
function jn(e, t) {
  const n = P(t), r = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((s) => !r.includes(s)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && o("Invalid_request"), (K(n.key) > 64 || K(n.title) > 128) && o("Resource_limit");
  const i = { key: n.key, title: n.title, kind: e };
  return typeof n.width == "number" && (i.width = n.width), typeof n.height == "number" && (i.height = n.height), typeof n.chrome == "string" && (i.chrome = n.chrome), i;
}
async function rt(e, t, n) {
  n !== void 0 && typeof n != "function" && o("Invalid_request");
  const r = jn(e, t), i = r.key;
  await y((s) => s.registerSurface(r)), n !== void 0 && (await ht(i, n), gt.set(i, n));
}
function V(e, ...t) {
  const n = P([e, ...t]);
  return y((r) => r.graphSchema(n));
}
const Ve = /* @__PURE__ */ new Set();
function xt(e) {
  typeof e != "function" && o("Invalid_request"), (!Se?.grantedCapabilities.includes("graph_read") || !Se.grantedCapabilities.includes("db_query")) && o("Permission_denied"), Te.db.length || ge("db", async (n) => {
    for (const r of [...Ve])
      Ve.has(r) && await r(n);
  });
  const t = (n) => e(n);
  return Ve.add(t), () => {
    Ve.delete(t);
  };
}
const E = ee({
  ready: un,
  get baseInfo() {
    return Se || o("Invalid_request"), Se;
  },
  Editor: ee({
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
      const i = P(n);
      Array.isArray(i) || o("Invalid_request"), i.length > 32 && o("Resource_limit");
      for (const s of i)
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Me(s.name);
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
      return ge("macro-render", e);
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
      const r = _(e), i = de(t), s = _t(n);
      return y(
        (l) => l.insertPageBlock(r, i, "prepend", s)
      );
    },
    appendBlockInPage(e, t, n = {}) {
      const r = _(e), i = de(t), s = _t(n);
      return y(
        (l) => l.insertPageBlock(r, i, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const n = _(e), r = Be(t, !0);
      return y((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const n = _(e), r = Be(t);
      return y((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    createBlock(e, t, n = {}) {
      const r = _(e), i = de(t), s = P(n);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      const { properties: l = {}, ...w } = s, D = Be(l), M = tt(w);
      return y(
        (b) => b.createBlockWithProperties(r, i, M, D)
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
      const r = _(e), i = _(t), s = P(n);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([l, w]) => !["before", "children"].includes(l) || typeof w != "boolean"
      ) || s.before && s.children) && o("Invalid_request"), y((l) => l.moveBlock(r, i, s));
    },
    createPage(e, t, n = {}) {
      const r = de(e), i = P(n);
      if (r.trim() || o("Invalid_request"), t !== void 0) {
        const s = P(t);
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Object.keys(s).length && o("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const [s, l] of Object.entries(i))
        s === "customUUID" ? (typeof l != "string" && o("Invalid_request"), tt({ customUUID: l })) : s === "redirect" ? l !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(s) ? o("Unsupported") : o("Invalid_request");
      return y((s) => s.createPage(r, i));
    },
    renamePage(e, t) {
      const n = _(e), r = de(t);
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
      const r = _(e), i = de(t), s = tt(n);
      return y((l) => l.insertBlock(r, i, s));
    },
    updateBlock(e, t, n = {}) {
      const r = _(e), i = de(t), s = P(n);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      for (const w of Object.keys(s))
        w === "schema" && o("Unsupported"), w !== "properties" && o("Invalid_request");
      const l = "properties" in s ? s.properties : {};
      (!l || typeof l != "object" || Array.isArray(l)) && o("Invalid_request"), Object.keys(l).length > 32 && o("Resource_limit");
      for (const [w, D] of Object.entries(l))
        Me(w), D !== null && !["string", "number", "boolean"].includes(typeof D) && o("Unsupported");
      return y(
        (w) => w.updateBlock(
          r,
          i,
          l
        )
      );
    },
    upsertBlockProperty(e, t, n, r) {
      const i = _(e), s = Me(t), l = P(n);
      if (l === null && o("Invalid_request"), Array.isArray(l) || r?.reset || r?.entityId) {
        const w = P(r ?? {});
        for (const [D, M] of Object.entries(w))
          (!["reset", "entityId"].includes(D) || typeof M != "boolean") && o("Invalid_request");
        return V(
          "assignProperty",
          i,
          s,
          Array.isArray(l) ? l : [l],
          w.reset ?? !1,
          w.entityId ?? !1
        );
      }
      return typeof l != "string" && typeof l != "number" && typeof l != "boolean" && o("Unsupported"), an(r, ["reset", "entityId"], !0), y((w) => w.upsertBlockProperty(i, s, l));
    },
    removeBlockProperty(e, t) {
      const n = _(e), r = Me(t);
      return y((i) => i.removeBlockProperty(n, r));
    },
    getPageLinkedReferences(e) {
      const t = _(e);
      return y((n) => n.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return Le("block-context-menu", e, t);
    }
  }),
  DB: ee({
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
    if (!Pe) return Promise.reject(new ae("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((n) => {
      const r = P(n);
      return (!r || typeof r != "object" || Array.isArray(r) || typeof r.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !["boolean", "number", "string", "enum"].includes(String(r.type))) && o("Invalid_request"), r.type === "enum" && !Array.isArray(r.choices) && o("Invalid_request"), r;
    });
    return y((n) => n.useSettingsSchema(t));
  },
  Settings: ee({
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
      const n = P(t);
      return typeof n != "boolean" && typeof n != "number" && typeof n != "string" && o("Unsupported"), y((r) => r.updateSetting(e, n));
    }
  }),
  Network: ee({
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
      const i = P(await y((l) => l.networkFetchStream(n)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && o("Invalid_request");
      const s = i.streamId;
      return Ue.set(s, r), ee({
        streamId: s,
        async cancel() {
          Ue.delete(s), await y((l) => l.networkCancelStream(s));
        }
      });
    }
  }),
  UI: ee({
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
      const i = await y((l) => l.showToast(e, r)), s = P(i);
      return typeof s.key == "string" ? s.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return rt("panel", e, t);
    },
    async setTree(e, t) {
      const n = nt(e);
      await ht(n, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && o("Invalid_request"), rt("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && o("Invalid_request"), rt("popup", e, t);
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
      const n = nt(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await y((r) => r.exportSurfacePng(n, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const n = nt(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await y((r) => r.exportSurfaceSvg(n, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return ge("key", e);
    }
  }),
  App: ee({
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
      return Le("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return Le("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return Le("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return ge("settings", e);
    },
    onThemeModeChanged(e) {
      return ge("theme", e);
    },
    onGraphChanged(e) {
      return ge("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return ge("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = P(await y((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    }
  }),
  Commands: ee({
    registerEditorCommand(e, t) {
      if (!Pe) return Promise.reject(new ae("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const n = P(e);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((i) => {
        const s = i.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && o("Invalid_request"), (K(n.key) > 64 || K(n.label) > 128) && o("Resource_limit");
      const r = { key: n.key, label: n.label };
      return y(
        (i) => i.registerEditorCommand(
          r,
          (s) => Ne(s, async () => {
            const l = await t();
            return P(l), l;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: E });
Object.defineProperty(globalThis, "console", {
  value: ee({
    log: (...e) => pe("info", e),
    info: (...e) => pe("info", e),
    warn: (...e) => pe("warn", e),
    error: (...e) => pe("error", e),
    debug: (...e) => pe("debug", e)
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
async function Ne(e, t) {
  Ae && o("Invalid_request"), Ae = e;
  try {
    const n = await t();
    return ut && (ut = !1, Dt()), await Ut(), n;
  } finally {
    try {
      for (; Re.length; ) {
        const n = Re.shift();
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
      Re.length = 0, at = 0, Ie = 0, Ae = null;
    }
  }
}
async function Fn(e) {
  if (Pe && o("Invalid_request"), it) return [];
  Pe = !0;
  try {
    return await Ne(e, async () => {
      Se = cn(await y((n) => n.getPluginInfo())), it = !0;
      const t = [];
      for (const n of st.splice(0))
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
    for (const n of st.splice(0))
      n.reject(t);
    throw t;
  } finally {
    Pe = !1;
  }
}
const xe = 96, be = 180, En = 24, On = 360, Mn = 64, Tn = 24, Bn = 640, Rn = 320, St = 240, Dn = 1120, Un = 680, Nn = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/, $n = "#33415566", We = "#7dd3fc", zn = "#22d3ee", Ct = "#c4b5fd", jt = "#fbbf24", Et = "#f472b6", Fe = "#e2e8f0", Oe = "#94a3b8", Ot = "#020617", Ge = "#0f172acc", ot = "#33415580";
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
  e.forEach((x, J) => l.set(x, J));
  const w = [...e].sort((x, J) => (t[J] ?? 0) - (t[x] ?? 0) || x.localeCompare(J)), D = r && l.has(r) ? r : "", M = Math.max(2, Math.min(10, Math.round(Math.sqrt(Math.max(1, i))))), b = w.filter((x) => x !== D).slice(0, M), H = new Set(b), G = /* @__PURE__ */ new Map();
  b.forEach((x, J) => {
    G.set(x, Math.PI * 2 * J / Math.max(1, b.length) - Math.PI / 2);
  });
  const O = /* @__PURE__ */ new Map();
  for (const x of n)
    O.has(x.source) || O.set(x.source, []), O.has(x.target) || O.set(x.target, []), O.get(x.source).push(x.target), O.get(x.target).push(x.source);
  const $ = 150 + Math.sqrt(i) * 10, Q = 285 + Math.sqrt(i) * 15;
  return e.map((x, J) => {
    let Y = 0, ce = 0;
    if (x !== D)
      if (H.has(x)) {
        const L = G.get(x) ?? 0;
        Y = Math.cos(L) * $, ce = Math.sin(L) * $;
      } else {
        const L = O.get(x) ?? [];
        let se = "", ie = -1;
        for (const ue of L) {
          const te = t[ue] ?? 0;
          G.has(ue) && te > ie && (se = ue, ie = te);
        }
        const k = se ? G.get(se) ?? 0 : Math.PI * 2 * (J * 0.61803398875 % 1), q = (s() - 0.5) * (se ? 0.42 : 0.18), T = (s() - 0.5) * 72, U = Math.min(46, Math.sqrt(Math.max(0, t[x] ?? 0)) * 9), z = Q + T - U, le = k + q;
        Y = Math.cos(le) * z, ce = Math.sin(le) * z;
      }
    return {
      id: x,
      title: x,
      degree: t[x] ?? 0,
      x: Y,
      y: ce,
      radius: 5 + Math.min(10, Math.sqrt(t[x] ?? 0) * 2.2)
    };
  });
}
function Wn(e, t, n, r, i, s, l, w = 0, D) {
  const M = {}, b = {}, H = /* @__PURE__ */ new Map();
  for (const [k, q, T, U] of e) {
    if (!q || !U || q === U) continue;
    M[q] = k || q, M[U] = T || U;
    const z = Nt(q, U);
    H.has(z) || (H.set(z, { id: z, source: q, target: U }), b[q] = (b[q] ?? 0) + 1, b[U] = (b[U] ?? 0) + 1);
  }
  if (t && !M[t] && (M[t] = n, b[t] = b[t] ?? 0), l)
    for (const [k, q] of l) b[k] = q;
  const G = [...H.values()], O = /* @__PURE__ */ new Map();
  for (const k of G)
    O.has(k.source) || O.set(k.source, []), O.has(k.target) || O.set(k.target, []), O.get(k.source).push(k.target), O.get(k.target).push(k.source);
  let $ = /* @__PURE__ */ new Set();
  const Q = /* @__PURE__ */ new Map();
  if (r === "local") {
    $.add(t), Q.set(t, 0);
    let k = [t];
    for (let q = 0; q < i; q += 1) {
      const T = [];
      for (const U of k)
        for (const z of O.get(U) ?? [])
          $.has(z) || ($.add(z), Q.set(z, q + 1), T.push(z));
      k = T;
    }
  } else
    for (const k of Object.keys(M)) $.add(k);
  const x = s.trim().toLowerCase();
  if (x) {
    const k = /* @__PURE__ */ new Set();
    for (const q of $)
      if ((M[q] ?? "").toLowerCase().includes(x)) {
        k.add(q);
        for (const T of O.get(q) ?? []) k.add(T);
      }
    $ = k;
  }
  const J = $.size;
  let Y = D ? [...$].filter((k) => D.has(k)) : [...$];
  if (!D && Y.length > xe) {
    const k = (q, T) => q === t ? -1 : T === t ? 1 : (b[T] ?? 0) - (b[q] ?? 0) || (M[q] ?? "").localeCompare(M[T] ?? "");
    if (r === "local" && i === 2) {
      const q = Y.filter((te) => Q.get(te) === 2).sort(k).slice(0, Tn), T = new Set(q), U = /* @__PURE__ */ new Set();
      for (const te of q) {
        const $e = (O.get(te) ?? []).filter((Ce) => Q.get(Ce) === 1 && $.has(Ce)).sort(k)[0];
        $e && U.add($e);
      }
      const z = [...U].sort(k), le = xe - q.length - z.length, ue = Y.filter((te) => !T.has(te) && !U.has(te)).sort(k).slice(0, Math.max(0, le));
      Y = [...z, ...ue, ...q];
    } else
      Y = Y.sort(k).slice(0, xe);
  }
  const ce = new Set(Y);
  let L = G.filter((k) => ce.has(k.source) && ce.has(k.target));
  const se = L.length;
  if (L.length > be) {
    const k = /* @__PURE__ */ new Set();
    if (r === "local" && i === 2)
      for (const T of Y) {
        if (Q.get(T) !== 2) continue;
        const U = L.find((z) => z.source === T && Q.get(z.target) === 1 || z.target === T && Q.get(z.source) === 1);
        U && k.add(U.id);
      }
    const q = /* @__PURE__ */ new Map();
    L.forEach((T, U) => {
      q.set(T.id, (b[T.source] ?? 0) + (b[T.target] ?? 0) - U * 1e-4);
    }), L.sort((T, U) => Number(k.has(U.id)) - Number(k.has(T.id)) || (q.get(U.id) ?? 0) - (q.get(T.id) ?? 0)), L = L.slice(0, be);
  }
  const ie = Vn(Y, b, L, t);
  for (const k of ie)
    k.title = M[k.id] ?? k.id, k.distance = Q.get(k.id);
  return {
    nodes: ie,
    edges: L,
    centerId: t,
    totalNodes: Math.max(J, w),
    totalEdges: se,
    truncated: J > ie.length || se > L.length,
    mode: r,
    depth: i,
    query: s
  };
}
E.ready(async () => {
  const e = E.state(null), t = E.state(!1), n = E.state(""), r = E.state("local"), i = E.state(1), s = E.state(""), l = E.state(null), w = E.state(null), D = E.state(1), M = E.state(0), b = { offsetX: 180, offsetY: 80, scale: 1 }, H = { width: Dn, height: Un };
  let G = !1, O = null, $ = null;
  async function Q() {
    try {
      const a = await E.App.getHostInfo(), c = a?.viewport;
      typeof c?.width == "number" && c.width > 0 && (H.width = c.width), typeof c?.height == "number" && c.height > 0 && (H.height = c.height), G = a?.features?.canvasZoom === !0;
    } catch {
    }
  }
  function x(a, c = "") {
    return `[:find (sample ${a} ?edge)
      :with ?b
      :where
      [?b :block/page ?sp]
      [?b :block/refs ?tp]
      [?tp :block/name ?tn]
      ${c}
      [(tuple ?sp ?tp) ?edge]]`;
  }
  function J(a) {
    let c = "";
    for (const u of a)
      u === "\\" || u === '"' ? c += `\\${u}` : u === `
` ? c += "\\n" : u === "\r" ? c += "\\r" : u === "	" ? c += "\\t" : c += u;
    return `"${c}"`;
  }
  function Y(a) {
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
  function ce(a) {
    const c = a.trim().toLowerCase();
    return c ? `[?sp :block/title ?stitle]
      [?tp :block/title ?ttitle]
      [(clojure.string/lower-case ?stitle) ?slow]
      [(clojure.string/lower-case ?ttitle) ?tlow]
      (or-join [?slow ?tlow]
        ${Y(c).flatMap((d) => {
      const g = J(d);
      return [
        `[(clojure.string/includes? ?slow ${g})]`,
        `[(clojure.string/includes? ?tlow ${g})]`
      ];
    }).join(`
        `)})` : "";
  }
  const L = 160, se = 4;
  function ie(a, c) {
    return a < c ? `${a}->${c}` : `${c}->${a}`;
  }
  function k(a, c) {
    return a[0] - c[0] || a[1] - c[1];
  }
  function q(a) {
    return typeof a == "string" ? a : a && typeof a == "object" && typeof a.uuid == "string" ? a.uuid : "";
  }
  function T(a, c) {
    if (typeof a == "number" && Number.isFinite(a)) {
      c.push(a);
      return;
    }
    if (Array.isArray(a))
      for (const u of a) T(u, c);
  }
  async function U(a) {
    if (!Nn.test(a)) return null;
    const c = await E.DB.datascriptQuery(`[:find ?page
      :where
      [?page :block/uuid #uuid "${a}"]]`), u = [];
    return T(c, u), u[0] ?? null;
  }
  function z(a, c, u = L) {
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
  function le(a, c) {
    if (Array.isArray(a)) {
      if (a.length === 2 && typeof a[0] == "number" && typeof a[1] == "number") {
        c.push([a[0], a[1]]);
        return;
      }
      for (const u of a) le(u, c);
    }
  }
  function ue(a) {
    const c = [];
    le(a, c);
    const u = /* @__PURE__ */ new Set(), f = [];
    for (const [d, g] of c) {
      if (d === g) continue;
      const h = ie(d, g);
      u.has(h) || (u.add(h), f.push([d, g]));
    }
    return f;
  }
  async function te(a) {
    return ue(await E.DB.datascriptQuery(a));
  }
  function $e(a, c) {
    const u = /* @__PURE__ */ new Set(), f = [], d = Math.max(a.length, c.length);
    for (let g = 0; g < d; g += 1)
      for (const h of [a[g], c[g]]) {
        if (!h) continue;
        const v = ie(h[0], h[1]);
        u.has(v) || (u.add(v), f.push(h));
      }
    return f;
  }
  async function Ce(a, c, u, f = L) {
    const d = [...new Set(a.filter((S) => Number.isFinite(S)))];
    if (!d.length) return { pairs: [], rawCount: 0 };
    const g = z(c, u, f), h = [];
    if (le(await E.DB.datascriptQuery(g, d), h), !h.length) return { pairs: [], rawCount: 0 };
    const v = [...h].sort(k);
    return {
      pairs: ue(h),
      rawCount: h.length,
      after: v[v.length - 1]
    };
  }
  async function je(a, c, u = [], f = be, d = L) {
    const g = [...new Set(a.filter((j) => Number.isFinite(j)))];
    if (!g.length) return [];
    const h = new Set(g), v = new Set((u.length ? u : g).filter((j) => Number.isFinite(j))), S = Math.max(f, Math.min(960, f * se));
    let R = [], I = [], A, B, ne = !1, re = c === "both", oe = [];
    const fe = ([j, X]) => {
      const ye = v.has(j), m = v.has(X);
      return c === "both" ? h.has(j) && h.has(X) : c === "outside" ? ye !== m : !0;
    };
    let Z = 0;
    for (; (!ne || !re) && oe.length < S && Z < f; ) {
      if (!ne) {
        const j = await Ce(g, "outgoing", A, d);
        R = ze(R, j.pairs), A = j.after, ne = j.rawCount < d;
      }
      if (!re) {
        const j = await Ce(g, "incoming", B, d);
        I = ze(I, j.pairs), B = j.after, re = j.rawCount < d;
      }
      oe = $e(R, I), Z = oe.reduce((j, X) => j + (fe(X) ? 1 : 0), 0);
    }
    return oe.filter(fe).slice(0, f);
  }
  function ze(...a) {
    const c = /* @__PURE__ */ new Set(), u = [];
    for (const f of a)
      for (const d of f) {
        const g = ie(d[0], d[1]);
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
      if (a.length >= 3 && typeof a[0] == "string" && typeof a[2] == "number" && q(a[1])) {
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
      yt(await E.DB.datascriptQuery($t, h), v);
      for (const [S, R, I] of v) {
        const A = q(R), B = { title: S || A || String(I), uuid: A };
        u.set(I, B), c?.set(I, B);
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
        const S = d.get(h), R = d.get(v);
        return [
          S?.title || String(h),
          S?.uuid || "",
          R?.title || String(v),
          R?.uuid || ""
        ];
      }),
      pages: d,
      entitiesByUuid: g
    };
  }
  async function Ht(a, c = [], u) {
    return (await me(a, c, u)).rows;
  }
  function Ke(...a) {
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
  let he = null;
  async function Wt(a, c, u) {
    if (he?.centerId === a && he.centerEntity === c) {
      for (const [h, v] of he.pages) u.set(h, v);
      return he;
    }
    const f = await je([c], "either", [], Bn), d = await me(f, [c], u), g = {
      centerId: a,
      centerEntity: c,
      rows: d.rows,
      pages: d.pages,
      direct: Lt(d.rows, a),
      entityIds: Vt(f, [c])
    };
    return he = g, g;
  }
  async function Ft(a, c, u) {
    const f = /* @__PURE__ */ new Map(), d = await Wt(a, u, f), g = d.rows, h = new Map(d.pages), v = /* @__PURE__ */ new Map(), S = (j) => {
      for (const [X, ye] of j)
        h.set(X, ye), ye.uuid && v.set(ye.uuid, X);
    };
    S(d.pages);
    const R = (j) => ({ rows: j, pages: h, entitiesByUuid: v });
    if (!g.length) return R(g);
    const I = d.entityIds, A = new Set(I), B = I.filter((j) => j !== u);
    if (c === 1) {
      const j = await je(B.slice(0, xe), "both"), X = await me(j, [], f);
      return S(X.pages), R(Ke(g, X.rows));
    }
    const ne = await je(B, "either", [], On), re = ne.filter(([j, X]) => A.has(j) && A.has(X)).slice(0, be), oe = ne.filter(([j, X]) => A.has(j) !== A.has(X)).slice(0, be), fe = await me(re, [], f), Z = await me(oe, [], f);
    return S(fe.pages), S(Z.pages), R(Ke(g, fe.rows, Z.rows));
  }
  function Gt(a, c) {
    const u = new Set(c), f = [], d = [];
    for (const g of a) {
      const h = u.has(g[0]), v = u.has(g[1]);
      h && v ? f.push(g) : (h || v) && d.push(g);
    }
    return ze(f, d).slice(0, be);
  }
  async function Xt(a, c) {
    const u = await te(x(Rn, ce(c))), f = /* @__PURE__ */ new Map();
    for (const [I, A] of u)
      f.set(I, (f.get(I) ?? 0) + 1), f.set(A, (f.get(A) ?? 0) + 1);
    const d = [...f.entries()].sort((I, A) => A[1] - I[1] || I[0] - A[0]).slice(0, xe).map(([I]) => I);
    a !== null && !d.includes(a) && (d.length >= xe ? d[d.length - 1] = a : d.push(a));
    const g = Gt(u, d), h = c.trim() ? await je(d, "both") : [], v = ze(h, g).slice(0, be), S = await me(v, d), R = /* @__PURE__ */ new Map();
    for (const [I, A] of f) {
      const B = S.pages.get(I)?.uuid;
      B && R.set(B, A);
    }
    return { rows: S.rows, degrees: R, scannedNodes: f.size };
  }
  async function we() {
    if (!t.value) {
      t.value = !0, n.value = "";
      try {
        let a = await E.Editor.getCurrentPage();
        const c = a?.page?.id;
        c != null && (a = await E.Editor.getPage(c));
        const u = _e(a?.uuid) || _e(a?.name) || _e(a?.title), f = _e(a?.title) || _e(a?.originalName) || _e(a?.name) || "Current page", d = await U(u), g = r.value === "global" ? await Xt(d, s.value) : null, h = !g && d !== null ? await Ft(u, i.value, d) : null;
        let v = g ? g.rows : h?.rows ?? [];
        const S = u || v[0]?.[1] || "", R = (A, B) => Wn(A, S, f, r.value, i.value, s.value, g?.degrees, g?.scannedNodes ?? 0, B);
        let I = R(v);
        if (h && i.value === 2) {
          const A = I.nodes.filter((B) => B.distance === 2).map((B) => h.entitiesByUuid.get(B.id)).filter((B) => typeof B == "number");
          if (A.length) {
            const B = await je(A, "both", [], Mn), ne = await Ht(B, [], new Map(h.pages)), re = Ke(v, ne);
            re.length !== v.length && (v = re, I = R(v, new Set(I.nodes.map((oe) => oe.id))));
          }
        }
        e.value = I, w.value = S || null, await Q(), pt(!1);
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
    for (const R of c.nodes)
      u = Math.min(u, R.x), f = Math.max(f, R.x), d = Math.min(d, R.y), g = Math.max(g, R.y);
    const h = Math.max(120, f - u + 260), v = Math.max(120, g - d + 200), S = Math.max(0.25, Math.min(1.8, Math.min(H.width / h, H.height / v)));
    b.scale = S, b.offsetX = 70 + (H.width - h * S) / 2 - u * S, b.offsetY = 70 + (H.height - v * S) / 2 - d * S, D.value = b.scale >= 1.15 ? 2 : b.scale >= 0.7 ? 1 : 0, a && (M.value += 1);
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
        w.value = d;
        const h = Date.now();
        $?.id === d && h - $.at < 450 ? ($ = null, E.UI.setPopupVisible("main", !1).then(
          () => E.App.navigate({ kind: "page", uuid: d })
        )) : $ = { id: d, at: h };
      }
    }
  }
  function Kt(a) {
    const c = a;
    if (!c || typeof c.deltaY != "number") return;
    const u = b.scale, f = Math.abs(c.deltaY), d = f >= 20 ? f / 100 : f, g = Math.min(2, d) * Math.sign(c.deltaY), h = Math.min(3.2, Math.max(0.25, u * Math.exp(g * 0.18)));
    if (Math.abs(h - u) < 1e-4) return;
    const v = typeof c.x == "number" ? c.x : 0, S = typeof c.y == "number" ? c.y : 0, R = b.offsetX + v * u, I = b.offsetY + S * u;
    b.scale = h, b.offsetX = R - v * h, b.offsetY = I - S * h;
    const A = h >= 1.15 ? 2 : h >= 0.7 ? 1 : 0;
    D.value !== A ? D.value = A : M.value += 1;
  }
  await E.UI.popup({ key: "main", title: "Graph View", width: 1, height: 1, chrome: "frameless" }, () => {
    M.value;
    const a = e.value, c = [], u = /* @__PURE__ */ new Map();
    if (a) {
      for (const m of a.edges)
        u.has(m.source) || u.set(m.source, /* @__PURE__ */ new Set()), u.has(m.target) || u.set(m.target, /* @__PURE__ */ new Set()), u.get(m.source).add(m.target), u.get(m.target).add(m.source);
      const I = new Map(a.nodes.map((m) => [m.id, m])), A = [], B = [];
      let ne = 0;
      const re = (m, W, F, ve) => {
        m.length && (c.push(p.path({
          key: `${ve}-batch-${ne}`,
          x: 0,
          y: 0,
          commands: [...m],
          stroke: W,
          strokeWidth: F
        })), m.length = 0, ne += 1);
      }, oe = () => re(A, $n, 1, "edge"), fe = () => re(B, We, 2, "active-edge"), Z = l.value, j = Z ? u.get(Z) ?? /* @__PURE__ */ new Set() : /* @__PURE__ */ new Set(), X = new Set([...a.nodes].sort((m, W) => W.degree - m.degree || m.title.localeCompare(W.title)).slice(0, D.value >= 2 ? 18 : 10).map((m) => m.id));
      for (const m of a.edges) {
        const W = I.get(m.source), F = I.get(m.target);
        if (!W || !F) continue;
        Z !== null && (m.source === Z || m.target === Z) ? (B.push(
          { type: "move", x: W.x, y: W.y },
          { type: "line", x: F.x, y: F.y }
        ), B.length >= 240 && fe()) : (A.push(
          { type: "move", x: W.x, y: W.y },
          { type: "line", x: F.x, y: F.y }
        ), A.length >= 240 && oe());
      }
      oe(), fe();
      const ye = j.size <= En;
      for (const m of a.nodes) {
        const W = m.id === a.centerId, F = m.id === Z || m.id === w.value, ve = Z !== null && j.has(m.id), bt = Z !== null && !F && !ve, Je = X.has(m.id), Qt = W || F || ve && ye || Je, et = W ? jt : F ? We : ve ? Ct : Je ? Et : zn, Jt = bt ? "#64748b" : Fe, He = Math.max(3, Math.round(m.radius * 2));
        if (W || F || Je) {
          const ke = He + (F ? 12 : 8);
          c.push(p.positioned({
            key: `halo-${m.id}`,
            x: m.x - ke / 2,
            y: m.y - ke / 2,
            child: p.circle({ diameter: ke, fill: `${et}22`, stroke: `${et}44`, strokeWidth: 1 })
          }));
        }
        if (c.push(p.positioned({
          key: `node-${m.id}`,
          x: m.x - He / 2,
          y: m.y - He / 2,
          child: p.circle({
            diameter: He,
            fill: bt ? "#475569" : et,
            stroke: F ? "#f8fafc" : "#020617",
            strokeWidth: F ? 2 : 1
          })
        })), Qt) {
          const ke = Mt(m.title, 24), mt = Math.max(34, Array.from(ke).length * 7 + 14), wt = a.nodes.find((tn) => tn.id === a.centerId), en = wt ? m.x > wt.x : !1;
          c.push(p.positioned({
            key: `label-${m.id}`,
            x: W ? m.x - mt / 2 : en ? m.x - m.radius - 10 - mt : m.x + m.radius + 10,
            y: W ? m.y + m.radius + 10 : m.y - 11,
            child: p.row({
              paddingHorizontal: 7,
              paddingVertical: 3,
              background: F ? "#0f172af2" : "#020617cc",
              borderColor: F ? `${We}88` : "#33415555",
              borderWidth: 1,
              cornerRadius: 8
            }, [p.text({ content: ke, size: W ? 13 : 11, weight: W || F ? 700 : 500, color: Jt, lineHeight: 15 })])
          }));
        }
      }
    }
    const f = a?.nodes.find((I) => I.id === w.value) ?? null, d = f ? u.get(f.id)?.size ?? 0 : 0, g = n.value || (a ? `${a.nodes.length} shown · ${a.edges.length} links · ${a.totalNodes} connected pages scanned${a.truncated ? " · ranked cap" : ""}` : t.value ? "Scanning graph relationships…" : "Open from a page to explore its local graph."), h = p.column({
      gap: 8,
      padding: 12,
      width: 318,
      background: Ge,
      borderColor: ot,
      borderWidth: 1,
      cornerRadius: 14,
      shadow: !0
    }, [
      p.row({ gap: 8, cross: "center" }, [
        p.column({ gap: 2, shrink: 1 }, [
          p.text({ content: "Graph View", size: 17, weight: 700, color: Fe, lineHeight: 21 }),
          p.text({ content: r.value === "local" ? "Entity neighborhood" : "Ranked graph constellation", size: 11, color: Oe, lineHeight: 14 })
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
          onChange: (I) => {
            s.value = String(I?.value ?? "");
          },
          onSubmit: () => void we()
        }),
        p.button({ label: t.value ? "…" : "Apply", variant: "primary", onPress: () => void we() })
      ]),
      p.text({ content: g, size: 11, color: n.value ? "#fca5a5" : Oe, lineHeight: 15 })
    ]), v = p.row({
      gap: 6,
      padding: 8,
      cross: "center",
      background: Ge,
      borderColor: ot,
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
      p.button({ label: "Fit", variant: "outline", onPress: () => void Q().then(() => pt()) }),
      p.button({ label: "Close", variant: "ghost", onPress: () => void E.UI.setPopupVisible("main", !1) })
    ]), S = (I, A) => p.row({ gap: 7, cross: "center" }, [
      p.circle({ diameter: 8, fill: I }),
      p.text({ content: A, size: 11, color: Oe, lineHeight: 14 })
    ]), R = f ? p.column({
      gap: 8,
      padding: 12,
      width: 292,
      background: Ge,
      borderColor: `${We}66`,
      borderWidth: 1,
      cornerRadius: 14,
      shadow: !0
    }, [
      p.column({ gap: 3 }, [
        p.text({ content: Mt(f.title, 38), size: 15, weight: 700, color: Fe, lineHeight: 19 }),
        p.text({ content: `${f.degree} references · ${d} visible neighbors`, size: 11, color: Oe, lineHeight: 14 })
      ]),
      p.row({ gap: 6, flexWrap: !0 }, [
        p.button({
          label: "Open page",
          variant: "primary",
          onPress: () => void E.UI.setPopupVisible("main", !1).then(
            () => E.App.navigate({ kind: "page", uuid: f.id })
          )
        }),
        p.button({ label: "Clear", variant: "outline", onPress: () => {
          w.value = null;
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
      S(jt, "Current page"),
      S(Et, "Highly connected hub"),
      S(Ct, "Neighbor of focus"),
      p.text({ content: "Drag to pan · wheel to zoom · click an entity", size: 10, color: "#64748b", lineHeight: 13 })
    ]);
    return !a || a.nodes.length === 0 ? p.overlay([
      p.column({ background: Ot, heightViewport: 1 }, []),
      p.align({ alignment: "top-leading", child: p.column({ padding: 16 }, [h]) }),
      p.align({ alignment: "top-trailing", child: p.column({ padding: 16 }, [v]) }),
      p.align({ alignment: "center", child: p.column({ gap: 8, padding: 18, width: 360, cross: "center", background: Ge, borderColor: ot, borderWidth: 1, cornerRadius: 16, shadow: !0 }, [
        p.text({ content: t.value ? "Scanning relationships…" : "No connected entities in this scope", size: 15, weight: 700, color: Fe, align: "center" }),
        p.text({ content: n.value || "Try Global mode, depth 2, or clear the title filter.", size: 12, color: n.value ? "#fca5a5" : Oe, align: "center", lineHeight: 16 })
      ]) })
    ]) : p.overlay([
      p.canvas({
        children: c,
        background: Ot,
        offsetX: b.offsetX,
        offsetY: b.offsetY,
        scale: b.scale,
        panEnabled: !0,
        ...G ? { zoomEnabled: !0 } : { onWheel: Kt },
        onPointer: Zt,
        onViewport: (I) => {
          const A = I;
          if (!A || typeof A.offsetX != "number") return;
          b.offsetX = A.offsetX, b.offsetY = A.offsetY ?? b.offsetY, b.scale = A.scale ?? b.scale;
          const B = b.scale >= 1.15 ? 2 : b.scale >= 0.7 ? 1 : 0;
          D.value !== B && (D.value = B);
        }
      }),
      p.align({ alignment: "top-leading", child: p.column({ padding: 16 }, [h]) }),
      p.align({ alignment: "top-trailing", child: p.column({ padding: 16 }, [v]) }),
      p.align({ alignment: "bottom-leading", child: p.column({ padding: 16 }, [R]) })
    ]);
  });
  async function Qe() {
    await E.UI.setPopupVisible("main", !0), await we();
  }
  await E.App.registerToolbarItem(
    { key: "graph-view", label: "Open graph view", icon: "hierarchy" },
    Qe
  ), await E.App.registerShortcut(
    { key: "graph-view-open", label: "Open graph view", binding: "ctrl+alt+g" },
    Qe
  ), await E.App.registerCommandPalette(
    { key: "graph-view-palette", label: "Graph View: open graph explorer" },
    Qe
  ), E.DB.onChanged(() => {
    he = null;
  }), E.App.onGraphChanged(() => {
    he = null, e.value && we();
  });
});
export {
  Fn as run
};
