const $e = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class $ extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const ut = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function i(e) {
  throw new $(e);
}
function E(e) {
  let t = 0;
  for (const n of e) {
    const r = n.codePointAt(0);
    r >= 55296 && r <= 57343 && i("Invalid_request"), t += r < 128 ? 1 : r < 2048 ? 2 : r < 65536 ? 3 : 4;
  }
  return t;
}
function g(e) {
  let t = 0, n = 0;
  const r = /* @__PURE__ */ new Set();
  function o(a) {
    const l = E(a);
    return n += l, (l > 32768 || n > 65536) && i("Resource_limit"), a;
  }
  function s(a, l) {
    if ((++t > 4096 || l > 16 || (n += 16) > 65536) && i("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return o(a);
    if (typeof a == "number")
      return Number.isFinite(a) || i("Invalid_request"), a;
    (typeof a != "object" || r.has(a)) && i("Invalid_request");
    const f = Array.isArray(a), v = Object.getPrototypeOf(a);
    (f ? v !== Array.prototype : v !== Object.prototype && v !== null) && i("Invalid_request"), r.add(a);
    try {
      const y = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(y).some((S) => typeof S != "string") && i("Invalid_request"), f)
        return a.length > 4096 && i("Resource_limit"), Object.keys(y).length !== a.length + 1 && i("Invalid_request"), Array.from({ length: a.length }, (S, C) => {
          const H = y[String(C)];
          return (!H || !("value" in H)) && i("Invalid_request"), s(H.value, l + 1);
        });
      const _ = /* @__PURE__ */ Object.create(null);
      for (const S of Object.keys(y)) {
        const C = y[S];
        "value" in C || i("Invalid_request"), C.value !== void 0 && (_[o(S)] = s(C.value, l + 1));
      }
      return _;
    } finally {
      r.delete(a);
    }
  }
  return s(e, 0);
}
function d(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && i("Invalid_request"), e;
  if (typeof e == "string")
    return g(e), e.length || i("Invalid_request"), e;
  const t = g(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && i("Invalid_request"), { uuid: t.uuid };
}
function He(e) {
  if (e === void 0) return !1;
  const t = g(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && i("Invalid_request"), t.includeChildren === !0;
}
function ft(e) {
  typeof e != "string" && i("Invalid_request"), g(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || i("Invalid_request"), t;
}
function M(e) {
  return new Proxy(Object.freeze(e), {
    get(t, n, r) {
      if (n !== "then")
        return typeof n == "string" && !Object.prototype.hasOwnProperty.call(t, n) && i("Unsupported"), Reflect.get(t, n, r);
    }
  });
}
function rt(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function Pe(e) {
  const t = g(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [n, r] of Object.entries(t))
    ["properties", "schema"].includes(n) && i("Unsupported"), n === "customUUID" ? (typeof r != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      r
    )) && i("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(n) || typeof r != "boolean") && i("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && i("Invalid_request"), t;
}
function ue(e, t = !1) {
  const n = g(e);
  (!n || typeof n != "object" || Array.isArray(n)) && i("Invalid_request");
  const r = Object.entries(n);
  r.length > 32 && i("Resource_limit");
  for (const [o, s] of r)
    ce(o), s === null ? t || i("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && i("Unsupported");
  return Object.fromEntries(r);
}
function dt(e) {
  const t = g(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [n, r] of Object.entries(t))
    (n === "uuid" || n === "customUUID") && i("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof r != "boolean") && i("Invalid_request"), n === "keepUUID" && r && i("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function yt(e) {
  const t = g(e);
  let n = 0, r = 0;
  const o = (s) => {
    ++n > 32 && i("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
    for (const l of Object.keys(s))
      (l === "uuid" || l === "customUUID") && i("Unsupported"), ["content", "properties", "children"].includes(l) || i("Invalid_request");
    typeof s.content != "string" && i("Invalid_request");
    const a = ue(
      "properties" in s ? s.properties : {}
    );
    return r += Object.keys(a).length, r > 32 && i("Resource_limit"), "children" in s && !Array.isArray(s.children) && i("Invalid_request"), {
      content: L(s.content),
      properties: a,
      children: Array.isArray(s.children) ? s.children.map(o) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(o);
}
function Ve(e) {
  const t = g(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "properties")) && i("Invalid_request"), ue("properties" in t ? t.properties : {});
}
function ce(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && i("Invalid_request"), E(e) > 64 && i("Resource_limit"), e;
}
function L(e) {
  return typeof e != "string" && i("Invalid_request"), g(e);
}
function gt(e, t, n = !1) {
  if (e === void 0) return;
  const r = g(e);
  (!r || typeof r != "object" || Array.isArray(r)) && i("Invalid_request");
  for (const [o, s] of Object.entries(r))
    t.includes(o) || i("Invalid_request"), n && typeof s != "boolean" && i("Invalid_request"), (!n || s !== !1) && i("Unsupported");
}
function ht(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || i("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > $e.length || t.some((n) => !$e.includes(n)) || new Set(t).size !== t.length) && i("Invalid_request"), M({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let ee = null, re = null, Ce = !1, te = !1;
const ne = /* @__PURE__ */ new Set(), Oe = [], fe = [];
let Be = 0;
function Ue(e) {
  return ne.add(e), Promise.prototype.then.call(
    e,
    () => ne.delete(e),
    () => ne.delete(e)
  ), e;
}
class pt extends Promise {
  then(t, n) {
    return Ue(super.then(t, n));
  }
}
function c(e) {
  if (!ee) return Promise.reject(new $("Invalid_request"));
  const t = e(ee).catch((n) => {
    throw typeof n == "string" && ut.has(n) ? new $(n) : n;
  });
  return Ue(t);
}
function vt(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new $("Unsupported")) : Ce ? e === void 0 ? Promise.resolve() : Promise.reject(new $("Unsupported")) : new pt(
    (t, n) => Oe.push({ callback: e, resolve: t, reject: n })
  );
}
const mt = 32, bt = 8192, kt = 2048;
let J = 0;
function wt(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(g(e));
  } catch (t) {
    if (t instanceof $) return `<${t.code}>`;
    throw t;
  }
}
function It(e, t) {
  let n = 0, r = "";
  for (const o of e) {
    const s = o.codePointAt(0);
    if (s >= 55296 && s <= 57343) continue;
    const a = s < 128 ? 1 : s < 2048 ? 2 : s < 65536 ? 3 : 4;
    if (n + a > t) break;
    r += o, n += a;
  }
  return r;
}
function Z(e, t) {
  if (fe.length >= mt) {
    J++;
    return;
  }
  const n = It(
    t.map(wt).join(" "),
    kt
  ), r = E(n);
  if (Be + r > bt) {
    J++;
    return;
  }
  Be += r, fe.push({ level: e, text: n });
}
function Le(e, ...t) {
  (typeof e != "string" || !e.length) && i("Invalid_request");
  const n = g({ query: e, inputs: t });
  return c(
    (r) => r.datascriptQuery(n.query, n.inputs)
  );
}
function _t(e) {
  const t = g(e);
  (!t || typeof t.text != "string" || !t.text.length) && i("Invalid_request");
  for (const n of Object.keys(t)) n !== "text" && i("Unsupported");
  return c((n) => n.querySimple(t));
}
const ze = /* @__PURE__ */ new Map(), _e = /* @__PURE__ */ new Map(), we = /* @__PURE__ */ new Map();
function At(e) {
  let t = "";
  for (const n of e) t += `${n.length}:${n}`;
  return t;
}
function qt(e) {
  return c(
    (t) => t.allocateCallback(
      (n, r) => he(n, async () => (await e(r ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && i("Invalid_request"), t.slot));
}
function Pt(e, t, n) {
  const r = At(e);
  n.set(r, t);
  let o = _e.get(r);
  return o || (o = qt((s) => {
    const a = ze.get(r);
    if (a) return a(s);
  }), _e.set(r, o)), o;
}
function ot(e) {
  ze.delete(e);
  const t = _e.get(e);
  return t ? (_e.delete(e), t) : null;
}
function it(e) {
  e.length !== 0 && Promise.all(e).then((t) => c((n) => n.releaseCallbacks(t))).catch(
    (t) => Z("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function xt(e, t) {
  const n = we.get(e), r = [];
  for (const o of t.keys())
    if (!n || !n.has(o)) {
      const s = ot(o);
      s && r.push(s);
    }
  it(r);
}
function jt(e, t) {
  const n = [];
  for (const r of [...we.get(e) ?? []])
    if (!t.has(r)) {
      const o = ot(r);
      o && n.push(o);
    }
  for (const [r, o] of t) ze.set(r, o);
  t.size === 0 ? we.delete(e) : we.set(e, new Set(t.keys())), it(n);
}
async function Ie(e, t, n, r) {
  if (t > 64 && i("Resource_limit"), e !== null && typeof e == "object" && de.has(e))
    return await Ie(e.value, t, n, r);
  if (typeof e == "function")
    return { slot: await Pt(n, e, r) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return E(e) > 65536 && i("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || i("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && i("Resource_limit");
    const o = [];
    for (let s = 0; s < e.length; s++)
      o.push(await Ie(e[s], t + 1, [...n, String(s)], r));
    return o;
  }
  if (typeof e == "object") {
    const o = Object.getPrototypeOf(e);
    o !== Object.prototype && o !== null && i("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e)) {
      E(a) > 128 && i("Resource_limit");
      const l = e[a];
      l !== void 0 && (s[a] = await Ie(l, t + 1, [...n, a], r));
    }
    return s;
  }
  i("Invalid_request");
}
const De = /* @__PURE__ */ new Map();
let Te = !1, Ee = !1, Re = !1;
function st() {
  if (De.size !== 0) {
    if (!ee) {
      Re = !0;
      return;
    }
    Ee = !0, !Te && (Te = !0, Ue(Promise.resolve().then(St)));
  }
}
async function We(e, t) {
  const n = /* @__PURE__ */ new Map();
  try {
    const r = await Ie(await t(), 0, [e], n);
    await c((o) => o.setUiTree(e, r)), jt(e, n);
  } catch (r) {
    throw xt(e, n), r;
  }
}
async function St() {
  for (; Ee; ) {
    Ee = !1;
    for (const [e, t] of De)
      try {
        await We(e, t);
      } catch (n) {
        Z("error", [n instanceof Error ? n : String(n)]);
      }
  }
  Te = !1;
}
const de = /* @__PURE__ */ new WeakSet();
function Ct(e) {
  let t = e;
  const n = {
    get value() {
      return t;
    },
    set value(r) {
      Object.is(r, t) || (t = r, st());
    }
  };
  return de.add(n), n;
}
function xe(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request"), E(e) > 64 && i("Resource_limit"), e;
}
function I(e, t) {
  for (const n of Object.keys(e))
    t.includes(n) || i("Invalid_request");
}
function p(e, t) {
  return Object.freeze({ type: e, ...t });
}
const h = M({
  text(e) {
    return typeof e == "string" ? p("text", { content: e }) : (I(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), p("text", e));
  },
  button(e) {
    return I(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && i("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && i("Invalid_request"), p("button", e);
  },
  input(e) {
    return I(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && i("Invalid_request"), p("text-input", e);
  },
  checkbox(e) {
    return I(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && i("Invalid_request"), p("checkbox", e);
  },
  link(e) {
    return I(e, ["label", "url"]), p("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? p("column", { children: e }) : (I(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), p("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? p("row", { children: e }) : (I(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !de.has(e.flexWrap) && i("Invalid_request"), p("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return p("grid", { columns: 1, children: e });
    I(e, ["columns", "gap", "padding", "children"]);
    const n = e.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && de.has(n)) && i("Invalid_request"), p("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return I(e, ["diameter", "fill", "stroke", "strokeWidth"]), p("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return I(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && i("Invalid_request"), p("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? p("overlay", { children: e }) : (I(e, ["alignment", "children"]), p("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return I(e, ["alignment", "child"]), p("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return I(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && i("Invalid_request"), p("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && de.has(t)) && i("Invalid_request"), p("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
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
    return Array.isArray(e) ? p("canvas", { children: e }) : (I(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && i("Invalid_request"), p("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return I(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && i("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return I(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return I(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), p("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return I(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && i("Invalid_request"), p("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return I(e, ["tex", "display", "color", "fontSize"]), p("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? p("rich-text", { runs: e }) : (I(e, ["runs"]), p("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return I(e, ["key", "group", "child"]), p("drop-target", e);
  },
  dragSource(e) {
    I(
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
    return I(e, ["uuid", "editable"]), p("block", e);
  }
});
function me(e, t, n) {
  if (!te) return Promise.reject(new $("Unsupported"));
  typeof n != "function" && i("Invalid_request");
  const r = g(t);
  (!r || typeof r.key != "string" || typeof r.label != "string" || !r.key.length || !r.label.length || r.key.length > 64 || r.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(r.key)) && i("Invalid_request"), e === "shortcut" && typeof r.binding != "string" && i("Invalid_request");
  const o = {
    kind: e,
    key: r.key,
    label: r.label
  };
  return typeof r.icon == "string" && (o.icon = r.icon), typeof r.text == "string" && r.text.length > 0 && r.text.length <= 8 && (o.text = r.text), r.flip === !0 && (o.flip = !0), typeof r.binding == "string" && (o.binding = r.binding), c(
    (s) => s.registerChrome(
      g(o),
      (a, l) => he(a, async () => (await n(l), []))
    )
  );
}
function Ye(e) {
  const t = g(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const n = t.kind, r = Object.keys(t);
  if (n === "page") {
    const o = t.title, s = t.uuid;
    if (typeof o == "string" && o.length > 0 && r.length === 2)
      return { kind: n, title: o };
    if (typeof s == "string" && r.length === 2) return { kind: n, uuid: s };
    i("Invalid_request");
  }
  if (n === "block") {
    const o = t.uuid;
    if (typeof o == "string" && r.length === 2) return { kind: n, uuid: o };
    i("Invalid_request");
  }
  if (n === "journal") {
    const o = t.date;
    if (typeof o == "string" && r.length === 2 && /^\d{4}-\d{2}-\d{2}$/.test(o))
      return { kind: n, date: o };
    i("Invalid_request");
  }
  i("Invalid_request");
}
const le = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, Ge = {
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function Y(e, t) {
  return typeof t != "function" && i("Invalid_request"), le[e].push(t), Ge[e] ? Promise.resolve() : c(
    (n) => n.subscribeEvent(
      e,
      (r, o) => he(r, async () => {
        const s = g(o);
        for (const a of le[e]) await a(s);
        return [];
      })
    )
  ).then(
    () => {
      Ge[e] = !0;
    },
    (n) => {
      const r = le[e].indexOf(t);
      throw r >= 0 && le[e].splice(r, 1), n;
    }
  );
}
const Ot = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], Bt = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function Ze(e) {
  const t = g(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const n = t;
  for (const l of Object.keys(n))
    ["url", "method", "headers", "body"].includes(l) || i("Invalid_request");
  const r = typeof n.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(n.url)?.[1] : void 0;
  (typeof n.url != "string" || r === void 0 || r.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(r)) && i("Invalid_request"), E(n.url) > 2048 && i("Resource_limit");
  const o = n.method === void 0 ? "GET" : String(n.method).toUpperCase();
  Ot.includes(o) || i("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (n.headers !== void 0) {
    (!n.headers || typeof n.headers != "object" || Array.isArray(n.headers)) && i("Invalid_request");
    const l = Object.entries(n.headers);
    l.length > 32 && i("Resource_limit");
    const f = /* @__PURE__ */ new Set();
    for (const [v, y] of l) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(v) || E(v) > 64 || typeof y != "string" || /[\u0000-\u001f\u007f]/.test(y)) && i("Invalid_request"), E(y) > 2048 && i("Resource_limit");
      const _ = v.toLowerCase();
      (Bt.has(_) || f.has(_)) && i("Invalid_request"), f.add(_), s[v] = y;
    }
  }
  n.body !== void 0 && (typeof n.body != "string" && i("Invalid_request"), E(n.body) > 24 * 1024 && i("Resource_limit"));
  const a = { url: n.url, method: o, headers: s };
  return typeof n.body == "string" && (a.body = n.body), g(a);
}
function Tt(e) {
  const t = g(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const n = t;
  return (typeof n.status != "number" || !Number.isInteger(n.status) || !n.headers || typeof n.headers != "object" || Array.isArray(n.headers) || typeof n.body != "string") && i("Invalid_request"), M({
    status: n.status,
    headers: rt(n.headers),
    body: n.body
  });
}
const ye = /* @__PURE__ */ new Map();
let ie = null;
function Et(e) {
  if (e === void 0) return {};
  (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request");
  const t = e, n = {};
  for (const r of Object.keys(t)) {
    ["onResponse", "onChunk", "onDone", "onError"].includes(r) || i("Invalid_request");
    const o = t[r];
    typeof o != "function" && i("Invalid_request"), r === "onResponse" ? n.onResponse = o : r === "onChunk" ? n.onChunk = o : r === "onDone" ? n.onDone = o : n.onError = o;
  }
  return n;
}
async function Rt(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const n = ye.get(t);
  if (!n) return;
  const r = e.type;
  r === "response" && n.onResponse ? await n.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: rt(
      e.headers || {}
    )
  }) : r === "chunk" && n.onChunk ? await n.onChunk(typeof e.chunk == "string" ? e.chunk : "") : r === "done" ? (ye.delete(t), n.onDone && await n.onDone({ truncated: e.truncated === !0 })) : r === "error" && (ye.delete(t), n.onError && await n.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function Mt() {
  if (!ie) {
    const e = Y(
      "network",
      (t) => Rt(t)
    );
    ie = e, e.catch(() => {
      ie === e && (ie = null);
    });
  }
  return ie;
}
function Ut(e, t) {
  const n = g(t), r = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((s) => !r.includes(s)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && i("Invalid_request"), (E(n.key) > 64 || E(n.title) > 128) && i("Resource_limit");
  const o = { key: n.key, title: n.title, kind: e };
  return typeof n.width == "number" && (o.width = n.width), typeof n.height == "number" && (o.height = n.height), typeof n.chrome == "string" && (o.chrome = n.chrome), o;
}
async function je(e, t, n) {
  n !== void 0 && typeof n != "function" && i("Invalid_request");
  const r = Ut(e, t), o = r.key;
  await c((s) => s.registerSurface(r)), n !== void 0 && (await We(o, n), De.set(o, n));
}
function q(e, ...t) {
  const n = g([e, ...t]);
  return c((r) => r.graphSchema(n));
}
const be = /* @__PURE__ */ new Set();
function Fe(e) {
  typeof e != "function" && i("Invalid_request"), (!re?.grantedCapabilities.includes("graph_read") || !re.grantedCapabilities.includes("db_query")) && i("Permission_denied"), le.db.length || Y("db", async (n) => {
    for (const r of [...be])
      be.has(r) && await r(n);
  });
  const t = (n) => e(n);
  return be.add(t), () => {
    be.delete(t);
  };
}
const x = M({
  ready: vt,
  get baseInfo() {
    return re || i("Invalid_request"), re;
  },
  Editor: M({
    getAllTags: () => q("getAllTags"),
    getAllProperties: () => q("getAllProperties"),
    getTagsByName: (e) => q("getTagsByName", e),
    getTag: (e) => q("getTag", d(e)),
    getTagObjects: (e) => q("getTagObjects", d(e)),
    getProperty: (e) => q("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: n, ...r } = t;
      if (n === void 0)
        return q("createTag", e, r);
      const o = g(n);
      Array.isArray(o) || i("Invalid_request"), o.length > 32 && i("Resource_limit");
      for (const s of o)
        (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request"), ce(s.name);
      return q("createTagWithProperties", e, r, o);
    },
    upsertProperty(e, t = {}, n = {}) {
      return q("upsertProperty", e, t, n);
    },
    removeProperty: (e) => q("removeProperty", e),
    addBlockTag(e, t) {
      return q("addBlockTag", d(e), d(t));
    },
    removeBlockTag(e, t) {
      return q("removeBlockTag", d(e), d(t));
    },
    addTagProperty(e, t) {
      return q("addTagProperty", d(e), d(t));
    },
    removeTagProperty(e, t) {
      return q("removeTagProperty", d(e), d(t));
    },
    addTagExtends(e, t) {
      return q("addTagExtends", d(e), d(t));
    },
    removeTagExtends(e, t) {
      return q("removeTagExtends", d(e), d(t));
    },
    setPropertyNodeTags(e, t) {
      return q("setPropertyNodeTags", d(e), t);
    },
    addPropertyValueChoices(e, t) {
      return q("addPropertyValueChoices", d(e), t.map(d));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return Y("macro-render", e);
    },
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(e) {
      (e === null || typeof e != "object") && i("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await c((n) => n.setBulletThreading(t));
    },
    insertBatchBlock(e, t, n = {}) {
      const r = d(e), o = yt(t), s = dt(n);
      return c((a) => a.insertBatchBlock(r, o, s));
    },
    prependBlockInPage(e, t, n = {}) {
      const r = d(e), o = L(t), s = Ve(n);
      return c(
        (a) => a.insertPageBlock(r, o, "prepend", s)
      );
    },
    appendBlockInPage(e, t, n = {}) {
      const r = d(e), o = L(t), s = Ve(n);
      return c(
        (a) => a.insertPageBlock(r, o, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const n = d(e), r = ue(t, !0);
      return c((o) => o.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const n = d(e), r = ue(t);
      return c((o) => o.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    createBlock(e, t, n = {}) {
      const r = d(e), o = L(t), s = g(n);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      const { properties: a = {}, ...l } = s, f = ue(a), v = Pe(l);
      return c(
        (y) => y.createBlockWithProperties(r, o, v, f)
      );
    },
    getCurrentPageBlocksTree() {
      return c((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return c((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const n = d(e), r = ft(t);
      return c((o) => o.getBlockProperty(n, r));
    },
    getPageProperties(e) {
      const t = d(e);
      return c((n) => n.getPageProperties(t));
    },
    getTodayPage() {
      return c((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && i("Unsupported"), c((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = d(e);
      return c((n) => n.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = d(e);
      return c((n) => n.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = d(e);
      return c((n) => n.removeBlock(t));
    },
    moveBlock(e, t, n = {}) {
      const r = d(e), o = d(t), s = g(n);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([a, l]) => !["before", "children"].includes(a) || typeof l != "boolean"
      ) || s.before && s.children) && i("Invalid_request"), c((a) => a.moveBlock(r, o, s));
    },
    createPage(e, t, n = {}) {
      const r = L(e), o = g(n);
      if (r.trim() || i("Invalid_request"), t !== void 0) {
        const s = g(t);
        (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request"), Object.keys(s).length && i("Unsupported");
      }
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      for (const [s, a] of Object.entries(o))
        s === "customUUID" ? (typeof a != "string" && i("Invalid_request"), Pe({ customUUID: a })) : s === "redirect" ? a !== !1 && i("Unsupported") : ["journal", "class", "schema"].includes(s) ? i("Unsupported") : i("Invalid_request");
      return c((s) => s.createPage(r, o));
    },
    renamePage(e, t) {
      const n = d(e), r = L(t);
      return r.trim() || i("Invalid_request"), c((o) => o.renamePage(n, r));
    },
    deletePage(e) {
      const t = d(e);
      return c((n) => n.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = d(e);
      return c((n) => n.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = d(e);
      return c((n) => n.getSiblingBlock("next", t));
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
      const n = He(t), r = d(e);
      return c(
        (o) => n ? o.getBlockTree(r) : o.getBlock(r)
      );
    },
    getPage(e, t) {
      He(t) && i("Unsupported");
      const n = d(e);
      return c((r) => r.getPage(n));
    },
    getBlockProperties(e) {
      const t = d(e);
      return c((n) => n.getBlockProperties(t));
    },
    insertBlock(e, t, n) {
      const r = d(e), o = L(t), s = Pe(n);
      return c((a) => a.insertBlock(r, o, s));
    },
    updateBlock(e, t, n = {}) {
      const r = d(e), o = L(t), s = g(n);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      for (const l of Object.keys(s))
        l === "schema" && i("Unsupported"), l !== "properties" && i("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request"), Object.keys(a).length > 32 && i("Resource_limit");
      for (const [l, f] of Object.entries(a))
        ce(l), f !== null && !["string", "number", "boolean"].includes(typeof f) && i("Unsupported");
      return c(
        (l) => l.updateBlock(
          r,
          o,
          a
        )
      );
    },
    upsertBlockProperty(e, t, n, r) {
      const o = d(e), s = ce(t), a = g(n);
      if (a === null && i("Invalid_request"), Array.isArray(a) || r?.reset || r?.entityId) {
        const l = g(r ?? {});
        for (const [f, v] of Object.entries(l))
          (!["reset", "entityId"].includes(f) || typeof v != "boolean") && i("Invalid_request");
        return q(
          "assignProperty",
          o,
          s,
          Array.isArray(a) ? a : [a],
          l.reset ?? !1,
          l.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && i("Unsupported"), gt(r, ["reset", "entityId"], !0), c((l) => l.upsertBlockProperty(o, s, a));
    },
    removeBlockProperty(e, t) {
      const n = d(e), r = ce(t);
      return c((o) => o.removeBlockProperty(n, r));
    },
    getPageLinkedReferences(e) {
      const t = d(e);
      return c((n) => n.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return me("block-context-menu", e, t);
    }
  }),
  DB: M({
    onChanged: Fe,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && i("Invalid_request"), Fe(({ blocks: n, txData: r, txMeta: o }) => {
        const s = n.find((a) => a.uuid === e);
        if (s) return t(s, r, o);
      });
    },
    q: Le,
    datascriptQuery: Le,
    querySimple: _t
  }),
  state: Ct,
  ui: h,
  useSettingsSchema(e) {
    if (!te) return Promise.reject(new $("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && i("Invalid_request");
    const t = e.map((n) => {
      const r = g(n);
      return (!r || typeof r != "object" || Array.isArray(r) || typeof r.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !["boolean", "number", "string", "enum"].includes(String(r.type))) && i("Invalid_request"), r.type === "enum" && !Array.isArray(r.choices) && i("Invalid_request"), r;
    });
    return c((n) => n.useSettingsSchema(t));
  },
  Settings: M({
    async all() {
      const e = await c((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request"), e;
    },
    async get(e) {
      const t = await c((r) => r.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
      const n = t;
      return Object.prototype.hasOwnProperty.call(n, e) ? n[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request");
      const n = g(t);
      return typeof n != "boolean" && typeof n != "number" && typeof n != "string" && i("Unsupported"), c((r) => r.updateSetting(e, n));
    }
  }),
  Network: M({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = Ze(e);
      return Tt(await c((n) => n.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const n = Ze(e), r = Et(t);
      await Mt();
      const o = g(await c((a) => a.networkFetchStream(n)));
      (!o || typeof o != "object" || Array.isArray(o) || typeof o.streamId != "number" || !Number.isInteger(
        o.streamId
      )) && i("Invalid_request");
      const s = o.streamId;
      return ye.set(s, r), M({
        streamId: s,
        async cancel() {
          ye.delete(s), await c((a) => a.networkCancelStream(s));
        }
      });
    }
  }),
  UI: M({
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(e) {
      typeof e != "string" && i("Invalid_request"), await c((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, n) {
      const r = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(r)) && i("Invalid_request");
      const o = await c((a) => a.showToast(e, r)), s = g(o);
      return typeof s.key == "string" ? s.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return je("panel", e, t);
    },
    async setTree(e, t) {
      const n = xe(e);
      await We(n, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && i("Invalid_request"), je("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && i("Invalid_request"), je("popup", e, t);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(e, t) {
      (typeof e != "string" || typeof t != "boolean") && i("Invalid_request"), await c((n) => n.setSurfaceVisible(e, t));
    },
    /* Anchor a popup surface to a viewport rect. Passing null clears the
       explicit anchor and restores the surface's normal toolbar/cover
       placement. The rect is input geometry, not a layout channel. */
    async setPopupAnchor(e, t) {
      if (typeof e != "string" && i("Invalid_request"), t !== null) {
        (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
        for (const n of ["x", "y", "width", "height"])
          (typeof t[n] != "number" || !Number.isFinite(t[n])) && i("Invalid_request");
        (t.width < 0 || t.height < 0) && i("Invalid_request");
      }
      await c((n) => n.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const n = xe(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await c((r) => r.exportSurfacePng(n, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const n = xe(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await c((r) => r.exportSurfaceSvg(n, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return Y("key", e);
    }
  }),
  App: M({
    navigate(e) {
      return c((t) => t.navigate(Ye(e)));
    },
    openInSidebar(e) {
      return c((t) => t.openInSidebar(Ye(e)));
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
      return me("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return me("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return me("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return Y("settings", e);
    },
    onThemeModeChanged(e) {
      return Y("theme", e);
    },
    onGraphChanged(e) {
      return Y("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return Y("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = g(await c((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request"), e;
    }
  }),
  Commands: M({
    registerEditorCommand(e, t) {
      if (!te) return Promise.reject(new $("Unsupported"));
      typeof t != "function" && i("Invalid_request");
      const n = g(e);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((o) => {
        const s = o.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && i("Invalid_request"), (E(n.key) > 64 || E(n.label) > 128) && i("Resource_limit");
      const r = { key: n.key, label: n.label };
      return c(
        (o) => o.registerEditorCommand(
          r,
          (s) => he(s, async () => {
            const a = await t();
            return g(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: x });
Object.defineProperty(globalThis, "console", {
  value: M({
    log: (...e) => Z("info", e),
    info: (...e) => Z("info", e),
    warn: (...e) => Z("warn", e),
    error: (...e) => Z("error", e),
    debug: (...e) => Z("debug", e)
  })
});
async function at() {
  for (; ; ) {
    for (; ne.size; ) await Promise.allSettled([...ne]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), ne.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function he(e, t) {
  ee && i("Invalid_request"), ee = e;
  try {
    const n = await t();
    return Re && (Re = !1, st()), await at(), n;
  } finally {
    try {
      for (; fe.length; ) {
        const n = fe.shift();
        await c((r) => r.log(n.level, n.text));
      }
      if (J) {
        const n = J;
        J = 0, await c(
          (r) => r.log("warn", `${n} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      fe.length = 0, Be = 0, J = 0, ee = null;
    }
  }
}
async function Lt(e) {
  if (te && i("Invalid_request"), Ce) return [];
  te = !0;
  try {
    return await he(e, async () => {
      re = ht(await c((n) => n.getPluginInfo())), Ce = !0;
      const t = [];
      for (const n of Oe.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const r = n.callback?.(re);
            return n.resolve(), r;
          }).then(
            () => n.resolve(),
            (r) => {
              throw n.reject(r), r;
            }
          )
        );
      return await Promise.all(t), await at(), [];
    });
  } catch (t) {
    for (const n of Oe.splice(0))
      n.reject(t);
    throw t;
  } finally {
    te = !1;
  }
}
const w = 15, F = w * w, z = 34, T = 28, Me = z * (w - 1), Q = Me + T * 2, B = 0, O = 1, G = 2, ke = "#e2e8f0", se = "#94a3b8", zt = "#151a21f2", Dt = "#2a323d", Wt = "#d3a557", Nt = "#7c4a21", Ke = "#5f3517", Se = "#38bdf8", Xe = "#f43f5e";
function ae(e) {
  return e === O ? "Black" : "White";
}
function ct(e) {
  return e === O ? G : O;
}
function Qe(e) {
  const t = Math.floor(e / w), n = e % w;
  return `${String.fromCharCode(65 + n)}${t + 1}`;
}
function ge(e, t) {
  return e >= 0 && e < w && t >= 0 && t < w;
}
function lt(e, t, n) {
  const r = Math.floor(t / w), o = t % w, s = [[1, 0], [0, 1], [1, 1], [1, -1]];
  for (const [a, l] of s) {
    const f = [t];
    for (const v of [-1, 1])
      for (let y = 1; y < w; y += 1) {
        const _ = r + a * y * v, S = o + l * y * v;
        if (!ge(_, S)) break;
        const C = _ * w + S;
        if (e[C] !== n) break;
        v < 0 ? f.unshift(C) : f.push(C);
      }
    if (f.length >= 5) return f;
  }
  return null;
}
function Je(e) {
  const t = /* @__PURE__ */ new Set();
  let n = 0;
  for (let o = 0; o < F; o += 1) {
    if (e[o] === B) continue;
    n += 1;
    const s = Math.floor(o / w), a = o % w;
    for (let l = -2; l <= 2; l += 1)
      for (let f = -2; f <= 2; f += 1) {
        const v = s + l, y = a + f;
        if (!ge(v, y)) continue;
        const _ = v * w + y;
        e[_] === B && t.add(_);
      }
  }
  if (!n) return [112];
  if (t.size) return [...t];
  const r = [];
  for (let o = 0; o < F; o += 1) e[o] === B && r.push(o);
  return r;
}
function et(e, t, n) {
  if (e[t] !== B) return -1e6;
  const r = Math.floor(t / w), o = t % w, s = [[1, 0], [0, 1], [1, 1], [1, -1]];
  e[t] = n;
  const a = [];
  for (const [f, v] of s) {
    let y = 0;
    for (let _ = 0; _ < 5; _ += 1) {
      const S = r - f * _, C = o - v * _, H = S + f * 4, Ae = C + v * 4;
      if (!ge(S, C) || !ge(H, Ae)) continue;
      let V = 0, K = 0, pe = !1;
      for (let W = 0; W < 5; W += 1) {
        const oe = e[(S + f * W) * w + C + v * W];
        oe === n ? V += 1 : oe === B ? K += 1 : pe = !0;
      }
      if (pe) continue;
      let R = 0;
      V >= 5 ? R = 1e6 : V === 4 ? R = 65e3 : V === 3 ? R = 2400 + K * 220 : V === 2 ? R = 170 + K * 35 : R = V * 6 + K, R > y && (y = R);
    }
    a.push(y);
  }
  e[t] = B, a.sort((f, v) => v - f);
  let l = a[0] + a[1] * 0.68 + a[2] * 0.24 + a[3] * 0.1;
  return a[0] >= 65e3 && a[1] >= 65e3 ? l += 18e4 : a[0] >= 65e3 && a[1] >= 2400 ? l += 7e4 : a[0] >= 2400 && a[1] >= 2400 && (l += 18e3), l;
}
function $t(e) {
  const t = Math.floor(e / w), n = e % w;
  return 18 - Math.hypot(t - 7, n - 7);
}
function Ht(e, t, n) {
  const r = et(e, t, n), o = et(e, t, ct(n));
  return r * 1.08 + o * 0.94 + $t(t);
}
function tt(e, t, n) {
  for (const r of n) {
    e[r] = t;
    const o = lt(e, r, t) !== null;
    if (e[r] = B, o) return r;
  }
  return -1;
}
function nt(e, t, n) {
  return n.map((r) => ({ index: r, score: Ht(e, r, t) })).sort((r, o) => o.score - r.score || Math.abs(r.index % w - 7) - Math.abs(o.index % w - 7));
}
function Vt(e, t = "hard") {
  const n = Je(e);
  if (!n.length) return -1;
  if (e[112] === B && n.includes(112)) return 112;
  const r = tt(e, G, n);
  if (r >= 0) return r;
  const o = tt(e, O, n);
  if (o >= 0) return o;
  const s = nt(e, G, n);
  if (!s.length) return n[0];
  if (t === "easy") {
    const f = s.slice(0, Math.min(7, s.length));
    return f[Math.floor(Math.random() * f.length)].index;
  }
  if (t === "normal") return s[0].index;
  let a = s[0].index, l = -1 / 0;
  for (const f of s.slice(0, 10)) {
    e[f.index] = G;
    let v = 0;
    const y = nt(e, O, Je(e)).slice(0, 8);
    y.length && (v = y[0].score), e[f.index] = B;
    const _ = f.score - v * 0.86;
    _ > l && (l = _, a = f.index);
  }
  return a;
}
x.ready(async () => {
  const e = x.state(Array(F).fill(B)), t = x.state([]), n = x.state(O), r = x.state(0), o = x.state([]), s = x.state(-1), a = x.state("ai"), l = x.state("hard"), f = x.state("Your move as Black. Click an intersection to begin."), v = x.state(0), y = { scale: 1, offsetX: 0, offsetY: 0 };
  function _(b = r.value, u = n.value) {
    b === 3 ? f.value = "Draw. Start a new game to play again." : b ? f.value = `${ae(b)} wins. Review the line or start a new game.` : a.value === "ai" ? f.value = u === O ? "Your move as Black." : "Computer is moving as White." : f.value = `${ae(u)} to move.`;
  }
  function S(b, u, k) {
    k[b] = u;
    const P = lt(k, b, u);
    return t.value = [...t.value, b], P ? (r.value = u, o.value = P) : t.value.length === F ? (r.value = 3, o.value = []) : n.value = ct(u), P;
  }
  function C(b) {
    if (r.value || e.value[b] !== B || a.value === "ai" && n.value !== O) return;
    const u = e.value.slice();
    if (S(b, n.value, u), !r.value && a.value === "ai") {
      const k = Vt(u, l.value);
      k >= 0 && S(k, G, u);
    }
    e.value = u, s.value = -1, _();
  }
  function H(b = a.value) {
    a.value = b, e.value = Array(F).fill(B), t.value = [], n.value = O, r.value = 0, o.value = [], s.value = -1, f.value = b === "ai" ? "Your move as Black. Click an intersection to begin." : "Black to move. Click an intersection to place a stone.";
  }
  function Ae() {
    if (!t.value.length) {
      f.value = "There is no move to undo.";
      return;
    }
    const b = t.value.length % 2 === 0, u = a.value === "ai" && b && t.value.length >= 2 ? 2 : 1, k = t.value.slice(0, Math.max(0, t.value.length - u)), P = Array(F).fill(B);
    for (let j = 0; j < k.length; j += 1)
      P[k[j]] = j % 2 === 0 ? O : G;
    e.value = P, t.value = k, r.value = 0, o.value = [], n.value = k.length % 2 === 0 ? O : G, f.value = `Undid ${u === 2 ? "the last round" : "the last move"}. ${ae(n.value)} to move.`;
  }
  async function V() {
    try {
      const u = (await x.App.getHostInfo())?.viewport, k = typeof u?.width == "number" && u.width > 0 ? u.width : 1150, P = typeof u?.height == "number" && u.height > 0 ? u.height : 760, j = Math.max(120, k - 330), D = Math.max(180, P - 16), N = Math.max(0.24, Math.min(1.08, Math.min(j / Q, D / Q)));
      y.scale = N, y.offsetX = 12 + Math.max(0, (j - Q * N) / 2), y.offsetY = 8 + Math.max(0, (D - Q * N) / 2);
    } catch {
      y.scale = 0.9, y.offsetX = 20, y.offsetY = 8;
    }
    v.value += 1;
  }
  function K(b) {
    return {
      x: T + b % w * z,
      y: T + Math.floor(b / w) * z
    };
  }
  function pe(b) {
    const u = b;
    if (!u || typeof u.x != "number" || typeof u.y != "number") return -1;
    const k = y.scale || 1, P = u.x / k, j = u.y / k, D = Math.round((P - T) / z), N = Math.round((j - T) / z);
    if (!ge(N, D)) return -1;
    const ve = T + D * z, qe = T + N * z;
    return Math.hypot(P - ve, j - qe) <= z * 0.48 ? N * w + D : -1;
  }
  function R(b, u, k = "outline", P = b) {
    return h.button({
      label: P,
      variant: k,
      onPress: u,
      children: [
        h.row({ paddingHorizontal: 11, paddingVertical: 7, main: "center", cross: "center" }, [
          h.text({ content: b, size: 12, weight: k === "primary" ? 700 : 550 })
        ])
      ]
    });
  }
  function W(b, u) {
    return h.row({ main: "space-between", cross: "center" }, [
      h.text({ content: b, size: 12, color: se }),
      h.text({ content: u, size: 12, weight: 650, color: ke })
    ]);
  }
  await x.UI.popup({ key: "main", title: "Gomoku", width: 1, height: 1, chrome: "frameless" }, () => {
    v.value;
    const b = y.scale, u = (m) => m * b, k = (m) => Math.max(1, Math.round(u(m))), P = (m) => {
      const A = K(m);
      return { x: u(A.x), y: u(A.y) };
    }, j = [
      h.positioned({
        key: "board-surface",
        x: 0,
        y: 0,
        child: h.column({ width: k(Q), height: k(Q), background: Wt, borderColor: Nt, borderWidth: k(2), cornerRadius: k(14), shadow: !0 }, [])
      })
    ], D = [];
    for (let m = 0; m < w; m += 1) {
      const A = T + m * z;
      D.push({ type: "move", x: u(T), y: u(A) }, { type: "line", x: u(T + Me), y: u(A) }), D.push({ type: "move", x: u(A), y: u(T) }, { type: "line", x: u(A), y: u(T + Me) });
    }
    j.push(h.path({ key: "grid", x: 0, y: 0, commands: D, stroke: Ke, strokeWidth: Math.max(1, b) }));
    for (const m of [3, 7, 11])
      for (const A of [3, 7, 11]) {
        const U = u(T + A * z), X = u(T + m * z);
        j.push(h.positioned({
          key: `hoshi-${m}-${A}`,
          x: U - u(3),
          y: X - u(3),
          child: h.circle({ diameter: k(6), fill: Ke })
        }));
      }
    const N = new Set(o.value);
    for (let m = 0; m < F; m += 1) {
      const A = e.value[m];
      if (A === B) continue;
      const U = P(m), X = t.value.length > 0 && t.value[t.value.length - 1] === m, Ne = N.has(m);
      j.push(h.positioned({
        key: `stone-${m}`,
        x: U.x - u(14),
        y: U.y - u(14),
        child: h.circle({
          diameter: k(28),
          fill: A === O ? "#111827" : "#f8fafc",
          stroke: Ne ? Xe : X ? Se : A === O ? "#020617" : "#64748b",
          strokeWidth: Math.max(1, u(Ne || X ? 3 : 1))
        })
      }));
    }
    if (s.value >= 0 && e.value[s.value] === B && !r.value) {
      const m = P(s.value);
      j.push(h.positioned({
        key: "hover-preview",
        x: m.x - u(13),
        y: m.y - u(13),
        child: h.circle({
          diameter: k(26),
          fill: n.value === O ? "#11182755" : "#f8fafc66",
          stroke: Se,
          strokeWidth: Math.max(1, u(2))
        })
      }));
    }
    if (o.value.length >= 5) {
      const m = P(o.value[0]), A = P(o.value[o.value.length - 1]);
      j.push(h.path({
        key: "win-line",
        x: 0,
        y: 0,
        commands: [{ type: "move", x: m.x, y: m.y }, { type: "line", x: A.x, y: A.y }],
        stroke: Xe,
        strokeWidth: Math.max(1, u(5))
      }));
    }
    const ve = t.value.slice(-6).reverse().map((m, A) => {
      const U = t.value.length - A, X = U % 2 === 1 ? O : G;
      return h.row({ gap: 8, main: "space-between" }, [
        h.text({ content: `${U}. ${ae(X)}`, size: 12, color: ke }),
        h.text({ content: Qe(m), size: 12, weight: 650, color: se, mono: !0 })
      ]);
    }), qe = h.column({ gap: 13, padding: 18, width: 272, background: zt, borderColor: Dt, borderWidth: 1, cornerRadius: 18, shadow: !0 }, [
      h.row({ main: "space-between", cross: "center" }, [
        h.column({ gap: 3 }, [
          h.text({ content: "Gomoku", size: 22, weight: 750, color: ke }),
          h.text({ content: a.value === "ai" ? "VS COMPUTER" : "TWO PLAYERS", size: 10, weight: 750, color: Se })
        ]),
        R("Close", () => void x.UI.setPopupVisible("main", !1), "ghost", "Close Gomoku")
      ]),
      h.text({ content: f.value, size: 13, color: r.value ? "#fda4af" : ke, lineHeight: 19 }),
      h.column({ gap: 7 }, [
        W("Turn", r.value ? "Finished" : ae(n.value)),
        W("Moves", String(t.value.length)),
        W("Last move", t.value.length ? Qe(t.value[t.value.length - 1]) : "—"),
        W("Computer", a.value === "ai" ? l.value[0].toUpperCase() + l.value.slice(1) : "Off")
      ]),
      h.row({ gap: 8, flexWrap: !0 }, [
        R("New game", () => H(), "primary"),
        R("Undo", Ae, "outline"),
        R(a.value === "ai" ? "Two players" : "Vs computer", () => H(a.value === "ai" ? "local" : "ai"), "outline", "Switch game mode"),
        R(`AI ${l.value}`, () => {
          l.value = l.value === "easy" ? "normal" : l.value === "normal" ? "hard" : "easy", f.value = `Computer difficulty set to ${l.value}.`;
        }, "outline", "Switch computer difficulty")
      ]),
      h.column({ gap: 7 }, [
        h.text({ content: "LATEST MOVES", size: 10, weight: 750, color: se }),
        ...ve.length ? ve : [h.text({ content: "No stones yet.", size: 12, color: se })]
      ]),
      h.text({ content: "Five in a row wins. Click an empty intersection.", size: 11, color: se, lineHeight: 16 })
    ]);
    return h.overlay([
      h.canvas({
        children: j,
        background: "#121416",
        offsetX: y.offsetX,
        offsetY: y.offsetY,
        scale: 1,
        onPointer: (m) => {
          const A = m, U = pe(m);
          A?.type === "move" ? s.value !== U && (s.value = U) : A?.type === "up" && U >= 0 && C(U);
        }
      }),
      h.align({ alignment: "top-trailing", child: h.column({ padding: 18 }, [qe]) })
    ]);
  });
  async function oe() {
    await V(), await x.UI.setPopupVisible("main", !0);
  }
  await x.App.registerToolbarItem(
    { key: "gomoku-game", label: "Open Gomoku", icon: "grid-3x3" },
    oe
  ), await x.App.registerCommandPalette(
    { key: "gomoku-game-open", label: "Gomoku: open game" },
    oe
  );
});
export {
  Lt as run
};
