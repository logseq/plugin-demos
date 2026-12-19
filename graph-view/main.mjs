const It = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class ce extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const un = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function o(e) {
  throw new ce(e);
}
function J(e) {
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
    const v = J(u);
    return n += v, (v > 32768 || n > 65536) && o("Resource_limit"), u;
  }
  function c(u, v) {
    if ((++t > 4096 || v > 16 || (n += 16) > 65536) && o("Resource_limit"), u === null) return null;
    if (typeof u == "boolean") return u;
    if (typeof u == "string") return i(u);
    if (typeof u == "number")
      return Number.isFinite(u) || o("Invalid_request"), u;
    (typeof u != "object" || r.has(u)) && o("Invalid_request");
    const D = Array.isArray(u), E = Object.getPrototypeOf(u);
    (D ? E !== Array.prototype : E !== Object.prototype && E !== null) && o("Invalid_request"), r.add(u);
    try {
      const x = Object.getOwnPropertyDescriptors(u);
      if (Reflect.ownKeys(x).some((z) => typeof z != "string") && o("Invalid_request"), D)
        return u.length > 4096 && o("Resource_limit"), Object.keys(x).length !== u.length + 1 && o("Invalid_request"), Array.from({ length: u.length }, (z, R) => {
          const U = x[String(R)];
          return (!U || !("value" in U)) && o("Invalid_request"), c(U.value, v + 1);
        });
      const S = /* @__PURE__ */ Object.create(null);
      for (const z of Object.keys(x)) {
        const R = x[z];
        "value" in R || o("Invalid_request"), R.value !== void 0 && (S[i(z)] = c(R.value, v + 1));
      }
      return S;
    } finally {
      r.delete(u);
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
function At(e) {
  if (e === void 0) return !1;
  const t = I(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function fn(e) {
  typeof e != "string" && o("Invalid_request"), I(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || o("Invalid_request"), t;
}
function ne(e) {
  return new Proxy(Object.freeze(e), {
    get(t, n, r) {
      if (n !== "then")
        return typeof n == "string" && !Object.prototype.hasOwnProperty.call(t, n) && o("Unsupported"), Reflect.get(t, n, r);
    }
  });
}
function Lt(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function rt(e) {
  const t = I(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    ["properties", "schema"].includes(n) && o("Unsupported"), n === "customUUID" ? (typeof r != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      r
    )) && o("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(n) || typeof r != "boolean") && o("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && o("Invalid_request"), t;
}
function Te(e, t = !1) {
  const n = I(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  const r = Object.entries(n);
  r.length > 32 && o("Resource_limit");
  for (const [i, c] of r)
    je(i), c === null ? t || o("Invalid_request") : typeof c != "string" && typeof c != "number" && typeof c != "boolean" && o("Unsupported");
  return Object.fromEntries(r);
}
function dn(e) {
  const t = I(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    (n === "uuid" || n === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof r != "boolean") && o("Invalid_request"), n === "keepUUID" && r && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function gn(e) {
  const t = I(e);
  let n = 0, r = 0;
  const i = (c) => {
    ++n > 32 && o("Resource_limit"), (!c || typeof c != "object" || Array.isArray(c)) && o("Invalid_request");
    for (const v of Object.keys(c))
      (v === "uuid" || v === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(v) || o("Invalid_request");
    typeof c.content != "string" && o("Invalid_request");
    const u = Te(
      "properties" in c ? c.properties : {}
    );
    return r += Object.keys(u).length, r > 32 && o("Resource_limit"), "children" in c && !Array.isArray(c.children) && o("Invalid_request"), {
      content: ge(c.content),
      properties: u,
      children: Array.isArray(c.children) ? c.children.map(i) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(i);
}
function Pt(e) {
  const t = I(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "properties")) && o("Invalid_request"), Te("properties" in t ? t.properties : {});
}
function je(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && o("Invalid_request"), J(e) > 64 && o("Resource_limit"), e;
}
function ge(e) {
  return typeof e != "string" && o("Invalid_request"), I(e);
}
function hn(e, t, n = !1) {
  if (e === void 0) return;
  const r = I(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  for (const [i, c] of Object.entries(r))
    t.includes(i) || o("Invalid_request"), n && typeof c != "boolean" && o("Invalid_request"), (!n || c !== !1) && o("Unsupported");
}
function yn(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > It.length || t.some((n) => !It.includes(n)) || new Set(t).size !== t.length) && o("Invalid_request"), ne({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let Ae = null, xe = null, at = !1, Pe = !1;
const qe = /* @__PURE__ */ new Set(), ct = [], Be = [];
let lt = 0;
function gt(e) {
  return qe.add(e), Promise.prototype.then.call(
    e,
    () => qe.delete(e),
    () => qe.delete(e)
  ), e;
}
class pn extends Promise {
  then(t, n) {
    return gt(super.then(t, n));
  }
}
function y(e) {
  if (!Ae) return Promise.reject(new ce("Invalid_request"));
  const t = e(Ae).catch((n) => {
    throw typeof n == "string" && un.has(n) ? new ce(n) : n;
  });
  return gt(t);
}
function bn(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new ce("Unsupported")) : at ? e === void 0 ? Promise.resolve() : Promise.reject(new ce("Unsupported")) : new pn(
    (t, n) => ct.push({ callback: e, resolve: t, reject: n })
  );
}
const mn = 32, wn = 8192, vn = 2048;
let Ie = 0;
function kn(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(I(e));
  } catch (t) {
    if (t instanceof ce) return `<${t.code}>`;
    throw t;
  }
}
function _n(e, t) {
  let n = 0, r = "";
  for (const i of e) {
    const c = i.codePointAt(0);
    if (c >= 55296 && c <= 57343) continue;
    const u = c < 128 ? 1 : c < 2048 ? 2 : c < 65536 ? 3 : 4;
    if (n + u > t) break;
    r += i, n += u;
  }
  return r;
}
function pe(e, t) {
  if (Be.length >= mn) {
    Ie++;
    return;
  }
  const n = _n(
    t.map(kn).join(" "),
    vn
  ), r = J(n);
  if (lt + r > wn) {
    Ie++;
    return;
  }
  lt += r, Be.push({ level: e, text: n });
}
function qt(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const n = I({ query: e, inputs: t });
  return y(
    (r) => r.datascriptQuery(n.query, n.inputs)
  );
}
function In(e) {
  const t = I(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const n of Object.keys(t)) n !== "text" && o("Unsupported");
  return y((n) => n.querySimple(t));
}
const ht = /* @__PURE__ */ new Map(), Ke = /* @__PURE__ */ new Map(), Ye = /* @__PURE__ */ new Map();
function An(e) {
  let t = "";
  for (const n of e) t += `${n.length}:${n}`;
  return t;
}
function Pn(e) {
  return y(
    (t) => t.allocateCallback(
      (n, r) => De(n, async () => (await e(r ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function qn(e, t, n) {
  const r = An(e);
  n.set(r, t);
  let i = Ke.get(r);
  return i || (i = Pn((c) => {
    const u = ht.get(r);
    if (u) return u(c);
  }), Ke.set(r, i)), i;
}
function Ht(e) {
  ht.delete(e);
  const t = Ke.get(e);
  return t ? (Ke.delete(e), t) : null;
}
function $t(e) {
  e.length !== 0 && Promise.all(e).then((t) => y((n) => n.releaseCallbacks(t))).catch(
    (t) => pe("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function Sn(e, t) {
  const n = Ye.get(e), r = [];
  for (const i of t.keys())
    if (!n || !n.has(i)) {
      const c = Ht(i);
      c && r.push(c);
    }
  $t(r);
}
function xn(e, t) {
  const n = [];
  for (const r of [...Ye.get(e) ?? []])
    if (!t.has(r)) {
      const i = Ht(r);
      i && n.push(i);
    }
  for (const [r, i] of t) ht.set(r, i);
  t.size === 0 ? Ye.delete(e) : Ye.set(e, new Set(t.keys())), $t(n);
}
async function Ze(e, t, n, r) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && Re.has(e))
    return await Ze(e.value, t, n, r);
  if (typeof e == "function")
    return { slot: await qn(n, e, r) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return J(e) > 65536 && o("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || o("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && o("Resource_limit");
    const i = [];
    for (let c = 0; c < e.length; c++)
      i.push(await Ze(e[c], t + 1, [...n, String(c)], r));
    return i;
  }
  if (typeof e == "object") {
    const i = Object.getPrototypeOf(e);
    i !== Object.prototype && i !== null && o("Invalid_request");
    const c = /* @__PURE__ */ Object.create(null);
    for (const u of Object.keys(e)) {
      J(u) > 128 && o("Resource_limit");
      const v = e[u];
      v !== void 0 && (c[u] = await Ze(v, t + 1, [...n, u], r));
    }
    return c;
  }
  o("Invalid_request");
}
const yt = /* @__PURE__ */ new Map();
let ut = !1, ft = !1, dt = !1;
function zt() {
  if (yt.size !== 0) {
    if (!Ae) {
      dt = !0;
      return;
    }
    ft = !0, !ut && (ut = !0, gt(Promise.resolve().then(Cn)));
  }
}
async function pt(e, t) {
  const n = /* @__PURE__ */ new Map();
  try {
    const r = await Ze(await t(), 0, [e], n);
    await y((i) => i.setUiTree(e, r)), xn(e, n);
  } catch (r) {
    throw Sn(e, n), r;
  }
}
async function Cn() {
  for (; ft; ) {
    ft = !1;
    for (const [e, t] of yt)
      try {
        await pt(e, t);
      } catch (n) {
        pe("error", [n instanceof Error ? n : String(n)]);
      }
  }
  ut = !1;
}
const Re = /* @__PURE__ */ new WeakSet();
function On(e) {
  let t = e;
  const n = {
    get value() {
      return t;
    },
    set value(r) {
      Object.is(r, t) || (t = r, zt());
    }
  };
  return Re.add(n), n;
}
function ot(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), J(e) > 64 && o("Resource_limit"), e;
}
function H(e, t) {
  for (const n of Object.keys(e))
    t.includes(n) || o("Invalid_request");
}
function O(e, t) {
  return Object.freeze({ type: e, ...t });
}
const p = ne({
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
    return Array.isArray(e) ? O("row", { children: e }) : (H(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !Re.has(e.flexWrap) && o("Invalid_request"), O("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return O("grid", { columns: 1, children: e });
    H(e, ["columns", "gap", "padding", "children"]);
    const n = e.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && Re.has(n)) && o("Invalid_request"), O("grid", { ...e, children: t ?? e.children });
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
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && Re.has(t)) && o("Invalid_request"), O("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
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
function $e(e, t, n) {
  if (!Pe) return Promise.reject(new ce("Unsupported"));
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
      (u, v) => De(u, async () => (await n(v), []))
    )
  );
}
function St(e) {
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
const Me = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, xt = {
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
  return typeof t != "function" && o("Invalid_request"), Me[e].push(t), xt[e] ? Promise.resolve() : y(
    (n) => n.subscribeEvent(
      e,
      (r, i) => De(r, async () => {
        const c = I(i);
        for (const u of Me[e]) await u(c);
        return [];
      })
    )
  ).then(
    () => {
      xt[e] = !0;
    },
    (n) => {
      const r = Me[e].indexOf(t);
      throw r >= 0 && Me[e].splice(r, 1), n;
    }
  );
}
const En = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], jn = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function Ct(e) {
  const t = I(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  for (const v of Object.keys(n))
    ["url", "method", "headers", "body"].includes(v) || o("Invalid_request");
  const r = typeof n.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(n.url)?.[1] : void 0;
  (typeof n.url != "string" || r === void 0 || r.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(r)) && o("Invalid_request"), J(n.url) > 2048 && o("Resource_limit");
  const i = n.method === void 0 ? "GET" : String(n.method).toUpperCase();
  En.includes(i) || o("Invalid_request");
  const c = /* @__PURE__ */ Object.create(null);
  if (n.headers !== void 0) {
    (!n.headers || typeof n.headers != "object" || Array.isArray(n.headers)) && o("Invalid_request");
    const v = Object.entries(n.headers);
    v.length > 32 && o("Resource_limit");
    const D = /* @__PURE__ */ new Set();
    for (const [E, x] of v) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(E) || J(E) > 64 || typeof x != "string" || /[\u0000-\u001f\u007f]/.test(x)) && o("Invalid_request"), J(x) > 2048 && o("Resource_limit");
      const S = E.toLowerCase();
      (jn.has(S) || D.has(S)) && o("Invalid_request"), D.add(S), c[E] = x;
    }
  }
  n.body !== void 0 && (typeof n.body != "string" && o("Invalid_request"), J(n.body) > 24 * 1024 && o("Resource_limit"));
  const u = { url: n.url, method: i, headers: c };
  return typeof n.body == "string" && (u.body = n.body), I(u);
}
function Mn(e) {
  const t = I(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  return (typeof n.status != "number" || !Number.isInteger(n.status) || !n.headers || typeof n.headers != "object" || Array.isArray(n.headers) || typeof n.body != "string") && o("Invalid_request"), ne({
    status: n.status,
    headers: Lt(n.headers),
    body: n.body
  });
}
const Ne = /* @__PURE__ */ new Map();
let Ee = null;
function Tn(e) {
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
async function Bn(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const n = Ne.get(t);
  if (!n) return;
  const r = e.type;
  r === "response" && n.onResponse ? await n.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Lt(
      e.headers || {}
    )
  }) : r === "chunk" && n.onChunk ? await n.onChunk(typeof e.chunk == "string" ? e.chunk : "") : r === "done" ? (Ne.delete(t), n.onDone && await n.onDone({ truncated: e.truncated === !0 })) : r === "error" && (Ne.delete(t), n.onError && await n.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function Rn() {
  if (!Ee) {
    const e = he(
      "network",
      (t) => Bn(t)
    );
    Ee = e, e.catch(() => {
      Ee === e && (Ee = null);
    });
  }
  return Ee;
}
function Nn(e, t) {
  const n = I(t), r = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((c) => !r.includes(c)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && o("Invalid_request"), (J(n.key) > 64 || J(n.title) > 128) && o("Resource_limit");
  const i = { key: n.key, title: n.title, kind: e };
  return typeof n.width == "number" && (i.width = n.width), typeof n.height == "number" && (i.height = n.height), typeof n.chrome == "string" && (i.chrome = n.chrome), i;
}
async function it(e, t, n) {
  n !== void 0 && typeof n != "function" && o("Invalid_request");
  const r = Nn(e, t), i = r.key;
  await y((c) => c.registerSurface(r)), n !== void 0 && (await pt(i, n), yt.set(i, n));
}
function F(e, ...t) {
  const n = I([e, ...t]);
  return y((r) => r.graphSchema(n));
}
const ze = /* @__PURE__ */ new Set();
function Ot(e) {
  typeof e != "function" && o("Invalid_request"), (!xe?.grantedCapabilities.includes("graph_read") || !xe.grantedCapabilities.includes("db_query")) && o("Permission_denied"), Me.db.length || he("db", async (n) => {
    for (const r of [...ze])
      ze.has(r) && await r(n);
  });
  const t = (n) => e(n);
  return ze.add(t), () => {
    ze.delete(t);
  };
}
const j = ne({
  ready: bn,
  get baseInfo() {
    return xe || o("Invalid_request"), xe;
  },
  Editor: ne({
    getAllTags: () => F("getAllTags"),
    getAllProperties: () => F("getAllProperties"),
    getTagsByName: (e) => F("getTagsByName", e),
    getTag: (e) => F("getTag", k(e)),
    getTagObjects: (e) => F("getTagObjects", k(e)),
    getProperty: (e) => F("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: n, ...r } = t;
      if (n === void 0)
        return F("createTag", e, r);
      const i = I(n);
      Array.isArray(i) || o("Invalid_request"), i.length > 32 && o("Resource_limit");
      for (const c of i)
        (!c || typeof c != "object" || Array.isArray(c)) && o("Invalid_request"), je(c.name);
      return F("createTagWithProperties", e, r, i);
    },
    upsertProperty(e, t = {}, n = {}) {
      return F("upsertProperty", e, t, n);
    },
    removeProperty: (e) => F("removeProperty", e),
    addBlockTag(e, t) {
      return F("addBlockTag", k(e), k(t));
    },
    removeBlockTag(e, t) {
      return F("removeBlockTag", k(e), k(t));
    },
    addTagProperty(e, t) {
      return F("addTagProperty", k(e), k(t));
    },
    removeTagProperty(e, t) {
      return F("removeTagProperty", k(e), k(t));
    },
    addTagExtends(e, t) {
      return F("addTagExtends", k(e), k(t));
    },
    removeTagExtends(e, t) {
      return F("removeTagExtends", k(e), k(t));
    },
    setPropertyNodeTags(e, t) {
      return F("setPropertyNodeTags", k(e), t);
    },
    addPropertyValueChoices(e, t) {
      return F("addPropertyValueChoices", k(e), t.map(k));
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
      const r = k(e), i = gn(t), c = dn(n);
      return y((u) => u.insertBatchBlock(r, i, c));
    },
    prependBlockInPage(e, t, n = {}) {
      const r = k(e), i = ge(t), c = Pt(n);
      return y(
        (u) => u.insertPageBlock(r, i, "prepend", c)
      );
    },
    appendBlockInPage(e, t, n = {}) {
      const r = k(e), i = ge(t), c = Pt(n);
      return y(
        (u) => u.insertPageBlock(r, i, "append", c)
      );
    },
    patchBlockProperties(e, t) {
      const n = k(e), r = Te(t, !0);
      return y((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const n = k(e), r = Te(t);
      return y((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    createBlock(e, t, n = {}) {
      const r = k(e), i = ge(t), c = I(n);
      (!c || typeof c != "object" || Array.isArray(c)) && o("Invalid_request");
      const { properties: u = {}, ...v } = c, D = Te(u), E = rt(v);
      return y(
        (x) => x.createBlockWithProperties(r, i, E, D)
      );
    },
    getCurrentPageBlocksTree() {
      return y((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return y((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const n = k(e), r = fn(t);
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
        ([u, v]) => !["before", "children"].includes(u) || typeof v != "boolean"
      ) || c.before && c.children) && o("Invalid_request"), y((u) => u.moveBlock(r, i, c));
    },
    createPage(e, t, n = {}) {
      const r = ge(e), i = I(n);
      if (r.trim() || o("Invalid_request"), t !== void 0) {
        const c = I(t);
        (!c || typeof c != "object" || Array.isArray(c)) && o("Invalid_request"), Object.keys(c).length && o("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const [c, u] of Object.entries(i))
        c === "customUUID" ? (typeof u != "string" && o("Invalid_request"), rt({ customUUID: u })) : c === "redirect" ? u !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(c) ? o("Unsupported") : o("Invalid_request");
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
      const n = At(t), r = k(e);
      return y(
        (i) => n ? i.getBlockTree(r) : i.getBlock(r)
      );
    },
    getPage(e, t) {
      At(t) && o("Unsupported");
      const n = k(e);
      return y((r) => r.getPage(n));
    },
    getBlockProperties(e) {
      const t = k(e);
      return y((n) => n.getBlockProperties(t));
    },
    insertBlock(e, t, n) {
      const r = k(e), i = ge(t), c = rt(n);
      return y((u) => u.insertBlock(r, i, c));
    },
    updateBlock(e, t, n = {}) {
      const r = k(e), i = ge(t), c = I(n);
      (!c || typeof c != "object" || Array.isArray(c)) && o("Invalid_request");
      for (const v of Object.keys(c))
        v === "schema" && o("Unsupported"), v !== "properties" && o("Invalid_request");
      const u = "properties" in c ? c.properties : {};
      (!u || typeof u != "object" || Array.isArray(u)) && o("Invalid_request"), Object.keys(u).length > 32 && o("Resource_limit");
      for (const [v, D] of Object.entries(u))
        je(v), D !== null && !["string", "number", "boolean"].includes(typeof D) && o("Unsupported");
      return y(
        (v) => v.updateBlock(
          r,
          i,
          u
        )
      );
    },
    upsertBlockProperty(e, t, n, r) {
      const i = k(e), c = je(t), u = I(n);
      if (u === null && o("Invalid_request"), Array.isArray(u) || r?.reset || r?.entityId) {
        const v = I(r ?? {});
        for (const [D, E] of Object.entries(v))
          (!["reset", "entityId"].includes(D) || typeof E != "boolean") && o("Invalid_request");
        return F(
          "assignProperty",
          i,
          c,
          Array.isArray(u) ? u : [u],
          v.reset ?? !1,
          v.entityId ?? !1
        );
      }
      return typeof u != "string" && typeof u != "number" && typeof u != "boolean" && o("Unsupported"), hn(r, ["reset", "entityId"], !0), y((v) => v.upsertBlockProperty(i, c, u));
    },
    removeBlockProperty(e, t) {
      const n = k(e), r = je(t);
      return y((i) => i.removeBlockProperty(n, r));
    },
    getPageLinkedReferences(e) {
      const t = k(e);
      return y((n) => n.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return $e("block-context-menu", e, t);
    }
  }),
  DB: ne({
    onChanged: Ot,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), Ot(({ blocks: n, txData: r, txMeta: i }) => {
        const c = n.find((u) => u.uuid === e);
        if (c) return t(c, r, i);
      });
    },
    q: qt,
    datascriptQuery: qt,
    querySimple: In
  }),
  state: On,
  ui: p,
  useSettingsSchema(e) {
    if (!Pe) return Promise.reject(new ce("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((n) => {
      const r = I(n);
      return (!r || typeof r != "object" || Array.isArray(r) || typeof r.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !["boolean", "number", "string", "enum"].includes(String(r.type))) && o("Invalid_request"), r.type === "enum" && !Array.isArray(r.choices) && o("Invalid_request"), r;
    });
    return y((n) => n.useSettingsSchema(t));
  },
  Settings: ne({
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
  Network: ne({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = Ct(e);
      return Mn(await y((n) => n.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const n = Ct(e), r = Tn(t);
      await Rn();
      const i = I(await y((u) => u.networkFetchStream(n)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && o("Invalid_request");
      const c = i.streamId;
      return Ne.set(c, r), ne({
        streamId: c,
        async cancel() {
          Ne.delete(c), await y((u) => u.networkCancelStream(c));
        }
      });
    }
  }),
  UI: ne({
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
      const i = await y((u) => u.showToast(e, r)), c = I(i);
      return typeof c.key == "string" ? c.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return it("panel", e, t);
    },
    async setTree(e, t) {
      const n = ot(e);
      await pt(n, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && o("Invalid_request"), it("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && o("Invalid_request"), it("popup", e, t);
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
      const n = ot(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await y((r) => r.exportSurfacePng(n, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const n = ot(e);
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
  App: ne({
    navigate(e) {
      return y((t) => t.navigate(St(e)));
    },
    openInSidebar(e) {
      return y((t) => t.openInSidebar(St(e)));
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
  Commands: ne({
    registerEditorCommand(e, t) {
      if (!Pe) return Promise.reject(new ce("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const n = I(e);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((i) => {
        const c = i.codePointAt(0);
        return c < 32 || c >= 127 && c <= 159;
      })) && o("Invalid_request"), (J(n.key) > 64 || J(n.label) > 128) && o("Resource_limit");
      const r = { key: n.key, label: n.label };
      return y(
        (i) => i.registerEditorCommand(
          r,
          (c) => De(c, async () => {
            const u = await t();
            return I(u), u;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: j });
Object.defineProperty(globalThis, "console", {
  value: ne({
    log: (...e) => pe("info", e),
    info: (...e) => pe("info", e),
    warn: (...e) => pe("warn", e),
    error: (...e) => pe("error", e),
    debug: (...e) => pe("debug", e)
  })
});
async function Vt() {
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
async function De(e, t) {
  Ae && o("Invalid_request"), Ae = e;
  try {
    const n = await t();
    return dt && (dt = !1, zt()), await Vt(), n;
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
      Be.length = 0, lt = 0, Ie = 0, Ae = null;
    }
  }
}
async function rr(e) {
  if (Pe && o("Invalid_request"), at) return [];
  Pe = !0;
  try {
    return await De(e, async () => {
      xe = yn(await y((n) => n.getPluginInfo())), at = !0;
      const t = [];
      for (const n of ct.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const r = n.callback?.(xe);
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
    for (const n of ct.splice(0))
      n.reject(t);
    throw t;
  } finally {
    Pe = !1;
  }
}
const Se = 96, be = 180, Dn = 24, Un = 360, Ln = 64, Hn = 24, $n = 240, zn = 640, Vn = 320, Et = 240, Wn = 1120, Fn = 680, Gn = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/, Xn = "#33415566", Ve = "#7dd3fc", Yn = "#22d3ee", jt = "#c4b5fd", Mt = "#fbbf24", Tt = "#f472b6", We = "#e2e8f0", Fe = "#94a3b8", Ge = "#020617", st = "#0f172acc", Bt = "#33415580", Rt = "#f8fafced", Qe = "#cbd5e1", Zn = "#0f172a", Nt = "#64748b", Kn = "#e2e8f0";
function _e(e) {
  return typeof e == "string" ? e : "";
}
function Dt(e, t = 28) {
  const n = Array.from(e);
  return n.length > t ? `${n.slice(0, t - 1).join("")}…` : e;
}
function Qn(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n += 1)
    t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
  return t >>> 0;
}
function Jn(e) {
  let t = e || 1;
  return () => (t = Math.imul(t ^ t >>> 15, t | 1), t ^= t + Math.imul(t ^ t >>> 7, t | 61), ((t ^ t >>> 14) >>> 0) / 4294967296);
}
function Wt(e, t) {
  return e < t ? `${e}->${t}` : `${t}->${e}`;
}
function er(e, t, n, r) {
  const i = e.length, c = Jn(Qn(e.join("|"))), u = /* @__PURE__ */ new Map();
  e.forEach((C, ee) => u.set(C, ee));
  const v = [...e].sort((C, ee) => (t[ee] ?? 0) - (t[C] ?? 0) || C.localeCompare(ee)), D = r && u.has(r) ? r : "", E = Math.max(2, Math.min(10, Math.round(Math.sqrt(Math.max(1, i))))), x = v.filter((C) => C !== D).slice(0, E), S = new Set(x), z = /* @__PURE__ */ new Map();
  x.forEach((C, ee) => {
    z.set(C, Math.PI * 2 * ee / Math.max(1, x.length) - Math.PI / 2);
  });
  const R = /* @__PURE__ */ new Map();
  for (const C of n)
    R.has(C.source) || R.set(C.source, []), R.has(C.target) || R.set(C.target, []), R.get(C.source).push(C.target), R.get(C.target).push(C.source);
  const U = 150 + Math.sqrt(i) * 10, Z = 285 + Math.sqrt(i) * 15;
  return e.map((C, ee) => {
    let K = 0, le = 0;
    if (C !== D)
      if (S.has(C)) {
        const G = z.get(C) ?? 0;
        K = Math.cos(G) * U, le = Math.sin(G) * U;
      } else {
        const G = R.get(C) ?? [];
        let re = "", ue = -1;
        for (const ye of G) {
          const te = t[ye] ?? 0;
          z.has(ye) && te > ue && (re = ye, ue = te);
        }
        const w = re ? z.get(re) ?? 0 : Math.PI * 2 * (ee * 0.61803398875 % 1), A = (c() - 0.5) * (re ? 0.42 : 0.18), T = (c() - 0.5) * 72, B = Math.min(46, Math.sqrt(Math.max(0, t[C] ?? 0)) * 9), L = Z + T - B, me = w + A;
        K = Math.cos(me) * L, le = Math.sin(me) * L;
      }
    return {
      id: C,
      title: C,
      degree: t[C] ?? 0,
      x: K,
      y: le,
      radius: 5 + Math.min(10, Math.sqrt(t[C] ?? 0) * 2.2)
    };
  });
}
function Xe(e, t, n) {
  return p.button({ label: e, variant: t ? "primary" : "outline", onPress: n });
}
function Ut(e) {
  return p.row({
    gap: 2,
    padding: 2,
    cross: "center",
    background: Kn,
    borderColor: Qe,
    borderWidth: 1,
    cornerRadius: 10
  }, e);
}
function tr() {
  return p.row({ width: 1, height: 22, background: Qe }, []);
}
function nr(e, t, n, r, i, c, u, v = 0, D) {
  const E = {}, x = {}, S = /* @__PURE__ */ new Map();
  for (const [w, A, T, B] of e) {
    if (!A || !B || A === B) continue;
    E[A] = w || A, E[B] = T || B;
    const L = Wt(A, B);
    S.has(L) || (S.set(L, { id: L, source: A, target: B }), x[A] = (x[A] ?? 0) + 1, x[B] = (x[B] ?? 0) + 1);
  }
  if (t && !E[t] && (E[t] = n, x[t] = x[t] ?? 0), u)
    for (const [w, A] of u) x[w] = A;
  const z = [...S.values()], R = /* @__PURE__ */ new Map();
  for (const w of z)
    R.has(w.source) || R.set(w.source, []), R.has(w.target) || R.set(w.target, []), R.get(w.source).push(w.target), R.get(w.target).push(w.source);
  let U = /* @__PURE__ */ new Set();
  const Z = /* @__PURE__ */ new Map();
  if (r === "local") {
    U.add(t), Z.set(t, 0);
    let w = [t];
    for (let A = 0; A < i; A += 1) {
      const T = [];
      for (const B of w)
        for (const L of R.get(B) ?? [])
          U.has(L) || (U.add(L), Z.set(L, A + 1), T.push(L));
      w = T;
    }
  } else
    for (const w of Object.keys(E)) U.add(w);
  const C = c.trim().toLowerCase();
  if (C) {
    const w = /* @__PURE__ */ new Set();
    for (const A of U)
      if ((E[A] ?? "").toLowerCase().includes(C)) {
        w.add(A);
        for (const T of R.get(A) ?? []) w.add(T);
      }
    U = w;
  }
  const ee = U.size;
  let K = D ? [...U].filter((w) => D.has(w)) : [...U];
  if (!D && K.length > Se) {
    const w = (A, T) => A === t ? -1 : T === t ? 1 : (x[T] ?? 0) - (x[A] ?? 0) || (E[A] ?? "").localeCompare(E[T] ?? "");
    if (r === "local" && i === 2) {
      const A = K.filter((te) => Z.get(te) === 2).sort(w).slice(0, Hn), T = new Set(A), B = /* @__PURE__ */ new Set();
      for (const te of A) {
        const Ce = (R.get(te) ?? []).filter((Ue) => Z.get(Ue) === 1 && U.has(Ue)).sort(w)[0];
        Ce && B.add(Ce);
      }
      const L = [...B].sort(w), me = Se - A.length - L.length, ye = K.filter((te) => !T.has(te) && !B.has(te)).sort(w).slice(0, Math.max(0, me));
      K = [...L, ...ye, ...A];
    } else
      K = K.sort(w).slice(0, Se);
  }
  const le = new Set(K);
  let G = z.filter((w) => le.has(w.source) && le.has(w.target));
  const re = G.length;
  if (G.length > be) {
    const w = /* @__PURE__ */ new Set();
    if (r === "local" && i === 2)
      for (const T of K) {
        if (Z.get(T) !== 2) continue;
        const B = G.find((L) => L.source === T && Z.get(L.target) === 1 || L.target === T && Z.get(L.source) === 1);
        B && w.add(B.id);
      }
    const A = /* @__PURE__ */ new Map();
    G.forEach((T, B) => {
      A.set(T.id, (x[T.source] ?? 0) + (x[T.target] ?? 0) - B * 1e-4);
    }), G.sort((T, B) => Number(w.has(B.id)) - Number(w.has(T.id)) || (A.get(B.id) ?? 0) - (A.get(T.id) ?? 0)), G = G.slice(0, be);
  }
  const ue = er(K, x, G, t);
  for (const w of ue)
    w.title = E[w.id] ?? w.id, w.distance = Z.get(w.id);
  return {
    nodes: ue,
    edges: G,
    centerId: t,
    totalNodes: Math.max(ee, v),
    totalEdges: re,
    truncated: ee > ue.length || re > G.length,
    mode: r,
    depth: i,
    query: c
  };
}
j.ready(async () => {
  const e = j.state(null), t = j.state(!1), n = j.state(""), r = j.state("local"), i = j.state(1), c = j.state("");
  let u = !1;
  const v = j.state(null), D = j.state(null), E = j.state(1), x = j.state(0), S = { offsetX: 180, offsetY: 80, scale: 1 }, z = { width: Wn, height: Fn };
  let R = !1, U = null, Z = null;
  async function C() {
    try {
      const s = await j.App.getHostInfo(), a = s?.viewport;
      typeof a?.width == "number" && a.width > 0 && (z.width = a.width), typeof a?.height == "number" && a.height > 0 && (z.height = a.height), R = s?.features?.canvasZoom === !0;
    } catch {
    }
  }
  function ee(s, a = "") {
    return `[:find (sample ${s} ?edge)
      :with ?b
      :where
      [?b :block/page ?sp]
      [?b :block/refs ?tp]
      [?tp :block/name ?tn]
      ${a}
      [(tuple ?sp ?tp) ?edge]]`;
  }
  function K(s) {
    let a = "";
    for (const l of s)
      l === "\\" || l === '"' ? a += `\\${l}` : l === `
` ? a += "\\n" : l === "\r" ? a += "\\r" : l === "	" ? a += "\\t" : a += l;
    return `"${a}"`;
  }
  function le(s) {
    let a = [""];
    for (const l of s) {
      const f = l.toLowerCase(), d = l.toUpperCase();
      l.codePointAt(0) > 127 && f !== d && a.length * 2 <= 16 ? a = [
        ...a.map((h) => h + f),
        ...a.map((h) => h + d)
      ] : a = a.map((h) => h + f);
    }
    return [...new Set(a)];
  }
  function G(s) {
    const a = s.trim().toLowerCase();
    return a ? `[?sp :block/title ?stitle]
      [?tp :block/title ?ttitle]
      [(clojure.string/lower-case ?stitle) ?slow]
      [(clojure.string/lower-case ?ttitle) ?tlow]
      (or-join [?slow ?tlow]
        ${le(a).flatMap((d) => {
      const g = K(d);
      return [
        `[(clojure.string/includes? ?slow ${g})]`,
        `[(clojure.string/includes? ?tlow ${g})]`
      ];
    }).join(`
        `)})` : "";
  }
  const re = 160, ue = 4, w = 2;
  function A(s, a) {
    return s < a ? `${s}->${a}` : `${a}->${s}`;
  }
  function T(s, a) {
    return s[0] - a[0] || s[1] - a[1];
  }
  function B(s) {
    return typeof s == "string" ? s : s && typeof s == "object" && typeof s.uuid == "string" ? s.uuid : "";
  }
  function L(s, a) {
    if (typeof s == "number" && Number.isFinite(s)) {
      a.push(s);
      return;
    }
    if (Array.isArray(s))
      for (const l of s) L(l, a);
  }
  async function me(s) {
    if (!Gn.test(s)) return null;
    const a = await j.DB.datascriptQuery(`[:find ?page
      :where
      [?page :block/uuid #uuid "${s}"]]`), l = [];
    return L(a, l), l[0] ?? null;
  }
  function ye(s, a, l = re, f) {
    const d = s === "outgoing" ? "?sp" : "?tp", g = s === "outgoing" ? `[?b :block/page ?sp]
        [?b :block/refs ?tp]` : `[?b :block/refs ?tp]
        [?b :block/page ?sp]`, h = a ? `[(tuple ${a[0]} ${a[1]}) ?floor]
        [(> ?edge ?floor)]` : "", m = f !== void 0 && Number.isFinite(f) ? `[(not= ?sp ${Math.trunc(f)})]
        [(not= ?tp ${Math.trunc(f)})]` : "";
    return `[:find (min ${l} ?edge)
      :with ?b
      :in $ [${d} ...]
      :where
      ${g}
      [?tp :block/name ?tn]
      [(tuple ?sp ?tp) ?edge]
      ${m}
      ${h}]`;
  }
  function te(s, a) {
    if (Array.isArray(s)) {
      if (s.length === 2 && typeof s[0] == "number" && typeof s[1] == "number") {
        a.push([s[0], s[1]]);
        return;
      }
      for (const l of s) te(l, a);
    }
  }
  function Ce(s) {
    const a = [];
    te(s, a);
    const l = /* @__PURE__ */ new Set(), f = [];
    for (const [d, g] of a) {
      if (d === g) continue;
      const h = A(d, g);
      l.has(h) || (l.add(h), f.push([d, g]));
    }
    return f;
  }
  async function Ue(s) {
    return Ce(await j.DB.datascriptQuery(s));
  }
  function Ft(s, a) {
    const l = /* @__PURE__ */ new Set(), f = [], d = Math.max(s.length, a.length);
    for (let g = 0; g < d; g += 1)
      for (const h of [s[g], a[g]]) {
        if (!h) continue;
        const m = A(h[0], h[1]);
        l.has(m) || (l.add(m), f.push(h));
      }
    return f;
  }
  async function bt(s, a, l, f = re, d) {
    const g = [...new Set(s.filter((N) => Number.isFinite(N)))];
    if (!g.length) return { pairs: [], rawCount: 0 };
    const h = ye(a, l, f, d), m = [];
    if (te(await j.DB.datascriptQuery(h, g), m), !m.length) return { pairs: [], rawCount: 0 };
    const P = [...m].sort(T);
    return {
      pairs: Ce(m),
      rawCount: m.length,
      after: P[P.length - 1]
    };
  }
  async function Oe(s, a, l = [], f = be, d = re, g) {
    const h = [...new Set(s.filter(($) => Number.isFinite($)))];
    if (!h.length) return [];
    const m = new Set(h), P = new Set((l.length ? l : h).filter(($) => Number.isFinite($))), q = Math.max(f, Math.min(960, f * (a === "both" ? w : ue)));
    let _ = [], M = [], oe, ie, se = !1, ae = a === "both", Y = [];
    const X = ([$, b]) => {
      const V = P.has($), W = P.has(b);
      return a === "both" ? m.has($) && m.has(b) : a === "outside" ? V !== W : !0;
    };
    let Q = 0;
    for (; (!se || !ae) && Y.length < q && Q < f; ) {
      if (!se) {
        const $ = await bt(h, "outgoing", oe, d, g);
        _ = Le(_, $.pairs), oe = $.after, se = $.rawCount < d;
      }
      if (!ae) {
        const $ = await bt(h, "incoming", ie, d, g);
        M = Le(M, $.pairs), ie = $.after, ae = $.rawCount < d;
      }
      Y = Ft(_, M), Q = Y.reduce(($, b) => $ + (X(b) ? 1 : 0), 0);
    }
    return Y.filter(X).slice(0, f);
  }
  function Le(...s) {
    const a = /* @__PURE__ */ new Set(), l = [];
    for (const f of s)
      for (const d of f) {
        const g = A(d[0], d[1]);
        a.has(g) || (a.add(g), l.push(d));
      }
    return l;
  }
  const Gt = `[:find ?title ?uuid ?page
    :in $ [?page ...]
    :where
    [?page :block/title ?title]
    [?page :block/uuid ?uuid]]`;
  function mt(s, a) {
    if (Array.isArray(s)) {
      if (s.length >= 3 && typeof s[0] == "string" && typeof s[2] == "number" && B(s[1])) {
        a.push([s[0], s[1], s[2]]);
        return;
      }
      for (const l of s) mt(l, a);
    }
  }
  async function Xt(s, a) {
    const l = /* @__PURE__ */ new Map(), f = [...new Set(s.filter((g) => Number.isFinite(g)))], d = [];
    for (const g of f) {
      const h = a?.get(g);
      h ? l.set(g, h) : d.push(g);
    }
    for (let g = 0; g < d.length; g += Et) {
      const h = d.slice(g, g + Et), m = [];
      mt(await j.DB.datascriptQuery(Gt, h), m);
      for (const [P, N, q] of m) {
        const _ = B(N), M = { title: P || _ || String(q), uuid: _ };
        l.set(q, M), a?.set(q, M);
      }
    }
    return l;
  }
  async function we(s, a = [], l) {
    const f = new Set(a);
    for (const [h, m] of s)
      f.add(h), f.add(m);
    const d = await Xt([...f], l), g = /* @__PURE__ */ new Map();
    for (const [h, m] of d)
      m.uuid && g.set(m.uuid, h);
    return {
      rows: s.map(([h, m]) => {
        const P = d.get(h), N = d.get(m);
        return [
          P?.title || String(h),
          P?.uuid || "",
          N?.title || String(m),
          N?.uuid || ""
        ];
      }),
      pages: d,
      entitiesByUuid: g
    };
  }
  async function Yt(s, a = [], l) {
    return (await we(s, a, l)).rows;
  }
  function Je(...s) {
    const a = /* @__PURE__ */ new Set(), l = [];
    for (const f of s)
      for (const d of f) {
        const g = Wt(d[1], d[3]);
        a.has(g) || (a.add(g), l.push(d));
      }
    return l;
  }
  function Zt(s, a) {
    const l = /* @__PURE__ */ new Map();
    for (const f of s)
      f[1] === a && f[3] !== a ? l.set(f[3], f[2] || f[3]) : f[3] === a && f[1] !== a && l.set(f[1], f[0] || f[1]);
    return [...l.entries()].map(([f, d]) => ({ id: f, title: d })).sort((f, d) => f.title.localeCompare(d.title) || f.id.localeCompare(d.id));
  }
  function Kt(s, a = []) {
    const l = new Set(a);
    for (const [f, d] of s)
      l.add(f), l.add(d);
    return [...l];
  }
  let fe = null;
  async function Qt(s, a, l, f) {
    if (fe?.centerId === s && fe.centerEntity === a && fe.scanLimit >= l) {
      for (const [m, P] of fe.pages) f.set(m, P);
      return fe;
    }
    const d = await Oe([a], "either", [], l), g = await we(d, [a], f), h = {
      centerId: s,
      centerEntity: a,
      scanLimit: l,
      rows: g.rows,
      pages: g.pages,
      direct: Zt(g.rows, s),
      entityIds: Kt(d, [a])
    };
    return fe = h, h;
  }
  async function Jt(s, a, l) {
    const f = /* @__PURE__ */ new Map(), d = await Qt(s, l, a === 1 ? $n : zn, f), g = d.rows, h = new Map(d.pages), m = /* @__PURE__ */ new Map(), P = (X) => {
      for (const [Q, $] of X)
        h.set(Q, $), $.uuid && m.set($.uuid, Q);
    };
    P(d.pages);
    const N = (X) => ({ rows: X, pages: h, entitiesByUuid: m });
    if (!g.length) return N(g);
    const q = d.entityIds, _ = new Set(q), M = q.filter((X) => X !== l);
    if (a === 1) {
      const X = await Oe(M.slice(0, Se), "both"), Q = await we(X, [], f);
      return P(Q.pages), N(Je(g, Q.rows));
    }
    const oe = await Oe(M, "either", [], Un, re, l), ie = oe.filter(([X, Q]) => _.has(X) && _.has(Q)).slice(0, be), se = oe.filter(([X, Q]) => _.has(X) !== _.has(Q)).slice(0, be), ae = await we(ie, [], f), Y = await we(se, [], f);
    return P(ae.pages), P(Y.pages), N(Je(g, ae.rows, Y.rows));
  }
  function en(s, a) {
    const l = new Set(a), f = [], d = [];
    for (const g of s) {
      const h = l.has(g[0]), m = l.has(g[1]);
      h && m ? f.push(g) : (h || m) && d.push(g);
    }
    return Le(f, d).slice(0, be);
  }
  async function tn(s, a) {
    const l = await Ue(ee(Vn, G(a))), f = /* @__PURE__ */ new Map();
    for (const [q, _] of l)
      f.set(q, (f.get(q) ?? 0) + 1), f.set(_, (f.get(_) ?? 0) + 1);
    const d = [...f.entries()].sort((q, _) => _[1] - q[1] || q[0] - _[0]).slice(0, Se).map(([q]) => q);
    s !== null && !d.includes(s) && (d.length >= Se ? d[d.length - 1] = s : d.push(s));
    const g = en(l, d), h = a.trim() ? await Oe(d, "both") : [], m = Le(h, g).slice(0, be), P = await we(m, d), N = /* @__PURE__ */ new Map();
    for (const [q, _] of f) {
      const M = P.pages.get(q)?.uuid;
      M && N.set(M, _);
    }
    return { rows: P.rows, degrees: N, scannedNodes: f.size };
  }
  async function de() {
    if (!t.value) {
      t.value = !0, n.value = "";
      try {
        let s = await j.Editor.getCurrentPage();
        const a = s?.page?.id;
        a != null && (s = await j.Editor.getPage(a));
        const l = _e(s?.uuid) || _e(s?.name) || _e(s?.title), f = _e(s?.title) || _e(s?.originalName) || _e(s?.name) || "Current page", d = await me(l), g = r.value === "global" ? await tn(d, c.value) : null, h = !g && d !== null ? await Jt(l, i.value, d) : null;
        let m = g ? g.rows : h?.rows ?? [];
        const P = l || m[0]?.[1] || "", N = (_, M) => nr(_, P, f, r.value, i.value, c.value, g?.degrees, g?.scannedNodes ?? 0, M);
        let q = N(m);
        if (h && i.value === 2) {
          const _ = q.nodes.filter((M) => M.distance === 2).map((M) => h.entitiesByUuid.get(M.id)).filter((M) => typeof M == "number");
          if (_.length) {
            const M = await Oe(_, "both", [], Ln), oe = await Yt(M, [], new Map(h.pages)), ie = Je(m, oe);
            ie.length !== m.length && (m = ie, q = N(m, new Set(q.nodes.map((se) => se.id))));
          }
        }
        e.value = q, D.value = P || null, await C(), wt(!1);
      } catch (s) {
        n.value = s instanceof Error ? s.message : String(s);
      } finally {
        t.value = !1;
      }
    }
  }
  function wt(s = !0) {
    const a = e.value;
    if (!a || a.nodes.length === 0) return;
    let l = 1 / 0, f = -1 / 0, d = 1 / 0, g = -1 / 0;
    for (const N of a.nodes)
      l = Math.min(l, N.x), f = Math.max(f, N.x), d = Math.min(d, N.y), g = Math.max(g, N.y);
    const h = Math.max(120, f - l + 260), m = Math.max(120, g - d + 200), P = Math.max(0.25, Math.min(1.8, Math.min(z.width / h, z.height / m)));
    S.scale = P, S.offsetX = 70 + (z.width - h * P) / 2 - l * P, S.offsetY = 70 + (z.height - m * P) / 2 - d * P, E.value = S.scale >= 1.15 ? 2 : S.scale >= 0.7 ? 1 : 0, s && (x.value += 1);
  }
  function nn(s, a) {
    const l = e.value;
    if (!l) return null;
    let f = null, d = 1 / 0;
    for (const g of l.nodes) {
      const h = Math.hypot(g.x - s, g.y - a), m = Math.max(12, g.radius + 5);
      h <= m && h < d && (f = g, d = h);
    }
    return f;
  }
  function rn(s) {
    const a = s;
    if (!a || typeof a.x != "number" || typeof a.y != "number") return;
    const l = nn(a.x, a.y);
    if (a.type === "down") {
      U = { x: a.x, y: a.y, id: l?.id ?? null };
      return;
    }
    if (a.type === "move") {
      const f = l?.id ?? null;
      v.value !== f && (v.value = f);
      return;
    }
    if (a.type === "up" && U) {
      const f = Math.hypot(a.x - U.x, a.y - U.y), d = l?.id ?? null, g = U.id;
      if (U = null, f < 7 && d && d === g) {
        D.value = d;
        const h = Date.now();
        Z?.id === d && h - Z.at < 450 ? (Z = null, j.UI.setPopupVisible("main", !1).then(
          () => j.App.navigate({ kind: "page", uuid: d })
        )) : Z = { id: d, at: h };
      }
    }
  }
  function on(s) {
    const a = s;
    if (!a || typeof a.deltaY != "number") return;
    const l = S.scale, f = Math.abs(a.deltaY), d = f >= 20 ? f / 100 : f, g = Math.min(2, d) * Math.sign(a.deltaY), h = Math.min(3.2, Math.max(0.25, l * Math.exp(g * 0.18)));
    if (Math.abs(h - l) < 1e-4) return;
    const m = typeof a.x == "number" ? a.x : 0, P = typeof a.y == "number" ? a.y : 0, N = S.offsetX + m * l, q = S.offsetY + P * l;
    S.scale = h, S.offsetX = N - m * h, S.offsetY = q - P * h;
    const _ = h >= 1.15 ? 2 : h >= 0.7 ? 1 : 0;
    E.value !== _ ? E.value = _ : x.value += 1;
  }
  await j.UI.popup({ key: "main", title: "Graph View", width: 1, height: 1, chrome: "frameless" }, () => {
    if (x.value, !u) return p.column({ background: Ge, heightViewport: 1 }, []);
    const s = e.value;
    if (!s && t.value)
      return p.overlay([
        p.column({ background: Ge, heightViewport: 1 }, []),
        p.align({ alignment: "center", child: p.column({ gap: 8, padding: 18, width: 300, cross: "center", background: st, borderColor: Bt, borderWidth: 1, cornerRadius: 16, shadow: !0 }, [
          p.text({ content: "Scanning relationships…", size: 15, weight: 700, color: We, align: "center" }),
          p.text({ content: "Large graphs open progressively.", size: 12, color: Fe, align: "center", lineHeight: 16 })
        ]) })
      ]);
    const a = [], l = /* @__PURE__ */ new Map();
    if (s) {
      for (const b of s.edges)
        l.has(b.source) || l.set(b.source, /* @__PURE__ */ new Set()), l.has(b.target) || l.set(b.target, /* @__PURE__ */ new Set()), l.get(b.source).add(b.target), l.get(b.target).add(b.source);
      const q = new Map(s.nodes.map((b) => [b.id, b])), _ = [], M = [];
      let oe = 0;
      const ie = (b, V, W, ve) => {
        b.length && (a.push(p.path({
          key: `${ve}-batch-${oe}`,
          x: 0,
          y: 0,
          commands: [...b],
          stroke: V,
          strokeWidth: W
        })), b.length = 0, oe += 1);
      }, se = () => ie(_, Xn, 1, "edge"), ae = () => ie(M, Ve, 2, "active-edge"), Y = v.value, X = Y ? l.get(Y) ?? /* @__PURE__ */ new Set() : /* @__PURE__ */ new Set(), Q = new Set([...s.nodes].sort((b, V) => V.degree - b.degree || b.title.localeCompare(V.title)).slice(0, E.value >= 2 ? 18 : 10).map((b) => b.id));
      for (const b of s.edges) {
        const V = q.get(b.source), W = q.get(b.target);
        if (!V || !W) continue;
        Y !== null && (b.source === Y || b.target === Y) ? (M.push(
          { type: "move", x: V.x, y: V.y },
          { type: "line", x: W.x, y: W.y }
        ), M.length >= 240 && ae()) : (_.push(
          { type: "move", x: V.x, y: V.y },
          { type: "line", x: W.x, y: W.y }
        ), _.length >= 240 && se());
      }
      se(), ae();
      const $ = X.size <= Dn;
      for (const b of s.nodes) {
        const V = b.id === s.centerId, W = b.id === Y || b.id === D.value, ve = Y !== null && X.has(b.id), vt = Y !== null && !W && !ve, tt = Q.has(b.id), sn = V || W || ve && $ || tt, nt = V ? Mt : W ? Ve : ve ? jt : tt ? Tt : Yn, an = vt ? "#64748b" : We, He = Math.max(3, Math.round(b.radius * 2));
        if (V || W || tt) {
          const ke = He + (W ? 12 : 8);
          a.push(p.positioned({
            key: `halo-${b.id}`,
            x: b.x - ke / 2,
            y: b.y - ke / 2,
            child: p.circle({ diameter: ke, fill: `${nt}22`, stroke: `${nt}44`, strokeWidth: 1 })
          }));
        }
        if (a.push(p.positioned({
          key: `node-${b.id}`,
          x: b.x - He / 2,
          y: b.y - He / 2,
          child: p.circle({
            diameter: He,
            fill: vt ? "#475569" : nt,
            stroke: W ? "#f8fafc" : "#020617",
            strokeWidth: W ? 2 : 1
          })
        })), sn) {
          const ke = Dt(b.title, 24), kt = Math.max(34, Array.from(ke).length * 7 + 14), _t = s.nodes.find((ln) => ln.id === s.centerId), cn = _t ? b.x > _t.x : !1;
          a.push(p.positioned({
            key: `label-${b.id}`,
            x: V ? b.x - kt / 2 : cn ? b.x - b.radius - 10 - kt : b.x + b.radius + 10,
            y: V ? b.y + b.radius + 10 : b.y - 11,
            child: p.row({
              paddingHorizontal: 7,
              paddingVertical: 3,
              background: W ? "#0f172af2" : "#020617cc",
              borderColor: W ? `${Ve}88` : "#33415555",
              borderWidth: 1,
              cornerRadius: 8
            }, [p.text({ content: ke, size: V ? 13 : 11, weight: V || W ? 700 : 500, color: an, lineHeight: 15 })])
          }));
        }
      }
    }
    const f = s?.nodes.find((q) => q.id === D.value) ?? null, d = f ? l.get(f.id)?.size ?? 0 : 0, g = n.value || (s ? `${s.nodes.length} shown · ${s.edges.length} links · ${s.totalNodes} connected pages scanned${s.truncated ? " · ranked cap" : ""}` : t.value ? "Scanning graph relationships…" : "Open from a page to explore its local graph."), h = p.column({
      gap: 8,
      padding: 12,
      width: 360,
      background: Rt,
      borderColor: Qe,
      borderWidth: 1,
      cornerRadius: 14,
      shadow: !0
    }, [
      p.column({ gap: 2 }, [
        p.text({ content: "Graph View", size: 17, weight: 700, color: Zn, lineHeight: 21 }),
        p.text({ content: r.value === "local" ? "Entity neighborhood" : "Ranked graph constellation", size: 11, color: Nt, lineHeight: 14 })
      ]),
      p.row({ gap: 8, cross: "center", flexWrap: !0 }, [
        Ut([
          Xe("Local", r.value === "local", () => {
            r.value !== "local" && (r.value = "local", de());
          }),
          Xe("Global", r.value === "global", () => {
            r.value !== "global" && (r.value = "global", de());
          })
        ]),
        ...r.value === "local" ? [Ut([
          Xe("1 hop", i.value === 1, () => {
            i.value !== 1 && (i.value = 1, de());
          }),
          Xe("2 hops", i.value === 2, () => {
            i.value !== 2 && (i.value = 2, de());
          })
        ])] : []
      ]),
      p.row({ gap: 6, cross: "center" }, [
        p.input({
          value: c.value,
          placeholder: "Filter visible titles…",
          onChange: (q) => {
            c.value = String(q?.value ?? "");
          },
          onSubmit: () => void de()
        }),
        p.button({ label: t.value ? "…" : "Apply", variant: "primary", onPress: () => void de() })
      ]),
      p.text({ content: g, size: 11, color: n.value ? "#dc2626" : Nt, lineHeight: 15 })
    ]), m = p.row({
      gap: 4,
      padding: 5,
      cross: "center",
      background: Rt,
      borderColor: Qe,
      borderWidth: 1,
      cornerRadius: 12,
      shadow: !0
    }, [
      p.button({ label: "Fit", variant: "outline", onPress: () => void C().then(() => wt()) }),
      tr(),
      p.button({ label: "Close", variant: "outline", onPress: () => void j.UI.setPopupVisible("main", !1) })
    ]), P = (q, _) => p.row({ gap: 7, cross: "center" }, [
      p.circle({ diameter: 8, fill: q }),
      p.text({ content: _, size: 11, color: Fe, lineHeight: 14 })
    ]), N = f ? p.column({
      gap: 8,
      padding: 12,
      width: 292,
      background: st,
      borderColor: `${Ve}66`,
      borderWidth: 1,
      cornerRadius: 14,
      shadow: !0
    }, [
      p.column({ gap: 3 }, [
        p.text({ content: Dt(f.title, 38), size: 15, weight: 700, color: We, lineHeight: 19 }),
        p.text({ content: `${f.degree} references · ${d} visible neighbors`, size: 11, color: Fe, lineHeight: 14 })
      ]),
      p.row({ gap: 6, flexWrap: !0 }, [
        p.button({ label: "Open page", variant: "primary", onPress: () => void j.UI.setPopupVisible("main", !1).then(
          () => j.App.navigate({ kind: "page", uuid: f.id })
        ) }),
        p.button({ label: "Clear", variant: "outline", onPress: () => {
          D.value = null;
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
      P(Mt, "Current page"),
      P(Tt, "Highly connected hub"),
      P(jt, "Neighbor of focus"),
      p.text({ content: "Drag to pan · wheel to zoom · click an entity", size: 10, color: "#64748b", lineHeight: 13 })
    ]);
    return !s || s.nodes.length === 0 ? p.overlay([
      p.column({ background: Ge, heightViewport: 1 }, []),
      p.align({ alignment: "top-leading", child: p.column({ padding: 16 }, [h]) }),
      p.align({ alignment: "top-trailing", child: p.column({ padding: 16 }, [m]) }),
      p.align({ alignment: "center", child: p.column({ gap: 8, padding: 18, width: 360, cross: "center", background: st, borderColor: Bt, borderWidth: 1, cornerRadius: 16, shadow: !0 }, [
        p.text({ content: t.value ? "Scanning relationships…" : "No connected entities in this scope", size: 15, weight: 700, color: We, align: "center" }),
        p.text({ content: n.value || "Try Global mode, depth 2, or clear the title filter.", size: 12, color: n.value ? "#fca5a5" : Fe, align: "center", lineHeight: 16 })
      ]) })
    ]) : p.overlay([
      p.canvas({
        children: a,
        background: Ge,
        offsetX: S.offsetX,
        offsetY: S.offsetY,
        scale: S.scale,
        panEnabled: !0,
        ...R ? { zoomEnabled: !0 } : { onWheel: on },
        onPointer: rn,
        onViewport: (q) => {
          const _ = q;
          if (!_ || typeof _.offsetX != "number") return;
          S.offsetX = _.offsetX, S.offsetY = _.offsetY ?? S.offsetY, S.scale = _.scale ?? S.scale;
          const M = S.scale >= 1.15 ? 2 : S.scale >= 0.7 ? 1 : 0;
          E.value !== M && (E.value = M);
        }
      }),
      p.align({ alignment: "top-leading", child: p.column({ padding: 16 }, [h]) }),
      p.align({ alignment: "top-trailing", child: p.column({ padding: 16 }, [m]) }),
      p.align({ alignment: "bottom-leading", child: p.column({ padding: 16 }, [N]) })
    ]);
  });
  async function et() {
    u = !0, await j.UI.setPopupVisible("main", !0), await de();
  }
  await j.App.registerToolbarItem(
    { key: "graph-view", label: "Open graph view", icon: "hierarchy" },
    et
  ), await j.App.registerShortcut(
    { key: "graph-view-open", label: "Open graph view", binding: "ctrl+alt+g" },
    et
  ), await j.App.registerCommandPalette(
    { key: "graph-view-palette", label: "Graph View: open graph explorer" },
    et
  ), j.DB.onChanged(() => {
    fe = null;
  }), j.App.onGraphChanged(() => {
    fe = null, e.value && de();
  });
});
export {
  rr as run
};
