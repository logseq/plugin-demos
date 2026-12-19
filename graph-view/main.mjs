const At = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class le extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const dn = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function o(e) {
  throw new le(e);
}
function ee(e) {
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
    const v = ee(l);
    return n += v, (v > 32768 || n > 65536) && o("Resource_limit"), l;
  }
  function c(l, v) {
    if ((++t > 4096 || v > 16 || (n += 16) > 65536) && o("Resource_limit"), l === null) return null;
    if (typeof l == "boolean") return l;
    if (typeof l == "string") return i(l);
    if (typeof l == "number")
      return Number.isFinite(l) || o("Invalid_request"), l;
    (typeof l != "object" || r.has(l)) && o("Invalid_request");
    const D = Array.isArray(l), j = Object.getPrototypeOf(l);
    (D ? j !== Array.prototype : j !== Object.prototype && j !== null) && o("Invalid_request"), r.add(l);
    try {
      const A = Object.getOwnPropertyDescriptors(l);
      if (Reflect.ownKeys(A).some((P) => typeof P != "string") && o("Invalid_request"), D)
        return l.length > 4096 && o("Resource_limit"), Object.keys(A).length !== l.length + 1 && o("Invalid_request"), Array.from({ length: l.length }, (P, M) => {
          const z = A[String(M)];
          return (!z || !("value" in z)) && o("Invalid_request"), c(z.value, v + 1);
        });
      const Y = /* @__PURE__ */ Object.create(null);
      for (const P of Object.keys(A)) {
        const M = A[P];
        "value" in M || o("Invalid_request"), M.value !== void 0 && (Y[i(P)] = c(M.value, v + 1));
      }
      return Y;
    } finally {
      r.delete(l);
    }
  }
  return c(e, 0);
}
function k(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && o("Invalid_request"), e;
  if (typeof e == "string")
    return I(e), e.length || o("Invalid_request"), e;
  const t = I(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && o("Invalid_request"), { uuid: t.uuid };
}
function Pt(e) {
  if (e === void 0) return !1;
  const t = I(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function gn(e) {
  typeof e != "string" && o("Invalid_request"), I(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || o("Invalid_request"), t;
}
function te(e) {
  return new Proxy(Object.freeze(e), {
    get(t, n, r) {
      if (n !== "then")
        return typeof n == "string" && !Object.prototype.hasOwnProperty.call(t, n) && o("Unsupported"), Reflect.get(t, n, r);
    }
  });
}
function Ht(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function ot(e) {
  const t = I(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    ["properties", "schema"].includes(n) && o("Unsupported"), n === "customUUID" ? (typeof r != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      r
    )) && o("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(n) || typeof r != "boolean") && o("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && o("Invalid_request"), t;
}
function Re(e, t = !1) {
  const n = I(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  const r = Object.entries(n);
  r.length > 32 && o("Resource_limit");
  for (const [i, c] of r)
    Te(i), c === null ? t || o("Invalid_request") : typeof c != "string" && typeof c != "number" && typeof c != "boolean" && o("Unsupported");
  return Object.fromEntries(r);
}
function hn(e) {
  const t = I(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    (n === "uuid" || n === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof r != "boolean") && o("Invalid_request"), n === "keepUUID" && r && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function yn(e) {
  const t = I(e);
  let n = 0, r = 0;
  const i = (c) => {
    ++n > 32 && o("Resource_limit"), (!c || typeof c != "object" || Array.isArray(c)) && o("Invalid_request");
    for (const v of Object.keys(c))
      (v === "uuid" || v === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(v) || o("Invalid_request");
    typeof c.content != "string" && o("Invalid_request");
    const l = Re(
      "properties" in c ? c.properties : {}
    );
    return r += Object.keys(l).length, r > 32 && o("Resource_limit"), "children" in c && !Array.isArray(c.children) && o("Invalid_request"), {
      content: ge(c.content),
      properties: l,
      children: Array.isArray(c.children) ? c.children.map(i) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(i);
}
function qt(e) {
  const t = I(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "properties")) && o("Invalid_request"), Re("properties" in t ? t.properties : {});
}
function Te(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && o("Invalid_request"), ee(e) > 64 && o("Resource_limit"), e;
}
function ge(e) {
  return typeof e != "string" && o("Invalid_request"), I(e);
}
function pn(e, t, n = !1) {
  if (e === void 0) return;
  const r = I(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  for (const [i, c] of Object.entries(r))
    t.includes(i) || o("Invalid_request"), n && typeof c != "boolean" && o("Invalid_request"), (!n || c !== !1) && o("Unsupported");
}
function bn(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > At.length || t.some((n) => !At.includes(n)) || new Set(t).size !== t.length) && o("Invalid_request"), te({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let qe = null, Oe = null, ct = !1, Se = !1;
const xe = /* @__PURE__ */ new Set(), lt = [], Ne = [];
let ut = 0;
function ht(e) {
  return xe.add(e), Promise.prototype.then.call(
    e,
    () => xe.delete(e),
    () => xe.delete(e)
  ), e;
}
class mn extends Promise {
  then(t, n) {
    return ht(super.then(t, n));
  }
}
function y(e) {
  if (!qe) return Promise.reject(new le("Invalid_request"));
  const t = e(qe).catch((n) => {
    throw typeof n == "string" && dn.has(n) ? new le(n) : n;
  });
  return ht(t);
}
function wn(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new le("Unsupported")) : ct ? e === void 0 ? Promise.resolve() : Promise.reject(new le("Unsupported")) : new mn(
    (t, n) => lt.push({ callback: e, resolve: t, reject: n })
  );
}
const vn = 32, kn = 8192, _n = 2048;
let Pe = 0;
function In(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(I(e));
  } catch (t) {
    if (t instanceof le) return `<${t.code}>`;
    throw t;
  }
}
function An(e, t) {
  let n = 0, r = "";
  for (const i of e) {
    const c = i.codePointAt(0);
    if (c >= 55296 && c <= 57343) continue;
    const l = c < 128 ? 1 : c < 2048 ? 2 : c < 65536 ? 3 : 4;
    if (n + l > t) break;
    r += i, n += l;
  }
  return r;
}
function be(e, t) {
  if (Ne.length >= vn) {
    Pe++;
    return;
  }
  const n = An(
    t.map(In).join(" "),
    _n
  ), r = ee(n);
  if (ut + r > kn) {
    Pe++;
    return;
  }
  ut += r, Ne.push({ level: e, text: n });
}
function St(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const n = I({ query: e, inputs: t });
  return y(
    (r) => r.datascriptQuery(n.query, n.inputs)
  );
}
function Pn(e) {
  const t = I(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const n of Object.keys(t)) n !== "text" && o("Unsupported");
  return y((n) => n.querySimple(t));
}
const yt = /* @__PURE__ */ new Map(), Qe = /* @__PURE__ */ new Map(), Ze = /* @__PURE__ */ new Map();
function qn(e) {
  let t = "";
  for (const n of e) t += `${n.length}:${n}`;
  return t;
}
function Sn(e) {
  return y(
    (t) => t.allocateCallback(
      (n, r) => Le(n, async () => (await e(r ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function xn(e, t, n) {
  const r = qn(e);
  n.set(r, t);
  let i = Qe.get(r);
  return i || (i = Sn((c) => {
    const l = yt.get(r);
    if (l) return l(c);
  }), Qe.set(r, i)), i;
}
function $t(e) {
  yt.delete(e);
  const t = Qe.get(e);
  return t ? (Qe.delete(e), t) : null;
}
function zt(e) {
  e.length !== 0 && Promise.all(e).then((t) => y((n) => n.releaseCallbacks(t))).catch(
    (t) => be("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function Cn(e, t) {
  const n = Ze.get(e), r = [];
  for (const i of t.keys())
    if (!n || !n.has(i)) {
      const c = $t(i);
      c && r.push(c);
    }
  zt(r);
}
function On(e, t) {
  const n = [];
  for (const r of [...Ze.get(e) ?? []])
    if (!t.has(r)) {
      const i = $t(r);
      i && n.push(i);
    }
  for (const [r, i] of t) yt.set(r, i);
  t.size === 0 ? Ze.delete(e) : Ze.set(e, new Set(t.keys())), zt(n);
}
async function Ke(e, t, n, r) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && De.has(e))
    return await Ke(e.value, t, n, r);
  if (typeof e == "function")
    return { slot: await xn(n, e, r) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return ee(e) > 65536 && o("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || o("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && o("Resource_limit");
    const i = [];
    for (let c = 0; c < e.length; c++)
      i.push(await Ke(e[c], t + 1, [...n, String(c)], r));
    return i;
  }
  if (typeof e == "object") {
    const i = Object.getPrototypeOf(e);
    i !== Object.prototype && i !== null && o("Invalid_request");
    const c = /* @__PURE__ */ Object.create(null);
    for (const l of Object.keys(e)) {
      ee(l) > 128 && o("Resource_limit");
      const v = e[l];
      v !== void 0 && (c[l] = await Ke(v, t + 1, [...n, l], r));
    }
    return c;
  }
  o("Invalid_request");
}
const pt = /* @__PURE__ */ new Map();
let ft = !1, dt = !1, gt = !1;
function Wt() {
  if (pt.size !== 0) {
    if (!qe) {
      gt = !0;
      return;
    }
    dt = !0, !ft && (ft = !0, ht(Promise.resolve().then(En)));
  }
}
async function bt(e, t) {
  const n = /* @__PURE__ */ new Map();
  try {
    const r = await Ke(await t(), 0, [e], n);
    await y((i) => i.setUiTree(e, r)), On(e, n);
  } catch (r) {
    throw Cn(e, n), r;
  }
}
async function En() {
  for (; dt; ) {
    dt = !1;
    for (const [e, t] of pt)
      try {
        await bt(e, t);
      } catch (n) {
        be("error", [n instanceof Error ? n : String(n)]);
      }
  }
  ft = !1;
}
const De = /* @__PURE__ */ new WeakSet();
function jn(e) {
  let t = e;
  const n = {
    get value() {
      return t;
    },
    set value(r) {
      Object.is(r, t) || (t = r, Wt());
    }
  };
  return De.add(n), n;
}
function it(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), ee(e) > 64 && o("Resource_limit"), e;
}
function H(e, t) {
  for (const n of Object.keys(e))
    t.includes(n) || o("Invalid_request");
}
function O(e, t) {
  return Object.freeze({ type: e, ...t });
}
const p = te({
  text(e) {
    return typeof e == "string" ? O("text", { content: e }) : (H(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), O("text", e));
  },
  button(e) {
    return H(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && o("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && o("Invalid_request"), O("button", e);
  },
  input(e) {
    return H(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && o("Invalid_request"), O("text-input", e);
  },
  checkbox(e) {
    return H(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && o("Invalid_request"), O("checkbox", e);
  },
  link(e) {
    return H(e, ["label", "url"]), O("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? O("column", { children: e }) : (H(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), O("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? O("row", { children: e }) : (H(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !De.has(e.flexWrap) && o("Invalid_request"), O("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return O("grid", { columns: 1, children: e });
    H(e, ["columns", "gap", "padding", "children"]);
    const n = e.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && De.has(n)) && o("Invalid_request"), O("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return H(e, ["diameter", "fill", "stroke", "strokeWidth"]), O("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return H(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && o("Invalid_request"), O("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? O("overlay", { children: e }) : (H(e, ["alignment", "children"]), O("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return H(e, ["alignment", "child"]), O("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return H(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && o("Invalid_request"), O("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && De.has(t)) && o("Invalid_request"), O("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
  },
  divider() {
    return O("divider", {});
  },
  spacer(e) {
    return O("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return O("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? O("canvas", { children: e }) : (H(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "zoomEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || e.zoomEnabled !== void 0 && typeof e.zoomEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && o("Invalid_request"), O("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return H(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && o("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return H(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return H(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), O("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return H(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && o("Invalid_request"), O("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return H(e, ["tex", "display", "color", "fontSize"]), O("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? O("rich-text", { runs: e }) : (H(e, ["runs"]), O("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return H(e, ["key", "group", "child"]), O("drop-target", e);
  },
  dragSource(e) {
    H(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && o("Invalid_request");
    return O("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return H(e, ["uuid", "editable"]), O("block", e);
  }
});
function ze(e, t, n) {
  if (!Se) return Promise.reject(new le("Unsupported"));
  typeof n != "function" && o("Invalid_request");
  const r = I(t);
  (!r || typeof r.key != "string" || typeof r.label != "string" || !r.key.length || !r.label.length || r.key.length > 64 || r.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(r.key)) && o("Invalid_request"), e === "shortcut" && typeof r.binding != "string" && o("Invalid_request");
  const i = {
    kind: e,
    key: r.key,
    label: r.label
  };
  return typeof r.icon == "string" && (i.icon = r.icon), typeof r.text == "string" && r.text.length > 0 && r.text.length <= 8 && (i.text = r.text), r.flip === !0 && (i.flip = !0), typeof r.binding == "string" && (i.binding = r.binding), y(
    (c) => c.registerChrome(
      I(i),
      (l, v) => Le(l, async () => (await n(v), []))
    )
  );
}
function xt(e) {
  const t = I(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t.kind, r = Object.keys(t);
  if (n === "page") {
    const i = t.title, c = t.uuid;
    if (typeof i == "string" && i.length > 0 && r.length === 2)
      return { kind: n, title: i };
    if (typeof c == "string" && r.length === 2) return { kind: n, uuid: c };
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
const Be = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, Ct = {
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function he(e, t) {
  return typeof t != "function" && o("Invalid_request"), Be[e].push(t), Ct[e] ? Promise.resolve() : y(
    (n) => n.subscribeEvent(
      e,
      (r, i) => Le(r, async () => {
        const c = I(i);
        for (const l of Be[e]) await l(c);
        return [];
      })
    )
  ).then(
    () => {
      Ct[e] = !0;
    },
    (n) => {
      const r = Be[e].indexOf(t);
      throw r >= 0 && Be[e].splice(r, 1), n;
    }
  );
}
const Mn = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], Tn = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function Ot(e) {
  const t = I(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  for (const v of Object.keys(n))
    ["url", "method", "headers", "body"].includes(v) || o("Invalid_request");
  const r = typeof n.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(n.url)?.[1] : void 0;
  (typeof n.url != "string" || r === void 0 || r.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(r)) && o("Invalid_request"), ee(n.url) > 2048 && o("Resource_limit");
  const i = n.method === void 0 ? "GET" : String(n.method).toUpperCase();
  Mn.includes(i) || o("Invalid_request");
  const c = /* @__PURE__ */ Object.create(null);
  if (n.headers !== void 0) {
    (!n.headers || typeof n.headers != "object" || Array.isArray(n.headers)) && o("Invalid_request");
    const v = Object.entries(n.headers);
    v.length > 32 && o("Resource_limit");
    const D = /* @__PURE__ */ new Set();
    for (const [j, A] of v) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(j) || ee(j) > 64 || typeof A != "string" || /[\u0000-\u001f\u007f]/.test(A)) && o("Invalid_request"), ee(A) > 2048 && o("Resource_limit");
      const Y = j.toLowerCase();
      (Tn.has(Y) || D.has(Y)) && o("Invalid_request"), D.add(Y), c[j] = A;
    }
  }
  n.body !== void 0 && (typeof n.body != "string" && o("Invalid_request"), ee(n.body) > 24 * 1024 && o("Resource_limit"));
  const l = { url: n.url, method: i, headers: c };
  return typeof n.body == "string" && (l.body = n.body), I(l);
}
function Bn(e) {
  const t = I(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  return (typeof n.status != "number" || !Number.isInteger(n.status) || !n.headers || typeof n.headers != "object" || Array.isArray(n.headers) || typeof n.body != "string") && o("Invalid_request"), te({
    status: n.status,
    headers: Ht(n.headers),
    body: n.body
  });
}
const Ue = /* @__PURE__ */ new Map();
let Me = null;
function Rn(e) {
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
async function Nn(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const n = Ue.get(t);
  if (!n) return;
  const r = e.type;
  r === "response" && n.onResponse ? await n.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Ht(
      e.headers || {}
    )
  }) : r === "chunk" && n.onChunk ? await n.onChunk(typeof e.chunk == "string" ? e.chunk : "") : r === "done" ? (Ue.delete(t), n.onDone && await n.onDone({ truncated: e.truncated === !0 })) : r === "error" && (Ue.delete(t), n.onError && await n.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function Dn() {
  if (!Me) {
    const e = he(
      "network",
      (t) => Nn(t)
    );
    Me = e, e.catch(() => {
      Me === e && (Me = null);
    });
  }
  return Me;
}
function Un(e, t) {
  const n = I(t), r = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((c) => !r.includes(c)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && o("Invalid_request"), (ee(n.key) > 64 || ee(n.title) > 128) && o("Resource_limit");
  const i = { key: n.key, title: n.title, kind: e };
  return typeof n.width == "number" && (i.width = n.width), typeof n.height == "number" && (i.height = n.height), typeof n.chrome == "string" && (i.chrome = n.chrome), i;
}
async function st(e, t, n) {
  n !== void 0 && typeof n != "function" && o("Invalid_request");
  const r = Un(e, t), i = r.key;
  await y((c) => c.registerSurface(r)), n !== void 0 && (await bt(i, n), pt.set(i, n));
}
function V(e, ...t) {
  const n = I([e, ...t]);
  return y((r) => r.graphSchema(n));
}
const We = /* @__PURE__ */ new Set();
function Et(e) {
  typeof e != "function" && o("Invalid_request"), (!Oe?.grantedCapabilities.includes("graph_read") || !Oe.grantedCapabilities.includes("db_query")) && o("Permission_denied"), Be.db.length || he("db", async (n) => {
    for (const r of [...We])
      We.has(r) && await r(n);
  });
  const t = (n) => e(n);
  return We.add(t), () => {
    We.delete(t);
  };
}
const E = te({
  ready: wn,
  get baseInfo() {
    return Oe || o("Invalid_request"), Oe;
  },
  Editor: te({
    getAllTags: () => V("getAllTags"),
    getAllProperties: () => V("getAllProperties"),
    getTagsByName: (e) => V("getTagsByName", e),
    getTag: (e) => V("getTag", k(e)),
    getTagObjects: (e) => V("getTagObjects", k(e)),
    getProperty: (e) => V("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: n, ...r } = t;
      if (n === void 0)
        return V("createTag", e, r);
      const i = I(n);
      Array.isArray(i) || o("Invalid_request"), i.length > 32 && o("Resource_limit");
      for (const c of i)
        (!c || typeof c != "object" || Array.isArray(c)) && o("Invalid_request"), Te(c.name);
      return V("createTagWithProperties", e, r, i);
    },
    upsertProperty(e, t = {}, n = {}) {
      return V("upsertProperty", e, t, n);
    },
    removeProperty: (e) => V("removeProperty", e),
    addBlockTag(e, t) {
      return V("addBlockTag", k(e), k(t));
    },
    removeBlockTag(e, t) {
      return V("removeBlockTag", k(e), k(t));
    },
    addTagProperty(e, t) {
      return V("addTagProperty", k(e), k(t));
    },
    removeTagProperty(e, t) {
      return V("removeTagProperty", k(e), k(t));
    },
    addTagExtends(e, t) {
      return V("addTagExtends", k(e), k(t));
    },
    removeTagExtends(e, t) {
      return V("removeTagExtends", k(e), k(t));
    },
    setPropertyNodeTags(e, t) {
      return V("setPropertyNodeTags", k(e), t);
    },
    addPropertyValueChoices(e, t) {
      return V("addPropertyValueChoices", k(e), t.map(k));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return he("macro-render", e);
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
      const r = k(e), i = yn(t), c = hn(n);
      return y((l) => l.insertBatchBlock(r, i, c));
    },
    prependBlockInPage(e, t, n = {}) {
      const r = k(e), i = ge(t), c = qt(n);
      return y(
        (l) => l.insertPageBlock(r, i, "prepend", c)
      );
    },
    appendBlockInPage(e, t, n = {}) {
      const r = k(e), i = ge(t), c = qt(n);
      return y(
        (l) => l.insertPageBlock(r, i, "append", c)
      );
    },
    patchBlockProperties(e, t) {
      const n = k(e), r = Re(t, !0);
      return y((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const n = k(e), r = Re(t);
      return y((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    createBlock(e, t, n = {}) {
      const r = k(e), i = ge(t), c = I(n);
      (!c || typeof c != "object" || Array.isArray(c)) && o("Invalid_request");
      const { properties: l = {}, ...v } = c, D = Re(l), j = ot(v);
      return y(
        (A) => A.createBlockWithProperties(r, i, j, D)
      );
    },
    getCurrentPageBlocksTree() {
      return y((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return y((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const n = k(e), r = gn(t);
      return y((i) => i.getBlockProperty(n, r));
    },
    getPageProperties(e) {
      const t = k(e);
      return y((n) => n.getPageProperties(t));
    },
    getTodayPage() {
      return y((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && o("Unsupported"), y((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = k(e);
      return y((n) => n.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = k(e);
      return y((n) => n.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = k(e);
      return y((n) => n.removeBlock(t));
    },
    moveBlock(e, t, n = {}) {
      const r = k(e), i = k(t), c = I(n);
      return (!c || typeof c != "object" || Array.isArray(c) || Object.entries(c).some(
        ([l, v]) => !["before", "children"].includes(l) || typeof v != "boolean"
      ) || c.before && c.children) && o("Invalid_request"), y((l) => l.moveBlock(r, i, c));
    },
    createPage(e, t, n = {}) {
      const r = ge(e), i = I(n);
      if (r.trim() || o("Invalid_request"), t !== void 0) {
        const c = I(t);
        (!c || typeof c != "object" || Array.isArray(c)) && o("Invalid_request"), Object.keys(c).length && o("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const [c, l] of Object.entries(i))
        c === "customUUID" ? (typeof l != "string" && o("Invalid_request"), ot({ customUUID: l })) : c === "redirect" ? l !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(c) ? o("Unsupported") : o("Invalid_request");
      return y((c) => c.createPage(r, i));
    },
    renamePage(e, t) {
      const n = k(e), r = ge(t);
      return r.trim() || o("Invalid_request"), y((i) => i.renamePage(n, r));
    },
    deletePage(e) {
      const t = k(e);
      return y((n) => n.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = k(e);
      return y((n) => n.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = k(e);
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
      const n = Pt(t), r = k(e);
      return y(
        (i) => n ? i.getBlockTree(r) : i.getBlock(r)
      );
    },
    getPage(e, t) {
      Pt(t) && o("Unsupported");
      const n = k(e);
      return y((r) => r.getPage(n));
    },
    getBlockProperties(e) {
      const t = k(e);
      return y((n) => n.getBlockProperties(t));
    },
    insertBlock(e, t, n) {
      const r = k(e), i = ge(t), c = ot(n);
      return y((l) => l.insertBlock(r, i, c));
    },
    updateBlock(e, t, n = {}) {
      const r = k(e), i = ge(t), c = I(n);
      (!c || typeof c != "object" || Array.isArray(c)) && o("Invalid_request");
      for (const v of Object.keys(c))
        v === "schema" && o("Unsupported"), v !== "properties" && o("Invalid_request");
      const l = "properties" in c ? c.properties : {};
      (!l || typeof l != "object" || Array.isArray(l)) && o("Invalid_request"), Object.keys(l).length > 32 && o("Resource_limit");
      for (const [v, D] of Object.entries(l))
        Te(v), D !== null && !["string", "number", "boolean"].includes(typeof D) && o("Unsupported");
      return y(
        (v) => v.updateBlock(
          r,
          i,
          l
        )
      );
    },
    upsertBlockProperty(e, t, n, r) {
      const i = k(e), c = Te(t), l = I(n);
      if (l === null && o("Invalid_request"), Array.isArray(l) || r?.reset || r?.entityId) {
        const v = I(r ?? {});
        for (const [D, j] of Object.entries(v))
          (!["reset", "entityId"].includes(D) || typeof j != "boolean") && o("Invalid_request");
        return V(
          "assignProperty",
          i,
          c,
          Array.isArray(l) ? l : [l],
          v.reset ?? !1,
          v.entityId ?? !1
        );
      }
      return typeof l != "string" && typeof l != "number" && typeof l != "boolean" && o("Unsupported"), pn(r, ["reset", "entityId"], !0), y((v) => v.upsertBlockProperty(i, c, l));
    },
    removeBlockProperty(e, t) {
      const n = k(e), r = Te(t);
      return y((i) => i.removeBlockProperty(n, r));
    },
    getPageLinkedReferences(e) {
      const t = k(e);
      return y((n) => n.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return ze("block-context-menu", e, t);
    }
  }),
  DB: te({
    onChanged: Et,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), Et(({ blocks: n, txData: r, txMeta: i }) => {
        const c = n.find((l) => l.uuid === e);
        if (c) return t(c, r, i);
      });
    },
    q: St,
    datascriptQuery: St,
    querySimple: Pn
  }),
  state: jn,
  ui: p,
  useSettingsSchema(e) {
    if (!Se) return Promise.reject(new le("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((n) => {
      const r = I(n);
      return (!r || typeof r != "object" || Array.isArray(r) || typeof r.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !["boolean", "number", "string", "enum"].includes(String(r.type))) && o("Invalid_request"), r.type === "enum" && !Array.isArray(r.choices) && o("Invalid_request"), r;
    });
    return y((n) => n.useSettingsSchema(t));
  },
  Settings: te({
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
  Network: te({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = Ot(e);
      return Bn(await y((n) => n.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const n = Ot(e), r = Rn(t);
      await Dn();
      const i = I(await y((l) => l.networkFetchStream(n)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && o("Invalid_request");
      const c = i.streamId;
      return Ue.set(c, r), te({
        streamId: c,
        async cancel() {
          Ue.delete(c), await y((l) => l.networkCancelStream(c));
        }
      });
    }
  }),
  UI: te({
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
      const i = await y((l) => l.showToast(e, r)), c = I(i);
      return typeof c.key == "string" ? c.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return st("panel", e, t);
    },
    async setTree(e, t) {
      const n = it(e);
      await bt(n, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && o("Invalid_request"), st("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && o("Invalid_request"), st("popup", e, t);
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
      const n = it(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await y((r) => r.exportSurfacePng(n, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const n = it(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await y((r) => r.exportSurfaceSvg(n, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return he("key", e);
    }
  }),
  App: te({
    navigate(e) {
      return y((t) => t.navigate(xt(e)));
    },
    openInSidebar(e) {
      return y((t) => t.openInSidebar(xt(e)));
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
      return ze("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return ze("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return ze("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return he("settings", e);
    },
    onThemeModeChanged(e) {
      return he("theme", e);
    },
    onGraphChanged(e) {
      return he("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return he("link-hover", e);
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
  Commands: te({
    registerEditorCommand(e, t) {
      if (!Se) return Promise.reject(new le("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const n = I(e);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((i) => {
        const c = i.codePointAt(0);
        return c < 32 || c >= 127 && c <= 159;
      })) && o("Invalid_request"), (ee(n.key) > 64 || ee(n.label) > 128) && o("Resource_limit");
      const r = { key: n.key, label: n.label };
      return y(
        (i) => i.registerEditorCommand(
          r,
          (c) => Le(c, async () => {
            const l = await t();
            return I(l), l;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: E });
Object.defineProperty(globalThis, "console", {
  value: te({
    log: (...e) => be("info", e),
    info: (...e) => be("info", e),
    warn: (...e) => be("warn", e),
    error: (...e) => be("error", e),
    debug: (...e) => be("debug", e)
  })
});
async function Vt() {
  for (; ; ) {
    for (; xe.size; ) await Promise.allSettled([...xe]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), xe.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function Le(e, t) {
  qe && o("Invalid_request"), qe = e;
  try {
    const n = await t();
    return gt && (gt = !1, Wt()), await Vt(), n;
  } finally {
    try {
      for (; Ne.length; ) {
        const n = Ne.shift();
        await y((r) => r.log(n.level, n.text));
      }
      if (Pe) {
        const n = Pe;
        Pe = 0, await y(
          (r) => r.log("warn", `${n} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      Ne.length = 0, ut = 0, Pe = 0, qe = null;
    }
  }
}
async function ir(e) {
  if (Se && o("Invalid_request"), ct) return [];
  Se = !0;
  try {
    return await Le(e, async () => {
      Oe = bn(await y((n) => n.getPluginInfo())), ct = !0;
      const t = [];
      for (const n of lt.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const r = n.callback?.(Oe);
            return n.resolve(), r;
          }).then(
            () => n.resolve(),
            (r) => {
              throw n.reject(r), r;
            }
          )
        );
      return await Promise.all(t), await Vt(), [];
    });
  } catch (t) {
    for (const n of lt.splice(0))
      n.reject(t);
    throw t;
  } finally {
    Se = !1;
  }
}
const Ce = 96, me = 180, Ln = 24, Hn = 360, $n = 64, zn = 24, Wn = 240, Vn = 640, Fn = 320, jt = 240, Gn = 1120, Xn = 680, Yn = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/, Zn = "#33415566", Ve = "#7dd3fc", Kn = "#22d3ee", Mt = "#c4b5fd", Tt = "#fbbf24", Bt = "#f472b6", Fe = "#e2e8f0", Ge = "#94a3b8", Xe = "#020617", at = "#0f172acc", Rt = "#33415580", Nt = "#f8fafced", Je = "#cbd5e1", Qn = "#0f172a", Dt = "#64748b", Jn = "#e2e8f0";
function Ae(e) {
  return typeof e == "string" ? e : "";
}
function Ut(e, t = 28) {
  const n = Array.from(e);
  return n.length > t ? `${n.slice(0, t - 1).join("")}…` : e;
}
function er(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n += 1)
    t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
  return t >>> 0;
}
function tr(e) {
  let t = e || 1;
  return () => (t = Math.imul(t ^ t >>> 15, t | 1), t ^= t + Math.imul(t ^ t >>> 7, t | 61), ((t ^ t >>> 14) >>> 0) / 4294967296);
}
function Ft(e, t) {
  return e < t ? `${e}->${t}` : `${t}->${e}`;
}
function nr(e, t, n, r) {
  const i = e.length, c = tr(er(e.join("|"))), l = /* @__PURE__ */ new Map();
  e.forEach((q, Q) => l.set(q, Q));
  const v = [...e].sort((q, Q) => (t[Q] ?? 0) - (t[q] ?? 0) || q.localeCompare(Q)), D = r && l.has(r) ? r : "", j = Math.max(2, Math.min(10, Math.round(Math.sqrt(Math.max(1, i))))), A = v.filter((q) => q !== D).slice(0, j), Y = new Set(A), P = /* @__PURE__ */ new Map();
  A.forEach((q, Q) => {
    P.set(q, Math.PI * 2 * Q / Math.max(1, A.length) - Math.PI / 2);
  });
  const M = /* @__PURE__ */ new Map();
  for (const q of n)
    M.has(q.source) || M.set(q.source, []), M.has(q.target) || M.set(q.target, []), M.get(q.source).push(q.target), M.get(q.target).push(q.source);
  const z = 150 + Math.sqrt(i) * 10, G = 285 + Math.sqrt(i) * 15;
  return e.map((q, Q) => {
    let Z = 0, ue = 0;
    if (q !== D)
      if (Y.has(q)) {
        const X = P.get(q) ?? 0;
        Z = Math.cos(X) * z, ue = Math.sin(X) * z;
      } else {
        const X = M.get(q) ?? [];
        let ae = "", ne = -1;
        for (const pe of X) {
          const re = t[pe] ?? 0;
          P.has(pe) && re > ne && (ae = pe, ne = re);
        }
        const w = ae ? P.get(ae) ?? 0 : Math.PI * 2 * (Q * 0.61803398875 % 1), S = (c() - 0.5) * (ae ? 0.42 : 0.18), T = (c() - 0.5) * 72, N = Math.min(46, Math.sqrt(Math.max(0, t[q] ?? 0)) * 9), U = G + T - N, ye = w + S;
        Z = Math.cos(ye) * U, ue = Math.sin(ye) * U;
      }
    return {
      id: q,
      title: q,
      degree: t[q] ?? 0,
      x: Z,
      y: ue,
      radius: 5 + Math.min(10, Math.sqrt(t[q] ?? 0) * 2.2)
    };
  });
}
function Ye(e, t, n) {
  return p.button({ label: e, variant: t ? "primary" : "outline", onPress: n });
}
function Lt(e) {
  return p.row({
    gap: 2,
    padding: 2,
    cross: "center",
    background: Jn,
    borderColor: Je,
    borderWidth: 1,
    cornerRadius: 10
  }, e);
}
function rr() {
  return p.row({ width: 1, height: 22, background: Je }, []);
}
function or(e, t, n, r, i, c, l, v = 0, D) {
  const j = {}, A = {}, Y = /* @__PURE__ */ new Map();
  for (const [w, S, T, N] of e) {
    if (!S || !N || S === N) continue;
    j[S] = w || S, j[N] = T || N;
    const U = Ft(S, N);
    Y.has(U) || (Y.set(U, { id: U, source: S, target: N }), A[S] = (A[S] ?? 0) + 1, A[N] = (A[N] ?? 0) + 1);
  }
  if (t && !j[t] && (j[t] = n, A[t] = A[t] ?? 0), l)
    for (const [w, S] of l) A[w] = S;
  const P = [...Y.values()], M = /* @__PURE__ */ new Map();
  for (const w of P)
    M.has(w.source) || M.set(w.source, []), M.has(w.target) || M.set(w.target, []), M.get(w.source).push(w.target), M.get(w.target).push(w.source);
  let z = /* @__PURE__ */ new Set();
  const G = /* @__PURE__ */ new Map();
  if (r === "local") {
    z.add(t), G.set(t, 0);
    let w = [t];
    for (let S = 0; S < i; S += 1) {
      const T = [];
      for (const N of w)
        for (const U of M.get(N) ?? [])
          z.has(U) || (z.add(U), G.set(U, S + 1), T.push(U));
      w = T;
    }
  } else
    for (const w of Object.keys(j)) z.add(w);
  const q = c.trim().toLowerCase();
  if (q) {
    const w = /* @__PURE__ */ new Set();
    for (const S of z)
      if ((j[S] ?? "").toLowerCase().includes(q)) {
        w.add(S);
        for (const T of M.get(S) ?? []) w.add(T);
      }
    z = w;
  }
  const Q = z.size;
  let Z = D ? [...z].filter((w) => D.has(w)) : [...z];
  if (!D && Z.length > Ce) {
    const w = (S, T) => S === t ? -1 : T === t ? 1 : (A[T] ?? 0) - (A[S] ?? 0) || (j[S] ?? "").localeCompare(j[T] ?? "");
    if (r === "local" && i === 2) {
      const S = Z.filter((re) => G.get(re) === 2).sort(w).slice(0, zn), T = new Set(S), N = /* @__PURE__ */ new Set();
      for (const re of S) {
        const we = (M.get(re) ?? []).filter((Ee) => G.get(Ee) === 1 && z.has(Ee)).sort(w)[0];
        we && N.add(we);
      }
      const U = [...N].sort(w), ye = Ce - S.length - U.length, pe = Z.filter((re) => !T.has(re) && !N.has(re)).sort(w).slice(0, Math.max(0, ye));
      Z = [...U, ...pe, ...S];
    } else
      Z = Z.sort(w).slice(0, Ce);
  }
  const ue = new Set(Z);
  let X = P.filter((w) => ue.has(w.source) && ue.has(w.target));
  const ae = X.length;
  if (X.length > me) {
    const w = /* @__PURE__ */ new Set();
    if (r === "local" && i === 2)
      for (const T of Z) {
        if (G.get(T) !== 2) continue;
        const N = X.find((U) => U.source === T && G.get(U.target) === 1 || U.target === T && G.get(U.source) === 1);
        N && w.add(N.id);
      }
    const S = /* @__PURE__ */ new Map();
    X.forEach((T, N) => {
      S.set(T.id, (A[T.source] ?? 0) + (A[T.target] ?? 0) - N * 1e-4);
    }), X.sort((T, N) => Number(w.has(N.id)) - Number(w.has(T.id)) || (S.get(N.id) ?? 0) - (S.get(T.id) ?? 0)), X = X.slice(0, me);
  }
  const ne = nr(Z, A, X, t);
  for (const w of ne)
    w.title = j[w.id] ?? w.id, w.distance = G.get(w.id);
  return {
    nodes: ne,
    edges: X,
    centerId: t,
    totalNodes: Math.max(Q, v),
    totalEdges: ae,
    truncated: Q > ne.length || ae > X.length,
    mode: r,
    depth: i,
    query: c
  };
}
E.ready(async () => {
  const e = E.state(null), t = E.state(!1), n = E.state(""), r = E.state("local"), i = E.state(1), c = E.state(""), l = E.state(!1);
  let v = !1;
  const D = E.state(null), j = E.state(null), A = E.state(1), Y = E.state(0), P = { offsetX: 180, offsetY: 80, scale: 1 }, M = { width: Gn, height: Xn };
  let z = !1, G = null, q = null;
  async function Q() {
    try {
      const s = await E.App.getHostInfo(), a = s?.viewport;
      typeof a?.width == "number" && a.width > 0 && (M.width = a.width), typeof a?.height == "number" && a.height > 0 && (M.height = a.height), z = s?.features?.canvasZoom === !0;
    } catch {
    }
  }
  function Z(s, a = "") {
    return `[:find (sample ${s} ?edge)
      :with ?b
      :where
      [?b :block/page ?sp]
      [?b :block/refs ?tp]
      [?tp :block/name ?tn]
      ${a}
      [(tuple ?sp ?tp) ?edge]]`;
  }
  function ue(s) {
    let a = "";
    for (const u of s)
      u === "\\" || u === '"' ? a += `\\${u}` : u === `
` ? a += "\\n" : u === "\r" ? a += "\\r" : u === "	" ? a += "\\t" : a += u;
    return `"${a}"`;
  }
  function X(s) {
    let a = [""];
    for (const u of s) {
      const f = u.toLowerCase(), d = u.toUpperCase();
      u.codePointAt(0) > 127 && f !== d && a.length * 2 <= 16 ? a = [
        ...a.map((h) => h + f),
        ...a.map((h) => h + d)
      ] : a = a.map((h) => h + f);
    }
    return [...new Set(a)];
  }
  function ae(s) {
    const a = s.trim().toLowerCase();
    return a ? `[?sp :block/title ?stitle]
      [?tp :block/title ?ttitle]
      [(clojure.string/lower-case ?stitle) ?slow]
      [(clojure.string/lower-case ?ttitle) ?tlow]
      (or-join [?slow ?tlow]
        ${X(a).flatMap((d) => {
      const g = ue(d);
      return [
        `[(clojure.string/includes? ?slow ${g})]`,
        `[(clojure.string/includes? ?tlow ${g})]`
      ];
    }).join(`
        `)})` : "";
  }
  const ne = 160, w = 4, S = 2;
  function T(s, a) {
    return s < a ? `${s}->${a}` : `${a}->${s}`;
  }
  function N(s, a) {
    return s[0] - a[0] || s[1] - a[1];
  }
  function U(s) {
    return typeof s == "string" ? s : s && typeof s == "object" && typeof s.uuid == "string" ? s.uuid : "";
  }
  function ye(s, a) {
    if (typeof s == "number" && Number.isFinite(s)) {
      a.push(s);
      return;
    }
    if (Array.isArray(s))
      for (const u of s) ye(u, a);
  }
  async function pe(s) {
    if (!Yn.test(s)) return null;
    const a = await E.DB.datascriptQuery(`[:find ?page
      :where
      [?page :block/uuid #uuid "${s}"]]`), u = [];
    return ye(a, u), u[0] ?? null;
  }
  function re(s, a, u = ne, f) {
    const d = s === "outgoing" ? "?sp" : "?tp", g = s === "outgoing" ? `[?b :block/page ?sp]
        [?b :block/refs ?tp]` : `[?b :block/refs ?tp]
        [?b :block/page ?sp]`, h = a ? `[(tuple ${a[0]} ${a[1]}) ?floor]
        [(> ?edge ?floor)]` : "", b = f !== void 0 && Number.isFinite(f) ? `[(not= ?sp ${Math.trunc(f)})]
        [(not= ?tp ${Math.trunc(f)})]` : "";
    return `[:find (min ${u} ?edge)
      :with ?b
      :in $ [${d} ...]
      :where
      ${g}
      [?tp :block/name ?tn]
      [(tuple ?sp ?tp) ?edge]
      ${b}
      ${h}]`;
  }
  function we(s, a) {
    if (Array.isArray(s)) {
      if (s.length === 2 && typeof s[0] == "number" && typeof s[1] == "number") {
        a.push([s[0], s[1]]);
        return;
      }
      for (const u of s) we(u, a);
    }
  }
  function Ee(s) {
    const a = [];
    we(s, a);
    const u = /* @__PURE__ */ new Set(), f = [];
    for (const [d, g] of a) {
      if (d === g) continue;
      const h = T(d, g);
      u.has(h) || (u.add(h), f.push([d, g]));
    }
    return f;
  }
  async function Gt(s) {
    return Ee(await E.DB.datascriptQuery(s));
  }
  function Xt(s, a) {
    const u = /* @__PURE__ */ new Set(), f = [], d = Math.max(s.length, a.length);
    for (let g = 0; g < d; g += 1)
      for (const h of [s[g], a[g]]) {
        if (!h) continue;
        const b = T(h[0], h[1]);
        u.has(b) || (u.add(b), f.push(h));
      }
    return f;
  }
  async function mt(s, a, u, f = ne, d) {
    const g = [...new Set(s.filter((B) => Number.isFinite(B)))];
    if (!g.length) return { pairs: [], rawCount: 0 };
    const h = re(a, u, f, d), b = [];
    if (we(await E.DB.datascriptQuery(h, g), b), !b.length) return { pairs: [], rawCount: 0 };
    const x = [...b].sort(N);
    return {
      pairs: Ee(b),
      rawCount: b.length,
      after: x[x.length - 1]
    };
  }
  async function je(s, a, u = [], f = me, d = ne, g) {
    const h = [...new Set(s.filter(($) => Number.isFinite($)))];
    if (!h.length) return [];
    const b = new Set(h), x = new Set((u.length ? u : h).filter(($) => Number.isFinite($))), R = Math.max(f, Math.min(960, f * (a === "both" ? S : w)));
    let _ = [], C = [], J, oe, ie = !1, ce = a === "both", se = [];
    const L = ([$, ke]) => {
      const m = x.has($), W = x.has(ke);
      return a === "both" ? b.has($) && b.has(ke) : a === "outside" ? m !== W : !0;
    };
    let K = 0;
    for (; (!ie || !ce) && se.length < R && K < f; ) {
      if (!ie) {
        const $ = await mt(h, "outgoing", J, d, g);
        _ = He(_, $.pairs), J = $.after, ie = $.rawCount < d;
      }
      if (!ce) {
        const $ = await mt(h, "incoming", oe, d, g);
        C = He(C, $.pairs), oe = $.after, ce = $.rawCount < d;
      }
      se = Xt(_, C), K = se.reduce(($, ke) => $ + (L(ke) ? 1 : 0), 0);
    }
    return se.filter(L).slice(0, f);
  }
  function He(...s) {
    const a = /* @__PURE__ */ new Set(), u = [];
    for (const f of s)
      for (const d of f) {
        const g = T(d[0], d[1]);
        a.has(g) || (a.add(g), u.push(d));
      }
    return u;
  }
  const Yt = `[:find ?title ?uuid ?page
    :in $ [?page ...]
    :where
    [?page :block/title ?title]
    [?page :block/uuid ?uuid]]`;
  function wt(s, a) {
    if (Array.isArray(s)) {
      if (s.length >= 3 && typeof s[0] == "string" && typeof s[2] == "number" && U(s[1])) {
        a.push([s[0], s[1], s[2]]);
        return;
      }
      for (const u of s) wt(u, a);
    }
  }
  async function Zt(s, a) {
    const u = /* @__PURE__ */ new Map(), f = [...new Set(s.filter((g) => Number.isFinite(g)))], d = [];
    for (const g of f) {
      const h = a?.get(g);
      h ? u.set(g, h) : d.push(g);
    }
    for (let g = 0; g < d.length; g += jt) {
      const h = d.slice(g, g + jt), b = [];
      wt(await E.DB.datascriptQuery(Yt, h), b);
      for (const [x, B, R] of b) {
        const _ = U(B), C = { title: x || _ || String(R), uuid: _ };
        u.set(R, C), a?.set(R, C);
      }
    }
    return u;
  }
  async function ve(s, a = [], u) {
    const f = new Set(a);
    for (const [h, b] of s)
      f.add(h), f.add(b);
    const d = await Zt([...f], u), g = /* @__PURE__ */ new Map();
    for (const [h, b] of d)
      b.uuid && g.set(b.uuid, h);
    return {
      rows: s.map(([h, b]) => {
        const x = d.get(h), B = d.get(b);
        return [
          x?.title || String(h),
          x?.uuid || "",
          B?.title || String(b),
          B?.uuid || ""
        ];
      }),
      pages: d,
      entitiesByUuid: g
    };
  }
  async function Kt(s, a = [], u) {
    return (await ve(s, a, u)).rows;
  }
  function et(...s) {
    const a = /* @__PURE__ */ new Set(), u = [];
    for (const f of s)
      for (const d of f) {
        const g = Ft(d[1], d[3]);
        a.has(g) || (a.add(g), u.push(d));
      }
    return u;
  }
  function Qt(s, a) {
    const u = /* @__PURE__ */ new Map();
    for (const f of s)
      f[1] === a && f[3] !== a ? u.set(f[3], f[2] || f[3]) : f[3] === a && f[1] !== a && u.set(f[1], f[0] || f[1]);
    return [...u.entries()].map(([f, d]) => ({ id: f, title: d })).sort((f, d) => f.title.localeCompare(d.title) || f.id.localeCompare(d.id));
  }
  function Jt(s, a = []) {
    const u = new Set(a);
    for (const [f, d] of s)
      u.add(f), u.add(d);
    return [...u];
  }
  let fe = null;
  async function en(s, a, u, f) {
    if (fe?.centerId === s && fe.centerEntity === a && fe.scanLimit >= u) {
      for (const [b, x] of fe.pages) f.set(b, x);
      return fe;
    }
    const d = await je([a], "either", [], u), g = await ve(d, [a], f), h = {
      centerId: s,
      centerEntity: a,
      scanLimit: u,
      rows: g.rows,
      pages: g.pages,
      direct: Qt(g.rows, s),
      entityIds: Jt(d, [a])
    };
    return fe = h, h;
  }
  async function tn(s, a, u) {
    const f = /* @__PURE__ */ new Map(), d = await en(s, u, a === 1 ? Wn : Vn, f), g = d.rows, h = new Map(d.pages), b = /* @__PURE__ */ new Map(), x = (L) => {
      for (const [K, $] of L)
        h.set(K, $), $.uuid && b.set($.uuid, K);
    };
    x(d.pages);
    const B = (L) => ({ rows: L, pages: h, entitiesByUuid: b });
    if (!g.length) return B(g);
    const R = d.entityIds, _ = new Set(R), C = R.filter((L) => L !== u);
    if (a === 1) {
      const L = await je(C.slice(0, Ce), "both"), K = await ve(L, [], f);
      return x(K.pages), B(et(g, K.rows));
    }
    const J = await je(C, "either", [], Hn, ne, u), oe = J.filter(([L, K]) => _.has(L) && _.has(K)).slice(0, me), ie = J.filter(([L, K]) => _.has(L) !== _.has(K)).slice(0, me), ce = await ve(oe, [], f), se = await ve(ie, [], f);
    return x(ce.pages), x(se.pages), B(et(g, ce.rows, se.rows));
  }
  function nn(s, a) {
    const u = new Set(a), f = [], d = [];
    for (const g of s) {
      const h = u.has(g[0]), b = u.has(g[1]);
      h && b ? f.push(g) : (h || b) && d.push(g);
    }
    return He(f, d).slice(0, me);
  }
  async function rn(s, a) {
    const u = await Gt(Z(Fn, ae(a))), f = /* @__PURE__ */ new Map();
    for (const [R, _] of u)
      f.set(R, (f.get(R) ?? 0) + 1), f.set(_, (f.get(_) ?? 0) + 1);
    const d = [...f.entries()].sort((R, _) => _[1] - R[1] || R[0] - _[0]).slice(0, Ce).map(([R]) => R);
    s !== null && !d.includes(s) && (d.length >= Ce ? d[d.length - 1] = s : d.push(s));
    const g = nn(u, d), h = a.trim() ? await je(d, "both") : [], b = He(h, g).slice(0, me), x = await ve(b, d), B = /* @__PURE__ */ new Map();
    for (const [R, _] of f) {
      const C = x.pages.get(R)?.uuid;
      C && B.set(C, _);
    }
    return { rows: x.rows, degrees: B, scannedNodes: f.size };
  }
  async function de() {
    if (!t.value) {
      t.value = !0, n.value = "";
      try {
        let s = await E.Editor.getCurrentPage();
        const a = s?.page?.id;
        a != null && (s = await E.Editor.getPage(a));
        const u = Ae(s?.uuid) || Ae(s?.name) || Ae(s?.title), f = Ae(s?.title) || Ae(s?.originalName) || Ae(s?.name) || "Current page", d = await pe(u), g = r.value === "global" ? await rn(d, c.value) : null, h = !g && d !== null ? await tn(u, i.value, d) : null;
        let b = g ? g.rows : h?.rows ?? [];
        const x = u || b[0]?.[1] || "", B = (_, C) => or(_, x, f, r.value, i.value, c.value, g?.degrees, g?.scannedNodes ?? 0, C);
        let R = B(b);
        if (h && i.value === 2) {
          const _ = R.nodes.filter((C) => C.distance === 2).map((C) => h.entitiesByUuid.get(C.id)).filter((C) => typeof C == "number");
          if (_.length) {
            const C = await je(_, "both", [], $n), J = await Kt(C, [], new Map(h.pages)), oe = et(b, J);
            oe.length !== b.length && (b = oe, R = B(b, new Set(R.nodes.map((ie) => ie.id))));
          }
        }
        e.value = R, j.value = x || null, await Q(), vt(!1);
      } catch (s) {
        n.value = s instanceof Error ? s.message : String(s);
      } finally {
        t.value = !1;
      }
    }
  }
  function vt(s = !0) {
    const a = e.value;
    if (!a || a.nodes.length === 0) return;
    let u = 1 / 0, f = -1 / 0, d = 1 / 0, g = -1 / 0;
    for (const B of a.nodes)
      u = Math.min(u, B.x), f = Math.max(f, B.x), d = Math.min(d, B.y), g = Math.max(g, B.y);
    const h = Math.max(120, f - u + 260), b = Math.max(120, g - d + 200), x = Math.max(0.25, Math.min(1.8, Math.min(M.width / h, M.height / b)));
    P.scale = x, P.offsetX = 70 + (M.width - h * x) / 2 - u * x, P.offsetY = 70 + (M.height - b * x) / 2 - d * x, A.value = P.scale >= 1.15 ? 2 : P.scale >= 0.7 ? 1 : 0, s && (Y.value += 1);
  }
  function on(s, a) {
    const u = e.value;
    if (!u) return null;
    let f = null, d = 1 / 0;
    for (const g of u.nodes) {
      const h = Math.hypot(g.x - s, g.y - a), b = Math.max(12, g.radius + 5);
      h <= b && h < d && (f = g, d = h);
    }
    return f;
  }
  function sn(s) {
    const a = s;
    if (!a || typeof a.x != "number" || typeof a.y != "number") return;
    const u = on(a.x, a.y);
    if (a.type === "down") {
      G = { x: a.x, y: a.y, id: u?.id ?? null };
      return;
    }
    if (a.type === "move") {
      const f = u?.id ?? null;
      D.value !== f && (D.value = f);
      return;
    }
    if (a.type === "up" && G) {
      const f = Math.hypot(a.x - G.x, a.y - G.y), d = u?.id ?? null, g = G.id;
      if (G = null, f < 7 && d && d === g) {
        j.value = d;
        const h = Date.now();
        q?.id === d && h - q.at < 450 ? (q = null, E.UI.setPopupVisible("main", !1).then(
          () => E.App.navigate({ kind: "page", uuid: d })
        )) : q = { id: d, at: h };
      }
    }
  }
  function an(s) {
    const a = s;
    if (!a || typeof a.deltaY != "number") return;
    const u = P.scale, f = Math.abs(a.deltaY), d = f >= 20 ? f / 100 : f, g = Math.min(2, d) * Math.sign(a.deltaY), h = Math.min(3.2, Math.max(0.25, u * Math.exp(g * 0.18)));
    if (Math.abs(h - u) < 1e-4) return;
    const b = typeof a.x == "number" ? a.x : 0, x = typeof a.y == "number" ? a.y : 0, B = P.offsetX + b * u, R = P.offsetY + x * u;
    P.scale = h, P.offsetX = B - b * h, P.offsetY = R - x * h;
    const _ = h >= 1.15 ? 2 : h >= 0.7 ? 1 : 0;
    A.value !== _ ? A.value = _ : Y.value += 1;
  }
  await E.UI.popup({ key: "main", title: "Graph View", width: 1, height: 1, chrome: "frameless" }, () => {
    if (Y.value, !v) return p.column({ background: Xe, heightViewport: 1 }, []);
    const s = e.value;
    if (!s && t.value)
      return p.overlay([
        p.column({ background: Xe, heightViewport: 1 }, []),
        p.align({ alignment: "center", child: p.column({ gap: 8, padding: 18, width: 300, cross: "center", background: at, borderColor: Rt, borderWidth: 1, cornerRadius: 16, shadow: !0 }, [
          p.text({ content: "Scanning relationships…", size: 15, weight: 700, color: Fe, align: "center" }),
          p.text({ content: "Large graphs open progressively.", size: 12, color: Ge, align: "center", lineHeight: 16 })
        ]) })
      ]);
    const a = [], u = /* @__PURE__ */ new Map();
    if (s) {
      for (const m of s.edges)
        u.has(m.source) || u.set(m.source, /* @__PURE__ */ new Set()), u.has(m.target) || u.set(m.target, /* @__PURE__ */ new Set()), u.get(m.source).add(m.target), u.get(m.target).add(m.source);
      const _ = new Map(s.nodes.map((m) => [m.id, m])), C = [], J = [];
      let oe = 0;
      const ie = (m, W, F, _e) => {
        m.length && (a.push(p.path({
          key: `${_e}-batch-${oe}`,
          x: 0,
          y: 0,
          commands: [...m],
          stroke: W,
          strokeWidth: F
        })), m.length = 0, oe += 1);
      }, ce = () => ie(C, Zn, 1, "edge"), se = () => ie(J, Ve, 2, "active-edge"), L = D.value, K = L ? u.get(L) ?? /* @__PURE__ */ new Set() : /* @__PURE__ */ new Set(), $ = new Set([...s.nodes].sort((m, W) => W.degree - m.degree || m.title.localeCompare(W.title)).slice(0, A.value >= 2 ? 18 : 10).map((m) => m.id));
      for (const m of s.edges) {
        const W = _.get(m.source), F = _.get(m.target);
        if (!W || !F) continue;
        L !== null && (m.source === L || m.target === L) ? (J.push(
          { type: "move", x: W.x, y: W.y },
          { type: "line", x: F.x, y: F.y }
        ), J.length >= 240 && se()) : (C.push(
          { type: "move", x: W.x, y: W.y },
          { type: "line", x: F.x, y: F.y }
        ), C.length >= 240 && ce());
      }
      ce(), se();
      const ke = K.size <= Ln;
      for (const m of s.nodes) {
        const W = m.id === s.centerId, F = m.id === L || m.id === j.value, _e = L !== null && K.has(m.id), kt = L !== null && !F && !_e, nt = $.has(m.id), cn = W || F || _e && ke || nt, rt = W ? Tt : F ? Ve : _e ? Mt : nt ? Bt : Kn, ln = kt ? "#64748b" : Fe, $e = Math.max(3, Math.round(m.radius * 2));
        if (W || F || nt) {
          const Ie = $e + (F ? 12 : 8);
          a.push(p.positioned({
            key: `halo-${m.id}`,
            x: m.x - Ie / 2,
            y: m.y - Ie / 2,
            child: p.circle({ diameter: Ie, fill: `${rt}22`, stroke: `${rt}44`, strokeWidth: 1 })
          }));
        }
        if (a.push(p.positioned({
          key: `node-${m.id}`,
          x: m.x - $e / 2,
          y: m.y - $e / 2,
          child: p.circle({
            diameter: $e,
            fill: kt ? "#475569" : rt,
            stroke: F ? "#f8fafc" : "#020617",
            strokeWidth: F ? 2 : 1
          })
        })), cn) {
          const Ie = Ut(m.title, 24), _t = Math.max(34, Array.from(Ie).length * 7 + 14), It = s.nodes.find((fn) => fn.id === s.centerId), un = It ? m.x > It.x : !1;
          a.push(p.positioned({
            key: `label-${m.id}`,
            x: W ? m.x - _t / 2 : un ? m.x - m.radius - 10 - _t : m.x + m.radius + 10,
            y: W ? m.y + m.radius + 10 : m.y - 11,
            child: p.row({
              paddingHorizontal: 7,
              paddingVertical: 3,
              background: F ? "#0f172af2" : "#020617cc",
              borderColor: F ? `${Ve}88` : "#33415555",
              borderWidth: 1,
              cornerRadius: 8
            }, [p.text({ content: Ie, size: W ? 13 : 11, weight: W || F ? 700 : 500, color: ln, lineHeight: 15 })])
          }));
        }
      }
    }
    const f = s?.nodes.find((_) => _.id === j.value) ?? null, d = f ? u.get(f.id)?.size ?? 0 : 0, g = n.value || (s ? `${s.nodes.length} shown · ${s.edges.length} links · ${s.totalNodes} connected pages scanned${s.truncated ? " · ranked cap" : ""}` : t.value ? "Scanning graph relationships…" : "Open from a page to explore its local graph."), h = p.column({
      gap: 8,
      padding: 12,
      width: 360,
      background: Nt,
      borderColor: Je,
      borderWidth: 1,
      cornerRadius: 14,
      shadow: !0
    }, [
      p.column({ gap: 2 }, [
        p.text({ content: "Graph controls", size: 15, weight: 700, color: Qn, lineHeight: 19 }),
        p.text({ content: r.value === "local" ? "Entity neighborhood" : "Ranked graph constellation", size: 11, color: Dt, lineHeight: 14 })
      ]),
      p.row({ gap: 8, cross: "center", flexWrap: !0 }, [
        Lt([
          Ye("Local", r.value === "local", () => {
            r.value !== "local" && (r.value = "local", de());
          }),
          Ye("Global", r.value === "global", () => {
            r.value !== "global" && (r.value = "global", de());
          })
        ]),
        ...r.value === "local" ? [Lt([
          Ye("1 hop", i.value === 1, () => {
            i.value !== 1 && (i.value = 1, de());
          }),
          Ye("2 hops", i.value === 2, () => {
            i.value !== 2 && (i.value = 2, de());
          })
        ])] : []
      ]),
      p.row({ gap: 6, cross: "center" }, [
        p.input({
          value: c.value,
          placeholder: "Filter visible titles…",
          onChange: (_) => {
            c.value = String(_?.value ?? "");
          },
          onSubmit: () => void de()
        }),
        p.button({ label: t.value ? "…" : "Apply", variant: "primary", onPress: () => void de() })
      ]),
      p.row({ gap: 6, cross: "center" }, [
        p.button({ label: "Fit", variant: "outline", onPress: () => void Q().then(() => vt()) })
      ]),
      p.text({ content: g, size: 11, color: n.value ? "#dc2626" : Dt, lineHeight: 15 })
    ]), b = p.row({
      gap: 4,
      padding: 4,
      cross: "center",
      background: Nt,
      borderColor: Je,
      borderWidth: 1,
      cornerRadius: 12,
      shadow: !0
    }, [
      p.button({
        label: l.value ? "Hide graph controls" : "Show graph controls",
        icon: "settings",
        variant: l.value ? "primary" : "outline",
        onPress: () => {
          l.value = !l.value;
        }
      }),
      rr(),
      p.button({
        label: "Close graph view",
        icon: "x",
        variant: "outline",
        onPress: () => void E.UI.setPopupVisible("main", !1)
      })
    ]), x = p.align({
      alignment: "top-trailing",
      child: p.column({ padding: 16, gap: 8, cross: "end" }, l.value ? [b, h] : [b])
    }), B = (_, C) => p.row({ gap: 7, cross: "center" }, [
      p.circle({ diameter: 8, fill: _ }),
      p.text({ content: C, size: 11, color: Ge, lineHeight: 14 })
    ]), R = f ? p.column({
      gap: 8,
      padding: 12,
      width: 292,
      background: at,
      borderColor: `${Ve}66`,
      borderWidth: 1,
      cornerRadius: 14,
      shadow: !0
    }, [
      p.column({ gap: 3 }, [
        p.text({ content: Ut(f.title, 38), size: 15, weight: 700, color: Fe, lineHeight: 19 }),
        p.text({ content: `${f.degree} references · ${d} visible neighbors`, size: 11, color: Ge, lineHeight: 14 })
      ]),
      p.row({ gap: 6, flexWrap: !0 }, [
        p.button({ label: "Open page", variant: "primary", onPress: () => void E.UI.setPopupVisible("main", !1).then(
          () => E.App.navigate({ kind: "page", uuid: f.id })
        ) }),
        p.button({ label: "Clear", variant: "outline", onPress: () => {
          j.value = null;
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
      B(Tt, "Current page"),
      B(Bt, "Highly connected hub"),
      B(Mt, "Neighbor of focus"),
      p.text({ content: "Drag to pan · wheel to zoom · click an entity", size: 10, color: "#64748b", lineHeight: 13 })
    ]);
    return !s || s.nodes.length === 0 ? p.overlay([
      p.column({ background: Xe, heightViewport: 1 }, []),
      x,
      p.align({ alignment: "center", child: p.column({ gap: 8, padding: 18, width: 360, cross: "center", background: at, borderColor: Rt, borderWidth: 1, cornerRadius: 16, shadow: !0 }, [
        p.text({ content: t.value ? "Scanning relationships…" : "No connected entities in this scope", size: 15, weight: 700, color: Fe, align: "center" }),
        p.text({ content: n.value || "Try Global mode, depth 2, or clear the title filter.", size: 12, color: n.value ? "#fca5a5" : Ge, align: "center", lineHeight: 16 })
      ]) })
    ]) : p.overlay([
      p.canvas({
        children: a,
        background: Xe,
        offsetX: P.offsetX,
        offsetY: P.offsetY,
        scale: P.scale,
        panEnabled: !0,
        ...z ? { zoomEnabled: !0 } : { onWheel: an },
        onPointer: sn,
        onViewport: (_) => {
          const C = _;
          if (!C || typeof C.offsetX != "number") return;
          P.offsetX = C.offsetX, P.offsetY = C.offsetY ?? P.offsetY, P.scale = C.scale ?? P.scale;
          const J = P.scale >= 1.15 ? 2 : P.scale >= 0.7 ? 1 : 0;
          A.value !== J && (A.value = J);
        }
      }),
      x,
      p.align({ alignment: "bottom-leading", child: p.column({ padding: 16 }, [R]) })
    ]);
  });
  async function tt() {
    v = !0, await E.UI.setPopupVisible("main", !0), await de();
  }
  await E.App.registerToolbarItem(
    { key: "graph-view", label: "Open graph view", icon: "hierarchy" },
    tt
  ), await E.App.registerShortcut(
    { key: "graph-view-open", label: "Open graph view", binding: "ctrl+alt+g" },
    tt
  ), await E.App.registerCommandPalette(
    { key: "graph-view-palette", label: "Graph View: open graph explorer" },
    tt
  ), E.DB.onChanged(() => {
    fe = null;
  }), E.App.onGraphChanged(() => {
    fe = null, e.value && de();
  });
});
export {
  ir as run
};
