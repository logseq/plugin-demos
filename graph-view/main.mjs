const ht = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class Q extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const Xt = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function o(e) {
  throw new Q(e);
}
function F(e) {
  let t = 0;
  for (const n of e) {
    const r = n.codePointAt(0);
    r >= 55296 && r <= 57343 && o("Invalid_request"), t += r < 128 ? 1 : r < 2048 ? 2 : r < 65536 ? 3 : 4;
  }
  return t;
}
function _(e) {
  let t = 0, n = 0;
  const r = /* @__PURE__ */ new Set();
  function i(u) {
    const m = F(u);
    return n += m, (m > 32768 || n > 65536) && o("Resource_limit"), u;
  }
  function s(u, m) {
    if ((++t > 4096 || m > 16 || (n += 16) > 65536) && o("Resource_limit"), u === null) return null;
    if (typeof u == "boolean") return u;
    if (typeof u == "string") return i(u);
    if (typeof u == "number")
      return Number.isFinite(u) || o("Invalid_request"), u;
    (typeof u != "object" || r.has(u)) && o("Invalid_request");
    const q = Array.isArray(u), x = Object.getPrototypeOf(u);
    (q ? x !== Array.prototype : x !== Object.prototype && x !== null) && o("Invalid_request"), r.add(u);
    try {
      const w = Object.getOwnPropertyDescriptors(u);
      if (Reflect.ownKeys(w).some((M) => typeof M != "string") && o("Invalid_request"), q)
        return u.length > 4096 && o("Resource_limit"), Object.keys(w).length !== u.length + 1 && o("Invalid_request"), Array.from({ length: u.length }, (M, C) => {
          const W = w[String(C)];
          return (!W || !("value" in W)) && o("Invalid_request"), s(W.value, m + 1);
        });
      const U = /* @__PURE__ */ Object.create(null);
      for (const M of Object.keys(w)) {
        const C = w[M];
        "value" in C || o("Invalid_request"), C.value !== void 0 && (U[i(M)] = s(C.value, m + 1));
      }
      return U;
    } finally {
      r.delete(u);
    }
  }
  return s(e, 0);
}
function k(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && o("Invalid_request"), e;
  if (typeof e == "string")
    return _(e), e.length || o("Invalid_request"), e;
  const t = _(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && o("Invalid_request"), { uuid: t.uuid };
}
function yt(e) {
  if (e === void 0) return !1;
  const t = _(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function Yt(e) {
  typeof e != "string" && o("Invalid_request"), _(e);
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
function St(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function Fe(e) {
  const t = _(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    ["properties", "schema"].includes(n) && o("Unsupported"), n === "customUUID" ? (typeof r != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      r
    )) && o("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(n) || typeof r != "boolean") && o("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && o("Invalid_request"), t;
}
function Pe(e, t = !1) {
  const n = _(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  const r = Object.entries(n);
  r.length > 32 && o("Resource_limit");
  for (const [i, s] of r)
    Ie(i), s === null ? t || o("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && o("Unsupported");
  return Object.fromEntries(r);
}
function Zt(e) {
  const t = _(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    (n === "uuid" || n === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof r != "boolean") && o("Invalid_request"), n === "keepUUID" && r && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function Kt(e) {
  const t = _(e);
  let n = 0, r = 0;
  const i = (s) => {
    ++n > 32 && o("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
    for (const m of Object.keys(s))
      (m === "uuid" || m === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(m) || o("Invalid_request");
    typeof s.content != "string" && o("Invalid_request");
    const u = Pe(
      "properties" in s ? s.properties : {}
    );
    return r += Object.keys(u).length, r > 32 && o("Resource_limit"), "children" in s && !Array.isArray(s.children) && o("Invalid_request"), {
      content: re(s.content),
      properties: u,
      children: Array.isArray(s.children) ? s.children.map(i) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(i);
}
function pt(e) {
  const t = _(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "properties")) && o("Invalid_request"), Pe("properties" in t ? t.properties : {});
}
function Ie(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && o("Invalid_request"), F(e) > 64 && o("Resource_limit"), e;
}
function re(e) {
  return typeof e != "string" && o("Invalid_request"), _(e);
}
function Qt(e, t, n = !1) {
  if (e === void 0) return;
  const r = _(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  for (const [i, s] of Object.entries(r))
    t.includes(i) || o("Invalid_request"), n && typeof s != "boolean" && o("Invalid_request"), (!n || s !== !1) && o("Unsupported");
}
function Jt(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > ht.length || t.some((n) => !ht.includes(n)) || new Set(t).size !== t.length) && o("Invalid_request"), Y({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let ye = null, me = null, Ke = !1, pe = !1;
const be = /* @__PURE__ */ new Set(), Qe = [], xe = [];
let Je = 0;
function rt(e) {
  return be.add(e), Promise.prototype.then.call(
    e,
    () => be.delete(e),
    () => be.delete(e)
  ), e;
}
class en extends Promise {
  then(t, n) {
    return rt(super.then(t, n));
  }
}
function h(e) {
  if (!ye) return Promise.reject(new Q("Invalid_request"));
  const t = e(ye).catch((n) => {
    throw typeof n == "string" && Xt.has(n) ? new Q(n) : n;
  });
  return rt(t);
}
function tn(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new Q("Unsupported")) : Ke ? e === void 0 ? Promise.resolve() : Promise.reject(new Q("Unsupported")) : new en(
    (t, n) => Qe.push({ callback: e, resolve: t, reject: n })
  );
}
const nn = 32, rn = 8192, on = 2048;
let de = 0;
function sn(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(_(e));
  } catch (t) {
    if (t instanceof Q) return `<${t.code}>`;
    throw t;
  }
}
function an(e, t) {
  let n = 0, r = "";
  for (const i of e) {
    const s = i.codePointAt(0);
    if (s >= 55296 && s <= 57343) continue;
    const u = s < 128 ? 1 : s < 2048 ? 2 : s < 65536 ? 3 : 4;
    if (n + u > t) break;
    r += i, n += u;
  }
  return r;
}
function ae(e, t) {
  if (xe.length >= nn) {
    de++;
    return;
  }
  const n = an(
    t.map(sn).join(" "),
    on
  ), r = F(n);
  if (Je + r > rn) {
    de++;
    return;
  }
  Je += r, xe.push({ level: e, text: n });
}
function bt(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const n = _({ query: e, inputs: t });
  return h(
    (r) => r.datascriptQuery(n.query, n.inputs)
  );
}
function cn(e) {
  const t = _(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const n of Object.keys(t)) n !== "text" && o("Unsupported");
  return h((n) => n.querySimple(t));
}
const ot = /* @__PURE__ */ new Map(), He = /* @__PURE__ */ new Map(), De = /* @__PURE__ */ new Map();
function ln(e) {
  let t = "";
  for (const n of e) t += `${n.length}:${n}`;
  return t;
}
function un(e) {
  return h(
    (t) => t.allocateCallback(
      (n, r) => je(n, async () => (await e(r ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function fn(e, t, n) {
  const r = ln(e);
  n.set(r, t);
  let i = He.get(r);
  return i || (i = un((s) => {
    const u = ot.get(r);
    if (u) return u(s);
  }), He.set(r, i)), i;
}
function Ct(e) {
  ot.delete(e);
  const t = He.get(e);
  return t ? (He.delete(e), t) : null;
}
function jt(e) {
  e.length !== 0 && Promise.all(e).then((t) => h((n) => n.releaseCallbacks(t))).catch(
    (t) => ae("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function dn(e, t) {
  const n = De.get(e), r = [];
  for (const i of t.keys())
    if (!n || !n.has(i)) {
      const s = Ct(i);
      s && r.push(s);
    }
  jt(r);
}
function gn(e, t) {
  const n = [];
  for (const r of [...De.get(e) ?? []])
    if (!t.has(r)) {
      const i = Ct(r);
      i && n.push(i);
    }
  for (const [r, i] of t) ot.set(r, i);
  t.size === 0 ? De.delete(e) : De.set(e, new Set(t.keys())), jt(n);
}
async function Ne(e, t, n, r) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && Se.has(e))
    return await Ne(e.value, t, n, r);
  if (typeof e == "function")
    return { slot: await fn(n, e, r) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return F(e) > 65536 && o("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || o("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && o("Resource_limit");
    const i = [];
    for (let s = 0; s < e.length; s++)
      i.push(await Ne(e[s], t + 1, [...n, String(s)], r));
    return i;
  }
  if (typeof e == "object") {
    const i = Object.getPrototypeOf(e);
    i !== Object.prototype && i !== null && o("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const u of Object.keys(e)) {
      F(u) > 128 && o("Resource_limit");
      const m = e[u];
      m !== void 0 && (s[u] = await Ne(m, t + 1, [...n, u], r));
    }
    return s;
  }
  o("Invalid_request");
}
const it = /* @__PURE__ */ new Map();
let et = !1, tt = !1, nt = !1;
function Et() {
  if (it.size !== 0) {
    if (!ye) {
      nt = !0;
      return;
    }
    tt = !0, !et && (et = !0, rt(Promise.resolve().then(hn)));
  }
}
async function st(e, t) {
  const n = /* @__PURE__ */ new Map();
  try {
    const r = await Ne(await t(), 0, [e], n);
    await h((i) => i.setUiTree(e, r)), gn(e, n);
  } catch (r) {
    throw dn(e, n), r;
  }
}
async function hn() {
  for (; tt; ) {
    tt = !1;
    for (const [e, t] of it)
      try {
        await st(e, t);
      } catch (n) {
        ae("error", [n instanceof Error ? n : String(n)]);
      }
  }
  et = !1;
}
const Se = /* @__PURE__ */ new WeakSet();
function yn(e) {
  let t = e;
  const n = {
    get value() {
      return t;
    },
    set value(r) {
      Object.is(r, t) || (t = r, Et());
    }
  };
  return Se.add(n), n;
}
function Xe(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), F(e) > 64 && o("Resource_limit"), e;
}
function T(e, t) {
  for (const n of Object.keys(e))
    t.includes(n) || o("Invalid_request");
}
function P(e, t) {
  return Object.freeze({ type: e, ...t });
}
const p = Y({
  text(e) {
    return typeof e == "string" ? P("text", { content: e }) : (T(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), P("text", e));
  },
  button(e) {
    return T(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && o("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && o("Invalid_request"), P("button", e);
  },
  input(e) {
    return T(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && o("Invalid_request"), P("text-input", e);
  },
  checkbox(e) {
    return T(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && o("Invalid_request"), P("checkbox", e);
  },
  link(e) {
    return T(e, ["label", "url"]), P("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? P("column", { children: e }) : (T(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), P("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? P("row", { children: e }) : (T(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !Se.has(e.flexWrap) && o("Invalid_request"), P("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return P("grid", { columns: 1, children: e });
    T(e, ["columns", "gap", "padding", "children"]);
    const n = e.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && Se.has(n)) && o("Invalid_request"), P("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return T(e, ["diameter", "fill", "stroke", "strokeWidth"]), P("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return T(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && o("Invalid_request"), P("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? P("overlay", { children: e }) : (T(e, ["alignment", "children"]), P("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return T(e, ["alignment", "child"]), P("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return T(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && o("Invalid_request"), P("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && Se.has(t)) && o("Invalid_request"), P("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
  },
  divider() {
    return P("divider", {});
  },
  spacer(e) {
    return P("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return P("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? P("canvas", { children: e }) : (T(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "zoomEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || e.zoomEnabled !== void 0 && typeof e.zoomEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && o("Invalid_request"), P("canvas", {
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
    return T(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), P("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return T(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && o("Invalid_request"), P("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return T(e, ["tex", "display", "color", "fontSize"]), P("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? P("rich-text", { runs: e }) : (T(e, ["runs"]), P("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return T(e, ["key", "group", "child"]), P("drop-target", e);
  },
  dragSource(e) {
    T(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && o("Invalid_request");
    return P("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return T(e, ["uuid", "editable"]), P("block", e);
  }
});
function Be(e, t, n) {
  if (!pe) return Promise.reject(new Q("Unsupported"));
  typeof n != "function" && o("Invalid_request");
  const r = _(t);
  (!r || typeof r.key != "string" || typeof r.label != "string" || !r.key.length || !r.label.length || r.key.length > 64 || r.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(r.key)) && o("Invalid_request"), e === "shortcut" && typeof r.binding != "string" && o("Invalid_request");
  const i = {
    kind: e,
    key: r.key,
    label: r.label
  };
  return typeof r.icon == "string" && (i.icon = r.icon), typeof r.text == "string" && r.text.length > 0 && r.text.length <= 8 && (i.text = r.text), r.flip === !0 && (i.flip = !0), typeof r.binding == "string" && (i.binding = r.binding), h(
    (s) => s.registerChrome(
      _(i),
      (u, m) => je(u, async () => (await n(m), []))
    )
  );
}
function mt(e) {
  const t = _(e);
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
const Ae = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, vt = {
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function oe(e, t) {
  return typeof t != "function" && o("Invalid_request"), Ae[e].push(t), vt[e] ? Promise.resolve() : h(
    (n) => n.subscribeEvent(
      e,
      (r, i) => je(r, async () => {
        const s = _(i);
        for (const u of Ae[e]) await u(s);
        return [];
      })
    )
  ).then(
    () => {
      vt[e] = !0;
    },
    (n) => {
      const r = Ae[e].indexOf(t);
      throw r >= 0 && Ae[e].splice(r, 1), n;
    }
  );
}
const pn = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], bn = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function wt(e) {
  const t = _(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  for (const m of Object.keys(n))
    ["url", "method", "headers", "body"].includes(m) || o("Invalid_request");
  const r = typeof n.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(n.url)?.[1] : void 0;
  (typeof n.url != "string" || r === void 0 || r.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(r)) && o("Invalid_request"), F(n.url) > 2048 && o("Resource_limit");
  const i = n.method === void 0 ? "GET" : String(n.method).toUpperCase();
  pn.includes(i) || o("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (n.headers !== void 0) {
    (!n.headers || typeof n.headers != "object" || Array.isArray(n.headers)) && o("Invalid_request");
    const m = Object.entries(n.headers);
    m.length > 32 && o("Resource_limit");
    const q = /* @__PURE__ */ new Set();
    for (const [x, w] of m) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(x) || F(x) > 64 || typeof w != "string" || /[\u0000-\u001f\u007f]/.test(w)) && o("Invalid_request"), F(w) > 2048 && o("Resource_limit");
      const U = x.toLowerCase();
      (bn.has(U) || q.has(U)) && o("Invalid_request"), q.add(U), s[x] = w;
    }
  }
  n.body !== void 0 && (typeof n.body != "string" && o("Invalid_request"), F(n.body) > 24 * 1024 && o("Resource_limit"));
  const u = { url: n.url, method: i, headers: s };
  return typeof n.body == "string" && (u.body = n.body), _(u);
}
function mn(e) {
  const t = _(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  return (typeof n.status != "number" || !Number.isInteger(n.status) || !n.headers || typeof n.headers != "object" || Array.isArray(n.headers) || typeof n.body != "string") && o("Invalid_request"), Y({
    status: n.status,
    headers: St(n.headers),
    body: n.body
  });
}
const Ce = /* @__PURE__ */ new Map();
let ke = null;
function vn(e) {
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
async function wn(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const n = Ce.get(t);
  if (!n) return;
  const r = e.type;
  r === "response" && n.onResponse ? await n.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: St(
      e.headers || {}
    )
  }) : r === "chunk" && n.onChunk ? await n.onChunk(typeof e.chunk == "string" ? e.chunk : "") : r === "done" ? (Ce.delete(t), n.onDone && await n.onDone({ truncated: e.truncated === !0 })) : r === "error" && (Ce.delete(t), n.onError && await n.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function kn() {
  if (!ke) {
    const e = oe(
      "network",
      (t) => wn(t)
    );
    ke = e, e.catch(() => {
      ke === e && (ke = null);
    });
  }
  return ke;
}
function _n(e, t) {
  const n = _(t), r = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((s) => !r.includes(s)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && o("Invalid_request"), (F(n.key) > 64 || F(n.title) > 128) && o("Resource_limit");
  const i = { key: n.key, title: n.title, kind: e };
  return typeof n.width == "number" && (i.width = n.width), typeof n.height == "number" && (i.height = n.height), typeof n.chrome == "string" && (i.chrome = n.chrome), i;
}
async function Ye(e, t, n) {
  n !== void 0 && typeof n != "function" && o("Invalid_request");
  const r = _n(e, t), i = r.key;
  await h((s) => s.registerSurface(r)), n !== void 0 && (await st(i, n), it.set(i, n));
}
function z(e, ...t) {
  const n = _([e, ...t]);
  return h((r) => r.graphSchema(n));
}
const Re = /* @__PURE__ */ new Set();
function kt(e) {
  typeof e != "function" && o("Invalid_request"), (!me?.grantedCapabilities.includes("graph_read") || !me.grantedCapabilities.includes("db_query")) && o("Permission_denied"), Ae.db.length || oe("db", async (n) => {
    for (const r of [...Re])
      Re.has(r) && await r(n);
  });
  const t = (n) => e(n);
  return Re.add(t), () => {
    Re.delete(t);
  };
}
const j = Y({
  ready: tn,
  get baseInfo() {
    return me || o("Invalid_request"), me;
  },
  Editor: Y({
    getAllTags: () => z("getAllTags"),
    getAllProperties: () => z("getAllProperties"),
    getTagsByName: (e) => z("getTagsByName", e),
    getTag: (e) => z("getTag", k(e)),
    getTagObjects: (e) => z("getTagObjects", k(e)),
    getProperty: (e) => z("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: n, ...r } = t;
      if (n === void 0)
        return z("createTag", e, r);
      const i = _(n);
      Array.isArray(i) || o("Invalid_request"), i.length > 32 && o("Resource_limit");
      for (const s of i)
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Ie(s.name);
      return z("createTagWithProperties", e, r, i);
    },
    upsertProperty(e, t = {}, n = {}) {
      return z("upsertProperty", e, t, n);
    },
    removeProperty: (e) => z("removeProperty", e),
    addBlockTag(e, t) {
      return z("addBlockTag", k(e), k(t));
    },
    removeBlockTag(e, t) {
      return z("removeBlockTag", k(e), k(t));
    },
    addTagProperty(e, t) {
      return z("addTagProperty", k(e), k(t));
    },
    removeTagProperty(e, t) {
      return z("removeTagProperty", k(e), k(t));
    },
    addTagExtends(e, t) {
      return z("addTagExtends", k(e), k(t));
    },
    removeTagExtends(e, t) {
      return z("removeTagExtends", k(e), k(t));
    },
    setPropertyNodeTags(e, t) {
      return z("setPropertyNodeTags", k(e), t);
    },
    addPropertyValueChoices(e, t) {
      return z("addPropertyValueChoices", k(e), t.map(k));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return oe("macro-render", e);
    },
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(e) {
      (e === null || typeof e != "object") && o("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await h((n) => n.setBulletThreading(t));
    },
    insertBatchBlock(e, t, n = {}) {
      const r = k(e), i = Kt(t), s = Zt(n);
      return h((u) => u.insertBatchBlock(r, i, s));
    },
    prependBlockInPage(e, t, n = {}) {
      const r = k(e), i = re(t), s = pt(n);
      return h(
        (u) => u.insertPageBlock(r, i, "prepend", s)
      );
    },
    appendBlockInPage(e, t, n = {}) {
      const r = k(e), i = re(t), s = pt(n);
      return h(
        (u) => u.insertPageBlock(r, i, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const n = k(e), r = Pe(t, !0);
      return h((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const n = k(e), r = Pe(t);
      return h((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    createBlock(e, t, n = {}) {
      const r = k(e), i = re(t), s = _(n);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      const { properties: u = {}, ...m } = s, q = Pe(u), x = Fe(m);
      return h(
        (w) => w.createBlockWithProperties(r, i, x, q)
      );
    },
    getCurrentPageBlocksTree() {
      return h((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return h((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const n = k(e), r = Yt(t);
      return h((i) => i.getBlockProperty(n, r));
    },
    getPageProperties(e) {
      const t = k(e);
      return h((n) => n.getPageProperties(t));
    },
    getTodayPage() {
      return h((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && o("Unsupported"), h((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = k(e);
      return h((n) => n.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = k(e);
      return h((n) => n.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = k(e);
      return h((n) => n.removeBlock(t));
    },
    moveBlock(e, t, n = {}) {
      const r = k(e), i = k(t), s = _(n);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([u, m]) => !["before", "children"].includes(u) || typeof m != "boolean"
      ) || s.before && s.children) && o("Invalid_request"), h((u) => u.moveBlock(r, i, s));
    },
    createPage(e, t, n = {}) {
      const r = re(e), i = _(n);
      if (r.trim() || o("Invalid_request"), t !== void 0) {
        const s = _(t);
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Object.keys(s).length && o("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const [s, u] of Object.entries(i))
        s === "customUUID" ? (typeof u != "string" && o("Invalid_request"), Fe({ customUUID: u })) : s === "redirect" ? u !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(s) ? o("Unsupported") : o("Invalid_request");
      return h((s) => s.createPage(r, i));
    },
    renamePage(e, t) {
      const n = k(e), r = re(t);
      return r.trim() || o("Invalid_request"), h((i) => i.renamePage(n, r));
    },
    deletePage(e) {
      const t = k(e);
      return h((n) => n.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = k(e);
      return h((n) => n.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = k(e);
      return h((n) => n.getSiblingBlock("next", t));
    },
    async checkEditing() {
      return (await h((e) => e.getEditingState()))?.blockUuid ?? !1;
    },
    async getEditingBlockContent() {
      return (await h((e) => e.getEditingState()))?.text ?? null;
    },
    getCurrentBlock: () => h((e) => e.getCurrentBlock()),
    getCurrentPage: () => h((e) => e.getCurrentPage()),
    getBlock(e, t) {
      const n = yt(t), r = k(e);
      return h(
        (i) => n ? i.getBlockTree(r) : i.getBlock(r)
      );
    },
    getPage(e, t) {
      yt(t) && o("Unsupported");
      const n = k(e);
      return h((r) => r.getPage(n));
    },
    getBlockProperties(e) {
      const t = k(e);
      return h((n) => n.getBlockProperties(t));
    },
    insertBlock(e, t, n) {
      const r = k(e), i = re(t), s = Fe(n);
      return h((u) => u.insertBlock(r, i, s));
    },
    updateBlock(e, t, n = {}) {
      const r = k(e), i = re(t), s = _(n);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      for (const m of Object.keys(s))
        m === "schema" && o("Unsupported"), m !== "properties" && o("Invalid_request");
      const u = "properties" in s ? s.properties : {};
      (!u || typeof u != "object" || Array.isArray(u)) && o("Invalid_request"), Object.keys(u).length > 32 && o("Resource_limit");
      for (const [m, q] of Object.entries(u))
        Ie(m), q !== null && !["string", "number", "boolean"].includes(typeof q) && o("Unsupported");
      return h(
        (m) => m.updateBlock(
          r,
          i,
          u
        )
      );
    },
    upsertBlockProperty(e, t, n, r) {
      const i = k(e), s = Ie(t), u = _(n);
      if (u === null && o("Invalid_request"), Array.isArray(u) || r?.reset || r?.entityId) {
        const m = _(r ?? {});
        for (const [q, x] of Object.entries(m))
          (!["reset", "entityId"].includes(q) || typeof x != "boolean") && o("Invalid_request");
        return z(
          "assignProperty",
          i,
          s,
          Array.isArray(u) ? u : [u],
          m.reset ?? !1,
          m.entityId ?? !1
        );
      }
      return typeof u != "string" && typeof u != "number" && typeof u != "boolean" && o("Unsupported"), Qt(r, ["reset", "entityId"], !0), h((m) => m.upsertBlockProperty(i, s, u));
    },
    removeBlockProperty(e, t) {
      const n = k(e), r = Ie(t);
      return h((i) => i.removeBlockProperty(n, r));
    },
    getPageLinkedReferences(e) {
      const t = k(e);
      return h((n) => n.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return Be("block-context-menu", e, t);
    }
  }),
  DB: Y({
    onChanged: kt,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), kt(({ blocks: n, txData: r, txMeta: i }) => {
        const s = n.find((u) => u.uuid === e);
        if (s) return t(s, r, i);
      });
    },
    q: bt,
    datascriptQuery: bt,
    querySimple: cn
  }),
  state: yn,
  ui: p,
  useSettingsSchema(e) {
    if (!pe) return Promise.reject(new Q("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((n) => {
      const r = _(n);
      return (!r || typeof r != "object" || Array.isArray(r) || typeof r.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !["boolean", "number", "string", "enum"].includes(String(r.type))) && o("Invalid_request"), r.type === "enum" && !Array.isArray(r.choices) && o("Invalid_request"), r;
    });
    return h((n) => n.useSettingsSchema(t));
  },
  Settings: Y({
    async all() {
      const e = await h((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    },
    async get(e) {
      const t = await h((r) => r.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
      const n = t;
      return Object.prototype.hasOwnProperty.call(n, e) ? n[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request");
      const n = _(t);
      return typeof n != "boolean" && typeof n != "number" && typeof n != "string" && o("Unsupported"), h((r) => r.updateSetting(e, n));
    }
  }),
  Network: Y({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = wt(e);
      return mn(await h((n) => n.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const n = wt(e), r = vn(t);
      await kn();
      const i = _(await h((u) => u.networkFetchStream(n)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && o("Invalid_request");
      const s = i.streamId;
      return Ce.set(s, r), Y({
        streamId: s,
        async cancel() {
          Ce.delete(s), await h((u) => u.networkCancelStream(s));
        }
      });
    }
  }),
  UI: Y({
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(e) {
      typeof e != "string" && o("Invalid_request"), await h((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, n) {
      const r = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(r)) && o("Invalid_request");
      const i = await h((u) => u.showToast(e, r)), s = _(i);
      return typeof s.key == "string" ? s.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return Ye("panel", e, t);
    },
    async setTree(e, t) {
      const n = Xe(e);
      await st(n, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && o("Invalid_request"), Ye("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && o("Invalid_request"), Ye("popup", e, t);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(e, t) {
      (typeof e != "string" || typeof t != "boolean") && o("Invalid_request"), await h((n) => n.setSurfaceVisible(e, t));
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
      await h((n) => n.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const n = Xe(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await h((r) => r.exportSurfacePng(n, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const n = Xe(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await h((r) => r.exportSurfaceSvg(n, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return oe("key", e);
    }
  }),
  App: Y({
    navigate(e) {
      return h((t) => t.navigate(mt(e)));
    },
    openInSidebar(e) {
      return h((t) => t.openInSidebar(mt(e)));
    },
    /* Browser-style navigation history. These are the portable equivalent
       of Logseq's go/backward and go/forward command invocations. */
    navigateBack() {
      return h((e) => e.navigateBack());
    },
    navigateForward() {
      return h((e) => e.navigateForward());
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
      return Be("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return Be("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return Be("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return oe("settings", e);
    },
    onThemeModeChanged(e) {
      return oe("theme", e);
    },
    onGraphChanged(e) {
      return oe("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return oe("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = _(await h((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    }
  }),
  Commands: Y({
    registerEditorCommand(e, t) {
      if (!pe) return Promise.reject(new Q("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const n = _(e);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((i) => {
        const s = i.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && o("Invalid_request"), (F(n.key) > 64 || F(n.label) > 128) && o("Resource_limit");
      const r = { key: n.key, label: n.label };
      return h(
        (i) => i.registerEditorCommand(
          r,
          (s) => je(s, async () => {
            const u = await t();
            return _(u), u;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: j });
Object.defineProperty(globalThis, "console", {
  value: Y({
    log: (...e) => ae("info", e),
    info: (...e) => ae("info", e),
    warn: (...e) => ae("warn", e),
    error: (...e) => ae("error", e),
    debug: (...e) => ae("debug", e)
  })
});
async function Ot() {
  for (; ; ) {
    for (; be.size; ) await Promise.allSettled([...be]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), be.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function je(e, t) {
  ye && o("Invalid_request"), ye = e;
  try {
    const n = await t();
    return nt && (nt = !1, Et()), await Ot(), n;
  } finally {
    try {
      for (; xe.length; ) {
        const n = xe.shift();
        await h((r) => r.log(n.level, n.text));
      }
      if (de) {
        const n = de;
        de = 0, await h(
          (r) => r.log("warn", `${n} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      xe.length = 0, Je = 0, de = 0, ye = null;
    }
  }
}
async function Mn(e) {
  if (pe && o("Invalid_request"), Ke) return [];
  pe = !0;
  try {
    return await je(e, async () => {
      me = Jt(await h((n) => n.getPluginInfo())), Ke = !0;
      const t = [];
      for (const n of Qe.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const r = n.callback?.(me);
            return n.resolve(), r;
          }).then(
            () => n.resolve(),
            (r) => {
              throw n.reject(r), r;
            }
          )
        );
      return await Promise.all(t), await Ot(), [];
    });
  } catch (t) {
    for (const n of Qe.splice(0))
      n.reject(t);
    throw t;
  } finally {
    pe = !1;
  }
}
const ge = 96, he = 180, In = 24, An = 80, qn = 320, _t = 240, Pn = 1120, xn = 680, ne = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/, Sn = "#33415566", $e = "#7dd3fc", Cn = "#22d3ee", It = "#c4b5fd", At = "#fbbf24", qt = "#f472b6", ze = "#e2e8f0", _e = "#94a3b8", Pt = "#020617", Ue = "#0f172acc", Ze = "#33415580";
function fe(e) {
  return typeof e == "string" ? e : "";
}
function xt(e, t = 28) {
  const n = Array.from(e);
  return n.length > t ? `${n.slice(0, t - 1).join("")}…` : e;
}
function jn(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n += 1)
    t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
  return t >>> 0;
}
function En(e) {
  let t = e || 1;
  return () => (t = Math.imul(t ^ t >>> 15, t | 1), t ^= t + Math.imul(t ^ t >>> 7, t | 61), ((t ^ t >>> 14) >>> 0) / 4294967296);
}
function qe(e, t) {
  return e < t ? `${e}->${t}` : `${t}->${e}`;
}
function On(e, t, n, r) {
  const i = e.length, s = En(jn(e.join("|"))), u = /* @__PURE__ */ new Map();
  e.forEach((I, X) => u.set(I, X));
  const m = [...e].sort((I, X) => (t[X] ?? 0) - (t[I] ?? 0) || I.localeCompare(X)), q = r && u.has(r) ? r : "", x = Math.max(2, Math.min(10, Math.round(Math.sqrt(Math.max(1, i))))), w = m.filter((I) => I !== q).slice(0, x), U = new Set(w), M = /* @__PURE__ */ new Map();
  w.forEach((I, X) => {
    M.set(I, Math.PI * 2 * X / Math.max(1, w.length) - Math.PI / 2);
  });
  const C = /* @__PURE__ */ new Map();
  for (const I of n)
    C.has(I.source) || C.set(I.source, []), C.has(I.target) || C.set(I.target, []), C.get(I.source).push(I.target), C.get(I.target).push(I.source);
  const W = 150 + Math.sqrt(i) * 10, ie = 285 + Math.sqrt(i) * 15;
  return e.map((I, X) => {
    let H = 0, J = 0;
    if (I !== q)
      if (U.has(I)) {
        const Z = M.get(I) ?? 0;
        H = Math.cos(Z) * W, J = Math.sin(Z) * W;
      } else {
        const Z = C.get(I) ?? [];
        let v = "", A = -1;
        for (const ve of Z) {
          const Oe = t[ve] ?? 0;
          M.has(ve) && Oe > A && (v = ve, A = Oe);
        }
        const L = v ? M.get(v) ?? 0 : Math.PI * 2 * (X * 0.61803398875 % 1), G = (s() - 0.5) * (v ? 0.42 : 0.18), K = (s() - 0.5) * 72, Ee = Math.min(46, Math.sqrt(Math.max(0, t[I] ?? 0)) * 9), ee = ie + K - Ee, se = L + G;
        H = Math.cos(se) * ee, J = Math.sin(se) * ee;
      }
    return {
      id: I,
      title: I,
      degree: t[I] ?? 0,
      x: H,
      y: J,
      radius: 5 + Math.min(10, Math.sqrt(t[I] ?? 0) * 2.2)
    };
  });
}
function Tn(e, t, n, r, i, s, u, m = 0) {
  const q = {}, x = {}, w = /* @__PURE__ */ new Map();
  for (const [v, A, L, G] of e) {
    if (!A || !G || A === G) continue;
    q[A] = v || A, q[G] = L || G;
    const K = qe(A, G);
    w.has(K) || (w.set(K, { id: K, source: A, target: G }), x[A] = (x[A] ?? 0) + 1, x[G] = (x[G] ?? 0) + 1);
  }
  if (t && !q[t] && (q[t] = n, x[t] = x[t] ?? 0), u)
    for (const [v, A] of u) x[v] = A;
  const U = [...w.values()], M = /* @__PURE__ */ new Map();
  for (const v of U)
    M.has(v.source) || M.set(v.source, []), M.has(v.target) || M.set(v.target, []), M.get(v.source).push(v.target), M.get(v.target).push(v.source);
  let C = /* @__PURE__ */ new Set();
  if (r === "local") {
    C.add(t);
    let v = [t];
    for (let A = 0; A < i; A += 1) {
      const L = [];
      for (const G of v)
        for (const K of M.get(G) ?? [])
          C.has(K) || (C.add(K), L.push(K));
      v = L;
    }
  } else
    for (const v of Object.keys(q)) C.add(v);
  const W = s.trim().toLowerCase();
  if (W) {
    const v = /* @__PURE__ */ new Set();
    for (const A of C)
      if ((q[A] ?? "").toLowerCase().includes(W)) {
        v.add(A);
        for (const L of M.get(A) ?? []) v.add(L);
      }
    C = v;
  }
  const ie = C.size;
  let I = [...C];
  I.length > ge && (I.sort((v, A) => v === t ? -1 : A === t ? 1 : (x[A] ?? 0) - (x[v] ?? 0) || (q[v] ?? "").localeCompare(q[A] ?? "")), I = I.slice(0, ge));
  const X = new Set(I);
  let H = U.filter((v) => X.has(v.source) && X.has(v.target));
  const J = H.length;
  if (H.length > he) {
    const v = /* @__PURE__ */ new Map();
    H.forEach((A, L) => {
      v.set(A.id, (x[A.source] ?? 0) + (x[A.target] ?? 0) - L * 1e-4);
    }), H.sort((A, L) => (v.get(L.id) ?? 0) - (v.get(A.id) ?? 0)), H = H.slice(0, he);
  }
  const Z = On(I, x, H, t);
  for (const v of Z) v.title = q[v.id] ?? v.id;
  return {
    nodes: Z,
    edges: H,
    centerId: t,
    totalNodes: Math.max(ie, m),
    totalEdges: J,
    truncated: ie > Z.length || J > H.length,
    mode: r,
    depth: i,
    query: s
  };
}
j.ready(async () => {
  const e = j.state(null), t = j.state(!1), n = j.state(""), r = j.state("local"), i = j.state(1), s = j.state(""), u = j.state(null), m = j.state(null), q = j.state(1), x = j.state(0), w = { offsetX: 180, offsetY: 80, scale: 1 }, U = { width: Pn, height: xn };
  let M = !1, C = null, W = null;
  async function ie() {
    try {
      const c = await j.App.getHostInfo(), a = c?.viewport;
      typeof a?.width == "number" && a.width > 0 && (U.width = a.width), typeof a?.height == "number" && a.height > 0 && (U.height = a.height), M = c?.features?.canvasZoom === !0;
    } catch {
    }
  }
  function I(c, a = "") {
    return `[:find (sample ${c} ?edge)
      :with ?b
      :where
      [?b :block/page ?sp]
      [?b :block/refs ?tp]
      [?sp :block/uuid ?su]
      [?tp :block/uuid ?tu]
      [?tp :block/name ?tn]
      ${a}
      [(tuple ?su ?tu) ?edge]]`;
  }
  function X(c) {
    let a = "";
    for (const d of c)
      d === "\\" || d === '"' ? a += `\\${d}` : d === `
` ? a += "\\n" : d === "\r" ? a += "\\r" : d === "	" ? a += "\\t" : a += d;
    return `"${a}"`;
  }
  function H(c) {
    let a = [""];
    for (const d of c) {
      const l = d.toLowerCase(), f = d.toUpperCase();
      d.codePointAt(0) > 127 && l !== f && a.length * 2 <= 16 ? a = [
        ...a.map((y) => y + l),
        ...a.map((y) => y + f)
      ] : a = a.map((y) => y + l);
    }
    return [...new Set(a)];
  }
  function J(c) {
    const a = c.trim().toLowerCase();
    return a ? `[?sp :block/title ?stitle]
      [?tp :block/title ?ttitle]
      [(clojure.string/lower-case ?stitle) ?slow]
      [(clojure.string/lower-case ?ttitle) ?tlow]
      (or-join [?slow ?tlow]
        ${H(a).flatMap((f) => {
      const g = X(f);
      return [
        `[(clojure.string/includes? ?slow ${g})]`,
        `[(clojure.string/includes? ?tlow ${g})]`
      ];
    }).join(`
        `)})` : "";
  }
  const Z = 160;
  function v(c, a, d, l, f = []) {
    const g = [...new Set(c.filter(($) => ne.test($)))];
    if (!g.length) return null;
    const y = g.map(($) => `#uuid "${$}"`).join(" "), E = y, B = a === "outside" ? [...new Set(f.filter(($) => ne.test($)))].map(($) => `[(!= ?tu #uuid "${$}")]`).join(`
        `) : "", O = a === "outside" ? [...new Set(f.filter(($) => ne.test($)))].map(($) => `[(!= ?su #uuid "${$}")]`).join(`
        `) : "", S = l ? `[(tuple #uuid "${l[0]}" #uuid "${l[1]}") ?floor]
        [(> ?edge ?floor)]` : "", R = d === "outgoing" ? `[(ground [${E}]) [?su ...]]
        [?sp :block/uuid ?su]
        [?b :block/page ?sp]
        [?b :block/refs ?tp]
        [?tp :block/uuid ?tu]
        ${a === "both" ? `[(ground #{${y}}) ?target-scope]
        [(contains? ?target-scope ?tu)]` : ""}
        ${B}` : `[(ground [${E}]) [?tu ...]]
        [?tp :block/uuid ?tu]
        [?b :block/refs ?tp]
        [?b :block/page ?sp]
        [?sp :block/uuid ?su]
        ${a === "both" ? `[(ground #{${y}}) ?source-scope]
        [(contains? ?source-scope ?su)]` : ""}
        ${O}`;
    return `[:find (min ${Z} ?edge)
      :where
      ${R}
      [?tp :block/name ?tn]
      ${S}
      [(tuple ?su ?tu) ?edge]]`;
  }
  function A(c, a) {
    if (Array.isArray(c)) {
      if (c.length === 2 && typeof c[0] == "string" && typeof c[1] == "string" && ne.test(c[0]) && ne.test(c[1])) {
        a.push([c[0], c[1]]);
        return;
      }
      for (const d of c) A(d, a);
    }
  }
  function L(c) {
    const a = [];
    A(c, a);
    const d = /* @__PURE__ */ new Set(), l = [];
    for (const [f, g] of a) {
      if (f === g) continue;
      const y = qe(f, g);
      d.has(y) || (d.add(y), l.push([f, g]));
    }
    return l;
  }
  async function G(c) {
    return L(await j.DB.q(c));
  }
  function K(c, a) {
    const d = /* @__PURE__ */ new Set(), l = [], f = Math.max(c.length, a.length);
    for (let g = 0; g < f; g += 1)
      for (const y of [c[g], a[g]]) {
        if (!y) continue;
        const E = qe(y[0], y[1]);
        d.has(E) || (d.add(E), l.push(y));
      }
    return l;
  }
  async function Ee(c, a, d, l, f = []) {
    const g = v(c, a, d, l, f);
    if (!g) return { pairs: [], rawCount: 0 };
    const y = [];
    return A(await j.DB.q(g), y), y.length ? {
      pairs: L(y),
      rawCount: y.length,
      after: y[y.length - 1]
    } : { pairs: [], rawCount: 0 };
  }
  async function ee(c, a, d = []) {
    let l = [], f = [], g, y, E = !1, B = a === "both", O = [];
    for (; (!E || !B) && O.length < he; ) {
      if (!E) {
        const S = await Ee(c, a, "outgoing", g, d);
        l = se(l, S.pairs), g = S.after, E = S.rawCount < Z;
      }
      if (!B) {
        const S = await Ee(c, a, "incoming", y, d);
        f = se(f, S.pairs), y = S.after, B = S.rawCount < Z;
      }
      O = K(l, f);
    }
    return O.slice(0, he);
  }
  function se(...c) {
    const a = /* @__PURE__ */ new Set(), d = [];
    for (const l of c)
      for (const f of l) {
        const g = qe(f[0], f[1]);
        a.has(g) || (a.add(g), d.push(f));
      }
    return d;
  }
  function ve(c) {
    const a = [...new Set(c.filter((l) => ne.test(l)))];
    return a.length ? `[:find ?title ?uuid
      :where
      [(ground [${a.map((l) => `#uuid "${l}"`).join(" ")}]) [?uuid ...]]
      [?page :block/uuid ?uuid]
      [?page :block/title ?title]]` : null;
  }
  function Oe(c) {
    return (Array.isArray(c) ? c : []).filter(
      (a) => Array.isArray(a) && a.length >= 2 && typeof a[0] == "string" && typeof a[1] == "string"
    );
  }
  async function Tt(c) {
    const a = /* @__PURE__ */ new Map(), d = [...new Set(c.filter((l) => ne.test(l)))];
    for (let l = 0; l < d.length; l += _t) {
      const f = ve(d.slice(l, l + _t));
      if (f)
        for (const [g, y] of Oe(await j.DB.q(f))) a.set(y, g || y);
    }
    return a;
  }
  async function we(c, a = []) {
    const d = new Set(a);
    for (const [f, g] of c)
      d.add(f), d.add(g);
    const l = await Tt([...d]);
    return c.map(([f, g]) => [
      l.get(f) || f,
      f,
      l.get(g) || g,
      g
    ]);
  }
  function Le(...c) {
    const a = /* @__PURE__ */ new Set(), d = [];
    for (const l of c)
      for (const f of l) {
        const g = qe(f[1], f[3]);
        a.has(g) || (a.add(g), d.push(f));
      }
    return d;
  }
  function Mt(c, a) {
    const d = /* @__PURE__ */ new Map();
    for (const l of c)
      l[1] === a && l[3] !== a ? d.set(l[3], l[2] || l[3]) : l[3] === a && l[1] !== a && d.set(l[1], l[0] || l[1]);
    return [...d.entries()].map(([l, f]) => ({ id: l, title: f })).sort((l, f) => l.title.localeCompare(f.title) || l.id.localeCompare(f.id));
  }
  function Bt(c, a, d) {
    const l = /* @__PURE__ */ new Map();
    for (const f of c)
      l.set(f[1], (l.get(f[1]) ?? 0) + 1), l.set(f[3], (l.get(f[3]) ?? 0) + 1);
    return [...l.keys()].sort((f, g) => f === a ? -1 : g === a ? 1 : (l.get(g) ?? 0) - (l.get(f) ?? 0) || (d.get(f) ?? f).localeCompare(d.get(g) ?? g) || f.localeCompare(g));
  }
  async function Rt(c, a) {
    const d = await ee([c], "either"), l = await we(d, [c]);
    if (!l.length) return l;
    const f = Mt(l, c), g = [c, ...f.slice(0, ge - 1).map((V) => V.id)], y = await we(await ee(g, "both"));
    if (a === 1) return Le(l, y);
    const E = [c, ...f.map((V) => V.id)], B = f.slice(0, An).map((V) => V.id), O = B.length ? await we(await ee(B, "outside", E)) : [], S = Le(l, y, O), R = /* @__PURE__ */ new Map();
    for (const V of S)
      R.set(V[1], V[0] || V[1]), R.set(V[3], V[2] || V[3]);
    const $ = Bt(S, c, R).slice(0, ge), Te = await we(await ee($, "both"));
    return Le(l, y, O, Te);
  }
  function $t(c, a) {
    const d = new Set(a), l = [], f = [];
    for (const g of c) {
      const y = d.has(g[0]), E = d.has(g[1]);
      y && E ? l.push(g) : (y || E) && f.push(g);
    }
    return se(l, f).slice(0, he);
  }
  async function zt(c, a) {
    const d = await G(I(qn, J(a))), l = /* @__PURE__ */ new Map();
    for (const [O, S] of d)
      l.set(O, (l.get(O) ?? 0) + 1), l.set(S, (l.get(S) ?? 0) + 1);
    const f = [...l.entries()].sort((O, S) => S[1] - O[1] || O[0].localeCompare(S[0])).slice(0, ge).map(([O]) => O);
    c && ne.test(c) && !f.includes(c) && (f.length >= ge ? f[f.length - 1] = c : f.push(c));
    const g = $t(d, f), y = a.trim() ? await ee(f, "both") : [], E = se(y, g).slice(0, he);
    return { rows: await we(E, f), degrees: l, scannedNodes: l.size };
  }
  async function ce() {
    if (!t.value) {
      t.value = !0, n.value = "";
      try {
        let c = await j.Editor.getCurrentPage();
        const a = c?.page?.id;
        a != null && (c = await j.Editor.getPage(a));
        const d = fe(c?.uuid) || fe(c?.name) || fe(c?.title), l = fe(c?.title) || fe(c?.originalName) || fe(c?.name) || "Current page", f = r.value === "global" ? await zt(d, s.value) : null, g = f ? f.rows : await Rt(d, i.value), y = d || g[0]?.[1] || "";
        e.value = Tn(g, y, l, r.value, i.value, s.value, f?.degrees, f?.scannedNodes ?? 0), m.value = y || null, await ie(), at(!1);
      } catch (c) {
        n.value = c instanceof Error ? c.message : String(c);
      } finally {
        t.value = !1;
      }
    }
  }
  function at(c = !0) {
    const a = e.value;
    if (!a || a.nodes.length === 0) return;
    let d = 1 / 0, l = -1 / 0, f = 1 / 0, g = -1 / 0;
    for (const O of a.nodes)
      d = Math.min(d, O.x), l = Math.max(l, O.x), f = Math.min(f, O.y), g = Math.max(g, O.y);
    const y = Math.max(120, l - d + 260), E = Math.max(120, g - f + 200), B = Math.max(0.25, Math.min(1.8, Math.min(U.width / y, U.height / E)));
    w.scale = B, w.offsetX = 70 + (U.width - y * B) / 2 - d * B, w.offsetY = 70 + (U.height - E * B) / 2 - f * B, q.value = w.scale >= 1.15 ? 2 : w.scale >= 0.7 ? 1 : 0, c && (x.value += 1);
  }
  function Ut(c, a) {
    const d = e.value;
    if (!d) return null;
    let l = null, f = 1 / 0;
    for (const g of d.nodes) {
      const y = Math.hypot(g.x - c, g.y - a), E = Math.max(12, g.radius + 5);
      y <= E && y < f && (l = g, f = y);
    }
    return l;
  }
  function Dt(c) {
    const a = c;
    if (!a || typeof a.x != "number" || typeof a.y != "number") return;
    const d = Ut(a.x, a.y);
    if (a.type === "down") {
      C = { x: a.x, y: a.y, id: d?.id ?? null };
      return;
    }
    if (a.type === "move") {
      const l = d?.id ?? null;
      u.value !== l && (u.value = l);
      return;
    }
    if (a.type === "up" && C) {
      const l = Math.hypot(a.x - C.x, a.y - C.y), f = d?.id ?? null, g = C.id;
      if (C = null, l < 7 && f && f === g) {
        m.value = f;
        const y = Date.now();
        W?.id === f && y - W.at < 450 ? (W = null, j.UI.setPopupVisible("main", !1).then(
          () => j.App.navigate({ kind: "page", uuid: f })
        )) : W = { id: f, at: y };
      }
    }
  }
  function Nt(c) {
    const a = c;
    if (!a || typeof a.deltaY != "number") return;
    const d = w.scale, l = Math.abs(a.deltaY), f = l >= 20 ? l / 100 : l, g = Math.min(2, f) * Math.sign(a.deltaY), y = Math.min(3.2, Math.max(0.25, d * Math.exp(g * 0.18)));
    if (Math.abs(y - d) < 1e-4) return;
    const E = typeof a.x == "number" ? a.x : 0, B = typeof a.y == "number" ? a.y : 0, O = w.offsetX + E * d, S = w.offsetY + B * d;
    w.scale = y, w.offsetX = O - E * y, w.offsetY = S - B * y;
    const R = y >= 1.15 ? 2 : y >= 0.7 ? 1 : 0;
    q.value !== R ? q.value = R : x.value += 1;
  }
  await j.UI.popup({ key: "main", title: "Graph View", width: 1, height: 1, chrome: "frameless" }, () => {
    x.value;
    const c = e.value, a = [], d = /* @__PURE__ */ new Map();
    if (c) {
      for (const b of c.edges)
        d.has(b.source) || d.set(b.source, /* @__PURE__ */ new Set()), d.has(b.target) || d.set(b.target, /* @__PURE__ */ new Set()), d.get(b.source).add(b.target), d.get(b.target).add(b.source);
      const S = new Map(c.nodes.map((b) => [b.id, b])), R = [], $ = [];
      let Te = 0;
      const V = (b, D, N, le) => {
        b.length && (a.push(p.path({
          key: `${le}-batch-${Te}`,
          x: 0,
          y: 0,
          commands: [...b],
          stroke: D,
          strokeWidth: N
        })), b.length = 0, Te += 1);
      }, ct = () => V(R, Sn, 1, "edge"), lt = () => V($, $e, 2, "active-edge"), te = u.value, ut = te ? d.get(te) ?? /* @__PURE__ */ new Set() : /* @__PURE__ */ new Set(), Ht = new Set([...c.nodes].sort((b, D) => D.degree - b.degree || b.title.localeCompare(D.title)).slice(0, q.value >= 2 ? 18 : 10).map((b) => b.id));
      for (const b of c.edges) {
        const D = S.get(b.source), N = S.get(b.target);
        if (!D || !N) continue;
        te !== null && (b.source === te || b.target === te) ? ($.push(
          { type: "move", x: D.x, y: D.y },
          { type: "line", x: N.x, y: N.y }
        ), $.length >= 240 && lt()) : (R.push(
          { type: "move", x: D.x, y: D.y },
          { type: "line", x: N.x, y: N.y }
        ), R.length >= 240 && ct());
      }
      ct(), lt();
      const Lt = ut.size <= In;
      for (const b of c.nodes) {
        const D = b.id === c.centerId, N = b.id === te || b.id === m.value, le = te !== null && ut.has(b.id), ft = te !== null && !N && !le, We = Ht.has(b.id), Vt = D || N || le && Lt || We, Ge = D ? At : N ? $e : le ? It : We ? qt : Cn, Wt = ft ? "#64748b" : ze, Me = Math.max(3, Math.round(b.radius * 2));
        if (D || N || We) {
          const ue = Me + (N ? 12 : 8);
          a.push(p.positioned({
            key: `halo-${b.id}`,
            x: b.x - ue / 2,
            y: b.y - ue / 2,
            child: p.circle({ diameter: ue, fill: `${Ge}22`, stroke: `${Ge}44`, strokeWidth: 1 })
          }));
        }
        if (a.push(p.positioned({
          key: `node-${b.id}`,
          x: b.x - Me / 2,
          y: b.y - Me / 2,
          child: p.circle({
            diameter: Me,
            fill: ft ? "#475569" : Ge,
            stroke: N ? "#f8fafc" : "#020617",
            strokeWidth: N ? 2 : 1
          })
        })), Vt) {
          const ue = xt(b.title, 24), dt = Math.max(34, Array.from(ue).length * 7 + 14), gt = c.nodes.find((Ft) => Ft.id === c.centerId), Gt = gt ? b.x > gt.x : !1;
          a.push(p.positioned({
            key: `label-${b.id}`,
            x: D ? b.x - dt / 2 : Gt ? b.x - b.radius - 10 - dt : b.x + b.radius + 10,
            y: D ? b.y + b.radius + 10 : b.y - 11,
            child: p.row({
              paddingHorizontal: 7,
              paddingVertical: 3,
              background: N ? "#0f172af2" : "#020617cc",
              borderColor: N ? `${$e}88` : "#33415555",
              borderWidth: 1,
              cornerRadius: 8
            }, [p.text({ content: ue, size: D ? 13 : 11, weight: D || N ? 700 : 500, color: Wt, lineHeight: 15 })])
          }));
        }
      }
    }
    const l = c?.nodes.find((S) => S.id === m.value) ?? null, f = l ? d.get(l.id)?.size ?? 0 : 0, g = n.value || (c ? `${c.nodes.length} shown · ${c.edges.length} links · ${c.totalNodes} connected pages scanned${c.truncated ? " · ranked cap" : ""}` : t.value ? "Scanning graph relationships…" : "Open from a page to explore its local graph."), y = p.column({
      gap: 8,
      padding: 12,
      width: 318,
      background: Ue,
      borderColor: Ze,
      borderWidth: 1,
      cornerRadius: 14,
      shadow: !0
    }, [
      p.row({ gap: 8, cross: "center" }, [
        p.column({ gap: 2, shrink: 1 }, [
          p.text({ content: "Graph View", size: 17, weight: 700, color: ze, lineHeight: 21 }),
          p.text({ content: r.value === "local" ? "Entity neighborhood" : "Ranked graph constellation", size: 11, color: _e, lineHeight: 14 })
        ]),
        p.button({
          label: r.value === "local" ? "Local" : "Global",
          variant: "outline",
          onPress: () => {
            r.value = r.value === "local" ? "global" : "local", ce();
          }
        })
      ]),
      p.row({ gap: 6, cross: "center" }, [
        p.input({
          value: s.value,
          placeholder: "Filter visible titles…",
          onChange: (S) => {
            s.value = String(S?.value ?? "");
          },
          onSubmit: () => void ce()
        }),
        p.button({ label: t.value ? "…" : "Apply", variant: "primary", onPress: () => void ce() })
      ]),
      p.text({ content: g, size: 11, color: n.value ? "#fca5a5" : _e, lineHeight: 15 })
    ]), E = p.row({
      gap: 6,
      padding: 8,
      cross: "center",
      background: Ue,
      borderColor: Ze,
      borderWidth: 1,
      cornerRadius: 12,
      shadow: !0
    }, [
      ...r.value === "local" ? [p.button({
        label: `Depth ${i.value}`,
        variant: "outline",
        onPress: () => {
          i.value = i.value === 1 ? 2 : 1, ce();
        }
      })] : [],
      p.button({ label: "Fit", variant: "outline", onPress: () => void ie().then(() => at()) }),
      p.button({ label: "Close", variant: "ghost", onPress: () => void j.UI.setPopupVisible("main", !1) })
    ]), B = (S, R) => p.row({ gap: 7, cross: "center" }, [
      p.circle({ diameter: 8, fill: S }),
      p.text({ content: R, size: 11, color: _e, lineHeight: 14 })
    ]), O = l ? p.column({
      gap: 8,
      padding: 12,
      width: 292,
      background: Ue,
      borderColor: `${$e}66`,
      borderWidth: 1,
      cornerRadius: 14,
      shadow: !0
    }, [
      p.column({ gap: 3 }, [
        p.text({ content: xt(l.title, 38), size: 15, weight: 700, color: ze, lineHeight: 19 }),
        p.text({ content: `${l.degree} references · ${f} visible neighbors`, size: 11, color: _e, lineHeight: 14 })
      ]),
      p.row({ gap: 6, flexWrap: !0 }, [
        p.button({
          label: "Open page",
          variant: "primary",
          onPress: () => void j.UI.setPopupVisible("main", !1).then(
            () => j.App.navigate({ kind: "page", uuid: l.id })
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
      B(At, "Current page"),
      B(qt, "Highly connected hub"),
      B(It, "Neighbor of focus"),
      p.text({ content: "Drag to pan · wheel to zoom · click an entity", size: 10, color: "#64748b", lineHeight: 13 })
    ]);
    return !c || c.nodes.length === 0 ? p.overlay([
      p.column({ background: Pt, heightViewport: 1 }, []),
      p.align({ alignment: "top-leading", child: p.column({ padding: 16 }, [y]) }),
      p.align({ alignment: "top-trailing", child: p.column({ padding: 16 }, [E]) }),
      p.align({ alignment: "center", child: p.column({ gap: 8, padding: 18, width: 360, cross: "center", background: Ue, borderColor: Ze, borderWidth: 1, cornerRadius: 16, shadow: !0 }, [
        p.text({ content: t.value ? "Scanning relationships…" : "No connected entities in this scope", size: 15, weight: 700, color: ze, align: "center" }),
        p.text({ content: n.value || "Try Global mode, depth 2, or clear the title filter.", size: 12, color: n.value ? "#fca5a5" : _e, align: "center", lineHeight: 16 })
      ]) })
    ]) : p.overlay([
      p.canvas({
        children: a,
        background: Pt,
        offsetX: w.offsetX,
        offsetY: w.offsetY,
        scale: w.scale,
        panEnabled: !0,
        ...M ? { zoomEnabled: !0 } : { onWheel: Nt },
        onPointer: Dt,
        onViewport: (S) => {
          const R = S;
          if (!R || typeof R.offsetX != "number") return;
          w.offsetX = R.offsetX, w.offsetY = R.offsetY ?? w.offsetY, w.scale = R.scale ?? w.scale;
          const $ = w.scale >= 1.15 ? 2 : w.scale >= 0.7 ? 1 : 0;
          q.value !== $ && (q.value = $);
        }
      }),
      p.align({ alignment: "top-leading", child: p.column({ padding: 16 }, [y]) }),
      p.align({ alignment: "top-trailing", child: p.column({ padding: 16 }, [E]) }),
      p.align({ alignment: "bottom-leading", child: p.column({ padding: 16 }, [O]) })
    ]);
  });
  async function Ve() {
    await j.UI.setPopupVisible("main", !0), await ce();
  }
  await j.App.registerToolbarItem(
    { key: "graph-view", label: "Open graph view", icon: "hierarchy" },
    Ve
  ), await j.App.registerShortcut(
    { key: "graph-view-open", label: "Open graph view", binding: "ctrl+alt+g" },
    Ve
  ), await j.App.registerCommandPalette(
    { key: "graph-view-palette", label: "Graph View: open graph explorer" },
    Ve
  ), j.App.onGraphChanged(() => {
    e.value && ce();
  });
});
export {
  Mn as run
};
