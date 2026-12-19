const We = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class C extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const pt = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function o(e) {
  throw new C(e);
}
function P(e) {
  let t = 0;
  for (const r of e) {
    const n = r.codePointAt(0);
    n >= 55296 && n <= 57343 && o("Invalid_request"), t += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return t;
}
function y(e) {
  let t = 0, r = 0;
  const n = /* @__PURE__ */ new Set();
  function i(a) {
    const d = P(a);
    return r += d, (d > 32768 || r > 65536) && o("Resource_limit"), a;
  }
  function s(a, d) {
    if ((++t > 4096 || d > 16 || (r += 16) > 65536) && o("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return i(a);
    if (typeof a == "number")
      return Number.isFinite(a) || o("Invalid_request"), a;
    (typeof a != "object" || n.has(a)) && o("Invalid_request");
    const v = Array.isArray(a), m = Object.getPrototypeOf(a);
    (v ? m !== Array.prototype : m !== Object.prototype && m !== null) && o("Invalid_request"), n.add(a);
    try {
      const k = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(k).some((O) => typeof O != "string") && o("Invalid_request"), v)
        return a.length > 4096 && o("Resource_limit"), Object.keys(k).length !== a.length + 1 && o("Invalid_request"), Array.from({ length: a.length }, (O, S) => {
          const G = k[String(S)];
          return (!G || !("value" in G)) && o("Invalid_request"), s(G.value, d + 1);
        });
      const B = /* @__PURE__ */ Object.create(null);
      for (const O of Object.keys(k)) {
        const S = k[O];
        "value" in S || o("Invalid_request"), S.value !== void 0 && (B[i(O)] = s(S.value, d + 1));
      }
      return B;
    } finally {
      n.delete(a);
    }
  }
  return s(e, 0);
}
function l(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && o("Invalid_request"), e;
  if (typeof e == "string")
    return y(e), e.length || o("Invalid_request"), e;
  const t = y(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && o("Invalid_request"), { uuid: t.uuid };
}
function He(e) {
  if (e === void 0) return !1;
  const t = y(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function et(e) {
  typeof e != "string" && o("Invalid_request"), y(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || o("Invalid_request"), t;
}
function T(e) {
  return new Proxy(Object.freeze(e), {
    get(t, r, n) {
      if (r !== "then")
        return typeof r == "string" && !Object.prototype.hasOwnProperty.call(t, r) && o("Unsupported"), Reflect.get(t, r, n);
    }
  });
}
function tt(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function Ie(e) {
  const t = y(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema"].includes(r) && o("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && o("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(r) || typeof n != "boolean") && o("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && o("Invalid_request"), t;
}
function oe(e, t = !1) {
  const r = y(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && o("Resource_limit");
  for (const [i, s] of n)
    re(i), s === null ? t || o("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && o("Unsupported");
  return Object.fromEntries(n);
}
function ht(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && o("Invalid_request"), r === "keepUUID" && n && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function bt(e) {
  const t = y(e);
  let r = 0, n = 0;
  const i = (s) => {
    ++r > 32 && o("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
    for (const d of Object.keys(s))
      (d === "uuid" || d === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(d) || o("Invalid_request");
    typeof s.content != "string" && o("Invalid_request");
    const a = oe(
      "properties" in s ? s.properties : {}
    );
    return n += Object.keys(a).length, n > 32 && o("Resource_limit"), "children" in s && !Array.isArray(s.children) && o("Invalid_request"), {
      content: R(s.content),
      properties: a,
      children: Array.isArray(s.children) ? s.children.map(i) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(i);
}
function Fe(e) {
  const t = y(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && o("Invalid_request"), oe("properties" in t ? t.properties : {});
}
function re(e) {
  return (typeof e != "string" || !e.length) && o("Invalid_request"), P(e) > 64 && o("Resource_limit"), e.includes("/") || e.startsWith(":") ? et(e) : (/^[a-zA-Z0-9_-]+$/.test(e) || o("Invalid_request"), e);
}
function R(e) {
  return typeof e != "string" && o("Invalid_request"), y(e);
}
function vt(e, t, r = !1) {
  if (e === void 0) return;
  const n = y(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  for (const [i, s] of Object.entries(n))
    t.includes(i) || o("Invalid_request"), r && typeof s != "boolean" && o("Invalid_request"), (!r || s !== !1) && o("Unsupported");
}
function mt(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > We.length || t.some((r) => !We.includes(r)) || new Set(t).size !== t.length) && o("Invalid_request"), T({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let L = null, Z = null, Pe = !1, K = !1;
const Y = /* @__PURE__ */ new Set(), je = [], ie = [];
let Te = 0;
function Oe(e) {
  return Y.add(e), Promise.prototype.then.call(
    e,
    () => Y.delete(e),
    () => Y.delete(e)
  ), e;
}
class kt extends Promise {
  then(t, r) {
    return Oe(super.then(t, r));
  }
}
function c(e) {
  if (!L) return Promise.reject(new C("Invalid_request"));
  const t = e(L).catch((r) => {
    throw typeof r == "string" && pt.has(r) ? new C(r) : r;
  });
  return Oe(t);
}
function wt(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new C("Unsupported")) : Pe ? e === void 0 ? Promise.resolve() : Promise.reject(new C("Unsupported")) : new kt(
    (t, r) => je.push({ callback: e, resolve: t, reject: r })
  );
}
const It = 32, _t = 8192, At = 2048;
let V = 0;
function qt(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(y(e));
  } catch (t) {
    if (t instanceof C) return `<${t.code}>`;
    throw t;
  }
}
function Pt(e, t) {
  let r = 0, n = "";
  for (const i of e) {
    const s = i.codePointAt(0);
    if (s >= 55296 && s <= 57343) continue;
    const a = s < 128 ? 1 : s < 2048 ? 2 : s < 65536 ? 3 : 4;
    if (r + a > t) break;
    n += i, r += a;
  }
  return n;
}
function W(e, t) {
  if (ie.length >= It) {
    V++;
    return;
  }
  const r = Pt(
    t.map(qt).join(" "),
    At
  ), n = P(r);
  if (Te + n > _t) {
    V++;
    return;
  }
  Te += n, ie.push({ level: e, text: r });
}
function Ve(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const r = y({ query: e, inputs: t });
  return c(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function jt(e) {
  const t = y(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const r of Object.keys(t)) r !== "text" && o("Unsupported");
  return c((r) => r.querySimple(t));
}
const De = /* @__PURE__ */ new Map(), me = /* @__PURE__ */ new Map(), be = /* @__PURE__ */ new Map();
function Tt(e) {
  let t = "";
  for (const r of e) t += `${r.length}:${r}`;
  return t;
}
function St(e) {
  return c(
    (t) => t.allocateCallback(
      (r, n) => ce(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function xt(e, t, r) {
  const n = Tt(e);
  r.set(n, t);
  let i = me.get(n);
  return i || (i = St((s) => {
    const a = De.get(n);
    if (a) return a(s);
  }), me.set(n, i)), i;
}
function rt(e) {
  De.delete(e);
  const t = me.get(e);
  return t ? (me.delete(e), t) : null;
}
function nt(e) {
  e.length !== 0 && Promise.all(e).then((t) => c((r) => r.releaseCallbacks(t))).catch(
    (t) => W("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function Bt(e, t) {
  const r = be.get(e), n = [];
  for (const i of t.keys())
    if (!r || !r.has(i)) {
      const s = rt(i);
      s && n.push(s);
    }
  nt(n);
}
function Ot(e, t) {
  const r = [];
  for (const n of [...be.get(e) ?? []])
    if (!t.has(n)) {
      const i = rt(n);
      i && r.push(i);
    }
  for (const [n, i] of t) De.set(n, i);
  t.size === 0 ? be.delete(e) : be.set(e, new Set(t.keys())), nt(r);
}
async function ve(e, t, r, n) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && se.has(e))
    return await ve(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await xt(r, e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return P(e) > 65536 && o("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || o("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && o("Resource_limit");
    const i = [];
    for (let s = 0; s < e.length; s++)
      i.push(await ve(e[s], t + 1, [...r, String(s)], n));
    return i;
  }
  if (typeof e == "object") {
    const i = Object.getPrototypeOf(e);
    i !== Object.prototype && i !== null && o("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e)) {
      P(a) > 128 && o("Resource_limit");
      const d = e[a];
      d !== void 0 && (s[a] = await ve(d, t + 1, [...r, a], n));
    }
    return s;
  }
  o("Invalid_request");
}
const Ce = /* @__PURE__ */ new Map();
let Se = !1, xe = !1, Be = !1;
function ot() {
  if (Ce.size !== 0) {
    if (!L) {
      Be = !0;
      return;
    }
    xe = !0, !Se && (Se = !0, Oe(Promise.resolve().then(Dt)));
  }
}
async function Ee(e, t) {
  const r = /* @__PURE__ */ new Map();
  try {
    const n = await ve(await t(), 0, [e], r);
    await c((i) => i.setUiTree(e, n)), Ot(e, r);
  } catch (n) {
    throw Bt(e, r), n;
  }
}
async function Dt() {
  for (; xe; ) {
    xe = !1;
    for (const [e, t] of Ce)
      try {
        await Ee(e, t);
      } catch (r) {
        W("error", [r instanceof Error ? r : String(r)]);
      }
  }
  Se = !1;
}
const se = /* @__PURE__ */ new WeakSet();
function Ct(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, ot());
    }
  };
  return se.add(r), r;
}
function _e(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), P(e) > 64 && o("Resource_limit"), e;
}
function b(e, t) {
  for (const r of Object.keys(e))
    t.includes(r) || o("Invalid_request");
}
function p(e, t) {
  return Object.freeze({ type: e, ...t });
}
const f = T({
  text(e) {
    return typeof e == "string" ? p("text", { content: e }) : (b(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), p("text", e));
  },
  button(e) {
    return b(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && o("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && o("Invalid_request"), p("button", e);
  },
  input(e) {
    return b(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && o("Invalid_request"), p("text-input", e);
  },
  checkbox(e) {
    return b(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && o("Invalid_request"), p("checkbox", e);
  },
  link(e) {
    return b(e, ["label", "url"]), p("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? p("column", { children: e }) : (b(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), p("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? p("row", { children: e }) : (b(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !se.has(e.flexWrap) && o("Invalid_request"), p("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return p("grid", { columns: 1, children: e });
    b(e, ["columns", "gap", "padding", "children"]);
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && se.has(r)) && o("Invalid_request"), p("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return b(e, ["diameter", "fill", "stroke", "strokeWidth"]), p("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return b(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && o("Invalid_request"), p("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? p("overlay", { children: e }) : (b(e, ["alignment", "children"]), p("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return b(e, ["alignment", "child"]), p("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return b(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && o("Invalid_request"), p("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && se.has(t)) && o("Invalid_request"), p("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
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
    return Array.isArray(e) ? p("canvas", { children: e }) : (b(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "zoomEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || e.zoomEnabled !== void 0 && typeof e.zoomEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && o("Invalid_request"), p("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return b(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && o("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return b(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return b(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), p("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return b(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && o("Invalid_request"), p("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return b(e, ["tex", "display", "color", "fontSize"]), p("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? p("rich-text", { runs: e }) : (b(e, ["runs"]), p("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return b(e, ["key", "group", "child"]), p("drop-target", e);
  },
  dragSource(e) {
    b(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && o("Invalid_request");
    return p("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return b(e, ["uuid", "editable"]), p("block", e);
  }
});
function de(e, t, r) {
  if (!K) return Promise.reject(new C("Unsupported"));
  typeof r != "function" && o("Invalid_request");
  const n = y(t);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && o("Invalid_request"), e === "shortcut" && typeof n.binding != "string" && o("Invalid_request");
  const i = {
    kind: e,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (i.icon = n.icon), typeof n.text == "string" && n.text.length > 0 && n.text.length <= 8 && (i.text = n.text), n.flip === !0 && (i.flip = !0), typeof n.binding == "string" && (i.binding = n.binding), c(
    (s) => s.registerChrome(
      y(i),
      (a, d) => ce(a, async () => (await r(d), []))
    )
  );
}
function Le(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t.kind, n = Object.keys(t);
  if (r === "page") {
    const i = t.title, s = t.uuid;
    if (typeof i == "string" && i.length > 0 && n.length === 2)
      return { kind: r, title: i };
    if (typeof s == "string" && n.length === 2) return { kind: r, uuid: s };
    o("Invalid_request");
  }
  if (r === "block") {
    const i = t.uuid;
    if (typeof i == "string" && n.length === 2) return { kind: r, uuid: i };
    o("Invalid_request");
  }
  if (r === "journal") {
    const i = t.date;
    if (typeof i == "string" && n.length === 2 && /^\d{4}-\d{2}-\d{2}$/.test(i))
      return { kind: r, date: i };
    o("Invalid_request");
  }
  o("Invalid_request");
}
const ne = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, Ke = {
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function z(e, t) {
  return typeof t != "function" && o("Invalid_request"), ne[e].push(t), Ke[e] ? Promise.resolve() : c(
    (r) => r.subscribeEvent(
      e,
      (n, i) => ce(n, async () => {
        const s = y(i);
        for (const a of ne[e]) await a(s);
        return [];
      })
    )
  ).then(
    () => {
      Ke[e] = !0;
    },
    (r) => {
      const n = ne[e].indexOf(t);
      throw n >= 0 && ne[e].splice(n, 1), r;
    }
  );
}
const Et = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], Ut = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function Ye(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t;
  for (const d of Object.keys(r))
    ["url", "method", "headers", "body"].includes(d) || o("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && o("Invalid_request"), P(r.url) > 2048 && o("Resource_limit");
  const i = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  Et.includes(i) || o("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && o("Invalid_request");
    const d = Object.entries(r.headers);
    d.length > 32 && o("Resource_limit");
    const v = /* @__PURE__ */ new Set();
    for (const [m, k] of d) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(m) || P(m) > 64 || typeof k != "string" || /[\u0000-\u001f\u007f]/.test(k)) && o("Invalid_request"), P(k) > 2048 && o("Resource_limit");
      const B = m.toLowerCase();
      (Ut.has(B) || v.has(B)) && o("Invalid_request"), v.add(B), s[m] = k;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && o("Invalid_request"), P(r.body) > 24 * 1024 && o("Resource_limit"));
  const a = { url: r.url, method: i, headers: s };
  return typeof r.body == "string" && (a.body = r.body), y(a);
}
function Rt(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && o("Invalid_request"), T({
    status: r.status,
    headers: tt(r.headers),
    body: r.body
  });
}
const ae = /* @__PURE__ */ new Map();
let Q = null;
function zt(e) {
  if (e === void 0) return {};
  (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request");
  const t = e, r = {};
  for (const n of Object.keys(t)) {
    ["onResponse", "onChunk", "onDone", "onError"].includes(n) || o("Invalid_request");
    const i = t[n];
    typeof i != "function" && o("Invalid_request"), n === "onResponse" ? r.onResponse = i : n === "onChunk" ? r.onChunk = i : n === "onDone" ? r.onDone = i : r.onError = i;
  }
  return r;
}
async function Mt(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = ae.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: tt(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (ae.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (ae.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function $t() {
  if (!Q) {
    const e = z(
      "network",
      (t) => Mt(t)
    );
    Q = e, e.catch(() => {
      Q === e && (Q = null);
    });
  }
  return Q;
}
function Nt(e, t) {
  const r = y(t), n = ["key", "title", "width", "height", "chrome"];
  (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => !n.includes(s)) || typeof r.key != "string" || typeof r.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.title.length || r.width !== void 0 && (typeof r.width != "number" || r.width <= 0 || r.width > 1) || r.height !== void 0 && (typeof r.height != "number" || r.height <= 0 || r.height > 1) || r.chrome !== void 0 && r.chrome !== "framed" && r.chrome !== "frameless") && o("Invalid_request"), (P(r.key) > 64 || P(r.title) > 128) && o("Resource_limit");
  const i = { key: r.key, title: r.title, kind: e };
  return typeof r.width == "number" && (i.width = r.width), typeof r.height == "number" && (i.height = r.height), typeof r.chrome == "string" && (i.chrome = r.chrome), i;
}
async function Ae(e, t, r) {
  r !== void 0 && typeof r != "function" && o("Invalid_request");
  const n = Nt(e, t), i = n.key;
  await c((s) => s.registerSurface(n)), r !== void 0 && (await Ee(i, r), Ce.set(i, r));
}
function I(e, ...t) {
  const r = y([e, ...t]);
  return c((n) => n.graphSchema(r));
}
const fe = /* @__PURE__ */ new Set();
function Ze(e) {
  typeof e != "function" && o("Invalid_request"), (!Z?.grantedCapabilities.includes("graph_read") || !Z.grantedCapabilities.includes("db_query")) && o("Permission_denied"), ne.db.length || z("db", async (r) => {
    for (const n of [...fe])
      fe.has(n) && await n(r);
  });
  const t = (r) => e(r);
  return fe.add(t), () => {
    fe.delete(t);
  };
}
const h = T({
  ready: wt,
  get baseInfo() {
    return Z || o("Invalid_request"), Z;
  },
  Editor: T({
    getAllTags: () => I("getAllTags"),
    getAllProperties: () => I("getAllProperties"),
    getTagsByName: (e) => I("getTagsByName", e),
    getTag: (e) => I("getTag", l(e)),
    getTagObjects: (e) => I("getTagObjects", l(e)),
    getProperty: (e) => I("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: r, ...n } = t;
      if (r === void 0)
        return I("createTag", e, n);
      const i = y(r);
      Array.isArray(i) || o("Invalid_request"), i.length > 32 && o("Resource_limit");
      for (const s of i)
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), re(s.name);
      return I("createTagWithProperties", e, n, i);
    },
    upsertProperty(e, t = {}, r = {}) {
      return I("upsertProperty", e, t, r);
    },
    removeProperty: (e) => I("removeProperty", e),
    addBlockTag(e, t) {
      return I("addBlockTag", l(e), l(t));
    },
    removeBlockTag(e, t) {
      return I("removeBlockTag", l(e), l(t));
    },
    addTagProperty(e, t) {
      return I("addTagProperty", l(e), l(t));
    },
    removeTagProperty(e, t) {
      return I("removeTagProperty", l(e), l(t));
    },
    addTagExtends(e, t) {
      return I("addTagExtends", l(e), l(t));
    },
    removeTagExtends(e, t) {
      return I("removeTagExtends", l(e), l(t));
    },
    setPropertyNodeTags(e, t) {
      return I("setPropertyNodeTags", l(e), t);
    },
    addPropertyValueChoices(e, t) {
      return I("addPropertyValueChoices", l(e), t.map(l));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return z("macro-render", e);
    },
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(e) {
      (e === null || typeof e != "object") && o("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await c((r) => r.setBulletThreading(t));
    },
    insertBatchBlock(e, t, r = {}) {
      const n = l(e), i = bt(t), s = ht(r);
      return c((a) => a.insertBatchBlock(n, i, s));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = l(e), i = R(t), s = Fe(r);
      return c(
        (a) => a.insertPageBlock(n, i, "prepend", s)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = l(e), i = R(t), s = Fe(r);
      return c(
        (a) => a.insertPageBlock(n, i, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const r = l(e), n = oe(t, !0);
      return c((i) => i.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = l(e), n = oe(t);
      return c((i) => i.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = l(e), i = R(t), s = y(r);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      const { properties: a = {}, ...d } = s, v = oe(a), m = Ie(d);
      return c(
        (k) => k.createBlockWithProperties(n, i, m, v)
      );
    },
    getCurrentPageBlocksTree() {
      return c((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return c((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = l(e), n = et(t);
      return c((i) => i.getBlockProperty(r, n));
    },
    getPageProperties(e) {
      const t = l(e);
      return c((r) => r.getPageProperties(t));
    },
    getTodayPage() {
      return c((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && o("Unsupported"), c((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = l(e);
      return c((r) => r.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = l(e);
      return c((r) => r.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = l(e);
      return c((r) => r.removeBlock(t));
    },
    moveBlock(e, t, r = {}) {
      const n = l(e), i = l(t), s = y(r);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([a, d]) => !["before", "children"].includes(a) || typeof d != "boolean"
      ) || s.before && s.children) && o("Invalid_request"), c((a) => a.moveBlock(n, i, s));
    },
    createPage(e, t, r = {}) {
      const n = R(e), i = y(r);
      if (n.trim() || o("Invalid_request"), t !== void 0) {
        const s = y(t);
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Object.keys(s).length && o("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const [s, a] of Object.entries(i))
        s === "customUUID" ? (typeof a != "string" && o("Invalid_request"), Ie({ customUUID: a })) : s === "redirect" ? a !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(s) ? o("Unsupported") : o("Invalid_request");
      return c((s) => s.createPage(n, i));
    },
    renamePage(e, t) {
      const r = l(e), n = R(t);
      return n.trim() || o("Invalid_request"), c((i) => i.renamePage(r, n));
    },
    deletePage(e) {
      const t = l(e);
      return c((r) => r.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = l(e);
      return c((r) => r.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = l(e);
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
      const r = He(t), n = l(e);
      return c(
        (i) => r ? i.getBlockTree(n) : i.getBlock(n)
      );
    },
    getPage(e, t) {
      He(t) && o("Unsupported");
      const r = l(e);
      return c((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = l(e);
      return c((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = l(e), i = R(t), s = Ie(r);
      return c((a) => a.insertBlock(n, i, s));
    },
    updateBlock(e, t, r = {}) {
      const n = l(e), i = R(t), s = y(r);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      for (const d of Object.keys(s))
        d === "schema" && o("Unsupported"), d !== "properties" && o("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && o("Invalid_request"), Object.keys(a).length > 32 && o("Resource_limit");
      for (const [d, v] of Object.entries(a))
        re(d), v !== null && !["string", "number", "boolean"].includes(typeof v) && o("Unsupported");
      return c(
        (d) => d.updateBlock(
          n,
          i,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const i = l(e), s = re(t), a = y(r);
      a === null && o("Invalid_request");
      const d = t.includes("/") || t.startsWith(":");
      if (Array.isArray(a) || n?.reset || n?.entityId || d) {
        const v = y(n ?? {});
        for (const [m, k] of Object.entries(v))
          (!["reset", "entityId"].includes(m) || typeof k != "boolean") && o("Invalid_request");
        return I(
          "assignProperty",
          i,
          s,
          Array.isArray(a) ? a : [a],
          v.reset ?? !1,
          v.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && o("Unsupported"), vt(n, ["reset", "entityId"], !0), c((v) => v.upsertBlockProperty(i, s, a));
    },
    removeBlockProperty(e, t) {
      const r = l(e), n = re(t);
      return c((i) => i.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = l(e);
      return c((r) => r.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return de("block-context-menu", e, t);
    }
  }),
  DB: T({
    onChanged: Ze,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), Ze(({ blocks: r, txData: n, txMeta: i }) => {
        const s = r.find((a) => a.uuid === e);
        if (s) return t(s, n, i);
      });
    },
    q: Ve,
    datascriptQuery: Ve,
    querySimple: jt
  }),
  state: Ct,
  ui: f,
  useSettingsSchema(e) {
    if (!K) return Promise.reject(new C("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((r) => {
      const n = y(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && o("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && o("Invalid_request"), n;
    });
    return c((r) => r.useSettingsSchema(t));
  },
  Settings: T({
    async all() {
      const e = await c((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    },
    async get(e) {
      const t = await c((n) => n.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
      const r = t;
      return Object.prototype.hasOwnProperty.call(r, e) ? r[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request");
      const r = y(t);
      return typeof r != "boolean" && typeof r != "number" && typeof r != "string" && o("Unsupported"), c((n) => n.updateSetting(e, r));
    }
  }),
  Network: T({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = Ye(e);
      return Rt(await c((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = Ye(e), n = zt(t);
      await $t();
      const i = y(await c((a) => a.networkFetchStream(r)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && o("Invalid_request");
      const s = i.streamId;
      return ae.set(s, n), T({
        streamId: s,
        async cancel() {
          ae.delete(s), await c((a) => a.networkCancelStream(s));
        }
      });
    }
  }),
  UI: T({
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(e) {
      typeof e != "string" && o("Invalid_request"), await c((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, r) {
      const n = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(n)) && o("Invalid_request");
      const i = await c((a) => a.showToast(e, n)), s = y(i);
      return typeof s.key == "string" ? s.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return Ae("panel", e, t);
    },
    async setTree(e, t) {
      const r = _e(e);
      await Ee(r, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && o("Invalid_request"), Ae("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && o("Invalid_request"), Ae("popup", e, t);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(e, t) {
      (typeof e != "string" || typeof t != "boolean") && o("Invalid_request"), await c((r) => r.setSurfaceVisible(e, t));
    },
    /* Anchor a popup surface to a viewport rect. Passing null clears the
       explicit anchor and restores the surface's normal toolbar/cover
       placement. The rect is input geometry, not a layout channel. */
    async setPopupAnchor(e, t) {
      if (typeof e != "string" && o("Invalid_request"), t !== null) {
        (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
        for (const r of ["x", "y", "width", "height"])
          (typeof t[r] != "number" || !Number.isFinite(t[r])) && o("Invalid_request");
        (t.width < 0 || t.height < 0) && o("Invalid_request");
      }
      await c((r) => r.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const r = _e(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await c((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = _e(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await c((n) => n.exportSurfaceSvg(r, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return z("key", e);
    }
  }),
  App: T({
    navigate(e) {
      return c((t) => t.navigate(Le(e)));
    },
    openInSidebar(e) {
      return c((t) => t.openInSidebar(Le(e)));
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
      return z("settings", e);
    },
    onThemeModeChanged(e) {
      return z("theme", e);
    },
    onGraphChanged(e) {
      return z("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return z("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = y(await c((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    }
  }),
  Commands: T({
    registerEditorCommand(e, t) {
      if (!K) return Promise.reject(new C("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const r = y(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((i) => {
        const s = i.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && o("Invalid_request"), (P(r.key) > 64 || P(r.label) > 128) && o("Resource_limit");
      const n = { key: r.key, label: r.label };
      return c(
        (i) => i.registerEditorCommand(
          n,
          (s) => ce(s, async () => {
            const a = await t();
            return y(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: h });
Object.defineProperty(globalThis, "console", {
  value: T({
    log: (...e) => W("info", e),
    info: (...e) => W("info", e),
    warn: (...e) => W("warn", e),
    error: (...e) => W("error", e),
    debug: (...e) => W("debug", e)
  })
});
async function it() {
  for (; ; ) {
    for (; Y.size; ) await Promise.allSettled([...Y]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), Y.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function ce(e, t) {
  L && o("Invalid_request"), L = e;
  try {
    const r = await t();
    return Be && (Be = !1, ot()), await it(), r;
  } finally {
    try {
      for (; ie.length; ) {
        const r = ie.shift();
        await c((n) => n.log(r.level, r.text));
      }
      if (V) {
        const r = V;
        V = 0, await c(
          (n) => n.log("warn", `${r} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      ie.length = 0, Te = 0, V = 0, L = null;
    }
  }
}
async function Jt(e) {
  if (K && o("Invalid_request"), Pe) return [];
  K = !0;
  try {
    return await ce(e, async () => {
      Z = mt(await c((r) => r.getPluginInfo())), Pe = !0;
      const t = [];
      for (const r of je.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const n = r.callback?.(Z);
            return r.resolve(), n;
          }).then(
            () => r.resolve(),
            (n) => {
              throw r.reject(n), n;
            }
          )
        );
      return await Promise.all(t), await it(), [];
    });
  } catch (t) {
    for (const r of je.splice(0))
      r.reject(t);
    throw t;
  } finally {
    K = !1;
  }
}
const ye = "#111827", Ge = "#64748b", N = "#94a3b8", Je = "#e2e8f0", Wt = "#ffffff", Qe = "#f8fafc", st = "#2563eb", at = "#d97706", ct = "#059669", Ht = 500, Ft = 24, Vt = 10;
function ge(e) {
  return typeof e == "string" ? e.trim() : "";
}
function X(e) {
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
function Lt(e) {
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
function ee(e) {
  if (typeof e == "string") return e;
  if (e && typeof e == "object") {
    const t = e;
    if (typeof t.uuid == "string") return t.uuid;
    if (typeof t.value == "string") return t.value;
  }
  return "";
}
function pe(e, t) {
  const r = [], n = (i) => {
    if (Array.isArray(i)) {
      if (i.length >= t && i.slice(0, t).every((s) => !Array.isArray(s))) {
        r.push(i);
        return;
      }
      for (const s of i) n(s);
    }
  };
  return n(e), r;
}
function te(e, t = 82) {
  const r = Array.from(e.replace(/\s+/g, " ").trim());
  return r.length > t ? `${r.slice(0, t - 1).join("")}…` : r.join("");
}
function F(e, t, r) {
  return e * 1e4 + t * 100 + r;
}
function H(e) {
  const t = e % 100, r = Math.floor(e / 100) % 100;
  return { year: Math.floor(e / 1e4), month: r, day: t };
}
function U(e, t) {
  if (!e || !t) return !1;
  const r = new Date(e), n = H(t);
  return r.getFullYear() === n.year && r.getMonth() + 1 === n.month && r.getDate() === n.day;
}
function Kt(e) {
  const t = H(e);
  return new Date(t.year, t.month - 1, t.day, 12, 0, 0, 0).getTime();
}
function qe() {
  const e = /* @__PURE__ */ new Date();
  return F(e.getFullYear(), e.getMonth() + 1, e.getDate());
}
const ut = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], Yt = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
function Zt(e, t) {
  return `${ut[t - 1]} ${e}`;
}
function he(e) {
  const t = H(e);
  return `${Yt[new Date(t.year, t.month - 1, t.day).getDay()]}, ${ut[t.month - 1].slice(0, 3)} ${t.day}`;
}
function Gt(e) {
  return (e.split(".").pop() || "todo").split("-").map((r) => r.charAt(0).toUpperCase() + r.slice(1)).join(" ");
}
function Xe(e) {
  return e.endsWith(".done") ? ct : e.endsWith(".doing") ? at : e.endsWith(".in-review") ? "#7c3aed" : e.endsWith(".canceled") ? N : st;
}
h.ready(async () => {
  const e = qe(), t = H(e), r = h.state(t.year), n = h.state(t.month), i = h.state(e), s = h.state([]), a = h.state({ journals: /* @__PURE__ */ new Map(), taskCounts: /* @__PURE__ */ new Map() }), d = h.state([]), v = h.state(""), m = h.state("Loading calendar…"), k = h.state(""), B = h.state(!1);
  let O = 0;
  async function S() {
    const g = ++O;
    try {
      const u = F(r.value, n.value, 1), j = H(u), w = new Date(j.year, j.month - 1, 1);
      w.setDate(w.getDate() - w.getDay());
      const A = new Date(w);
      A.setDate(A.getDate() + 41);
      const x = F(w.getFullYear(), w.getMonth() + 1, w.getDate()), D = F(A.getFullYear(), A.getMonth() + 1, A.getDate()), ue = await h.DB.datascriptQuery(`[:find ?uuid ?day
        :in $ ?start ?end
        :where
        [?page :block/journal-day ?day]
        [(>= ?day ?start)]
        [(<= ?day ?end)]
        [?page :block/uuid ?uuid]]`, x, D), M = /* @__PURE__ */ new Map();
      for (const _ of pe(ue, 2)) {
        const E = ee(_[0]), q = X(_[1]);
        E && q && M.set(q, E);
      }
      const gt = await h.DB.datascriptQuery(`[:find ?e ?uuid ?title ?statusIdent ?scheduled ?deadline ?pageUuid ?pageTitle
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
        [(get-else $ ?page :block/title "Untitled") ?pageTitle]]`);
      if (g !== O) return;
      const Me = [], ke = /* @__PURE__ */ new Map();
      for (const _ of pe(gt, 8)) {
        const E = X(_[0]), q = ee(_[1]);
        if (!E || !q) continue;
        const $ = {
          entity: E,
          uuid: q,
          title: ge(_[2]) || "Untitled task",
          statusIdent: Lt(_[3]),
          scheduled: X(_[4]),
          deadline: X(_[5]),
          pageUuid: ee(_[6]),
          pageTitle: ge(_[7]) || "Untitled"
        };
        if (!(!$.scheduled && !$.deadline)) {
          Me.push($);
          for (let we = 0; we < 42; we++) {
            const J = new Date(w);
            J.setDate(J.getDate() + we);
            const le = F(J.getFullYear(), J.getMonth() + 1, J.getDate());
            (U($.scheduled, le) || U($.deadline, le)) && ke.set(le, (ke.get(le) ?? 0) + 1);
          }
        }
      }
      s.value = Me.slice(0, Ht), a.value = { journals: M, taskCounts: ke };
      const $e = M.get(i.value) ?? "";
      if (v.value = $e, $e) {
        const _ = await h.DB.datascriptQuery(`[:find ?uuid ?title ?order
          :in $ ?day
          :where
          [?page :block/journal-day ?day]
          [?b :block/page ?page]
          [?b :block/uuid ?uuid]
          [(get-else $ ?b :block/title "") ?title]
          [(get-else $ ?b :block/order "") ?order]]`, i.value);
        if (g !== O) return;
        const E = pe(_, 3).map((q) => ({
          uuid: ee(q[0]),
          title: ge(q[1]),
          order: ge(q[2])
        })).filter((q) => q.uuid && q.title);
        E.sort((q, $) => q.order.localeCompare($.order)), d.value = E.slice(0, Vt);
      } else
        d.value = [];
      const Ne = s.value.filter((_) => U(_.scheduled, i.value) || U(_.deadline, i.value));
      m.value = `${Ne.length} task${Ne.length === 1 ? "" : "s"} and ${d.value.length} journal entr${d.value.length === 1 ? "y" : "ies"} on ${he(i.value)}.`;
    } catch (u) {
      if (g !== O) return;
      m.value = u instanceof Error ? u.message : String(u);
    }
  }
  async function G() {
    try {
      await h.UI.setPopupVisible("main", !0);
    } catch {
    }
  }
  function Ue(g) {
    const u = new Date(r.value, n.value - 1 + g, 1);
    r.value = u.getFullYear(), n.value = u.getMonth() + 1, S();
  }
  function lt(g) {
    i.value = g;
    const u = H(g);
    (u.year !== r.value || u.month !== n.value) && (r.value = u.year, n.value = u.month), S();
  }
  async function Re() {
    const g = te(k.value, 140);
    if (!(!g || B.value)) {
      B.value = !0, m.value = `Scheduling “${te(g, 42)}” on ${he(i.value)}…`;
      try {
        const u = await h.DB.datascriptQuery(`[:find ?e ?ident
        :where
        [?e :db/ident :logseq.property/status.todo]
        [?e :db/ident ?ident]]`), j = pe(u, 2)[0], w = X(j?.[0]);
        if (!w) throw new Error("The built-in Todo status is unavailable in this graph.");
        const A = await h.Editor.getTodayPage();
        if (!A?.uuid) throw new Error("Today's journal page is unavailable as the task capture location.");
        const x = await h.Editor.appendBlockInPage(A.uuid, g), D = typeof x == "string" ? x : ee(x?.uuid ?? x);
        if (!D) throw new Error("The host did not return the new task UUID.");
        const ue = await h.Editor.getTagsByName("Task"), M = Array.isArray(ue) ? ue[0] : null;
        if (!M) throw new Error("The built-in Task tag is unavailable in this graph.");
        await h.Editor.addBlockTag(D, M.uuid ?? M.id), await h.Editor.upsertBlockProperty(D, "logseq.property/status", w, { entityId: !0 }), await h.Editor.upsertBlockProperty(D, "logseq.property/scheduled", Kt(i.value)), k.value = "", await S(), m.value = `Scheduled “${te(g, 42)}” on ${he(i.value)}.`;
      } catch (u) {
        m.value = u instanceof Error ? u.message : String(u);
      } finally {
        B.value = !1, await G();
      }
    }
  }
  function dt(g) {
    const u = [
      g.deadline && U(g.deadline, i.value) ? "Deadline" : "",
      g.scheduled && U(g.scheduled, i.value) ? "Scheduled" : ""
    ].filter(Boolean);
    return f.column({ gap: 6, padding: 10, background: Wt, borderColor: Je, borderWidth: 1, cornerRadius: 10 }, [
      f.row({ gap: 7, cross: "center", flexWrap: !0 }, [
        f.circle({ diameter: 8, fill: Xe(g.statusIdent) }),
        f.text({ content: Gt(g.statusIdent), size: 11, weight: 650, color: Xe(g.statusIdent) }),
        f.text({ content: u.join(" · "), size: 11, color: u[0] === "Deadline" ? "#dc2626" : at })
      ]),
      f.text({ content: te(g.title, 110), size: 13, weight: 600, color: ye, lineHeight: 18 }),
      f.row({ gap: 8, cross: "center" }, [
        f.text({ content: g.pageTitle, size: 11, color: N }),
        f.button({
          label: "Open",
          variant: "ghost",
          onPress: () => {
            h.App.navigate({ kind: "block", uuid: g.uuid });
          }
        })
      ])
    ]);
  }
  function ft(g) {
    const u = F(g.getFullYear(), g.getMonth() + 1, g.getDate()), j = g.getMonth() + 1 === n.value, w = u === i.value, A = u === qe(), x = a.value.taskCounts.get(u) ?? 0, D = a.value.journals.has(u);
    return f.column({ gap: 2, padding: 3, cross: "center" }, [
      f.button({
        label: `${g.getDate()}`,
        variant: w ? "primary" : A ? "outline" : "ghost",
        onPress: () => lt(u)
      }),
      f.text({
        content: x ? `${x} task${x === 1 ? "" : "s"}` : D ? "journal" : " ",
        size: 10,
        color: j ? x ? st : D ? ct : N : N
      })
    ]);
  }
  function yt() {
    const g = new Date(r.value, n.value - 1, 1), u = new Date(g);
    u.setDate(u.getDate() - u.getDay());
    const j = [];
    for (const w of ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"])
      j.push(f.text({ content: w, size: 11, weight: 650, color: N, align: "center" }));
    for (let w = 0; w < 42; w++) {
      const A = new Date(u);
      A.setDate(A.getDate() + w), j.push(ft(A));
    }
    return f.grid({ columns: 7, gap: 2, padding: 4 }, j);
  }
  await h.UI.popup(
    { key: "main", title: "Calendar Agenda", width: 0.86, height: 0.86, chrome: "framed" },
    () => {
      const g = s.value.filter((u) => U(u.scheduled, i.value) || U(u.deadline, i.value)).slice(0, Ft);
      return f.column({ gap: 10, padding: 2 }, [
        f.row({ gap: 8, cross: "center", flexWrap: !0 }, [
          f.button({ label: "← Previous", variant: "outline", onPress: () => Ue(-1) }),
          f.button({
            label: "Today",
            variant: "outline",
            onPress: () => {
              const u = qe(), j = H(u);
              r.value = j.year, n.value = j.month, i.value = u, S();
            }
          }),
          f.button({ label: "Next →", variant: "outline", onPress: () => Ue(1) }),
          f.text({ content: Zt(r.value, n.value), size: 17, weight: 700, color: ye })
        ]),
        f.row({ gap: 12, flexWrap: !0 }, [
          f.column({ width: 392, shrink: 0, gap: 8, padding: 10, background: Qe, borderColor: Je, borderWidth: 1, cornerRadius: 14 }, [
            yt()
          ]),
          f.column({ widthViewport: 0.38, gap: 8 }, [
            f.text({ content: he(i.value), size: 16, weight: 700, color: ye }),
            f.text({ content: m.value, size: 12, color: Ge, lineHeight: 17 }),
            f.row({ gap: 7, cross: "end" }, [
              f.column({ widthViewport: 0.25 }, [
                f.input({
                  value: k,
                  placeholder: "Task to schedule on this day…",
                  onChange: (u) => {
                    k.value = String(u?.value ?? "");
                  },
                  onSubmit: () => {
                    Re();
                  }
                })
              ]),
              f.button({
                label: "Schedule task",
                variant: "primary",
                onPress: () => {
                  Re();
                }
              })
            ]),
            f.scroll(f.column({ gap: 8, padding: 2 }, [
              ...g.length ? g.map(dt) : [f.column({ padding: 16, cross: "center", background: Qe, cornerRadius: 10 }, [
                f.text({ content: "No dated tasks for this day.", size: 12, color: N })
              ])],
              f.divider(),
              f.row({ gap: 8, cross: "center" }, [
                f.text({ content: "Journal", size: 13, weight: 700, color: ye }),
                ...v.value ? [f.button({
                  label: "Open journal",
                  variant: "ghost",
                  onPress: () => {
                    h.App.navigate({ kind: "page", uuid: v.value });
                  }
                })] : []
              ]),
              ...d.value.length ? d.value.map((u) => f.text({ content: te(u.title, 110), size: 12, color: Ge, lineHeight: 17 })) : [f.text({ content: v.value ? "No journal blocks captured here yet." : "No journal page exists for this day.", size: 12, color: N })]
            ]), "vertical")
          ])
        ])
      ]);
    }
  );
  const ze = () => {
    h.UI.setPopupVisible("main", !0), S();
  };
  await h.App.registerToolbarItem(
    { key: "calendar-agenda-open", label: "Open calendar agenda", icon: "calendar" },
    ze
  ), await h.App.registerCommandPalette(
    { key: "calendar-agenda-palette", label: "Calendar Agenda: open planner" },
    ze
  );
});
export {
  Jt as run
};
