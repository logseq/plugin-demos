const Se = [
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
const Ye = /* @__PURE__ */ new Set([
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
function j(e) {
  let t = 0;
  for (const r of e) {
    const n = r.codePointAt(0);
    n >= 55296 && n <= 57343 && i("Invalid_request"), t += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return t;
}
function f(e) {
  let t = 0, r = 0;
  const n = /* @__PURE__ */ new Set();
  function o(a) {
    const y = j(a);
    return r += y, (y > 32768 || r > 65536) && i("Resource_limit"), a;
  }
  function s(a, y) {
    if ((++t > 4096 || y > 16 || (r += 16) > 65536) && i("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return o(a);
    if (typeof a == "number")
      return Number.isFinite(a) || i("Invalid_request"), a;
    (typeof a != "object" || n.has(a)) && i("Invalid_request");
    const _ = Array.isArray(a), P = Object.getPrototypeOf(a);
    (_ ? P !== Array.prototype : P !== Object.prototype && P !== null) && i("Invalid_request"), n.add(a);
    try {
      const A = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(A).some((S) => typeof S != "string") && i("Invalid_request"), _)
        return a.length > 4096 && i("Resource_limit"), Object.keys(A).length !== a.length + 1 && i("Invalid_request"), Array.from({ length: a.length }, (S, O) => {
          const $ = A[String(O)];
          return (!$ || !("value" in $)) && i("Invalid_request"), s($.value, y + 1);
        });
      const B = /* @__PURE__ */ Object.create(null);
      for (const S of Object.keys(A)) {
        const O = A[S];
        "value" in O || i("Invalid_request"), O.value !== void 0 && (B[o(S)] = s(O.value, y + 1));
      }
      return B;
    } finally {
      n.delete(a);
    }
  }
  return s(e, 0);
}
function u(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && i("Invalid_request"), e;
  if (typeof e == "string")
    return f(e), e.length || i("Invalid_request"), e;
  const t = f(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && i("Invalid_request"), { uuid: t.uuid };
}
function xe(e) {
  if (e === void 0) return !1;
  const t = f(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && i("Invalid_request"), t.includeChildren === !0;
}
function We(e) {
  typeof e != "string" && i("Invalid_request"), f(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || i("Invalid_request"), t;
}
function T(e) {
  return new Proxy(Object.freeze(e), {
    get(t, r, n) {
      if (r !== "then")
        return typeof r == "string" && !Object.prototype.hasOwnProperty.call(t, r) && i("Unsupported"), Reflect.get(t, r, n);
    }
  });
}
function Me(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function ce(e) {
  const t = f(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema"].includes(r) && i("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && i("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(r) || typeof n != "boolean") && i("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && i("Invalid_request"), t;
}
function Z(e, t = !1) {
  const r = f(e);
  (!r || typeof r != "object" || Array.isArray(r)) && i("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && i("Resource_limit");
  for (const [o, s] of n)
    K(o), s === null ? t || i("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && i("Unsupported");
  return Object.fromEntries(n);
}
function Je(e) {
  const t = f(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && i("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && i("Invalid_request"), r === "keepUUID" && n && i("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function et(e) {
  const t = f(e);
  let r = 0, n = 0;
  const o = (s) => {
    ++r > 32 && i("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
    for (const y of Object.keys(s))
      (y === "uuid" || y === "customUUID") && i("Unsupported"), ["content", "properties", "children"].includes(y) || i("Invalid_request");
    typeof s.content != "string" && i("Invalid_request");
    const a = Z(
      "properties" in s ? s.properties : {}
    );
    return n += Object.keys(a).length, n > 32 && i("Resource_limit"), "children" in s && !Array.isArray(s.children) && i("Invalid_request"), {
      content: C(s.content),
      properties: a,
      children: Array.isArray(s.children) ? s.children.map(o) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(o);
}
function Be(e) {
  const t = f(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && i("Invalid_request"), Z("properties" in t ? t.properties : {});
}
function K(e) {
  return (typeof e != "string" || !e.length) && i("Invalid_request"), j(e) > 64 && i("Resource_limit"), e.includes("/") || e.startsWith(":") ? We(e) : (/^[a-zA-Z0-9_-]+$/.test(e) || i("Invalid_request"), e);
}
function C(e) {
  return typeof e != "string" && i("Invalid_request"), f(e);
}
function tt(e, t, r = !1) {
  if (e === void 0) return;
  const n = f(e);
  (!n || typeof n != "object" || Array.isArray(n)) && i("Invalid_request");
  for (const [o, s] of Object.entries(n))
    t.includes(o) || i("Invalid_request"), r && typeof s != "boolean" && i("Invalid_request"), (!r || s !== !1) && i("Unsupported");
}
function rt(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || i("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > Se.length || t.some((r) => !Se.includes(r)) || new Set(t).size !== t.length) && i("Invalid_request"), T({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let N = null, M = null, pe = !1, H = !1;
const W = /* @__PURE__ */ new Set(), he = [], Q = [];
let be = 0;
function we(e) {
  return W.add(e), Promise.prototype.then.call(
    e,
    () => W.delete(e),
    () => W.delete(e)
  ), e;
}
class nt extends Promise {
  then(t, r) {
    return we(super.then(t, r));
  }
}
function c(e) {
  if (!N) return Promise.reject(new x("Invalid_request"));
  const t = e(N).catch((r) => {
    throw typeof r == "string" && Ye.has(r) ? new x(r) : r;
  });
  return we(t);
}
function it(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new x("Unsupported")) : pe ? e === void 0 ? Promise.resolve() : Promise.reject(new x("Unsupported")) : new nt(
    (t, r) => he.push({ callback: e, resolve: t, reject: r })
  );
}
const ot = 32, st = 8192, at = 2048;
let D = 0;
function ct(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(f(e));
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
function R(e, t) {
  if (Q.length >= ot) {
    D++;
    return;
  }
  const r = lt(
    t.map(ct).join(" "),
    at
  ), n = j(r);
  if (be + n > st) {
    D++;
    return;
  }
  be += n, Q.push({ level: e, text: r });
}
function Oe(e, ...t) {
  (typeof e != "string" || !e.length) && i("Invalid_request");
  const r = f({ query: e, inputs: t });
  return c(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function ut(e) {
  const t = f(e);
  (!t || typeof t.text != "string" || !t.text.length) && i("Invalid_request");
  for (const r of Object.keys(t)) r !== "text" && i("Unsupported");
  return c((r) => r.querySimple(t));
}
const Ie = /* @__PURE__ */ new Map(), se = /* @__PURE__ */ new Map(), ie = /* @__PURE__ */ new Map();
function dt(e) {
  let t = "";
  for (const r of e) t += `${r.length}:${r}`;
  return t;
}
function ft(e) {
  return c(
    (t) => t.allocateCallback(
      (r, n) => Y(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && i("Invalid_request"), t.slot));
}
function yt(e, t, r) {
  const n = dt(e);
  r.set(n, t);
  let o = se.get(n);
  return o || (o = ft((s) => {
    const a = Ie.get(n);
    if (a) return a(s);
  }), se.set(n, o)), o;
}
function Ve(e) {
  Ie.delete(e);
  const t = se.get(e);
  return t ? (se.delete(e), t) : null;
}
function Fe(e) {
  e.length !== 0 && Promise.all(e).then((t) => c((r) => r.releaseCallbacks(t))).catch(
    (t) => R("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function gt(e, t) {
  const r = ie.get(e), n = [];
  for (const o of t.keys())
    if (!r || !r.has(o)) {
      const s = Ve(o);
      s && n.push(s);
    }
  Fe(n);
}
function pt(e, t) {
  const r = [];
  for (const n of [...ie.get(e) ?? []])
    if (!t.has(n)) {
      const o = Ve(n);
      o && r.push(o);
    }
  for (const [n, o] of t) Ie.set(n, o);
  t.size === 0 ? ie.delete(e) : ie.set(e, new Set(t.keys())), Fe(r);
}
async function oe(e, t, r, n) {
  if (t > 64 && i("Resource_limit"), e !== null && typeof e == "object" && G.has(e))
    return await oe(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await yt(r, e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return j(e) > 65536 && i("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || i("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && i("Resource_limit");
    const o = [];
    for (let s = 0; s < e.length; s++)
      o.push(await oe(e[s], t + 1, [...r, String(s)], n));
    return o;
  }
  if (typeof e == "object") {
    const o = Object.getPrototypeOf(e);
    o !== Object.prototype && o !== null && i("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e)) {
      j(a) > 128 && i("Resource_limit");
      const y = e[a];
      y !== void 0 && (s[a] = await oe(y, t + 1, [...r, a], n));
    }
    return s;
  }
  i("Invalid_request");
}
const _e = /* @__PURE__ */ new Map();
let me = !1, ve = !1, ke = !1;
function Ke() {
  if (_e.size !== 0) {
    if (!N) {
      ke = !0;
      return;
    }
    ve = !0, !me && (me = !0, we(Promise.resolve().then(ht)));
  }
}
async function qe(e, t) {
  const r = /* @__PURE__ */ new Map();
  try {
    const n = await oe(await t(), 0, [e], r);
    await c((o) => o.setUiTree(e, n)), pt(e, r);
  } catch (n) {
    throw gt(e, r), n;
  }
}
async function ht() {
  for (; ve; ) {
    ve = !1;
    for (const [e, t] of _e)
      try {
        await qe(e, t);
      } catch (r) {
        R("error", [r instanceof Error ? r : String(r)]);
      }
  }
  me = !1;
}
const G = /* @__PURE__ */ new WeakSet();
function bt(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, Ke());
    }
  };
  return G.add(r), r;
}
function le(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request"), j(e) > 64 && i("Resource_limit"), e;
}
function k(e, t) {
  for (const r of Object.keys(e))
    t.includes(r) || i("Invalid_request");
}
function p(e, t) {
  return Object.freeze({ type: e, ...t });
}
const g = T({
  text(e) {
    return typeof e == "string" ? p("text", { content: e }) : (k(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), p("text", e));
  },
  button(e) {
    return k(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && i("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && i("Invalid_request"), p("button", e);
  },
  input(e) {
    return k(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && i("Invalid_request"), p("text-input", e);
  },
  checkbox(e) {
    return k(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && i("Invalid_request"), p("checkbox", e);
  },
  link(e) {
    return k(e, ["label", "url"]), p("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? p("column", { children: e }) : (k(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), p("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? p("row", { children: e }) : (k(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !G.has(e.flexWrap) && i("Invalid_request"), p("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return p("grid", { columns: 1, children: e });
    k(e, ["columns", "gap", "padding", "children"]);
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && G.has(r)) && i("Invalid_request"), p("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return k(e, ["diameter", "fill", "stroke", "strokeWidth"]), p("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return k(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && i("Invalid_request"), p("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? p("overlay", { children: e }) : (k(e, ["alignment", "children"]), p("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return k(e, ["alignment", "child"]), p("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return k(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && i("Invalid_request"), p("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && G.has(t)) && i("Invalid_request"), p("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
  },
  divider() {
    return p("divider", {});
  },
  spacer(e) {
    return p("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return p("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? p("canvas", { children: e }) : (k(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "zoomEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || e.zoomEnabled !== void 0 && typeof e.zoomEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && i("Invalid_request"), p("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return k(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && i("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return k(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return k(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), p("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return k(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && i("Invalid_request"), p("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return k(e, ["tex", "display", "color", "fontSize"]), p("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? p("rich-text", { runs: e }) : (k(e, ["runs"]), p("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return k(e, ["key", "group", "child"]), p("drop-target", e);
  },
  dragSource(e) {
    k(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && i("Invalid_request");
    return p("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return k(e, ["uuid", "editable"]), p("block", e);
  }
});
function J(e, t, r) {
  if (!H) return Promise.reject(new x("Unsupported"));
  typeof r != "function" && i("Invalid_request");
  const n = f(t);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && i("Invalid_request"), e === "shortcut" && typeof n.binding != "string" && i("Invalid_request");
  const o = {
    kind: e,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (o.icon = n.icon), typeof n.text == "string" && n.text.length > 0 && n.text.length <= 8 && (o.text = n.text), n.flip === !0 && (o.flip = !0), typeof n.binding == "string" && (o.binding = n.binding), c(
    (s) => s.registerChrome(
      f(o),
      (a, y) => Y(a, async () => (await r(y), []))
    )
  );
}
function Ce(e) {
  const t = f(e);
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
const L = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, Ee = {
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function E(e, t) {
  return typeof t != "function" && i("Invalid_request"), L[e].push(t), Ee[e] ? Promise.resolve() : c(
    (r) => r.subscribeEvent(
      e,
      (n, o) => Y(n, async () => {
        const s = f(o);
        for (const a of L[e]) await a(s);
        return [];
      })
    )
  ).then(
    () => {
      Ee[e] = !0;
    },
    (r) => {
      const n = L[e].indexOf(t);
      throw n >= 0 && L[e].splice(n, 1), r;
    }
  );
}
const mt = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], vt = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function Ue(e) {
  const t = f(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  for (const y of Object.keys(r))
    ["url", "method", "headers", "body"].includes(y) || i("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && i("Invalid_request"), j(r.url) > 2048 && i("Resource_limit");
  const o = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  mt.includes(o) || i("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && i("Invalid_request");
    const y = Object.entries(r.headers);
    y.length > 32 && i("Resource_limit");
    const _ = /* @__PURE__ */ new Set();
    for (const [P, A] of y) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(P) || j(P) > 64 || typeof A != "string" || /[\u0000-\u001f\u007f]/.test(A)) && i("Invalid_request"), j(A) > 2048 && i("Resource_limit");
      const B = P.toLowerCase();
      (vt.has(B) || _.has(B)) && i("Invalid_request"), _.add(B), s[P] = A;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && i("Invalid_request"), j(r.body) > 24 * 1024 && i("Resource_limit"));
  const a = { url: r.url, method: o, headers: s };
  return typeof r.body == "string" && (a.body = r.body), f(a);
}
function kt(e) {
  const t = f(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && i("Invalid_request"), T({
    status: r.status,
    headers: Me(r.headers),
    body: r.body
  });
}
const X = /* @__PURE__ */ new Map();
let V = null;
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
async function It(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = X.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Me(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (X.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (X.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function _t() {
  if (!V) {
    const e = E(
      "network",
      (t) => It(t)
    );
    V = e, e.catch(() => {
      V === e && (V = null);
    });
  }
  return V;
}
function qt(e, t) {
  const r = f(t), n = ["key", "title", "width", "height", "chrome"];
  (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => !n.includes(s)) || typeof r.key != "string" || typeof r.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.title.length || r.width !== void 0 && (typeof r.width != "number" || r.width <= 0 || r.width > 1) || r.height !== void 0 && (typeof r.height != "number" || r.height <= 0 || r.height > 1) || r.chrome !== void 0 && r.chrome !== "framed" && r.chrome !== "frameless") && i("Invalid_request"), (j(r.key) > 64 || j(r.title) > 128) && i("Resource_limit");
  const o = { key: r.key, title: r.title, kind: e };
  return typeof r.width == "number" && (o.width = r.width), typeof r.height == "number" && (o.height = r.height), typeof r.chrome == "string" && (o.chrome = r.chrome), o;
}
async function ue(e, t, r) {
  r !== void 0 && typeof r != "function" && i("Invalid_request");
  const n = qt(e, t), o = n.key;
  await c((s) => s.registerSurface(n)), r !== void 0 && (await qe(o, r), _e.set(o, r));
}
function q(e, ...t) {
  const r = f([e, ...t]);
  return c((n) => n.graphSchema(r));
}
const ee = /* @__PURE__ */ new Set();
function Re(e) {
  typeof e != "function" && i("Invalid_request"), (!M?.grantedCapabilities.includes("graph_read") || !M.grantedCapabilities.includes("db_query")) && i("Permission_denied"), L.db.length || E("db", async (r) => {
    for (const n of [...ee])
      ee.has(n) && await n(r);
  });
  const t = (r) => e(r);
  return ee.add(t), () => {
    ee.delete(t);
  };
}
const v = T({
  ready: it,
  get baseInfo() {
    return M || i("Invalid_request"), M;
  },
  Editor: T({
    getAllTags: () => q("getAllTags"),
    getAllProperties: () => q("getAllProperties"),
    getTagsByName: (e) => q("getTagsByName", e),
    getTag: (e) => q("getTag", u(e)),
    getTagObjects: (e) => q("getTagObjects", u(e)),
    getProperty: (e) => q("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: r, ...n } = t;
      if (r === void 0)
        return q("createTag", e, n);
      const o = f(r);
      Array.isArray(o) || i("Invalid_request"), o.length > 32 && i("Resource_limit");
      for (const s of o)
        (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request"), K(s.name);
      return q("createTagWithProperties", e, n, o);
    },
    upsertProperty(e, t = {}, r = {}) {
      return q("upsertProperty", e, t, r);
    },
    removeProperty: (e) => q("removeProperty", e),
    addBlockTag(e, t) {
      return q("addBlockTag", u(e), u(t));
    },
    removeBlockTag(e, t) {
      return q("removeBlockTag", u(e), u(t));
    },
    addTagProperty(e, t) {
      return q("addTagProperty", u(e), u(t));
    },
    removeTagProperty(e, t) {
      return q("removeTagProperty", u(e), u(t));
    },
    addTagExtends(e, t) {
      return q("addTagExtends", u(e), u(t));
    },
    removeTagExtends(e, t) {
      return q("removeTagExtends", u(e), u(t));
    },
    setPropertyNodeTags(e, t) {
      return q("setPropertyNodeTags", u(e), t);
    },
    addPropertyValueChoices(e, t) {
      return q("addPropertyValueChoices", u(e), t.map(u));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return E("macro-render", e);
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
      const n = u(e), o = et(t), s = Je(r);
      return c((a) => a.insertBatchBlock(n, o, s));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = u(e), o = C(t), s = Be(r);
      return c(
        (a) => a.insertPageBlock(n, o, "prepend", s)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = u(e), o = C(t), s = Be(r);
      return c(
        (a) => a.insertPageBlock(n, o, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const r = u(e), n = Z(t, !0);
      return c((o) => o.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = u(e), n = Z(t);
      return c((o) => o.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = u(e), o = C(t), s = f(r);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      const { properties: a = {}, ...y } = s, _ = Z(a), P = ce(y);
      return c(
        (A) => A.createBlockWithProperties(n, o, P, _)
      );
    },
    getCurrentPageBlocksTree() {
      return c((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return c((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = u(e), n = We(t);
      return c((o) => o.getBlockProperty(r, n));
    },
    getPageProperties(e) {
      const t = u(e);
      return c((r) => r.getPageProperties(t));
    },
    getTodayPage() {
      return c((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && i("Unsupported"), c((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = u(e);
      return c((r) => r.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = u(e);
      return c((r) => r.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = u(e);
      return c((r) => r.removeBlock(t));
    },
    moveBlock(e, t, r = {}) {
      const n = u(e), o = u(t), s = f(r);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([a, y]) => !["before", "children"].includes(a) || typeof y != "boolean"
      ) || s.before && s.children) && i("Invalid_request"), c((a) => a.moveBlock(n, o, s));
    },
    createPage(e, t, r = {}) {
      const n = C(e), o = f(r);
      if (n.trim() || i("Invalid_request"), t !== void 0) {
        const s = f(t);
        (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request"), Object.keys(s).length && i("Unsupported");
      }
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      for (const [s, a] of Object.entries(o))
        s === "customUUID" ? (typeof a != "string" && i("Invalid_request"), ce({ customUUID: a })) : s === "redirect" ? a !== !1 && i("Unsupported") : ["journal", "class", "schema"].includes(s) ? i("Unsupported") : i("Invalid_request");
      return c((s) => s.createPage(n, o));
    },
    renamePage(e, t) {
      const r = u(e), n = C(t);
      return n.trim() || i("Invalid_request"), c((o) => o.renamePage(r, n));
    },
    deletePage(e) {
      const t = u(e);
      return c((r) => r.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = u(e);
      return c((r) => r.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = u(e);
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
      const r = xe(t), n = u(e);
      return c(
        (o) => r ? o.getBlockTree(n) : o.getBlock(n)
      );
    },
    getPage(e, t) {
      xe(t) && i("Unsupported");
      const r = u(e);
      return c((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = u(e);
      return c((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = u(e), o = C(t), s = ce(r);
      return c((a) => a.insertBlock(n, o, s));
    },
    updateBlock(e, t, r = {}) {
      const n = u(e), o = C(t), s = f(r);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      for (const y of Object.keys(s))
        y === "schema" && i("Unsupported"), y !== "properties" && i("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request"), Object.keys(a).length > 32 && i("Resource_limit");
      for (const [y, _] of Object.entries(a))
        K(y), _ !== null && !["string", "number", "boolean"].includes(typeof _) && i("Unsupported");
      return c(
        (y) => y.updateBlock(
          n,
          o,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const o = u(e), s = K(t), a = f(r);
      a === null && i("Invalid_request");
      const y = t.includes("/") || t.startsWith(":");
      if (Array.isArray(a) || n?.reset || n?.entityId || y) {
        const _ = f(n ?? {});
        for (const [P, A] of Object.entries(_))
          (!["reset", "entityId"].includes(P) || typeof A != "boolean") && i("Invalid_request");
        return q(
          "assignProperty",
          o,
          s,
          Array.isArray(a) ? a : [a],
          _.reset ?? !1,
          _.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && i("Unsupported"), tt(n, ["reset", "entityId"], !0), c((_) => _.upsertBlockProperty(o, s, a));
    },
    removeBlockProperty(e, t) {
      const r = u(e), n = K(t);
      return c((o) => o.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = u(e);
      return c((r) => r.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return J("block-context-menu", e, t);
    }
  }),
  DB: T({
    onChanged: Re,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && i("Invalid_request"), Re(({ blocks: r, txData: n, txMeta: o }) => {
        const s = r.find((a) => a.uuid === e);
        if (s) return t(s, n, o);
      });
    },
    q: Oe,
    datascriptQuery: Oe,
    querySimple: ut
  }),
  state: bt,
  ui: g,
  useSettingsSchema(e) {
    if (!H) return Promise.reject(new x("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && i("Invalid_request");
    const t = e.map((r) => {
      const n = f(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && i("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && i("Invalid_request"), n;
    });
    return c((r) => r.useSettingsSchema(t));
  },
  Settings: T({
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
      const r = f(t);
      return typeof r != "boolean" && typeof r != "number" && typeof r != "string" && i("Unsupported"), c((n) => n.updateSetting(e, r));
    }
  }),
  Network: T({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = Ue(e);
      return kt(await c((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = Ue(e), n = wt(t);
      await _t();
      const o = f(await c((a) => a.networkFetchStream(r)));
      (!o || typeof o != "object" || Array.isArray(o) || typeof o.streamId != "number" || !Number.isInteger(
        o.streamId
      )) && i("Invalid_request");
      const s = o.streamId;
      return X.set(s, n), T({
        streamId: s,
        async cancel() {
          X.delete(s), await c((a) => a.networkCancelStream(s));
        }
      });
    }
  }),
  UI: T({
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
      const o = await c((a) => a.showToast(e, n)), s = f(o);
      return typeof s.key == "string" ? s.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return ue("panel", e, t);
    },
    async setTree(e, t) {
      const r = le(e);
      await qe(r, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && i("Invalid_request"), ue("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && i("Invalid_request"), ue("popup", e, t);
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
      const r = le(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await c((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = le(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await c((n) => n.exportSurfaceSvg(r, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return E("key", e);
    }
  }),
  App: T({
    navigate(e) {
      return c((t) => t.navigate(Ce(e)));
    },
    openInSidebar(e) {
      return c((t) => t.openInSidebar(Ce(e)));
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
      return J("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return J("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return J("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return E("settings", e);
    },
    onThemeModeChanged(e) {
      return E("theme", e);
    },
    onGraphChanged(e) {
      return E("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return E("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = f(await c((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request"), e;
    }
  }),
  Commands: T({
    registerEditorCommand(e, t) {
      if (!H) return Promise.reject(new x("Unsupported"));
      typeof t != "function" && i("Invalid_request");
      const r = f(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((o) => {
        const s = o.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && i("Invalid_request"), (j(r.key) > 64 || j(r.label) > 128) && i("Resource_limit");
      const n = { key: r.key, label: r.label };
      return c(
        (o) => o.registerEditorCommand(
          n,
          (s) => Y(s, async () => {
            const a = await t();
            return f(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: v });
Object.defineProperty(globalThis, "console", {
  value: T({
    log: (...e) => R("info", e),
    info: (...e) => R("info", e),
    warn: (...e) => R("warn", e),
    error: (...e) => R("error", e),
    debug: (...e) => R("debug", e)
  })
});
async function Le() {
  for (; ; ) {
    for (; W.size; ) await Promise.allSettled([...W]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), W.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function Y(e, t) {
  N && i("Invalid_request"), N = e;
  try {
    const r = await t();
    return ke && (ke = !1, Ke()), await Le(), r;
  } finally {
    try {
      for (; Q.length; ) {
        const r = Q.shift();
        await c((n) => n.log(r.level, r.text));
      }
      if (D) {
        const r = D;
        D = 0, await c(
          (n) => n.log("warn", `${r} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      Q.length = 0, be = 0, D = 0, N = null;
    }
  }
}
async function Tt(e) {
  if (H && i("Invalid_request"), pe) return [];
  H = !0;
  try {
    return await Y(e, async () => {
      M = rt(await c((r) => r.getPluginInfo())), pe = !0;
      const t = [];
      for (const r of he.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const n = r.callback?.(M);
            return r.resolve(), n;
          }).then(
            () => r.resolve(),
            (n) => {
              throw r.reject(n), n;
            }
          )
        );
      return await Promise.all(t), await Le(), [];
    });
  } catch (t) {
    for (const r of he.splice(0))
      r.reject(t);
    throw t;
  } finally {
    H = !1;
  }
}
const te = [
  ["logseq.property/status.backlog", "Backlog", "#64748b"],
  ["logseq.property/status.todo", "Todo", "#2563eb"],
  ["logseq.property/status.doing", "Doing", "#d97706"],
  ["logseq.property/status.in-review", "In review", "#7c3aed"],
  ["logseq.property/status.done", "Done", "#059669"],
  ["logseq.property/status.canceled", "Canceled", "#6b7280"]
], de = "#111827", re = "#64748b", fe = "#94a3b8", $e = "#e2e8f0", At = "#ffffff", Pt = "#f8fafc", ze = 320;
function ye(e) {
  return typeof e == "string" ? e.trim() : "";
}
function F(e) {
  if (typeof e == "number" && Number.isFinite(e)) return e;
  if (typeof e == "string" && e.trim() && Number.isFinite(Number(e))) return Number(e);
  if (e && typeof e == "object") {
    const t = e;
    for (const r of ["value", "n", "int64"]) {
      const n = t[r];
      if (typeof n == "number" && Number.isFinite(n)) return n;
    }
  }
  return 0;
}
function De(e) {
  if (typeof e == "string") return e.replace(/^:/, "");
  if (e && typeof e == "object") {
    const t = e;
    for (const r of ["keyword", "name", "value"]) {
      const n = t[r];
      if (typeof n == "string") return n.replace(/^:/, "");
    }
  }
  return "";
}
function ge(e) {
  if (typeof e == "string") return e;
  if (e && typeof e == "object") {
    const t = e;
    if (typeof t.uuid == "string") return t.uuid;
    if (typeof t.value == "string") return t.value;
  }
  return "";
}
function Ne(e, t) {
  const r = [], n = (o) => {
    if (Array.isArray(o)) {
      if (o.length >= t && o.slice(0, t).every((s) => !Array.isArray(s))) {
        r.push(o);
        return;
      }
      for (const s of o) n(s);
    }
  };
  return n(e), r;
}
function z(e, t = 92) {
  const r = Array.from(e.replace(/\s+/g, " ").trim());
  return r.length > t ? `${r.slice(0, t - 1).join("")}…` : r.join("");
}
function ne(e) {
  return e.split(".").pop() || e;
}
function He(e) {
  if (!e) return "";
  const t = new Date(e);
  if (!Number.isFinite(t.getTime())) return "";
  const r = `${t.getMonth() + 1}`.padStart(2, "0"), n = `${t.getDate()}`.padStart(2, "0");
  return `${t.getFullYear()}-${r}-${n}`;
}
function jt() {
  return "";
}
v.ready(async () => {
  const e = v.state([]), t = v.state([]), r = v.state(!0), n = v.state("Loading task statuses and cards…"), o = v.state(!0), s = v.state(jt()), a = v.state("logseq.property/status.todo"), y = v.state(""), _ = v.state(!1);
  let P = 0;
  const A = te.map(([l, h, b], m) => ({
    entity: 0,
    ident: l,
    key: ne(l),
    title: h,
    color: b
  }));
  async function B() {
    const h = await v.DB.datascriptQuery(`[:find ?e ?ident ?title
      :where
      (or [?e :db/ident :logseq.property/status.backlog]
          [?e :db/ident :logseq.property/status.todo]
          [?e :db/ident :logseq.property/status.doing]
          [?e :db/ident :logseq.property/status.in-review]
          [?e :db/ident :logseq.property/status.done]
          [?e :db/ident :logseq.property/status.canceled])
      [?e :db/ident ?ident]
      [(get-else $ ?e :block/title "") ?title]]`), b = Ne(h, 3).map((d) => {
      const w = De(d[1]), I = te.find(([U]) => U === w);
      return {
        entity: F(d[0]),
        ident: w,
        key: ne(w),
        title: ye(d[2]) || I?.[1] || ne(w),
        color: I?.[2] || "#64748b"
      };
    }).filter((d) => d.entity > 0 && d.ident), m = new Map(b.map((d) => [d.ident, d]));
    return te.map(([d, w, I]) => m.get(d) ?? {
      entity: 0,
      ident: d,
      key: ne(d),
      title: w,
      color: I
    });
  }
  async function S() {
    const l = ++P;
    r.value = !0;
    try {
      const h = await B(), m = await v.DB.datascriptQuery(`[:find ?e ?uuid ?title ?statusIdent ?scheduled ?deadline ?pageUuid ?pageTitle ?created
        :where
        [?e :block/tags ?tag]
        [?tag :db/ident :logseq.class/Task]
        [?e :block/uuid ?uuid]
        [(get-else $ ?e :block/title "") ?title]
        [?e :logseq.property/status ?status]
        [?status :db/ident ?statusIdent]
        [(get-else $ ?e :logseq.property/scheduled 0) ?scheduled]
        [(get-else $ ?e :logseq.property/deadline 0) ?deadline]
        [?e :block/page ?page]
        [?page :block/uuid ?pageUuid]
        [(get-else $ ?page :block/title "Untitled") ?pageTitle]
        [(get-else $ ?e :block/created-at 0) ?created]]`);
      if (l !== P) return;
      const d = [];
      for (const I of Ne(m, 9)) {
        const U = F(I[0]), je = ge(I[1]), Te = De(I[3]);
        !U || !je || !Te || d.push({
          entity: U,
          uuid: je,
          title: ye(I[2]) || "Untitled task",
          statusIdent: Te,
          scheduled: F(I[4]),
          deadline: F(I[5]),
          pageUuid: ge(I[6]),
          pageTitle: ye(I[7]) || "Untitled",
          createdAt: F(I[8])
        });
      }
      d.sort((I, U) => I.createdAt - U.createdAt || I.entity - U.entity), t.value = h, e.value = d.slice(0, ze);
      const w = Math.max(0, d.length - ze);
      n.value = d.length ? `${d.length} task${d.length === 1 ? "" : "s"} on the board${w ? `; ${w} oldest omitted for responsiveness` : ""}.` : "No DB tasks yet. Create one in a column to start the board.";
    } catch (h) {
      if (l !== P) return;
      n.value = h instanceof Error ? h.message : String(h);
    } finally {
      l === P && (r.value = !1);
    }
  }
  async function O() {
    try {
      await v.UI.setPopupVisible("main", !0);
    } catch {
    }
  }
  function $(l) {
    return t.value.find((h) => h.ident === l) ?? A.find((h) => h.ident === l) ?? A[1];
  }
  function Ze(l, h) {
    const b = te.map(([w]) => w), m = b.indexOf(l);
    if (m < 0) return null;
    const d = b[m + h];
    return d ? $(d) : null;
  }
  async function Ae(l, h) {
    const b = Ze(l.statusIdent, h);
    if (!(!b || y.value)) {
      if (!b.entity) {
        n.value = `The ${b.title} status entity is unavailable in this graph.`;
        return;
      }
      y.value = l.uuid, n.value = `Moving “${z(l.title, 48)}” to ${b.title}…`;
      try {
        await v.Editor.upsertBlockProperty(l.uuid, "logseq.property/status", b.entity, { entityId: !0 }), await S(), n.value = `Moved “${z(l.title, 48)}” to ${b.title}.`;
      } catch (m) {
        n.value = m instanceof Error ? m.message : String(m);
      } finally {
        y.value = "", await O();
      }
    }
  }
  async function Qe() {
    try {
      const l = await v.Editor.getTagsByName("Task");
      if (Array.isArray(l) && l.length) return l[0];
    } catch {
    }
    return null;
  }
  async function ae(l) {
    const h = z(s.value, 140);
    if (!h || _.value) return;
    if (!l.entity) {
      n.value = `The ${l.title} status entity is unavailable in this graph.`;
      return;
    }
    _.value = !0, n.value = `Creating “${z(h, 48)}” in ${l.title}…`;
    let b = "read today page";
    try {
      const m = await v.Editor.getTodayPage();
      if (!m?.uuid) throw new Error("Today's journal page is unavailable.");
      b = "create block";
      const d = await v.Editor.appendBlockInPage(m.uuid, h), w = typeof d == "string" ? d : ge(d?.uuid ?? d);
      if (!w) throw new Error("The host did not return the new task UUID.");
      b = "find task tag";
      const I = await Qe();
      if (!I) throw new Error("The built-in Task tag is unavailable in this graph.");
      b = "tag task", await v.Editor.addBlockTag(w, I.uuid ?? I.id), b = "assign status", await v.Editor.upsertBlockProperty(w, "logseq.property/status", l.entity, { entityId: !0 }), s.value = "", await S(), n.value = `Created “${z(h, 48)}” in ${l.title}.`;
    } catch (m) {
      n.value = `${b}: ${m instanceof Error ? m.message : String(m)}`;
    } finally {
      _.value = !1, await O();
    }
  }
  function Ge(l) {
    const h = $(l.statusIdent), b = [
      l.deadline ? `Deadline ${He(l.deadline)}` : "",
      l.scheduled ? `Scheduled ${He(l.scheduled)}` : ""
    ].filter(Boolean);
    return g.column({ gap: 8, padding: 11, background: At, borderColor: $e, borderWidth: 1, cornerRadius: 12, width: 218 }, [
      g.row({ gap: 6, cross: "center" }, [
        g.circle({ diameter: 8, fill: h.color }),
        g.text({ content: h.title, size: 11, weight: 650, color: h.color })
      ]),
      g.text({ content: z(l.title, 110), size: 14, weight: 600, color: de, lineHeight: 19 }),
      g.text({ content: l.pageTitle, size: 11, color: fe }),
      ...b.length ? [g.text({ content: b.join(" · "), size: 11, color: re, lineHeight: 16 })] : [],
      g.row({ gap: 6, flexWrap: !0 }, [
        g.button({
          label: "← Back",
          variant: "outline",
          onPress: () => {
            Ae(l, -1);
          }
        }),
        g.button({
          label: "Forward →",
          variant: "outline",
          onPress: () => {
            Ae(l, 1);
          }
        }),
        g.button({
          label: "Open",
          variant: "ghost",
          onPress: () => {
            v.App.navigate({ kind: "block", uuid: l.uuid });
          }
        })
      ])
    ]);
  }
  function Xe(l, h) {
    const b = a.value === l.ident;
    return g.column({ gap: 8, padding: 9, background: Pt, borderColor: b ? l.color : $e, borderWidth: 1, cornerRadius: 14, width: 242, shrink: 0 }, [
      g.row({ gap: 7, cross: "center" }, [
        g.circle({ diameter: 9, fill: l.color }),
        g.text({ content: l.title, size: 13, weight: 700, color: de }),
        g.text({ content: `${h.length}`, size: 12, color: fe })
      ]),
      g.row({ gap: 6 }, [
        g.button({
          label: "+ Add here",
          variant: b ? "primary" : "outline",
          onPress: () => {
            b && s.value.trim() ? ae(l) : a.value = l.ident;
          }
        })
      ]),
      ...h.length ? h.slice(0, 40).map(Ge) : [g.column({ padding: 14, cross: "center" }, [g.text({ content: "No cards", size: 12, color: fe })])]
    ]);
  }
  await v.UI.popup(
    { key: "main", title: "Task Kanban", width: 0.92, height: 0.86, chrome: "framed" },
    () => {
      const l = t.value.length ? t.value : A, b = l.map((d) => ({ status: d, tasks: e.value.filter((w) => w.statusIdent === d.ident) })).filter(({ status: d, tasks: w }) => !o.value || w.length > 0 || a.value === d.ident), m = l.find((d) => d.ident === a.value) ?? l[1];
      return g.column({ gap: 10, padding: 2 }, [
        g.row({ gap: 8, cross: "end", flexWrap: !0 }, [
          g.column({ widthViewport: 0.34 }, [
            g.input({
              value: s,
              placeholder: `New task in ${m?.title ?? "Todo"}…`,
              onChange: (d) => {
                s.value = String(d?.value ?? "");
              },
              onSubmit: () => {
                m && ae(m);
              }
            })
          ]),
          g.button({
            label: `Add to ${m?.title ?? "Todo"}`,
            variant: "primary",
            onPress: () => {
              m && ae(m);
            }
          }),
          g.button({
            label: "Refresh",
            variant: "outline",
            onPress: () => {
              S();
            }
          }),
          g.row({ gap: 6, cross: "center" }, [
            g.checkbox({
              checked: o,
              label: "Hide empty columns",
              onToggle: () => {
                o.value = !o.value;
              }
            }),
            g.text({ content: "Hide empty columns", size: 12, color: re })
          ])
        ]),
        g.text({ content: n.value, size: 12, color: re, lineHeight: 17 }),
        ...b.length ? [g.scroll(g.row({ gap: 10, padding: 2 }, b.map(({ status: d, tasks: w }) => Xe(d, w))), "horizontal")] : [
          g.column({ main: "center", cross: "center", gap: 8, paddingVertical: 58 }, [
            g.text({ content: "No visible columns", size: 16, weight: 650, color: de }),
            g.text({ content: "Turn off “Hide empty columns” or create the first task.", size: 13, color: re })
          ])
        ]
      ]);
    }
  );
  const Pe = () => {
    v.UI.setPopupVisible("main", !0), S();
  };
  await v.App.registerToolbarItem(
    { key: "task-kanban-open", label: "Open task kanban", icon: "layout-kanban" },
    Pe
  ), await v.App.registerCommandPalette(
    { key: "task-kanban-palette", label: "Task Kanban: open board" },
    Pe
  );
});
export {
  Tt as run
};
