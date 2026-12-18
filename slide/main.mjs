const we = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class O extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const Fe = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function i(e) {
  throw new O(e);
}
function q(e) {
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
    const d = q(a);
    return r += d, (d > 32768 || r > 65536) && i("Resource_limit"), a;
  }
  function s(a, d) {
    if ((++t > 4096 || d > 16 || (r += 16) > 65536) && i("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return o(a);
    if (typeof a == "number")
      return Number.isFinite(a) || i("Invalid_request"), a;
    (typeof a != "object" || n.has(a)) && i("Invalid_request");
    const w = Array.isArray(a), _ = Object.getPrototypeOf(a);
    (w ? _ !== Array.prototype : _ !== Object.prototype && _ !== null) && i("Invalid_request"), n.add(a);
    try {
      const A = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(A).some((I) => typeof I != "string") && i("Invalid_request"), w)
        return a.length > 4096 && i("Resource_limit"), Object.keys(A).length !== a.length + 1 && i("Invalid_request"), Array.from({ length: a.length }, (I, j) => {
          const B = A[String(j)];
          return (!B || !("value" in B)) && i("Invalid_request"), s(B.value, d + 1);
        });
      const x = /* @__PURE__ */ Object.create(null);
      for (const I of Object.keys(A)) {
        const j = A[I];
        "value" in j || i("Invalid_request"), j.value !== void 0 && (x[o(I)] = s(j.value, d + 1));
      }
      return x;
    } finally {
      n.delete(a);
    }
  }
  return s(e, 0);
}
function g(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && i("Invalid_request"), e;
  if (typeof e == "string")
    return y(e), e.length || i("Invalid_request"), e;
  const t = y(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && i("Invalid_request"), { uuid: t.uuid };
}
function _e(e) {
  if (e === void 0) return !1;
  const t = y(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && i("Invalid_request"), t.includeChildren === !0;
}
function Ze(e) {
  typeof e != "string" && i("Invalid_request"), y(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || i("Invalid_request"), t;
}
function S(e) {
  return new Proxy(Object.freeze(e), {
    get(t, r, n) {
      if (r !== "then")
        return typeof r == "string" && !Object.prototype.hasOwnProperty.call(t, r) && i("Unsupported"), Reflect.get(t, r, n);
    }
  });
}
function Oe(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function se(e) {
  const t = y(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema"].includes(r) && i("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && i("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(r) || typeof n != "boolean") && i("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && i("Invalid_request"), t;
}
function L(e, t = !1) {
  const r = y(e);
  (!r || typeof r != "object" || Array.isArray(r)) && i("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && i("Resource_limit");
  for (const [o, s] of n)
    V(o), s === null ? t || i("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && i("Unsupported");
  return Object.fromEntries(n);
}
function Xe(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && i("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && i("Invalid_request"), r === "keepUUID" && n && i("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function Ge(e) {
  const t = y(e);
  let r = 0, n = 0;
  const o = (s) => {
    ++r > 32 && i("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
    for (const d of Object.keys(s))
      (d === "uuid" || d === "customUUID") && i("Unsupported"), ["content", "properties", "children"].includes(d) || i("Invalid_request");
    typeof s.content != "string" && i("Invalid_request");
    const a = L(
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
function Ie(e) {
  const t = y(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && i("Invalid_request"), L("properties" in t ? t.properties : {});
}
function V(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && i("Invalid_request"), q(e) > 64 && i("Resource_limit"), e;
}
function C(e) {
  return typeof e != "string" && i("Invalid_request"), y(e);
}
function Qe(e, t, r = !1) {
  if (e === void 0) return;
  const n = y(e);
  (!n || typeof n != "object" || Array.isArray(n)) && i("Invalid_request");
  for (const [o, s] of Object.entries(n))
    t.includes(o) || i("Invalid_request"), r && typeof s != "boolean" && i("Invalid_request"), (!r || s !== !1) && i("Unsupported");
}
function Ye(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || i("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > we.length || t.some((r) => !we.includes(r)) || new Set(t).size !== t.length) && i("Invalid_request"), S({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let R = null, M = null, ue = !1, $ = !1;
const D = /* @__PURE__ */ new Set(), fe = [], K = [];
let de = 0;
function me(e) {
  return D.add(e), Promise.prototype.then.call(
    e,
    () => D.delete(e),
    () => D.delete(e)
  ), e;
}
class Je extends Promise {
  then(t, r) {
    return me(super.then(t, r));
  }
}
function u(e) {
  if (!R) return Promise.reject(new O("Invalid_request"));
  const t = e(R).catch((r) => {
    throw typeof r == "string" && Fe.has(r) ? new O(r) : r;
  });
  return me(t);
}
function et(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new O("Unsupported")) : ue ? e === void 0 ? Promise.resolve() : Promise.reject(new O("Unsupported")) : new Je(
    (t, r) => fe.push({ callback: e, resolve: t, reject: r })
  );
}
const tt = 32, rt = 8192, nt = 2048;
let z = 0;
function it(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(y(e));
  } catch (t) {
    if (t instanceof O) return `<${t.code}>`;
    throw t;
  }
}
function ot(e, t) {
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
function T(e, t) {
  if (K.length >= tt) {
    z++;
    return;
  }
  const r = ot(
    t.map(it).join(" "),
    nt
  ), n = q(r);
  if (de + n > rt) {
    z++;
    return;
  }
  de += n, K.push({ level: e, text: r });
}
function Ae(e, ...t) {
  (typeof e != "string" || !e.length) && i("Invalid_request");
  const r = y({ query: e, inputs: t });
  return u(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function st(e) {
  const t = y(e);
  (!t || typeof t.text != "string" || !t.text.length) && i("Invalid_request");
  for (const r of Object.keys(t)) r !== "text" && i("Unsupported");
  return u((r) => r.querySimple(t));
}
const be = /* @__PURE__ */ new Map(), re = /* @__PURE__ */ new Map(), J = /* @__PURE__ */ new Map();
function at(e) {
  let t = "";
  for (const r of e) t += `${r.length}:${r}`;
  return t;
}
function lt(e) {
  return u(
    (t) => t.allocateCallback(
      (r, n) => X(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && i("Invalid_request"), t.slot));
}
function ct(e, t, r) {
  const n = at(e);
  r.set(n, t);
  let o = re.get(n);
  return o || (o = lt((s) => {
    const a = be.get(n);
    if (a) return a(s);
  }), re.set(n, o)), o;
}
function Be(e) {
  be.delete(e);
  const t = re.get(e);
  return t ? (re.delete(e), t) : null;
}
function Ce(e) {
  e.length !== 0 && Promise.all(e).then((t) => u((r) => r.releaseCallbacks(t))).catch(
    (t) => T("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function ut(e, t) {
  const r = J.get(e), n = [];
  for (const o of t.keys())
    if (!r || !r.has(o)) {
      const s = Be(o);
      s && n.push(s);
    }
  Ce(n);
}
function ft(e, t) {
  const r = [];
  for (const n of [...J.get(e) ?? []])
    if (!t.has(n)) {
      const o = Be(n);
      o && r.push(o);
    }
  for (const [n, o] of t) be.set(n, o);
  t.size === 0 ? J.delete(e) : J.set(e, new Set(t.keys())), Ce(r);
}
async function ee(e, t, r, n) {
  if (t > 64 && i("Resource_limit"), e !== null && typeof e == "object" && F.has(e))
    return await ee(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await ct(r, e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return q(e) > 65536 && i("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || i("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && i("Resource_limit");
    const o = [];
    for (let s = 0; s < e.length; s++)
      o.push(await ee(e[s], t + 1, [...r, String(s)], n));
    return o;
  }
  if (typeof e == "object") {
    const o = Object.getPrototypeOf(e);
    o !== Object.prototype && o !== null && i("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e)) {
      q(a) > 128 && i("Resource_limit");
      const d = e[a];
      d !== void 0 && (s[a] = await ee(d, t + 1, [...r, a], n));
    }
    return s;
  }
  i("Invalid_request");
}
const ve = /* @__PURE__ */ new Map();
let ge = !1, ye = !1, pe = !1;
function Ee() {
  if (ve.size !== 0) {
    if (!R) {
      pe = !0;
      return;
    }
    ye = !0, !ge && (ge = !0, me(Promise.resolve().then(dt)));
  }
}
async function ke(e, t) {
  const r = /* @__PURE__ */ new Map();
  try {
    const n = await ee(await t(), 0, [e], r);
    await u((o) => o.setUiTree(e, n)), ft(e, r);
  } catch (n) {
    throw ut(e, r), n;
  }
}
async function dt() {
  for (; ye; ) {
    ye = !1;
    for (const [e, t] of ve)
      try {
        await ke(e, t);
      } catch (r) {
        T("error", [r instanceof Error ? r : String(r)]);
      }
  }
  ge = !1;
}
const F = /* @__PURE__ */ new WeakSet();
function gt(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, Ee());
    }
  };
  return F.add(r), r;
}
function ae(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request"), q(e) > 64 && i("Resource_limit"), e;
}
function v(e, t) {
  for (const r of Object.keys(e))
    t.includes(r) || i("Invalid_request");
}
function p(e, t) {
  return Object.freeze({ type: e, ...t });
}
const f = S({
  text(e) {
    return typeof e == "string" ? p("text", { content: e }) : (v(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), p("text", e));
  },
  button(e) {
    return v(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && i("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && i("Invalid_request"), p("button", e);
  },
  input(e) {
    return v(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && i("Invalid_request"), p("text-input", e);
  },
  checkbox(e) {
    return v(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && i("Invalid_request"), p("checkbox", e);
  },
  link(e) {
    return v(e, ["label", "url"]), p("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? p("column", { children: e }) : (v(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), p("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? p("row", { children: e }) : (v(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !F.has(e.flexWrap) && i("Invalid_request"), p("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return p("grid", { columns: 1, children: e });
    v(e, ["columns", "gap", "padding", "children"]);
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && F.has(r)) && i("Invalid_request"), p("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return v(e, ["diameter", "fill", "stroke", "strokeWidth"]), p("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return v(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && i("Invalid_request"), p("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? p("overlay", { children: e }) : (v(e, ["alignment", "children"]), p("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return v(e, ["alignment", "child"]), p("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return v(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && i("Invalid_request"), p("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && F.has(t)) && i("Invalid_request"), p("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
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
    return Array.isArray(e) ? p("canvas", { children: e }) : (v(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && i("Invalid_request"), p("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return v(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && i("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return v(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return v(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), p("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return v(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && i("Invalid_request"), p("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return v(e, ["tex", "display", "color", "fontSize"]), p("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? p("rich-text", { runs: e }) : (v(e, ["runs"]), p("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return v(e, ["key", "group", "child"]), p("drop-target", e);
  },
  dragSource(e) {
    v(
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
    return v(e, ["uuid", "editable"]), p("block", e);
  }
});
function Q(e, t, r) {
  if (!$) return Promise.reject(new O("Unsupported"));
  typeof r != "function" && i("Invalid_request");
  const n = y(t);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && i("Invalid_request"), e === "shortcut" && typeof n.binding != "string" && i("Invalid_request");
  const o = {
    kind: e,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (o.icon = n.icon), typeof n.text == "string" && n.text.length > 0 && n.text.length <= 8 && (o.text = n.text), n.flip === !0 && (o.flip = !0), typeof n.binding == "string" && (o.binding = n.binding), u(
    (s) => s.registerChrome(
      y(o),
      (a, d) => X(a, async () => (await r(d), []))
    )
  );
}
function Pe(e) {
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
const W = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, qe = {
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
  return typeof t != "function" && i("Invalid_request"), W[e].push(t), qe[e] ? Promise.resolve() : u(
    (r) => r.subscribeEvent(
      e,
      (n, o) => X(n, async () => {
        const s = y(o);
        for (const a of W[e]) await a(s);
        return [];
      })
    )
  ).then(
    () => {
      qe[e] = !0;
    },
    (r) => {
      const n = W[e].indexOf(t);
      throw n >= 0 && W[e].splice(n, 1), r;
    }
  );
}
const yt = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], pt = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function xe(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  for (const d of Object.keys(r))
    ["url", "method", "headers", "body"].includes(d) || i("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && i("Invalid_request"), q(r.url) > 2048 && i("Resource_limit");
  const o = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  yt.includes(o) || i("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && i("Invalid_request");
    const d = Object.entries(r.headers);
    d.length > 32 && i("Resource_limit");
    const w = /* @__PURE__ */ new Set();
    for (const [_, A] of d) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(_) || q(_) > 64 || typeof A != "string" || /[\u0000-\u001f\u007f]/.test(A)) && i("Invalid_request"), q(A) > 2048 && i("Resource_limit");
      const x = _.toLowerCase();
      (pt.has(x) || w.has(x)) && i("Invalid_request"), w.add(x), s[_] = A;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && i("Invalid_request"), q(r.body) > 24 * 1024 && i("Resource_limit"));
  const a = { url: r.url, method: o, headers: s };
  return typeof r.body == "string" && (a.body = r.body), y(a);
}
function ht(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && i("Invalid_request"), S({
    status: r.status,
    headers: Oe(r.headers),
    body: r.body
  });
}
const Z = /* @__PURE__ */ new Map();
let N = null;
function mt(e) {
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
async function bt(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = Z.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Oe(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (Z.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (Z.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function vt() {
  if (!N) {
    const e = E(
      "network",
      (t) => bt(t)
    );
    N = e, e.catch(() => {
      N === e && (N = null);
    });
  }
  return N;
}
function kt(e, t) {
  const r = y(t), n = ["key", "title", "width", "height", "chrome"];
  (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => !n.includes(s)) || typeof r.key != "string" || typeof r.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.title.length || r.width !== void 0 && (typeof r.width != "number" || r.width <= 0 || r.width > 1) || r.height !== void 0 && (typeof r.height != "number" || r.height <= 0 || r.height > 1) || r.chrome !== void 0 && r.chrome !== "framed" && r.chrome !== "frameless") && i("Invalid_request"), (q(r.key) > 64 || q(r.title) > 128) && i("Resource_limit");
  const o = { key: r.key, title: r.title, kind: e };
  return typeof r.width == "number" && (o.width = r.width), typeof r.height == "number" && (o.height = r.height), typeof r.chrome == "string" && (o.chrome = r.chrome), o;
}
async function le(e, t, r) {
  r !== void 0 && typeof r != "function" && i("Invalid_request");
  const n = kt(e, t), o = n.key;
  await u((s) => s.registerSurface(n)), r !== void 0 && (await ke(o, r), ve.set(o, r));
}
function P(e, ...t) {
  const r = y([e, ...t]);
  return u((n) => n.graphSchema(r));
}
const Y = /* @__PURE__ */ new Set();
function Se(e) {
  typeof e != "function" && i("Invalid_request"), (!M?.grantedCapabilities.includes("graph_read") || !M.grantedCapabilities.includes("db_query")) && i("Permission_denied"), W.db.length || E("db", async (r) => {
    for (const n of [...Y])
      Y.has(n) && await n(r);
  });
  const t = (r) => e(r);
  return Y.add(t), () => {
    Y.delete(t);
  };
}
const h = S({
  ready: et,
  get baseInfo() {
    return M || i("Invalid_request"), M;
  },
  Editor: S({
    getAllTags: () => P("getAllTags"),
    getAllProperties: () => P("getAllProperties"),
    getTagsByName: (e) => P("getTagsByName", e),
    getTag: (e) => P("getTag", g(e)),
    getTagObjects: (e) => P("getTagObjects", g(e)),
    getProperty: (e) => P("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: r, ...n } = t;
      if (r === void 0)
        return P("createTag", e, n);
      const o = y(r);
      Array.isArray(o) || i("Invalid_request"), o.length > 32 && i("Resource_limit");
      for (const s of o)
        (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request"), V(s.name);
      return P("createTagWithProperties", e, n, o);
    },
    upsertProperty(e, t = {}, r = {}) {
      return P("upsertProperty", e, t, r);
    },
    removeProperty: (e) => P("removeProperty", e),
    addBlockTag(e, t) {
      return P("addBlockTag", g(e), g(t));
    },
    removeBlockTag(e, t) {
      return P("removeBlockTag", g(e), g(t));
    },
    addTagProperty(e, t) {
      return P("addTagProperty", g(e), g(t));
    },
    removeTagProperty(e, t) {
      return P("removeTagProperty", g(e), g(t));
    },
    addTagExtends(e, t) {
      return P("addTagExtends", g(e), g(t));
    },
    removeTagExtends(e, t) {
      return P("removeTagExtends", g(e), g(t));
    },
    setPropertyNodeTags(e, t) {
      return P("setPropertyNodeTags", g(e), t);
    },
    addPropertyValueChoices(e, t) {
      return P("addPropertyValueChoices", g(e), t.map(g));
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
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await u((r) => r.setBulletThreading(t));
    },
    insertBatchBlock(e, t, r = {}) {
      const n = g(e), o = Ge(t), s = Xe(r);
      return u((a) => a.insertBatchBlock(n, o, s));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = g(e), o = C(t), s = Ie(r);
      return u(
        (a) => a.insertPageBlock(n, o, "prepend", s)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = g(e), o = C(t), s = Ie(r);
      return u(
        (a) => a.insertPageBlock(n, o, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const r = g(e), n = L(t, !0);
      return u((o) => o.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = g(e), n = L(t);
      return u((o) => o.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = g(e), o = C(t), s = y(r);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      const { properties: a = {}, ...d } = s, w = L(a), _ = se(d);
      return u(
        (A) => A.createBlockWithProperties(n, o, _, w)
      );
    },
    getCurrentPageBlocksTree() {
      return u((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return u((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = g(e), n = Ze(t);
      return u((o) => o.getBlockProperty(r, n));
    },
    getPageProperties(e) {
      const t = g(e);
      return u((r) => r.getPageProperties(t));
    },
    getTodayPage() {
      return u((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && i("Unsupported"), u((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = g(e);
      return u((r) => r.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = g(e);
      return u((r) => r.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = g(e);
      return u((r) => r.removeBlock(t));
    },
    moveBlock(e, t, r = {}) {
      const n = g(e), o = g(t), s = y(r);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([a, d]) => !["before", "children"].includes(a) || typeof d != "boolean"
      ) || s.before && s.children) && i("Invalid_request"), u((a) => a.moveBlock(n, o, s));
    },
    createPage(e, t, r = {}) {
      const n = C(e), o = y(r);
      if (n.trim() || i("Invalid_request"), t !== void 0) {
        const s = y(t);
        (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request"), Object.keys(s).length && i("Unsupported");
      }
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      for (const [s, a] of Object.entries(o))
        s === "customUUID" ? (typeof a != "string" && i("Invalid_request"), se({ customUUID: a })) : s === "redirect" ? a !== !1 && i("Unsupported") : ["journal", "class", "schema"].includes(s) ? i("Unsupported") : i("Invalid_request");
      return u((s) => s.createPage(n, o));
    },
    renamePage(e, t) {
      const r = g(e), n = C(t);
      return n.trim() || i("Invalid_request"), u((o) => o.renamePage(r, n));
    },
    deletePage(e) {
      const t = g(e);
      return u((r) => r.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = g(e);
      return u((r) => r.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = g(e);
      return u((r) => r.getSiblingBlock("next", t));
    },
    async checkEditing() {
      return (await u((e) => e.getEditingState()))?.blockUuid ?? !1;
    },
    async getEditingBlockContent() {
      return (await u((e) => e.getEditingState()))?.text ?? null;
    },
    getCurrentBlock: () => u((e) => e.getCurrentBlock()),
    getCurrentPage: () => u((e) => e.getCurrentPage()),
    getBlock(e, t) {
      const r = _e(t), n = g(e);
      return u(
        (o) => r ? o.getBlockTree(n) : o.getBlock(n)
      );
    },
    getPage(e, t) {
      _e(t) && i("Unsupported");
      const r = g(e);
      return u((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = g(e);
      return u((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = g(e), o = C(t), s = se(r);
      return u((a) => a.insertBlock(n, o, s));
    },
    updateBlock(e, t, r = {}) {
      const n = g(e), o = C(t), s = y(r);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      for (const d of Object.keys(s))
        d === "schema" && i("Unsupported"), d !== "properties" && i("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request"), Object.keys(a).length > 32 && i("Resource_limit");
      for (const [d, w] of Object.entries(a))
        V(d), w !== null && !["string", "number", "boolean"].includes(typeof w) && i("Unsupported");
      return u(
        (d) => d.updateBlock(
          n,
          o,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const o = g(e), s = V(t), a = y(r);
      if (a === null && i("Invalid_request"), Array.isArray(a) || n?.reset || n?.entityId) {
        const d = y(n ?? {});
        for (const [w, _] of Object.entries(d))
          (!["reset", "entityId"].includes(w) || typeof _ != "boolean") && i("Invalid_request");
        return P(
          "assignProperty",
          o,
          s,
          Array.isArray(a) ? a : [a],
          d.reset ?? !1,
          d.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && i("Unsupported"), Qe(n, ["reset", "entityId"], !0), u((d) => d.upsertBlockProperty(o, s, a));
    },
    removeBlockProperty(e, t) {
      const r = g(e), n = V(t);
      return u((o) => o.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = g(e);
      return u((r) => r.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return Q("block-context-menu", e, t);
    }
  }),
  DB: S({
    onChanged: Se,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && i("Invalid_request"), Se(({ blocks: r, txData: n, txMeta: o }) => {
        const s = r.find((a) => a.uuid === e);
        if (s) return t(s, n, o);
      });
    },
    q: Ae,
    datascriptQuery: Ae,
    querySimple: st
  }),
  state: gt,
  ui: f,
  useSettingsSchema(e) {
    if (!$) return Promise.reject(new O("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && i("Invalid_request");
    const t = e.map((r) => {
      const n = y(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && i("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && i("Invalid_request"), n;
    });
    return u((r) => r.useSettingsSchema(t));
  },
  Settings: S({
    async all() {
      const e = await u((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request"), e;
    },
    async get(e) {
      const t = await u((n) => n.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
      const r = t;
      return Object.prototype.hasOwnProperty.call(r, e) ? r[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request");
      const r = y(t);
      return typeof r != "boolean" && typeof r != "number" && typeof r != "string" && i("Unsupported"), u((n) => n.updateSetting(e, r));
    }
  }),
  Network: S({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = xe(e);
      return ht(await u((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = xe(e), n = mt(t);
      await vt();
      const o = y(await u((a) => a.networkFetchStream(r)));
      (!o || typeof o != "object" || Array.isArray(o) || typeof o.streamId != "number" || !Number.isInteger(
        o.streamId
      )) && i("Invalid_request");
      const s = o.streamId;
      return Z.set(s, n), S({
        streamId: s,
        async cancel() {
          Z.delete(s), await u((a) => a.networkCancelStream(s));
        }
      });
    }
  }),
  UI: S({
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(e) {
      typeof e != "string" && i("Invalid_request"), await u((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, r) {
      const n = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(n)) && i("Invalid_request");
      const o = await u((a) => a.showToast(e, n)), s = y(o);
      return typeof s.key == "string" ? s.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return le("panel", e, t);
    },
    async setTree(e, t) {
      const r = ae(e);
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
      (typeof e != "string" || typeof t != "boolean") && i("Invalid_request"), await u((r) => r.setSurfaceVisible(e, t));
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
      await u((r) => r.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const r = ae(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await u((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = ae(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await u((n) => n.exportSurfaceSvg(r, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return E("key", e);
    }
  }),
  App: S({
    navigate(e) {
      return u((t) => t.navigate(Pe(e)));
    },
    openInSidebar(e) {
      return u((t) => t.openInSidebar(Pe(e)));
    },
    /* Browser-style navigation history. These are the portable equivalent
       of Logseq's go/backward and go/forward command invocations. */
    navigateBack() {
      return u((e) => e.navigateBack());
    },
    navigateForward() {
      return u((e) => e.navigateForward());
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
      return Q("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return Q("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return Q("command-palette", e, t);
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
      const e = y(await u((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request"), e;
    }
  }),
  Commands: S({
    registerEditorCommand(e, t) {
      if (!$) return Promise.reject(new O("Unsupported"));
      typeof t != "function" && i("Invalid_request");
      const r = y(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((o) => {
        const s = o.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && i("Invalid_request"), (q(r.key) > 64 || q(r.label) > 128) && i("Resource_limit");
      const n = { key: r.key, label: r.label };
      return u(
        (o) => o.registerEditorCommand(
          n,
          (s) => X(s, async () => {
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
  value: S({
    log: (...e) => T("info", e),
    info: (...e) => T("info", e),
    warn: (...e) => T("warn", e),
    error: (...e) => T("error", e),
    debug: (...e) => T("debug", e)
  })
});
async function Te() {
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
async function X(e, t) {
  R && i("Invalid_request"), R = e;
  try {
    const r = await t();
    return pe && (pe = !1, Ee()), await Te(), r;
  } finally {
    try {
      for (; K.length; ) {
        const r = K.shift();
        await u((n) => n.log(r.level, r.text));
      }
      if (z) {
        const r = z;
        z = 0, await u(
          (n) => n.log("warn", `${r} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      K.length = 0, de = 0, z = 0, R = null;
    }
  }
}
async function Et(e) {
  if ($ && i("Invalid_request"), ue) return [];
  $ = !0;
  try {
    return await X(e, async () => {
      M = Ye(await u((r) => r.getPluginInfo())), ue = !0;
      const t = [];
      for (const r of fe.splice(0))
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
      return await Promise.all(t), await Te(), [];
    });
  } catch (t) {
    for (const r of fe.splice(0))
      r.reject(t);
    throw t;
  } finally {
    $ = !1;
  }
}
const wt = {
  light: {
    key: "light",
    background: "#f8fafc",
    foreground: "#0f172a",
    muted: "#475569",
    subtle: "#cbd5e1",
    accent: "#2563eb",
    panel: "#ffffff"
  },
  dark: {
    key: "dark",
    background: "#020617",
    foreground: "#f8fafc",
    muted: "#94a3b8",
    subtle: "#334155",
    accent: "#60a5fa",
    panel: "#0f172a"
  }
}, _t = /!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/, It = /\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, At = /\$\$([\s\S]+?)\$\$/, Pt = /(?<![$\\])\$([^$\n]+?)\$(?!\$)/, qt = /\.(mp4|webm|mov|m4v|mp3|wav|ogg|m4a)(\?.*)?$/i, xt = /\.(mp4|webm|mov|m4v)(\?.*)?$/i, St = /\.(mp3|wav|ogg|m4a)(\?.*)?$/i, he = 24, jt = 3;
function te(e) {
  return e.replace(It, "$1").replace(/\[\[([^\]|]*)\|([^\]]*)\]\]/g, "$2").replace(/\[\[([^\]]*)\]\]/g, "$1").replace(/\(\(([^)]*)\)\)/g, "$1").replace(/(\*\*|__)(.*?)\1/g, "$2").replace(/(\*|_)(.*?)\1/g, "$2").replace(/~~(.*?)~~/g, "$1").replace(/==(.*?)==/g, "$1").replace(/`([^`]*)`/g, "$1").trim();
}
function Ue(e) {
  return e.split(`
`).filter((t) => !/^\s*[A-Za-z0-9_.-]+::\s*/.test(t)).filter((t) => !/^\s*collapsed::/.test(t)).join(`
`).replace(/:LOGBOOK:[\s\S]*?:END:/m, "").trim();
}
function Ot(e) {
  const t = e.trim().replace(/^`+|`+$/g, "");
  return /^https?:\/\//i.test(t) || t.startsWith("asset:") ? t : t.startsWith("../assets/") ? `asset:${t.slice(10)}` : t.startsWith("assets/") ? `asset:${t.slice(7)}` : null;
}
function ce(e) {
  const t = /^(#{1,6})\s+/.exec(e);
  return t ? t[1].length : 0;
}
function ze(e) {
  return e.replace(/^#{1,6}\s+/, "").trim();
}
function Re(e, t) {
  const n = Ue(String(e.content ?? "")).split(`
`).map((s) => s.trim()).find(Boolean) ?? "";
  return te(ze(n)) || t;
}
function $e(e) {
  const t = String(e.content ?? "").toLowerCase(), r = e.properties ?? {};
  for (const n of Object.keys(r)) {
    const o = n.toLowerCase();
    if ((o.endsWith("visibility") || o.endsWith("hidden")) && r[n] === "hidden") return !0;
  }
  return /(?:data|slide)-visibility::\s*hidden/i.test(t);
}
function Bt(e, t, r) {
  let n = !1, o = [];
  const s = () => {
    o.length && r.push({ kind: "code", text: o.join(`
`), depth: t }), o = [];
  };
  for (const a of e) {
    const d = a.trimEnd();
    if (/^```/.test(d.trim())) {
      n && s(), n = !n;
      continue;
    }
    if (n) {
      o.push(d);
      continue;
    }
    const w = _t.exec(d);
    if (w) {
      const I = Ot(w[2]);
      if (I && qt.test(I)) {
        const B = xt.test(I) ? "video" : St.test(I) ? "audio" : null;
        B && r.push({ kind: "media", url: I, mediaKind: B, depth: t });
      } else I && r.push({ kind: "image", url: I, alt: w[1] || "slide image", depth: t });
      const j = te(d.replace(w[0], ""));
      j && r.push({ kind: "text", text: j, depth: t, heading: ce(d), quote: !1 });
      continue;
    }
    const _ = At.exec(d), A = _ ? null : Pt.exec(d);
    if (_ || A) {
      r.push({
        kind: "math",
        tex: String((_ ?? A)?.[1] ?? "").trim(),
        display: _ != null,
        depth: t
      });
      const I = te(d.replace((_ ?? A)?.[0] ?? "", ""));
      I && r.push({ kind: "text", text: I, depth: t, heading: ce(d), quote: !1 });
      continue;
    }
    const x = te(d);
    x && r.push({
      kind: "text",
      text: ze(x),
      depth: t,
      heading: ce(d),
      quote: /^\s*>\s?/.test(d)
    });
  }
  n && s();
}
function De(e, t, r) {
  if (r.length >= he || $e(e)) return;
  const n = Ue(String(e.content ?? ""));
  if (n && Bt(n.split(`
`), t, r), !(e.collapsed || t >= jt))
    for (const o of e.children ?? []) {
      if (r.length >= he) return;
      De(o, t + 1, r);
    }
}
function Ct(e, t) {
  if ($e(e)) return null;
  const r = [];
  for (const n of e.children ?? []) De(n, 0, r);
  return {
    key: e.uuid ?? `slide-${t}`,
    title: Re(e, `Slide ${t + 1}`),
    sourceUuid: e.uuid,
    blocks: r
  };
}
function je(e) {
  return e.reduce((t, r) => t + (r.kind === "code" ? r.text.split(`
`).length : 1), 0);
}
h.ready(async () => {
  await h.useSettingsSchema([
    {
      key: "themeMode",
      type: "enum",
      title: "Presentation theme",
      description: "Follow Logseq, or force a light/dark stage.",
      default: "auto",
      choices: ["auto", "light", "dark"]
    },
    {
      key: "includeTitleSlide",
      type: "boolean",
      title: "Include title slide",
      description: "Start every deck with the current page title.",
      default: !0
    },
    {
      key: "largeType",
      type: "boolean",
      title: "Large presentation type",
      description: "Use larger body text for projectors and small screens.",
      default: !1
    }
  ]);
  const e = h.state([]), t = h.state(0), r = h.state(!1), n = h.state(""), o = h.state(!1), s = h.state(!1), a = h.state(!1), d = h.state("Untitled deck"), w = h.state("auto"), _ = h.state(!0), A = h.state(!1), x = h.state(!1);
  async function I() {
    const l = await h.Settings.all(), c = String(l.themeMode ?? "auto");
    w.value = c === "light" || c === "dark" ? c : "auto", _.value = l.includeTitleSlide !== !1, A.value = l.largeType === !0;
  }
  async function j() {
    try {
      const c = (await h.App.getHostInfo()).preferences;
      x.value = c?.themeMode === "dark";
    } catch {
      x.value = !1;
    }
  }
  function B() {
    const l = w.value === "auto" ? x.value ? "dark" : "light" : w.value;
    return wt[l];
  }
  async function Me(l) {
    r.value = !0, n.value = "", o.value = !1, s.value = !1, a.value = !1;
    try {
      let c = [], m = "Untitled deck";
      if (l) {
        const b = await h.Editor.getBlock(l, { includeChildren: !0 });
        c = b?.children ?? [], m = b ? `${Re(b, "Block deck")} — block deck` : "Block deck";
      } else {
        const b = await h.Editor.getCurrentPage();
        m = String(b?.originalName ?? b?.title ?? b?.name ?? "Untitled deck"), c = await h.Editor.getCurrentPageBlocksTree();
      }
      const k = [];
      !l && _.value && k.push({ key: "cover", title: m, blocks: [], cover: !0 });
      for (const b of c) {
        const U = Ct(b, k.length);
        U && k.push(U);
      }
      e.value = k, d.value = m, t.value = 0, k.length === 0 && (n.value = "No visible blocks are available for a deck.");
    } catch (c) {
      e.value = [], n.value = c instanceof Error ? c.message : String(c);
    } finally {
      r.value = !1;
    }
  }
  function G(l) {
    const c = Math.max(0, e.value.length - 1);
    t.value = Math.max(0, Math.min(c, l));
  }
  function ne() {
    G(t.value + 1);
  }
  function ie() {
    G(t.value - 1);
  }
  async function H(l, c = !1) {
    await I(), await Me(l), c && await h.UI.setPopupVisible("main", !0);
  }
  function oe() {
    h.UI.setPopupVisible("main", !1);
  }
  h.UI.onKey((l) => {
    if (l.ctrl || l.meta || l.alt) return;
    const c = l.key;
    c === "q" ? oe() : c === "b" || c === "." ? s.value = !s.value : c === "o" ? o.value = !o.value : c === "?" ? a.value = !a.value : o.value ? c === "ArrowRight" || c === "n" || c === " " ? ne() : c === "ArrowLeft" || c === "p" ? ie() : c === "Enter" && (o.value = !1) : c === "ArrowRight" || c === "ArrowDown" || c === "PageDown" || c === " " || c === "n" ? ne() : c === "ArrowLeft" || c === "ArrowUp" || c === "PageUp" || c === "p" ? ie() : c === "Home" ? G(0) : c === "End" && G(e.value.length - 1);
  });
  function He(l, c, m) {
    const k = [44, 38, 32, 28, 24, 22], b = l.heading ? k[l.heading - 1] : m, U = l.depth > 0 && !l.heading ? `${"  ".repeat(Math.min(l.depth, 3))}• ` : "";
    return f.text({
      content: `${U}${l.text}`,
      size: b,
      weight: l.heading ? 650 : l.depth === 0 ? 500 : 400,
      color: l.quote ? c.muted : c.foreground,
      lineHeight: Math.round(b * 1.34)
    });
  }
  function Ne(l, c, m) {
    return l.kind === "text" ? He(l, c, m) : l.kind === "code" ? f.column({
      gap: 2,
      padding: 12,
      maxWidth: 860,
      background: c.panel,
      borderColor: c.subtle,
      borderWidth: 1,
      cornerRadius: 10
    }, l.text.split(`
`).slice(0, 14).map(
      (k) => f.text({ content: k || " ", mono: !0, size: Math.max(14, m - 5), color: c.foreground, lineHeight: 20 })
    )) : l.kind === "image" ? f.image({ url: l.url, alt: l.alt, maxWidth: 760, maxHeight: 430 }) : l.kind === "media" ? f.media({ kind: l.mediaKind, url: l.url, width: l.mediaKind === "video" ? 760 : 520, height: l.mediaKind === "video" ? 420 : 54 }) : f.math({ tex: l.tex, display: l.display, color: c.foreground, fontSize: m + 4 });
  }
  function Ve(l, c) {
    const m = je(l.blocks), k = (A.value ? 28 : 24) + (m <= 5 ? 4 : m <= 10 ? 0 : m <= 16 ? -3 : -6), b = [];
    if (l.cover)
      b.push(f.text({ content: l.title, size: 58, weight: 750, color: c.foreground, align: "center", lineHeight: 70 })), b.push(f.text({ content: `${e.value.length - 1} content slides`, size: 18, color: c.muted, align: "center" }));
    else if (b.push(f.text({ content: l.title, size: 42, weight: 720, color: c.foreground, lineHeight: 52 })), l.blocks.length === 0)
      b.push(f.text({ content: "No nested content", size: k, color: c.muted }));
    else {
      for (const U of l.blocks) b.push(Ne(U, c, k));
      l.blocks.length >= he && b.push(f.text({ content: "…", size: k + 4, color: c.muted }));
    }
    return f.column({ gap: l.cover ? 18 : 16, widthViewport: 0.84, maxWidth: 980, cross: l.cover ? "center" : "start", main: "center" }, b);
  }
  function We(l) {
    const c = Math.max(1, e.value.length), m = c <= 1 ? 1 : (t.value + 1) / c;
    return f.column({ gap: 4, widthViewport: 0.84 }, [
      f.progress(m),
      f.row({ main: "space-between" }, [
        f.text({ content: d.value, size: 12, color: l.muted }),
        f.text({ content: `${t.value + 1} / ${e.value.length}`, size: 12, color: l.muted })
      ])
    ]);
  }
  function Le(l) {
    const c = e.value.map((m, k) => {
      const b = k === t.value;
      return f.button({
        label: `Open slide ${k + 1}: ${m.title}`,
        variant: b ? "primary" : "outline",
        onPress: () => {
          t.value = k, o.value = !1;
        },
        children: [f.column({ gap: 8, padding: 10, width: 220, height: 118, main: "space-between" }, [
          f.text({ content: String(k + 1).padStart(2, "0"), size: 12, weight: 700, color: b ? "#ffffff" : l.accent }),
          f.text({ content: m.title, size: 17, weight: 650, color: b ? "#ffffff" : l.foreground, lineHeight: 23 }),
          f.text({ content: m.cover ? "Cover" : `${je(m.blocks)} elements`, size: 11, color: b ? "#e0edff" : l.muted })
        ])]
      });
    });
    return f.column({ gap: 18, padding: 28, widthViewport: 1, heightViewport: 1, background: l.background }, [
      f.row({ main: "space-between", cross: "center", widthViewport: 0.9 }, [
        f.column({ gap: 2 }, [
          f.text({ content: "Slide overview", size: 26, weight: 720, color: l.foreground }),
          f.text({ content: "Choose a slide. Press O to return to the stage.", size: 13, color: l.muted })
        ]),
        f.button({ label: "Back to stage", variant: "outline", onPress: () => {
          o.value = !1;
        } })
      ]),
      f.scroll(f.grid({ columns: 4, gap: 14, padding: 2 }, c))
    ]);
  }
  function Ke(l) {
    const c = [
      ["Space / → / N", "Next slide"],
      ["← / P", "Previous slide"],
      ["Home / End", "First or last slide"],
      ["O", "Slide overview"],
      ["B or .", "Blackout pause"],
      ["Q", "End presentation"],
      ["?", "Toggle this help"]
    ];
    return f.column({ gap: 12, padding: 22, width: 430, background: l.panel, borderColor: l.subtle, borderWidth: 1, cornerRadius: 14, shadow: !0 }, [
      f.text({ content: "Presentation controls", size: 21, weight: 720, color: l.foreground }),
      ...c.map(
        ([m, k]) => f.row({ main: "space-between", gap: 16 }, [
          f.text({ content: m, mono: !0, size: 13, weight: 650, color: l.accent }),
          f.text({ content: k, size: 13, color: l.foreground })
        ])
      ),
      f.button({ label: "Close help", variant: "outline", onPress: () => {
        a.value = !1;
      } })
    ]);
  }
  await h.UI.popup({ key: "main", title: "Slides", width: 1, height: 1, chrome: "frameless" }, () => {
    const l = B();
    if (r.value)
      return f.column({ widthViewport: 1, heightViewport: 1, background: l.background, main: "center", cross: "center" }, [
        f.text({ content: "Preparing deck…", size: 20, color: l.muted })
      ]);
    if (n.value)
      return f.column({ widthViewport: 1, heightViewport: 1, background: l.background, main: "center", cross: "center", gap: 14 }, [
        f.text({ content: "Could not create the deck", size: 28, weight: 700, color: l.foreground }),
        f.text({ content: n.value, size: 15, color: l.muted }),
        f.button({ label: "Close", variant: "outline", onPress: oe })
      ]);
    if (s.value)
      return f.overlay({ alignment: "center", children: [
        f.column({ widthViewport: 1, heightViewport: 1, background: "#000000" }, []),
        f.align({ alignment: "bottom-trailing", child: f.column({ padding: 22 }, [
          f.button({ label: "Resume", variant: "outline", onPress: () => {
            s.value = !1;
          } })
        ]) })
      ] });
    if (o.value) return Le(l);
    const c = e.value[t.value], m = c ? Ve(c, l) : f.text({ content: "This page has no slides.", size: 22, color: l.muted }), k = f.row({ gap: 6, padding: 14 }, [
      f.button({ label: "←", variant: "ghost", onPress: ie }),
      f.button({ label: "→", variant: "ghost", onPress: ne }),
      f.button({ label: "Overview", variant: "ghost", onPress: () => {
        o.value = !0;
      } }),
      f.button({ label: "Blackout", variant: "ghost", onPress: () => {
        s.value = !0;
      } }),
      f.button({ label: "?", variant: "ghost", onPress: () => {
        a.value = !a.value;
      } }),
      f.button({ label: "Quit", variant: "ghost", onPress: oe })
    ]);
    return f.overlay({ alignment: "center", children: [
      f.column({ widthViewport: 1, heightViewport: 1, background: l.background, main: "center", cross: "center" }, [m]),
      f.align({ alignment: "bottom", child: f.column({ paddingVertical: 12, cross: "center" }, [We(l)]) }),
      f.align({ alignment: "top-leading", child: k }),
      ...a.value ? [f.align({ alignment: "center", child: Ke(l) })] : []
    ] });
  }), await h.App.registerToolbarItem(
    { key: "slide-present", label: "Present page as slides", icon: "presentation" },
    () => void H()
  ), await h.App.registerShortcut(
    { key: "slide-open", label: "Present page as slides", binding: "ctrl+alt+s" },
    () => H(void 0, !0)
  ), await h.App.registerCommandPalette(
    { key: "slide-palette", label: "Slides: present current page" },
    () => H(void 0, !0)
  ), await h.Commands.registerEditorCommand(
    { key: "slide-present-page", label: "Slides: present page" },
    () => (H(void 0, !0), [])
  ), await h.Editor.registerBlockContextMenuItem(
    { key: "slide-present-block", label: "Present block as slides" },
    (l) => {
      const c = typeof l?.blockUuid == "string" ? l.blockUuid : void 0;
      H(c, !0);
    }
  ), await I(), await j(), h.App.onSettingsChanged(() => I()), h.App.onThemeModeChanged(() => j());
});
export {
  Et as run
};
