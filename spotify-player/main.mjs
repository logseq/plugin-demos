const qe = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class x extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const Qe = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function i(e) {
  throw new x(e);
}
function I(e) {
  let t = 0;
  for (const r of e) {
    const n = r.codePointAt(0);
    n >= 55296 && n <= 57343 && i("Invalid_request"), t += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return t;
}
function y(e) {
  let t = 0, r = 0;
  const n = /* @__PURE__ */ new Set();
  function o(a) {
    const u = I(a);
    return r += u, (u > 32768 || r > 65536) && i("Resource_limit"), a;
  }
  function s(a, u) {
    if ((++t > 4096 || u > 16 || (r += 16) > 65536) && i("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return o(a);
    if (typeof a == "number")
      return Number.isFinite(a) || i("Invalid_request"), a;
    (typeof a != "object" || n.has(a)) && i("Invalid_request");
    const w = Array.isArray(a), _ = Object.getPrototypeOf(a);
    (w ? _ !== Array.prototype : _ !== Object.prototype && _ !== null) && i("Invalid_request"), n.add(a);
    try {
      const k = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(k).some((B) => typeof B != "string") && i("Invalid_request"), w)
        return a.length > 4096 && i("Resource_limit"), Object.keys(k).length !== a.length + 1 && i("Invalid_request"), Array.from({ length: a.length }, (B, C) => {
          const P = k[String(C)];
          return (!P || !("value" in P)) && i("Invalid_request"), s(P.value, u + 1);
        });
      const S = /* @__PURE__ */ Object.create(null);
      for (const B of Object.keys(k)) {
        const C = k[B];
        "value" in C || i("Invalid_request"), C.value !== void 0 && (S[o(B)] = s(C.value, u + 1));
      }
      return S;
    } finally {
      n.delete(a);
    }
  }
  return s(e, 0);
}
function f(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && i("Invalid_request"), e;
  if (typeof e == "string")
    return y(e), e.length || i("Invalid_request"), e;
  const t = y(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && i("Invalid_request"), { uuid: t.uuid };
}
function Ae(e) {
  if (e === void 0) return !1;
  const t = y(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && i("Invalid_request"), t.includeChildren === !0;
}
function Ye(e) {
  typeof e != "string" && i("Invalid_request"), y(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || i("Invalid_request"), t;
}
function q(e) {
  return new Proxy(Object.freeze(e), {
    get(t, r, n) {
      if (r !== "then")
        return typeof r == "string" && !Object.prototype.hasOwnProperty.call(t, r) && i("Unsupported"), Reflect.get(t, r, n);
    }
  });
}
function Ne(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function ae(e) {
  const t = y(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema"].includes(r) && i("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && i("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(r) || typeof n != "boolean") && i("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && i("Invalid_request"), t;
}
function Z(e, t = !1) {
  const r = y(e);
  (!r || typeof r != "object" || Array.isArray(r)) && i("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && i("Resource_limit");
  for (const [o, s] of n)
    F(o), s === null ? t || i("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && i("Unsupported");
  return Object.fromEntries(n);
}
function Xe(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && i("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && i("Invalid_request"), r === "keepUUID" && n && i("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function et(e) {
  const t = y(e);
  let r = 0, n = 0;
  const o = (s) => {
    ++r > 32 && i("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
    for (const u of Object.keys(s))
      (u === "uuid" || u === "customUUID") && i("Unsupported"), ["content", "properties", "children"].includes(u) || i("Invalid_request");
    typeof s.content != "string" && i("Invalid_request");
    const a = Z(
      "properties" in s ? s.properties : {}
    );
    return n += Object.keys(a).length, n > 32 && i("Resource_limit"), "children" in s && !Array.isArray(s.children) && i("Invalid_request"), {
      content: O(s.content),
      properties: a,
      children: Array.isArray(s.children) ? s.children.map(o) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(o);
}
function Se(e) {
  const t = y(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && i("Invalid_request"), Z("properties" in t ? t.properties : {});
}
function F(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && i("Invalid_request"), I(e) > 64 && i("Resource_limit"), e;
}
function O(e) {
  return typeof e != "string" && i("Invalid_request"), y(e);
}
function tt(e, t, r = !1) {
  if (e === void 0) return;
  const n = y(e);
  (!n || typeof n != "object" || Array.isArray(n)) && i("Invalid_request");
  for (const [o, s] of Object.entries(n))
    t.includes(o) || i("Invalid_request"), r && typeof s != "boolean" && i("Invalid_request"), (!r || s !== !1) && i("Unsupported");
}
function rt(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || i("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > qe.length || t.some((r) => !qe.includes(r)) || new Set(t).size !== t.length) && i("Invalid_request"), q({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let M = null, H = null, fe = !1, $ = !1;
const D = /* @__PURE__ */ new Set(), de = [], G = [];
let ye = 0;
function me(e) {
  return D.add(e), Promise.prototype.then.call(
    e,
    () => D.delete(e),
    () => D.delete(e)
  ), e;
}
class nt extends Promise {
  then(t, r) {
    return me(super.then(t, r));
  }
}
function c(e) {
  if (!M) return Promise.reject(new x("Invalid_request"));
  const t = e(M).catch((r) => {
    throw typeof r == "string" && Qe.has(r) ? new x(r) : r;
  });
  return me(t);
}
function it(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new x("Unsupported")) : fe ? e === void 0 ? Promise.resolve() : Promise.reject(new x("Unsupported")) : new nt(
    (t, r) => de.push({ callback: e, resolve: t, reject: r })
  );
}
const ot = 32, st = 8192, at = 2048;
let N = 0;
function ct(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(y(e));
  } catch (t) {
    if (t instanceof x) return `<${t.code}>`;
    throw t;
  }
}
function lt(e, t) {
  let r = 0, n = "";
  for (const o of e) {
    const s = o.codePointAt(0);
    if (s >= 55296 && s <= 57343) continue;
    const a = s < 128 ? 1 : s < 2048 ? 2 : s < 65536 ? 3 : 4;
    if (r + a > t) break;
    n += o, r += a;
  }
  return n;
}
function E(e, t) {
  if (G.length >= ot) {
    N++;
    return;
  }
  const r = lt(
    t.map(ct).join(" "),
    at
  ), n = I(r);
  if (ye + n > st) {
    N++;
    return;
  }
  ye += n, G.push({ level: e, text: r });
}
function je(e, ...t) {
  (typeof e != "string" || !e.length) && i("Invalid_request");
  const r = y({ query: e, inputs: t });
  return c(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function ut(e) {
  const t = y(e);
  (!t || typeof t.text != "string" || !t.text.length) && i("Invalid_request");
  for (const r of Object.keys(t)) r !== "text" && i("Unsupported");
  return c((r) => r.querySimple(t));
}
const ve = /* @__PURE__ */ new Map(), oe = /* @__PURE__ */ new Map(), ne = /* @__PURE__ */ new Map();
function ft(e) {
  let t = "";
  for (const r of e) t += `${r.length}:${r}`;
  return t;
}
function dt(e) {
  return c(
    (t) => t.allocateCallback(
      (r, n) => Y(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && i("Invalid_request"), t.slot));
}
function yt(e, t, r) {
  const n = ft(e);
  r.set(n, t);
  let o = oe.get(n);
  return o || (o = dt((s) => {
    const a = ve.get(n);
    if (a) return a(s);
  }), oe.set(n, o)), o;
}
function Me(e) {
  ve.delete(e);
  const t = oe.get(e);
  return t ? (oe.delete(e), t) : null;
}
function $e(e) {
  e.length !== 0 && Promise.all(e).then((t) => c((r) => r.releaseCallbacks(t))).catch(
    (t) => E("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function gt(e, t) {
  const r = ne.get(e), n = [];
  for (const o of t.keys())
    if (!r || !r.has(o)) {
      const s = Me(o);
      s && n.push(s);
    }
  $e(n);
}
function pt(e, t) {
  const r = [];
  for (const n of [...ne.get(e) ?? []])
    if (!t.has(n)) {
      const o = Me(n);
      o && r.push(o);
    }
  for (const [n, o] of t) ve.set(n, o);
  t.size === 0 ? ne.delete(e) : ne.set(e, new Set(t.keys())), $e(r);
}
async function ie(e, t, r, n) {
  if (t > 64 && i("Resource_limit"), e !== null && typeof e == "object" && J.has(e))
    return await ie(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await yt(r, e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return I(e) > 65536 && i("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || i("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && i("Resource_limit");
    const o = [];
    for (let s = 0; s < e.length; s++)
      o.push(await ie(e[s], t + 1, [...r, String(s)], n));
    return o;
  }
  if (typeof e == "object") {
    const o = Object.getPrototypeOf(e);
    o !== Object.prototype && o !== null && i("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e)) {
      I(a) > 128 && i("Resource_limit");
      const u = e[a];
      u !== void 0 && (s[a] = await ie(u, t + 1, [...r, a], n));
    }
    return s;
  }
  i("Invalid_request");
}
const be = /* @__PURE__ */ new Map();
let ge = !1, pe = !1, he = !1;
function De() {
  if (be.size !== 0) {
    if (!M) {
      he = !0;
      return;
    }
    pe = !0, !ge && (ge = !0, me(Promise.resolve().then(ht)));
  }
}
async function ke(e, t) {
  const r = /* @__PURE__ */ new Map();
  try {
    const n = await ie(await t(), 0, [e], r);
    await c((o) => o.setUiTree(e, n)), pt(e, r);
  } catch (n) {
    throw gt(e, r), n;
  }
}
async function ht() {
  for (; pe; ) {
    pe = !1;
    for (const [e, t] of be)
      try {
        await ke(e, t);
      } catch (r) {
        E("error", [r instanceof Error ? r : String(r)]);
      }
  }
  ge = !1;
}
const J = /* @__PURE__ */ new WeakSet();
function mt(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, De());
    }
  };
  return J.add(r), r;
}
function ce(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request"), I(e) > 64 && i("Resource_limit"), e;
}
function h(e, t) {
  for (const r of Object.keys(e))
    t.includes(r) || i("Invalid_request");
}
function g(e, t) {
  return Object.freeze({ type: e, ...t });
}
const d = q({
  text(e) {
    return typeof e == "string" ? g("text", { content: e }) : (h(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), g("text", e));
  },
  button(e) {
    return h(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && i("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && i("Invalid_request"), g("button", e);
  },
  input(e) {
    return h(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && i("Invalid_request"), g("text-input", e);
  },
  checkbox(e) {
    return h(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && i("Invalid_request"), g("checkbox", e);
  },
  link(e) {
    return h(e, ["label", "url"]), g("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? g("column", { children: e }) : (h(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), g("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? g("row", { children: e }) : (h(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !J.has(e.flexWrap) && i("Invalid_request"), g("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return g("grid", { columns: 1, children: e });
    h(e, ["columns", "gap", "padding", "children"]);
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && J.has(r)) && i("Invalid_request"), g("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return h(e, ["diameter", "fill", "stroke", "strokeWidth"]), g("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return h(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && i("Invalid_request"), g("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? g("overlay", { children: e }) : (h(e, ["alignment", "children"]), g("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return h(e, ["alignment", "child"]), g("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return h(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && i("Invalid_request"), g("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && J.has(t)) && i("Invalid_request"), g("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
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
    return Array.isArray(e) ? g("canvas", { children: e }) : (h(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && i("Invalid_request"), g("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return h(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && i("Invalid_request"), Object.freeze({ type: "node", ...e });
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
    return h(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), g("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return h(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && i("Invalid_request"), g("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return h(e, ["tex", "display", "color", "fontSize"]), g("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? g("rich-text", { runs: e }) : (h(e, ["runs"]), g("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return h(e, ["key", "group", "child"]), g("drop-target", e);
  },
  dragSource(e) {
    h(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && i("Invalid_request");
    return g("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return h(e, ["uuid", "editable"]), g("block", e);
  }
});
function te(e, t, r) {
  if (!$) return Promise.reject(new x("Unsupported"));
  typeof r != "function" && i("Invalid_request");
  const n = y(t);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && i("Invalid_request"), e === "shortcut" && typeof n.binding != "string" && i("Invalid_request");
  const o = {
    kind: e,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (o.icon = n.icon), typeof n.text == "string" && n.text.length > 0 && n.text.length <= 8 && (o.text = n.text), n.flip === !0 && (o.flip = !0), typeof n.binding == "string" && (o.binding = n.binding), c(
    (s) => s.registerChrome(
      y(o),
      (a, u) => Y(a, async () => (await r(u), []))
    )
  );
}
function xe(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t.kind, n = Object.keys(t);
  if (r === "page") {
    const o = t.title, s = t.uuid;
    if (typeof o == "string" && o.length > 0 && n.length === 2)
      return { kind: r, title: o };
    if (typeof s == "string" && n.length === 2) return { kind: r, uuid: s };
    i("Invalid_request");
  }
  if (r === "block") {
    const o = t.uuid;
    if (typeof o == "string" && n.length === 2) return { kind: r, uuid: o };
    i("Invalid_request");
  }
  if (r === "journal") {
    const o = t.date;
    if (typeof o == "string" && n.length === 2 && /^\d{4}-\d{2}-\d{2}$/.test(o))
      return { kind: r, date: o };
    i("Invalid_request");
  }
  i("Invalid_request");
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
}, Oe = {
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function T(e, t) {
  return typeof t != "function" && i("Invalid_request"), K[e].push(t), Oe[e] ? Promise.resolve() : c(
    (r) => r.subscribeEvent(
      e,
      (n, o) => Y(n, async () => {
        const s = y(o);
        for (const a of K[e]) await a(s);
        return [];
      })
    )
  ).then(
    () => {
      Oe[e] = !0;
    },
    (r) => {
      const n = K[e].indexOf(t);
      throw n >= 0 && K[e].splice(n, 1), r;
    }
  );
}
const vt = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], bt = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function Te(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  for (const u of Object.keys(r))
    ["url", "method", "headers", "body"].includes(u) || i("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && i("Invalid_request"), I(r.url) > 2048 && i("Resource_limit");
  const o = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  vt.includes(o) || i("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && i("Invalid_request");
    const u = Object.entries(r.headers);
    u.length > 32 && i("Resource_limit");
    const w = /* @__PURE__ */ new Set();
    for (const [_, k] of u) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(_) || I(_) > 64 || typeof k != "string" || /[\u0000-\u001f\u007f]/.test(k)) && i("Invalid_request"), I(k) > 2048 && i("Resource_limit");
      const S = _.toLowerCase();
      (bt.has(S) || w.has(S)) && i("Invalid_request"), w.add(S), s[_] = k;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && i("Invalid_request"), I(r.body) > 24 * 1024 && i("Resource_limit"));
  const a = { url: r.url, method: o, headers: s };
  return typeof r.body == "string" && (a.body = r.body), y(a);
}
function kt(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && i("Invalid_request"), q({
    status: r.status,
    headers: Ne(r.headers),
    body: r.body
  });
}
const Q = /* @__PURE__ */ new Map();
let L = null;
function wt(e) {
  if (e === void 0) return {};
  (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request");
  const t = e, r = {};
  for (const n of Object.keys(t)) {
    ["onResponse", "onChunk", "onDone", "onError"].includes(n) || i("Invalid_request");
    const o = t[n];
    typeof o != "function" && i("Invalid_request"), n === "onResponse" ? r.onResponse = o : n === "onChunk" ? r.onChunk = o : n === "onDone" ? r.onDone = o : r.onError = o;
  }
  return r;
}
async function _t(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = Q.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Ne(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (Q.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (Q.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function It() {
  if (!L) {
    const e = T(
      "network",
      (t) => _t(t)
    );
    L = e, e.catch(() => {
      L === e && (L = null);
    });
  }
  return L;
}
function Pt(e, t) {
  const r = y(t), n = ["key", "title", "width", "height", "chrome"];
  (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => !n.includes(s)) || typeof r.key != "string" || typeof r.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.title.length || r.width !== void 0 && (typeof r.width != "number" || r.width <= 0 || r.width > 1) || r.height !== void 0 && (typeof r.height != "number" || r.height <= 0 || r.height > 1) || r.chrome !== void 0 && r.chrome !== "framed" && r.chrome !== "frameless") && i("Invalid_request"), (I(r.key) > 64 || I(r.title) > 128) && i("Resource_limit");
  const o = { key: r.key, title: r.title, kind: e };
  return typeof r.width == "number" && (o.width = r.width), typeof r.height == "number" && (o.height = r.height), typeof r.chrome == "string" && (o.chrome = r.chrome), o;
}
async function le(e, t, r) {
  r !== void 0 && typeof r != "function" && i("Invalid_request");
  const n = Pt(e, t), o = n.key;
  await c((s) => s.registerSurface(n)), r !== void 0 && (await ke(o, r), be.set(o, r));
}
function b(e, ...t) {
  const r = y([e, ...t]);
  return c((n) => n.graphSchema(r));
}
const re = /* @__PURE__ */ new Set();
function Be(e) {
  typeof e != "function" && i("Invalid_request"), (!H?.grantedCapabilities.includes("graph_read") || !H.grantedCapabilities.includes("db_query")) && i("Permission_denied"), K.db.length || T("db", async (r) => {
    for (const n of [...re])
      re.has(n) && await n(r);
  });
  const t = (r) => e(r);
  return re.add(t), () => {
    re.delete(t);
  };
}
const m = q({
  ready: it,
  get baseInfo() {
    return H || i("Invalid_request"), H;
  },
  Editor: q({
    getAllTags: () => b("getAllTags"),
    getAllProperties: () => b("getAllProperties"),
    getTagsByName: (e) => b("getTagsByName", e),
    getTag: (e) => b("getTag", f(e)),
    getTagObjects: (e) => b("getTagObjects", f(e)),
    getProperty: (e) => b("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: r, ...n } = t;
      if (r === void 0)
        return b("createTag", e, n);
      const o = y(r);
      Array.isArray(o) || i("Invalid_request"), o.length > 32 && i("Resource_limit");
      for (const s of o)
        (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request"), F(s.name);
      return b("createTagWithProperties", e, n, o);
    },
    upsertProperty(e, t = {}, r = {}) {
      return b("upsertProperty", e, t, r);
    },
    removeProperty: (e) => b("removeProperty", e),
    addBlockTag(e, t) {
      return b("addBlockTag", f(e), f(t));
    },
    removeBlockTag(e, t) {
      return b("removeBlockTag", f(e), f(t));
    },
    addTagProperty(e, t) {
      return b("addTagProperty", f(e), f(t));
    },
    removeTagProperty(e, t) {
      return b("removeTagProperty", f(e), f(t));
    },
    addTagExtends(e, t) {
      return b("addTagExtends", f(e), f(t));
    },
    removeTagExtends(e, t) {
      return b("removeTagExtends", f(e), f(t));
    },
    setPropertyNodeTags(e, t) {
      return b("setPropertyNodeTags", f(e), t);
    },
    addPropertyValueChoices(e, t) {
      return b("addPropertyValueChoices", f(e), t.map(f));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return T("macro-render", e);
    },
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(e) {
      (e === null || typeof e != "object") && i("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await c((r) => r.setBulletThreading(t));
    },
    insertBatchBlock(e, t, r = {}) {
      const n = f(e), o = et(t), s = Xe(r);
      return c((a) => a.insertBatchBlock(n, o, s));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = f(e), o = O(t), s = Se(r);
      return c(
        (a) => a.insertPageBlock(n, o, "prepend", s)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = f(e), o = O(t), s = Se(r);
      return c(
        (a) => a.insertPageBlock(n, o, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const r = f(e), n = Z(t, !0);
      return c((o) => o.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = f(e), n = Z(t);
      return c((o) => o.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = f(e), o = O(t), s = y(r);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      const { properties: a = {}, ...u } = s, w = Z(a), _ = ae(u);
      return c(
        (k) => k.createBlockWithProperties(n, o, _, w)
      );
    },
    getCurrentPageBlocksTree() {
      return c((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return c((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = f(e), n = Ye(t);
      return c((o) => o.getBlockProperty(r, n));
    },
    getPageProperties(e) {
      const t = f(e);
      return c((r) => r.getPageProperties(t));
    },
    getTodayPage() {
      return c((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && i("Unsupported"), c((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = f(e);
      return c((r) => r.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = f(e);
      return c((r) => r.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = f(e);
      return c((r) => r.removeBlock(t));
    },
    moveBlock(e, t, r = {}) {
      const n = f(e), o = f(t), s = y(r);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([a, u]) => !["before", "children"].includes(a) || typeof u != "boolean"
      ) || s.before && s.children) && i("Invalid_request"), c((a) => a.moveBlock(n, o, s));
    },
    createPage(e, t, r = {}) {
      const n = O(e), o = y(r);
      if (n.trim() || i("Invalid_request"), t !== void 0) {
        const s = y(t);
        (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request"), Object.keys(s).length && i("Unsupported");
      }
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      for (const [s, a] of Object.entries(o))
        s === "customUUID" ? (typeof a != "string" && i("Invalid_request"), ae({ customUUID: a })) : s === "redirect" ? a !== !1 && i("Unsupported") : ["journal", "class", "schema"].includes(s) ? i("Unsupported") : i("Invalid_request");
      return c((s) => s.createPage(n, o));
    },
    renamePage(e, t) {
      const r = f(e), n = O(t);
      return n.trim() || i("Invalid_request"), c((o) => o.renamePage(r, n));
    },
    deletePage(e) {
      const t = f(e);
      return c((r) => r.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = f(e);
      return c((r) => r.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = f(e);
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
      const r = Ae(t), n = f(e);
      return c(
        (o) => r ? o.getBlockTree(n) : o.getBlock(n)
      );
    },
    getPage(e, t) {
      Ae(t) && i("Unsupported");
      const r = f(e);
      return c((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = f(e);
      return c((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = f(e), o = O(t), s = ae(r);
      return c((a) => a.insertBlock(n, o, s));
    },
    updateBlock(e, t, r = {}) {
      const n = f(e), o = O(t), s = y(r);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      for (const u of Object.keys(s))
        u === "schema" && i("Unsupported"), u !== "properties" && i("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request"), Object.keys(a).length > 32 && i("Resource_limit");
      for (const [u, w] of Object.entries(a))
        F(u), w !== null && !["string", "number", "boolean"].includes(typeof w) && i("Unsupported");
      return c(
        (u) => u.updateBlock(
          n,
          o,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const o = f(e), s = F(t), a = y(r);
      if (a === null && i("Invalid_request"), Array.isArray(a) || n?.reset || n?.entityId) {
        const u = y(n ?? {});
        for (const [w, _] of Object.entries(u))
          (!["reset", "entityId"].includes(w) || typeof _ != "boolean") && i("Invalid_request");
        return b(
          "assignProperty",
          o,
          s,
          Array.isArray(a) ? a : [a],
          u.reset ?? !1,
          u.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && i("Unsupported"), tt(n, ["reset", "entityId"], !0), c((u) => u.upsertBlockProperty(o, s, a));
    },
    removeBlockProperty(e, t) {
      const r = f(e), n = F(t);
      return c((o) => o.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = f(e);
      return c((r) => r.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return te("block-context-menu", e, t);
    }
  }),
  DB: q({
    onChanged: Be,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && i("Invalid_request"), Be(({ blocks: r, txData: n, txMeta: o }) => {
        const s = r.find((a) => a.uuid === e);
        if (s) return t(s, n, o);
      });
    },
    q: je,
    datascriptQuery: je,
    querySimple: ut
  }),
  state: mt,
  ui: d,
  useSettingsSchema(e) {
    if (!$) return Promise.reject(new x("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && i("Invalid_request");
    const t = e.map((r) => {
      const n = y(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && i("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && i("Invalid_request"), n;
    });
    return c((r) => r.useSettingsSchema(t));
  },
  Settings: q({
    async all() {
      const e = await c((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request"), e;
    },
    async get(e) {
      const t = await c((n) => n.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
      const r = t;
      return Object.prototype.hasOwnProperty.call(r, e) ? r[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request");
      const r = y(t);
      return typeof r != "boolean" && typeof r != "number" && typeof r != "string" && i("Unsupported"), c((n) => n.updateSetting(e, r));
    }
  }),
  Network: q({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = Te(e);
      return kt(await c((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = Te(e), n = wt(t);
      await It();
      const o = y(await c((a) => a.networkFetchStream(r)));
      (!o || typeof o != "object" || Array.isArray(o) || typeof o.streamId != "number" || !Number.isInteger(
        o.streamId
      )) && i("Invalid_request");
      const s = o.streamId;
      return Q.set(s, n), q({
        streamId: s,
        async cancel() {
          Q.delete(s), await c((a) => a.networkCancelStream(s));
        }
      });
    }
  }),
  UI: q({
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(e) {
      typeof e != "string" && i("Invalid_request"), await c((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, r) {
      const n = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(n)) && i("Invalid_request");
      const o = await c((a) => a.showToast(e, n)), s = y(o);
      return typeof s.key == "string" ? s.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return le("panel", e, t);
    },
    async setTree(e, t) {
      const r = ce(e);
      await ke(r, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && i("Invalid_request"), le("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && i("Invalid_request"), le("popup", e, t);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(e, t) {
      (typeof e != "string" || typeof t != "boolean") && i("Invalid_request"), await c((r) => r.setSurfaceVisible(e, t));
    },
    /* Anchor a popup surface to a viewport rect. Passing null clears the
       explicit anchor and restores the surface's normal toolbar/cover
       placement. The rect is input geometry, not a layout channel. */
    async setPopupAnchor(e, t) {
      if (typeof e != "string" && i("Invalid_request"), t !== null) {
        (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
        for (const r of ["x", "y", "width", "height"])
          (typeof t[r] != "number" || !Number.isFinite(t[r])) && i("Invalid_request");
        (t.width < 0 || t.height < 0) && i("Invalid_request");
      }
      await c((r) => r.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const r = ce(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await c((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = ce(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await c((n) => n.exportSurfaceSvg(r, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return T("key", e);
    }
  }),
  App: q({
    navigate(e) {
      return c((t) => t.navigate(xe(e)));
    },
    openInSidebar(e) {
      return c((t) => t.openInSidebar(xe(e)));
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
      return te("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return te("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return te("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return T("settings", e);
    },
    onThemeModeChanged(e) {
      return T("theme", e);
    },
    onGraphChanged(e) {
      return T("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return T("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = y(await c((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request"), e;
    }
  }),
  Commands: q({
    registerEditorCommand(e, t) {
      if (!$) return Promise.reject(new x("Unsupported"));
      typeof t != "function" && i("Invalid_request");
      const r = y(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((o) => {
        const s = o.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && i("Invalid_request"), (I(r.key) > 64 || I(r.label) > 128) && i("Resource_limit");
      const n = { key: r.key, label: r.label };
      return c(
        (o) => o.registerEditorCommand(
          n,
          (s) => Y(s, async () => {
            const a = await t();
            return y(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: m });
Object.defineProperty(globalThis, "console", {
  value: q({
    log: (...e) => E("info", e),
    info: (...e) => E("info", e),
    warn: (...e) => E("warn", e),
    error: (...e) => E("error", e),
    debug: (...e) => E("debug", e)
  })
});
async function He() {
  for (; ; ) {
    for (; D.size; ) await Promise.allSettled([...D]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), D.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function Y(e, t) {
  M && i("Invalid_request"), M = e;
  try {
    const r = await t();
    return he && (he = !1, De()), await He(), r;
  } finally {
    try {
      for (; G.length; ) {
        const r = G.shift();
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
      G.length = 0, ye = 0, N = 0, M = null;
    }
  }
}
async function St(e) {
  if ($ && i("Invalid_request"), fe) return [];
  $ = !0;
  try {
    return await Y(e, async () => {
      H = rt(await c((r) => r.getPluginInfo())), fe = !0;
      const t = [];
      for (const r of de.splice(0))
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
      return await Promise.all(t), await He(), [];
    });
  } catch (t) {
    for (const r of de.splice(0))
      r.reject(t);
    throw t;
  } finally {
    $ = !1;
  }
}
const Ce = "#e2e8f0", R = "#94a3b8", qt = "#0f172a", Ue = "#334155", Re = "#1db954";
function Ee(e) {
  const r = e?.preferences?.themeMode ?? e?.themeMode ?? e?.mode;
  return r === "dark" || r === "light" ? r : null;
}
function A(e) {
  return typeof e == "string" ? e : "";
}
function z(e, t) {
  const r = Array.from(e);
  return r.length > t ? `${r.slice(0, t - 1).join("")}…` : e;
}
function ze(e) {
  const t = Math.max(0, Math.floor(e / 1e3)), r = Math.floor(t / 60), n = t % 60;
  return `${r}:${n.toString().padStart(2, "0")}`;
}
function We(e) {
  return (e?.artists ?? []).map((t) => A(t.name)).filter(Boolean).join(", ");
}
function Ve(e) {
  const t = e?.album?.images ?? [];
  return A(t[0]?.url ?? t[1]?.url);
}
function ue(e) {
  const t = e?.item;
  return {
    trackName: A(t?.name) || "Nothing playing",
    artists: We(t) || "Open Spotify on a device, then refresh.",
    album: A(t?.album?.name),
    imageUrl: Ve(t),
    previewUrl: A(t?.preview_url),
    isPlaying: e?.is_playing === !0,
    progressMs: e?.progress_ms ?? 0,
    durationMs: t?.duration_ms ?? 0,
    deviceName: A(e?.device?.name) || "No active device",
    volume: e?.device?.volume_percent ?? 50,
    empty: !t
  };
}
function At(e) {
  return {
    name: A(e.name),
    artists: We(e),
    uri: A(e.uri),
    imageUrl: Ve(e)
  };
}
m.ready(async () => {
  await m.useSettingsSchema([
    {
      key: "accessToken",
      type: "string",
      title: "Spotify access token",
      description: "User access token with user-read-playback-state and user-modify-playback-state scopes. Manually issued tokens expire."
    },
    {
      key: "apiBase",
      type: "string",
      title: "API base URL",
      default: "https://api.spotify.com/v1",
      description: "Spotify Web API base URL. Custom local test endpoints do not receive the Spotify token."
    }
  ]);
  const e = m.state(ue(null)), t = m.state("Connect a Spotify token to control an active device."), r = m.state(!1), n = m.state(!1), o = m.state(""), s = m.state(!1), a = m.state([]), u = m.state("light"), w = m.state(!1);
  function _() {
    return u.value === "dark" ? Ce : "#0f172a";
  }
  function k() {
    return u.value === "dark" ? R : "#475569";
  }
  function S() {
    return u.value === "dark" ? Ue : "#cbd5e1";
  }
  function B() {
    return u.value === "dark" ? "#fca5a5" : "#dc2626";
  }
  async function C() {
    const l = await m.Settings.all(), p = A(l.accessToken).trim(), v = (A(l.apiBase).trim() || "https://api.spotify.com/v1").replace(/\/+$/, "");
    if (w.value = !p, !p) throw new Error("Paste a Spotify user access token in the plugin settings, then refresh.");
    return { token: p, base: v };
  }
  async function P(l, p = "GET", v) {
    const { token: U, base: Pe } = await C(), j = await m.Network.fetch({
      url: `${Pe}${l}`,
      method: p,
      headers: {
        /* A saved Spotify credential is scoped to Spotify's origin. Custom
           loopback endpoints are for local protocol testing and must not
           receive the production bearer token. */
        ...Pe === "https://api.spotify.com/v1" ? { Authorization: `Bearer ${U}` } : {},
        "Content-Type": "application/json"
      },
      ...v === void 0 ? {} : { body: JSON.stringify(v) }
    });
    if (j.status === 204) return null;
    let ee = null;
    try {
      ee = j.body ? JSON.parse(j.body) : null;
    } catch {
      ee = null;
    }
    if (j.status === 401) throw new Error("The Spotify token is invalid or expired. Replace it in the plugin settings.");
    if (j.status === 403) throw new Error("Spotify rejected the request. Premium playback scopes and an active device are required.");
    if (j.status === 404) throw new Error("No active Spotify device was found. Open Spotify on a device, then refresh.");
    if (j.status < 200 || j.status >= 300)
      throw new Error(A(ee?.error?.message) || `Spotify request failed with status ${j.status}.`);
    return ee;
  }
  async function we() {
    if (!r.value) {
      r.value = !0;
      try {
        const l = await P("/me/player");
        e.value = ue(l), t.value = l?.item ? `${l.is_playing ? "Playing" : "Paused"} on ${e.value.deviceName}` : "No active playback. Open Spotify on a device, then refresh.";
      } catch (l) {
        t.value = l instanceof Error ? l.message : String(l);
      } finally {
        r.value = !1;
      }
    }
  }
  async function W(l, p) {
    if (!n.value) {
      n.value = !0;
      try {
        await p();
        const v = await P("/me/player");
        e.value = ue(v), t.value = `${l} — ${e.value.isPlaying ? "playing" : "paused"} on ${e.value.deviceName}`;
      } catch (v) {
        t.value = v instanceof Error ? v.message : String(v);
      } finally {
        n.value = !1;
      }
    }
  }
  const Le = () => W(
    e.value.isPlaying ? "Paused" : "Playing",
    () => P(e.value.isPlaying ? "/me/player/pause" : "/me/player/play", "PUT", {})
  ), Fe = () => W("Next track", () => P("/me/player/next", "POST")), Ke = () => W("Previous track", () => P("/me/player/previous", "POST")), _e = (l) => W("Volume updated", async () => {
    const v = (await P("/me/player"))?.device?.volume_percent ?? e.value.volume, U = Math.max(0, Math.min(100, v + l));
    await P(`/me/player/volume?volume_percent=${encodeURIComponent(String(U))}`, "PUT");
  });
  async function Ie() {
    const l = o.value.trim();
    if (!(!l || s.value)) {
      s.value = !0;
      try {
        const p = await P(`/search?q=${encodeURIComponent(l)}&type=track&limit=4`);
        a.value = (p?.tracks?.items ?? []).slice(0, 4).map(At).filter((v) => v.uri), t.value = a.value.length ? `Found ${a.value.length} tracks.` : "No matching tracks.";
      } catch (p) {
        t.value = p instanceof Error ? p.message : String(p);
      } finally {
        s.value = !1;
      }
    }
  }
  async function Ze(l) {
    await W(
      `Playing “${z(l.name, 32)}”`,
      () => P("/me/player/play", "PUT", { uris: [l.uri] })
    );
  }
  function X(l, p, v = "outline", U = l) {
    return d.button({
      label: U,
      variant: v,
      onPress: p,
      children: [
        d.row({ paddingHorizontal: 12, paddingVertical: 8, main: "center", cross: "center" }, [
          d.text({ content: l, size: 13, weight: v === "primary" ? 650 : 550 })
        ])
      ]
    });
  }
  function V(l, p, v = !1, U = l) {
    return X(n.value ? "…" : l, p, v ? "primary" : "outline", U);
  }
  function Ge() {
    const l = e.value, p = l.durationMs > 0 ? Math.max(0, Math.min(1, l.progressMs / l.durationMs)) : 0;
    return d.column({ gap: 12, padding: 16, background: qt, borderColor: Ue, borderWidth: 1, cornerRadius: 18, shadow: !0 }, [
      d.row({ gap: 14, cross: "center" }, [
        l.imageUrl ? d.image({ url: l.imageUrl, alt: l.album || "Album artwork", width: 92, height: 92 }) : d.column({ width: 92, height: 92, background: "#1e293b", cornerRadius: 12, main: "center", cross: "center" }, [
          d.text({ content: "♪", size: 34, color: R })
        ]),
        d.column({ gap: 5, shrink: 1 }, [
          d.text({ content: "NOW PLAYING", size: 10, weight: 750, color: Re, lineHeight: 13 }),
          d.text({ content: z(l.trackName, 38), size: 20, weight: 750, color: Ce, lineHeight: 25 }),
          d.text({ content: z(l.artists, 48), size: 13, color: l.empty ? R : "#cbd5e1", lineHeight: 18 }),
          d.text({ content: l.album ? z(l.album, 48) : l.deviceName, size: 11, color: R, lineHeight: 15 })
        ])
      ]),
      d.row({ gap: 8, cross: "center" }, [
        d.text({ content: ze(l.progressMs), size: 11, color: R }),
        d.column({ width: 180, height: 5, background: "#334155", cornerRadius: 3 }, [
          d.column({ width: Math.max(4, Math.round(180 * p)), height: 5, background: Re, cornerRadius: 3 }, [])
        ]),
        d.text({ content: ze(l.durationMs), size: 11, color: R })
      ]),
      d.row({ gap: 10, main: "center", cross: "center" }, [
        V("Prev", Ke, !1, "Previous track"),
        V(l.isPlaying ? "Pause" : "Play", Le, !0, "Play or pause"),
        V("Next", Fe, !1, "Next track")
      ]),
      d.row({ gap: 8, main: "center", cross: "center", flexWrap: !0 }, [
        V("−", () => void _e(-10), !1, "Decrease volume"),
        d.text({ content: `Volume ${l.volume}%`, size: 11, color: R }),
        V("+", () => void _e(10), !1, "Increase volume"),
        X(r.value ? "Refreshing…" : "Refresh", () => void we(), "outline", "Refresh")
      ]),
      ...l.previewUrl ? [d.media({ kind: "audio", url: l.previewUrl, width: 300, height: 44 })] : []
    ]);
  }
  function Je(l) {
    return d.row({ gap: 10, main: "space-between", cross: "center", paddingVertical: 8, paddingHorizontal: 10, borderColor: S(), borderWidth: 1, cornerRadius: 12 }, [
      d.row({ gap: 10, cross: "center", shrink: 1 }, [
        l.imageUrl ? d.image({ url: l.imageUrl, alt: l.name, width: 38, height: 38 }) : d.column({ width: 38, height: 38, background: "#1e293b", cornerRadius: 8 }, []),
        d.column({ gap: 6, shrink: 1 }, [
          d.text({ content: z(l.name, 34), size: 13, weight: 650, color: _(), lineHeight: 15 }),
          d.text({ content: z(l.artists, 40), size: 11, color: k(), lineHeight: 13 })
        ])
      ]),
      X("Play", () => void Ze(l), "outline", "Play track")
    ]);
  }
  try {
    const l = await m.App.getHostInfo(), p = Ee(l);
    p && (u.value = p);
  } catch {
  }
  m.App.onThemeModeChanged((l) => {
    const p = Ee(l);
    p && (u.value = p);
  }), await m.UI.popup({ key: "main", title: "Spotify Player", width: 0.42, height: 0.62, chrome: "framed" }, () => d.column({ gap: 12, padding: 4 }, [
    Ge(),
    d.text({ content: t.value, size: 12, color: w.value ? B() : k(), lineHeight: 17 }),
    d.column({ gap: 10, padding: 12, borderColor: S(), borderWidth: 1, cornerRadius: 14 }, [
      d.text({ content: "PLAY A TRACK", size: 10, weight: 750, color: k() }),
      d.row({ gap: 8, cross: "end" }, [
        d.column({ widthViewport: 0.24 }, [
          d.input({
            value: o,
            placeholder: "Search Spotify tracks…",
            onChange: (l) => {
              o.value = String(l?.value ?? "");
            },
            onSubmit: () => void Ie()
          })
        ]),
        X(s.value ? "Searching…" : "Search", () => void Ie(), "primary", "Search")
      ]),
      ...a.value.length ? [d.column({ gap: 8 }, a.value.map(Je))] : [
        d.column({ height: 104, main: "center", cross: "center", gap: 6 }, [
          d.text({ content: s.value ? "Searching Spotify…" : "Search results will appear here.", size: 13, weight: 600, color: _() }),
          d.text({ content: "Pick a result to start it on the active Spotify device.", size: 11, color: k() })
        ])
      ]
    ]),
    d.text({
      content: "Controls the active Spotify device. Manual tokens expire.",
      size: 11,
      color: k(),
      lineHeight: 16
    })
  ]));
  async function se() {
    await m.UI.setPopupVisible("main", !0), await we();
  }
  await m.App.registerToolbarItem(
    { key: "spotify-player", label: "Open Spotify player", icon: "music" },
    se
  ), await m.App.registerShortcut(
    { key: "spotify-player-open", label: "Open Spotify player", binding: "ctrl+alt+m" },
    se
  ), await m.App.registerCommandPalette(
    { key: "spotify-player-palette", label: "Spotify Player: open mini-player" },
    se
  );
});
export {
  St as run
};
