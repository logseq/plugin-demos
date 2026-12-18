const Ie = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class B extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const $e = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function i(e) {
  throw new B(e);
}
function q(e) {
  let t = 0;
  for (const r of e) {
    const n = r.codePointAt(0);
    n >= 55296 && n <= 57343 && i("Invalid_request"), t += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return t;
}
function g(e) {
  let t = 0, r = 0;
  const n = /* @__PURE__ */ new Set();
  function o(a) {
    const f = q(a);
    return r += f, (f > 32768 || r > 65536) && i("Resource_limit"), a;
  }
  function s(a, f) {
    if ((++t > 4096 || f > 16 || (r += 16) > 65536) && i("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return o(a);
    if (typeof a == "number")
      return Number.isFinite(a) || i("Invalid_request"), a;
    (typeof a != "object" || n.has(a)) && i("Invalid_request");
    const _ = Array.isArray(a), I = Object.getPrototypeOf(a);
    (_ ? I !== Array.prototype : I !== Object.prototype && I !== null) && i("Invalid_request"), n.add(a);
    try {
      const A = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(A).some((U) => typeof U != "string") && i("Invalid_request"), _)
        return a.length > 4096 && i("Resource_limit"), Object.keys(A).length !== a.length + 1 && i("Invalid_request"), Array.from({ length: a.length }, (U, O) => {
          const H = A[String(O)];
          return (!H || !("value" in H)) && i("Invalid_request"), s(H.value, f + 1);
        });
      const T = /* @__PURE__ */ Object.create(null);
      for (const U of Object.keys(A)) {
        const O = A[U];
        "value" in O || i("Invalid_request"), O.value !== void 0 && (T[o(U)] = s(O.value, f + 1));
      }
      return T;
    } finally {
      n.delete(a);
    }
  }
  return s(e, 0);
}
function y(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && i("Invalid_request"), e;
  if (typeof e == "string")
    return g(e), e.length || i("Invalid_request"), e;
  const t = g(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && i("Invalid_request"), { uuid: t.uuid };
}
function _e(e) {
  if (e === void 0) return !1;
  const t = g(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && i("Invalid_request"), t.includeChildren === !0;
}
function De(e) {
  typeof e != "string" && i("Invalid_request"), g(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || i("Invalid_request"), t;
}
function P(e) {
  return new Proxy(Object.freeze(e), {
    get(t, r, n) {
      if (r !== "then")
        return typeof r == "string" && !Object.prototype.hasOwnProperty.call(t, r) && i("Unsupported"), Reflect.get(t, r, n);
    }
  });
}
function Be(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function oe(e) {
  const t = g(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema"].includes(r) && i("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && i("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(r) || typeof n != "boolean") && i("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && i("Invalid_request"), t;
}
function W(e, t = !1) {
  const r = g(e);
  (!r || typeof r != "object" || Array.isArray(r)) && i("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && i("Resource_limit");
  for (const [o, s] of n)
    L(o), s === null ? t || i("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && i("Unsupported");
  return Object.fromEntries(n);
}
function Ne(e) {
  const t = g(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && i("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && i("Invalid_request"), r === "keepUUID" && n && i("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function Ze(e) {
  const t = g(e);
  let r = 0, n = 0;
  const o = (s) => {
    ++r > 32 && i("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
    for (const f of Object.keys(s))
      (f === "uuid" || f === "customUUID") && i("Unsupported"), ["content", "properties", "children"].includes(f) || i("Invalid_request");
    typeof s.content != "string" && i("Invalid_request");
    const a = W(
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
function Ae(e) {
  const t = g(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && i("Invalid_request"), W("properties" in t ? t.properties : {});
}
function L(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && i("Invalid_request"), q(e) > 64 && i("Resource_limit"), e;
}
function C(e) {
  return typeof e != "string" && i("Invalid_request"), g(e);
}
function He(e, t, r = !1) {
  if (e === void 0) return;
  const n = g(e);
  (!n || typeof n != "object" || Array.isArray(n)) && i("Invalid_request");
  for (const [o, s] of Object.entries(n))
    t.includes(o) || i("Invalid_request"), r && typeof s != "boolean" && i("Invalid_request"), (!r || s !== !1) && i("Unsupported");
}
function Me(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || i("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > Ie.length || t.some((r) => !Ie.includes(r)) || new Set(t).size !== t.length) && i("Invalid_request"), P({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let $ = null, Z = null, le = !1, D = !1;
const N = /* @__PURE__ */ new Set(), ue = [], F = [];
let fe = 0;
function he(e) {
  return N.add(e), Promise.prototype.then.call(
    e,
    () => N.delete(e),
    () => N.delete(e)
  ), e;
}
class Le extends Promise {
  then(t, r) {
    return he(super.then(t, r));
  }
}
function l(e) {
  if (!$) return Promise.reject(new B("Invalid_request"));
  const t = e($).catch((r) => {
    throw typeof r == "string" && $e.has(r) ? new B(r) : r;
  });
  return he(t);
}
function Ve(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new B("Unsupported")) : le ? e === void 0 ? Promise.resolve() : Promise.reject(new B("Unsupported")) : new Le(
    (t, r) => ue.push({ callback: e, resolve: t, reject: r })
  );
}
const We = 32, Fe = 8192, Ke = 2048;
let R = 0;
function Ge(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(g(e));
  } catch (t) {
    if (t instanceof B) return `<${t.code}>`;
    throw t;
  }
}
function Je(e, t) {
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
function z(e, t) {
  if (F.length >= We) {
    R++;
    return;
  }
  const r = Je(
    t.map(Ge).join(" "),
    Ke
  ), n = q(r);
  if (fe + n > Fe) {
    R++;
    return;
  }
  fe += n, F.push({ level: e, text: r });
}
function qe(e, ...t) {
  (typeof e != "string" || !e.length) && i("Invalid_request");
  const r = g({ query: e, inputs: t });
  return l(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function Qe(e) {
  const t = g(e);
  (!t || typeof t.text != "string" || !t.text.length) && i("Invalid_request");
  for (const r of Object.keys(t)) r !== "text" && i("Unsupported");
  return l((r) => r.querySimple(t));
}
const be = /* @__PURE__ */ new Map(), ie = /* @__PURE__ */ new Map(), te = /* @__PURE__ */ new Map();
function Xe(e) {
  let t = "";
  for (const r of e) t += `${r.length}:${r}`;
  return t;
}
function Ye(e) {
  return l(
    (t) => t.allocateCallback(
      (r, n) => J(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && i("Invalid_request"), t.slot));
}
function et(e, t, r) {
  const n = Xe(e);
  r.set(n, t);
  let o = ie.get(n);
  return o || (o = Ye((s) => {
    const a = be.get(n);
    if (a) return a(s);
  }), ie.set(n, o)), o;
}
function Oe(e) {
  be.delete(e);
  const t = ie.get(e);
  return t ? (ie.delete(e), t) : null;
}
function xe(e) {
  e.length !== 0 && Promise.all(e).then((t) => l((r) => r.releaseCallbacks(t))).catch(
    (t) => z("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function tt(e, t) {
  const r = te.get(e), n = [];
  for (const o of t.keys())
    if (!r || !r.has(o)) {
      const s = Oe(o);
      s && n.push(s);
    }
  xe(n);
}
function rt(e, t) {
  const r = [];
  for (const n of [...te.get(e) ?? []])
    if (!t.has(n)) {
      const o = Oe(n);
      o && r.push(o);
    }
  for (const [n, o] of t) be.set(n, o);
  t.size === 0 ? te.delete(e) : te.set(e, new Set(t.keys())), xe(r);
}
async function re(e, t, r, n) {
  if (t > 64 && i("Resource_limit"), e !== null && typeof e == "object" && K.has(e))
    return await re(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await et(r, e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return q(e) > 65536 && i("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || i("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && i("Resource_limit");
    const o = [];
    for (let s = 0; s < e.length; s++)
      o.push(await re(e[s], t + 1, [...r, String(s)], n));
    return o;
  }
  if (typeof e == "object") {
    const o = Object.getPrototypeOf(e);
    o !== Object.prototype && o !== null && i("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e)) {
      q(a) > 128 && i("Resource_limit");
      const f = e[a];
      f !== void 0 && (s[a] = await re(f, t + 1, [...r, a], n));
    }
    return s;
  }
  i("Invalid_request");
}
const me = /* @__PURE__ */ new Map();
let de = !1, ye = !1, ge = !1;
function Ce() {
  if (me.size !== 0) {
    if (!$) {
      ge = !0;
      return;
    }
    ye = !0, !de && (de = !0, he(Promise.resolve().then(nt)));
  }
}
async function ve(e, t) {
  const r = /* @__PURE__ */ new Map();
  try {
    const n = await re(await t(), 0, [e], r);
    await l((o) => o.setUiTree(e, n)), rt(e, r);
  } catch (n) {
    throw tt(e, r), n;
  }
}
async function nt() {
  for (; ye; ) {
    ye = !1;
    for (const [e, t] of me)
      try {
        await ve(e, t);
      } catch (r) {
        z("error", [r instanceof Error ? r : String(r)]);
      }
  }
  de = !1;
}
const K = /* @__PURE__ */ new WeakSet();
function it(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, Ce());
    }
  };
  return K.add(r), r;
}
function se(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request"), q(e) > 64 && i("Resource_limit"), e;
}
function b(e, t) {
  for (const r of Object.keys(e))
    t.includes(r) || i("Invalid_request");
}
function h(e, t) {
  return Object.freeze({ type: e, ...t });
}
const w = P({
  text(e) {
    return typeof e == "string" ? h("text", { content: e }) : (b(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), h("text", e));
  },
  button(e) {
    return b(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && i("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && i("Invalid_request"), h("button", e);
  },
  input(e) {
    return b(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && i("Invalid_request"), h("text-input", e);
  },
  checkbox(e) {
    return b(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && i("Invalid_request"), h("checkbox", e);
  },
  link(e) {
    return b(e, ["label", "url"]), h("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? h("column", { children: e }) : (b(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), h("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? h("row", { children: e }) : (b(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !K.has(e.flexWrap) && i("Invalid_request"), h("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return h("grid", { columns: 1, children: e });
    b(e, ["columns", "gap", "padding", "children"]);
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && K.has(r)) && i("Invalid_request"), h("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return b(e, ["diameter", "fill", "stroke", "strokeWidth"]), h("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return b(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && i("Invalid_request"), h("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? h("overlay", { children: e }) : (b(e, ["alignment", "children"]), h("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return b(e, ["alignment", "child"]), h("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return b(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && i("Invalid_request"), h("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && K.has(t)) && i("Invalid_request"), h("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
  },
  divider() {
    return h("divider", {});
  },
  spacer(e) {
    return h("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return h("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? h("canvas", { children: e }) : (b(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && i("Invalid_request"), h("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return b(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && i("Invalid_request"), Object.freeze({ type: "node", ...e });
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
    return b(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), h("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return b(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && i("Invalid_request"), h("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return b(e, ["tex", "display", "color", "fontSize"]), h("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? h("rich-text", { runs: e }) : (b(e, ["runs"]), h("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return b(e, ["key", "group", "child"]), h("drop-target", e);
  },
  dragSource(e) {
    b(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && i("Invalid_request");
    return h("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return b(e, ["uuid", "editable"]), h("block", e);
  }
});
function Y(e, t, r) {
  if (!D) return Promise.reject(new B("Unsupported"));
  typeof r != "function" && i("Invalid_request");
  const n = g(t);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && i("Invalid_request"), e === "shortcut" && typeof n.binding != "string" && i("Invalid_request");
  const o = {
    kind: e,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (o.icon = n.icon), typeof n.text == "string" && n.text.length > 0 && n.text.length <= 8 && (o.text = n.text), n.flip === !0 && (o.flip = !0), typeof n.binding == "string" && (o.binding = n.binding), l(
    (s) => s.registerChrome(
      g(o),
      (a, f) => J(a, async () => (await r(f), []))
    )
  );
}
function Pe(e) {
  const t = g(e);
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
const V = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, je = {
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
  return typeof t != "function" && i("Invalid_request"), V[e].push(t), je[e] ? Promise.resolve() : l(
    (r) => r.subscribeEvent(
      e,
      (n, o) => J(n, async () => {
        const s = g(o);
        for (const a of V[e]) await a(s);
        return [];
      })
    )
  ).then(
    () => {
      je[e] = !0;
    },
    (r) => {
      const n = V[e].indexOf(t);
      throw n >= 0 && V[e].splice(n, 1), r;
    }
  );
}
const ot = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], st = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function Se(e) {
  const t = g(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  for (const f of Object.keys(r))
    ["url", "method", "headers", "body"].includes(f) || i("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && i("Invalid_request"), q(r.url) > 2048 && i("Resource_limit");
  const o = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  ot.includes(o) || i("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && i("Invalid_request");
    const f = Object.entries(r.headers);
    f.length > 32 && i("Resource_limit");
    const _ = /* @__PURE__ */ new Set();
    for (const [I, A] of f) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(I) || q(I) > 64 || typeof A != "string" || /[\u0000-\u001f\u007f]/.test(A)) && i("Invalid_request"), q(A) > 2048 && i("Resource_limit");
      const T = I.toLowerCase();
      (st.has(T) || _.has(T)) && i("Invalid_request"), _.add(T), s[I] = A;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && i("Invalid_request"), q(r.body) > 24 * 1024 && i("Resource_limit"));
  const a = { url: r.url, method: o, headers: s };
  return typeof r.body == "string" && (a.body = r.body), g(a);
}
function at(e) {
  const t = g(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && i("Invalid_request"), P({
    status: r.status,
    headers: Be(r.headers),
    body: r.body
  });
}
const G = /* @__PURE__ */ new Map();
let M = null;
function ct(e) {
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
async function lt(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = G.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Be(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (G.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (G.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function ut() {
  if (!M) {
    const e = E(
      "network",
      (t) => lt(t)
    );
    M = e, e.catch(() => {
      M === e && (M = null);
    });
  }
  return M;
}
function ft(e, t) {
  const r = g(t), n = ["key", "title", "width", "height", "chrome"];
  (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => !n.includes(s)) || typeof r.key != "string" || typeof r.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.title.length || r.width !== void 0 && (typeof r.width != "number" || r.width <= 0 || r.width > 1) || r.height !== void 0 && (typeof r.height != "number" || r.height <= 0 || r.height > 1) || r.chrome !== void 0 && r.chrome !== "framed" && r.chrome !== "frameless") && i("Invalid_request"), (q(r.key) > 64 || q(r.title) > 128) && i("Resource_limit");
  const o = { key: r.key, title: r.title, kind: e };
  return typeof r.width == "number" && (o.width = r.width), typeof r.height == "number" && (o.height = r.height), typeof r.chrome == "string" && (o.chrome = r.chrome), o;
}
async function ae(e, t, r) {
  r !== void 0 && typeof r != "function" && i("Invalid_request");
  const n = ft(e, t), o = n.key;
  await l((s) => s.registerSurface(n)), r !== void 0 && (await ve(o, r), me.set(o, r));
}
function k(e, ...t) {
  const r = g([e, ...t]);
  return l((n) => n.graphSchema(r));
}
const ee = /* @__PURE__ */ new Set();
function Te(e) {
  typeof e != "function" && i("Invalid_request"), (!Z?.grantedCapabilities.includes("graph_read") || !Z.grantedCapabilities.includes("db_query")) && i("Permission_denied"), V.db.length || E("db", async (r) => {
    for (const n of [...ee])
      ee.has(n) && await n(r);
  });
  const t = (r) => e(r);
  return ee.add(t), () => {
    ee.delete(t);
  };
}
const p = P({
  ready: Ve,
  get baseInfo() {
    return Z || i("Invalid_request"), Z;
  },
  Editor: P({
    getAllTags: () => k("getAllTags"),
    getAllProperties: () => k("getAllProperties"),
    getTagsByName: (e) => k("getTagsByName", e),
    getTag: (e) => k("getTag", y(e)),
    getTagObjects: (e) => k("getTagObjects", y(e)),
    getProperty: (e) => k("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: r, ...n } = t;
      if (r === void 0)
        return k("createTag", e, n);
      const o = g(r);
      Array.isArray(o) || i("Invalid_request"), o.length > 32 && i("Resource_limit");
      for (const s of o)
        (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request"), L(s.name);
      return k("createTagWithProperties", e, n, o);
    },
    upsertProperty(e, t = {}, r = {}) {
      return k("upsertProperty", e, t, r);
    },
    removeProperty: (e) => k("removeProperty", e),
    addBlockTag(e, t) {
      return k("addBlockTag", y(e), y(t));
    },
    removeBlockTag(e, t) {
      return k("removeBlockTag", y(e), y(t));
    },
    addTagProperty(e, t) {
      return k("addTagProperty", y(e), y(t));
    },
    removeTagProperty(e, t) {
      return k("removeTagProperty", y(e), y(t));
    },
    addTagExtends(e, t) {
      return k("addTagExtends", y(e), y(t));
    },
    removeTagExtends(e, t) {
      return k("removeTagExtends", y(e), y(t));
    },
    setPropertyNodeTags(e, t) {
      return k("setPropertyNodeTags", y(e), t);
    },
    addPropertyValueChoices(e, t) {
      return k("addPropertyValueChoices", y(e), t.map(y));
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
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await l((r) => r.setBulletThreading(t));
    },
    insertBatchBlock(e, t, r = {}) {
      const n = y(e), o = Ze(t), s = Ne(r);
      return l((a) => a.insertBatchBlock(n, o, s));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = y(e), o = C(t), s = Ae(r);
      return l(
        (a) => a.insertPageBlock(n, o, "prepend", s)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = y(e), o = C(t), s = Ae(r);
      return l(
        (a) => a.insertPageBlock(n, o, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const r = y(e), n = W(t, !0);
      return l((o) => o.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = y(e), n = W(t);
      return l((o) => o.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = y(e), o = C(t), s = g(r);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      const { properties: a = {}, ...f } = s, _ = W(a), I = oe(f);
      return l(
        (A) => A.createBlockWithProperties(n, o, I, _)
      );
    },
    getCurrentPageBlocksTree() {
      return l((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return l((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = y(e), n = De(t);
      return l((o) => o.getBlockProperty(r, n));
    },
    getPageProperties(e) {
      const t = y(e);
      return l((r) => r.getPageProperties(t));
    },
    getTodayPage() {
      return l((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && i("Unsupported"), l((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = y(e);
      return l((r) => r.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = y(e);
      return l((r) => r.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = y(e);
      return l((r) => r.removeBlock(t));
    },
    moveBlock(e, t, r = {}) {
      const n = y(e), o = y(t), s = g(r);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([a, f]) => !["before", "children"].includes(a) || typeof f != "boolean"
      ) || s.before && s.children) && i("Invalid_request"), l((a) => a.moveBlock(n, o, s));
    },
    createPage(e, t, r = {}) {
      const n = C(e), o = g(r);
      if (n.trim() || i("Invalid_request"), t !== void 0) {
        const s = g(t);
        (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request"), Object.keys(s).length && i("Unsupported");
      }
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      for (const [s, a] of Object.entries(o))
        s === "customUUID" ? (typeof a != "string" && i("Invalid_request"), oe({ customUUID: a })) : s === "redirect" ? a !== !1 && i("Unsupported") : ["journal", "class", "schema"].includes(s) ? i("Unsupported") : i("Invalid_request");
      return l((s) => s.createPage(n, o));
    },
    renamePage(e, t) {
      const r = y(e), n = C(t);
      return n.trim() || i("Invalid_request"), l((o) => o.renamePage(r, n));
    },
    deletePage(e) {
      const t = y(e);
      return l((r) => r.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = y(e);
      return l((r) => r.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = y(e);
      return l((r) => r.getSiblingBlock("next", t));
    },
    async checkEditing() {
      return (await l((e) => e.getEditingState()))?.blockUuid ?? !1;
    },
    async getEditingBlockContent() {
      return (await l((e) => e.getEditingState()))?.text ?? null;
    },
    getCurrentBlock: () => l((e) => e.getCurrentBlock()),
    getCurrentPage: () => l((e) => e.getCurrentPage()),
    getBlock(e, t) {
      const r = _e(t), n = y(e);
      return l(
        (o) => r ? o.getBlockTree(n) : o.getBlock(n)
      );
    },
    getPage(e, t) {
      _e(t) && i("Unsupported");
      const r = y(e);
      return l((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = y(e);
      return l((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = y(e), o = C(t), s = oe(r);
      return l((a) => a.insertBlock(n, o, s));
    },
    updateBlock(e, t, r = {}) {
      const n = y(e), o = C(t), s = g(r);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      for (const f of Object.keys(s))
        f === "schema" && i("Unsupported"), f !== "properties" && i("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request"), Object.keys(a).length > 32 && i("Resource_limit");
      for (const [f, _] of Object.entries(a))
        L(f), _ !== null && !["string", "number", "boolean"].includes(typeof _) && i("Unsupported");
      return l(
        (f) => f.updateBlock(
          n,
          o,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const o = y(e), s = L(t), a = g(r);
      if (a === null && i("Invalid_request"), Array.isArray(a) || n?.reset || n?.entityId) {
        const f = g(n ?? {});
        for (const [_, I] of Object.entries(f))
          (!["reset", "entityId"].includes(_) || typeof I != "boolean") && i("Invalid_request");
        return k(
          "assignProperty",
          o,
          s,
          Array.isArray(a) ? a : [a],
          f.reset ?? !1,
          f.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && i("Unsupported"), He(n, ["reset", "entityId"], !0), l((f) => f.upsertBlockProperty(o, s, a));
    },
    removeBlockProperty(e, t) {
      const r = y(e), n = L(t);
      return l((o) => o.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = y(e);
      return l((r) => r.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return Y("block-context-menu", e, t);
    }
  }),
  DB: P({
    onChanged: Te,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && i("Invalid_request"), Te(({ blocks: r, txData: n, txMeta: o }) => {
        const s = r.find((a) => a.uuid === e);
        if (s) return t(s, n, o);
      });
    },
    q: qe,
    datascriptQuery: qe,
    querySimple: Qe
  }),
  state: it,
  ui: w,
  useSettingsSchema(e) {
    if (!D) return Promise.reject(new B("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && i("Invalid_request");
    const t = e.map((r) => {
      const n = g(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && i("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && i("Invalid_request"), n;
    });
    return l((r) => r.useSettingsSchema(t));
  },
  Settings: P({
    async all() {
      const e = await l((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request"), e;
    },
    async get(e) {
      const t = await l((n) => n.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
      const r = t;
      return Object.prototype.hasOwnProperty.call(r, e) ? r[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request");
      const r = g(t);
      return typeof r != "boolean" && typeof r != "number" && typeof r != "string" && i("Unsupported"), l((n) => n.updateSetting(e, r));
    }
  }),
  Network: P({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = Se(e);
      return at(await l((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = Se(e), n = ct(t);
      await ut();
      const o = g(await l((a) => a.networkFetchStream(r)));
      (!o || typeof o != "object" || Array.isArray(o) || typeof o.streamId != "number" || !Number.isInteger(
        o.streamId
      )) && i("Invalid_request");
      const s = o.streamId;
      return G.set(s, n), P({
        streamId: s,
        async cancel() {
          G.delete(s), await l((a) => a.networkCancelStream(s));
        }
      });
    }
  }),
  UI: P({
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(e) {
      typeof e != "string" && i("Invalid_request"), await l((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, r) {
      const n = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(n)) && i("Invalid_request");
      const o = await l((a) => a.showToast(e, n)), s = g(o);
      return typeof s.key == "string" ? s.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return ae("panel", e, t);
    },
    async setTree(e, t) {
      const r = se(e);
      await ve(r, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && i("Invalid_request"), ae("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && i("Invalid_request"), ae("popup", e, t);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(e, t) {
      (typeof e != "string" || typeof t != "boolean") && i("Invalid_request"), await l((r) => r.setSurfaceVisible(e, t));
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
      await l((r) => r.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const r = se(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await l((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = se(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await l((n) => n.exportSurfaceSvg(r, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return E("key", e);
    }
  }),
  App: P({
    navigate(e) {
      return l((t) => t.navigate(Pe(e)));
    },
    openInSidebar(e) {
      return l((t) => t.openInSidebar(Pe(e)));
    },
    /* Browser-style navigation history. These are the portable equivalent
       of Logseq's go/backward and go/forward command invocations. */
    navigateBack() {
      return l((e) => e.navigateBack());
    },
    navigateForward() {
      return l((e) => e.navigateForward());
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
      return Y("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return Y("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return Y("command-palette", e, t);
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
      const e = g(await l((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request"), e;
    }
  }),
  Commands: P({
    registerEditorCommand(e, t) {
      if (!D) return Promise.reject(new B("Unsupported"));
      typeof t != "function" && i("Invalid_request");
      const r = g(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((o) => {
        const s = o.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && i("Invalid_request"), (q(r.key) > 64 || q(r.label) > 128) && i("Resource_limit");
      const n = { key: r.key, label: r.label };
      return l(
        (o) => o.registerEditorCommand(
          n,
          (s) => J(s, async () => {
            const a = await t();
            return g(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: p });
Object.defineProperty(globalThis, "console", {
  value: P({
    log: (...e) => z("info", e),
    info: (...e) => z("info", e),
    warn: (...e) => z("warn", e),
    error: (...e) => z("error", e),
    debug: (...e) => z("debug", e)
  })
});
async function Ee() {
  for (; ; ) {
    for (; N.size; ) await Promise.allSettled([...N]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), N.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function J(e, t) {
  $ && i("Invalid_request"), $ = e;
  try {
    const r = await t();
    return ge && (ge = !1, Ce()), await Ee(), r;
  } finally {
    try {
      for (; F.length; ) {
        const r = F.shift();
        await l((n) => n.log(r.level, r.text));
      }
      if (R) {
        const r = R;
        R = 0, await l(
          (n) => n.log("warn", `${r} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      F.length = 0, fe = 0, R = 0, $ = null;
    }
  }
}
async function kt(e) {
  if (D && i("Invalid_request"), le) return [];
  D = !0;
  try {
    return await J(e, async () => {
      Z = Me(await l((r) => r.getPluginInfo())), le = !0;
      const t = [];
      for (const r of ue.splice(0))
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
      return await Promise.all(t), await Ee(), [];
    });
  } catch (t) {
    for (const r of ue.splice(0))
      r.reject(t);
    throw t;
  } finally {
    D = !1;
  }
}
const ce = "http://127.0.0.1:23119/api/users/0", dt = 180;
function j(e) {
  return typeof e == "string" ? e.trim() : "";
}
function pe(e, t) {
  const r = Array.from(e);
  return r.length > t ? `${r.slice(0, t - 1).join("")}…` : e;
}
function yt(e) {
  return e.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
}
function gt(e) {
  return e.name ? e.name : [e.firstName, e.lastName].filter(Boolean).join(" ").trim();
}
function pt(e) {
  const t = e?.data && typeof e.data == "object" ? e.data : e, r = j(e?.key ?? t?.key), n = j(t?.title);
  if (!r || !n) return null;
  const o = Array.isArray(t?.creators) ? t.creators.map(gt).filter(Boolean) : [], a = (j(t?.date).match(/(?:^|\D)(\d{4})(?:\D|$)/) ?? [])[1] ?? "";
  return {
    key: r,
    title: n,
    itemType: j(t?.itemType) || "reference",
    creators: o,
    year: a,
    publication: j(t?.publicationTitle ?? t?.bookTitle ?? t?.publisher),
    doi: j(t?.DOI ?? t?.doi),
    url: j(t?.url),
    abstract: yt(j(t?.abstractNote))
  };
}
function ht(e) {
  const t = e.title.replace(/[\[\]]/g, "").replace(/\//g, "-").replace(/\s+/g, " ").trim();
  return pe(t || e.key, dt);
}
function ne(e) {
  if (e.creators.length === 0) return "Unknown author";
  const t = e.creators.slice(0, 3).join(", ");
  return e.creators.length > 3 ? `${t}, et al.` : t;
}
function bt(e) {
  return [
    ne(e),
    e.year ? `(${e.year})` : "",
    e.title,
    e.publication
  ].filter(Boolean).join(". ");
}
function mt(e) {
  return `zotero://select/library/items/${e.key}`;
}
p.ready(async () => {
  const e = p.state(""), t = p.state([]), r = p.state("Enter a title, author, year, or keyword to search your local Zotero library."), n = p.state(!1), o = p.state(""), s = p.state("");
  let a = {}, f = 0;
  await p.useSettingsSchema([
    {
      key: "endpoint",
      type: "string",
      title: "Local API endpoint",
      description: "Zotero 7 local API endpoint. Start Zotero before searching.",
      default: ce
    },
    {
      key: "resultLimit",
      type: "number",
      title: "Result limit",
      description: "Maximum number of matching references shown in the search popup.",
      default: 8
    }
  ]);
  async function _(c) {
    const d = {};
    if (c && (d.blockUuid = c), !d.blockUuid)
      try {
        const u = await p.Editor.checkEditing();
        typeof u == "string" && u && (d.blockUuid = u);
      } catch {
      }
    try {
      const u = await p.Editor.getCurrentPage();
      u?.uuid && (d.pageUuid = u.uuid), (u?.title || u?.name) && (d.pageTitle = u.title ?? u.name);
    } catch {
    }
    a = d;
  }
  async function I(c) {
    await _(c), r.value = e.value.trim() ? "Search again, or continue with the current results." : "Enter a title, author, year, or keyword to search your local Zotero library.", await p.UI.setPopupVisible("main", !0);
  }
  async function A(c) {
    let d = 0, u = "", m = !1;
    if (await new Promise((v, x) => {
      p.Network.fetchStream(
        {
          url: c,
          method: "GET",
          headers: { accept: "application/json" }
        },
        {
          onResponse: (S) => {
            d = S.status;
          },
          onChunk: (S) => {
            u += S;
          },
          onDone: (S) => {
            m = S.truncated, v();
          },
          onError: (S) => {
            x(new Error(S.error || "Could not reach the local Zotero API."));
          }
        }
      ).catch(x);
    }), d < 200 || d >= 300)
      throw new Error(`Zotero returned HTTP ${d}.`);
    if (m)
      throw new Error("The Zotero response was truncated. Lower the result limit in plugin settings.");
    try {
      return JSON.parse(u);
    } catch {
      throw new Error("Zotero returned invalid JSON.");
    }
  }
  async function T() {
    const c = e.value.trim();
    if (!c) {
      r.value = "Type a search query first.";
      return;
    }
    if (n.value) return;
    const d = ++f;
    n.value = !0, o.value = "", r.value = `Searching Zotero for “${c}”…`;
    try {
      const u = await p.Settings.all(), m = j(u.endpoint ?? ce).replace(/\/+$/, "") || ce, v = Number(u.resultLimit ?? 8), x = Math.max(1, Math.min(12, Number.isFinite(v) ? Math.floor(v) : 8)), S = `${m}/items/top?format=json&q=${encodeURIComponent(c)}&qmode=everything&limit=${x}`, Q = await A(S);
      if (d !== f) return;
      const X = (Array.isArray(Q) ? Q : Array.isArray(Q?.items) ? Q.items : []).map(pt).filter(Boolean);
      t.value = X, s.value = c, r.value = X.length ? `${X.length} result${X.length === 1 ? "" : "s"} for “${c}”.` : `No Zotero items matched “${c}”.`;
    } catch (u) {
      if (d !== f) return;
      t.value = [], r.value = u instanceof Error ? u.message : String(u);
    } finally {
      d === f && (n.value = !1);
    }
  }
  function U(c) {
    const d = [{ content: `Zotero: [Open in Zotero](${mt(c)})` }];
    c.doi && d.push({ content: `DOI: [${c.doi}](https://doi.org/${encodeURIComponent(c.doi).replace(/%2F/gi, "/")})` }), c.url && d.push({ content: `URL: ${c.url}` });
    const u = { "zotero-key": c.key, "item-type": c.itemType };
    return ne(c) && (u.authors = ne(c)), c.year && (u.year = c.year), c.publication && (u.publication = c.publication), c.doi && (u.doi = c.doi), [
      {
        content: bt(c),
        properties: u,
        children: [
          { content: "Links", children: d },
          {
            content: "Abstract",
            children: [{ content: c.abstract || "No abstract is available for this item." }]
          },
          { content: "Notes" }
        ]
      }
    ];
  }
  function O(c, d) {
    const u = [`zotero://select/library/items/${d}`, `zotero://select/items/${d}`], m = j(c?.content ?? c?.title ?? c?.fullTitle);
    return u.some((v) => m.includes(v)) ? !0 : Array.isArray(c?.children) && c.children.some((v) => O(v, d));
  }
  async function H(c, d) {
    try {
      const u = await p.Editor.getPageBlocksTree(c.uuid);
      if (!Array.isArray(u)) return !1;
      const m = j(u[0]?.uuid);
      if (m)
        try {
          const v = await p.Editor.getBlockProperty(m, "plugin.property.zotero/zotero-key");
          if (j(v?.value ?? v) === d) return !0;
        } catch {
        }
      return u.some((v) => O(v, d));
    } catch {
      return !1;
    }
  }
  async function ke(c) {
    const d = ht(c), u = [d, `${d} (${c.key})`];
    for (const m of u) {
      const v = await p.Editor.getPage(m);
      if (v?.uuid && await H(v, c.key))
        return { page: v, created: !1, title: m };
    }
    for (const m of u)
      if (!(await p.Editor.getPage(m))?.uuid) {
        const x = await p.Editor.createPage(m, {}, { redirect: !1 });
        try {
          await p.Editor.insertBatchBlock(x.uuid, U(c), {});
        } catch (S) {
          try {
            await p.Editor.deletePage(x.uuid);
          } catch {
          }
          throw S;
        }
        return { page: x, created: !0, title: m };
      }
    throw new Error(`A different page already uses the Zotero collision title for “${d}”.`);
  }
  async function we(c, d) {
    if (!o.value) {
      o.value = c.key;
      try {
        await d();
      } catch (u) {
        r.value = u instanceof Error ? u.message : String(u);
      } finally {
        o.value = "";
      }
    }
  }
  async function Ue(c) {
    await we(c, async () => {
      const { title: d } = await ke(c), u = `[[${d}]]`;
      if (a.blockUuid)
        await p.Editor.insertBlock(a.blockUuid, u, { sibling: !0 });
      else {
        let m = a.pageUuid;
        if (m || (m = (await p.Editor.getTodayPage())?.uuid), !m) throw new Error("No target page is available for the citation.");
        await p.Editor.appendBlockInPage(m, u);
      }
      r.value = `Inserted ${u}${a.pageTitle ? ` in ${a.pageTitle}` : ""}.`, await p.UI.showMsg(`Inserted citation for “${pe(c.title, 60)}”`, "success"), await p.UI.setPopupVisible("main", !1);
    });
  }
  async function ze(c) {
    await we(c, async () => {
      const { page: d, created: u } = await ke(c);
      await p.UI.setPopupVisible("main", !1), await p.App.navigate({ kind: "page", uuid: d.uuid }), await p.UI.showMsg(u ? "Reference imported." : "Opened existing reference page.", "success");
    });
  }
  function Re(c) {
    const d = [ne(c), c.year, c.publication, c.itemType].filter(Boolean).join(" · "), u = o.value === c.key;
    return w.column(
      {
        gap: 8,
        padding: 12,
        borderColor: "#94a3b8",
        borderWidth: 1,
        cornerRadius: 10
      },
      [
        w.text({ content: c.title, size: 15, weight: 650, lineHeight: 21 }),
        w.text({ content: d, size: 12, color: "#64748b", lineHeight: 17 }),
        ...c.abstract ? [w.text({ content: pe(c.abstract, 220), size: 12, color: "#64748b", lineHeight: 17 })] : [],
        w.row({ gap: 8, cross: "center" }, [
          w.button({
            label: u ? "Importing…" : "Insert citation",
            variant: "primary",
            onPress: () => {
              Ue(c);
            }
          }),
          w.button({
            label: u ? "Importing…" : "Open reference",
            variant: "outline",
            onPress: () => {
              ze(c);
            }
          })
        ])
      ]
    );
  }
  await p.UI.popup(
    { key: "main", title: "Zotero", width: 0.76, height: 0.82, chrome: "framed" },
    () => {
      const c = t.value.map(Re);
      return w.column({ gap: 10, padding: 2 }, [
        w.row({ gap: 8, cross: "end" }, [
          w.column({ widthViewport: 0.55 }, [
            w.input({
              value: e,
              placeholder: "Search local Zotero library…",
              onChange: (d) => {
                e.value = String(d?.value ?? "");
              },
              onSubmit: () => {
                T();
              }
            })
          ]),
          w.button({
            label: n.value ? "Searching…" : "Search",
            variant: "primary",
            onPress: () => {
              T();
            }
          })
        ]),
        w.text({ content: r.value, size: 12, color: "#64748b", lineHeight: 17 }),
        ...c.length ? [
          w.scroll(w.column({ gap: 8, padding: 2 }, c))
        ] : [
          w.column({ main: "center", cross: "center", gap: 8, paddingVertical: 60 }, [
            w.text({
              content: n.value ? "Searching…" : s.value ? "No results to show." : "Zotero search results will appear here.",
              size: 14,
              color: "#64748b"
            })
          ])
        ]
      ]);
    }
  ), await p.App.registerToolbarItem(
    { key: "zotero-search", label: "Search Zotero library", icon: "library" },
    () => {
      _();
    }
  ), await p.App.registerShortcut(
    { key: "zotero-open", label: "Search Zotero library", binding: "ctrl+alt+z" },
    () => I()
  ), await p.App.registerCommandPalette(
    { key: "zotero-palette", label: "Zotero: search library" },
    () => I()
  ), await p.Editor.registerBlockContextMenuItem(
    { key: "zotero-insert-citation", label: "Zotero: insert citation" },
    (c) => {
      const d = typeof c?.blockUuid == "string" ? c.blockUuid : void 0;
      I(d);
    }
  );
});
export {
  kt as run
};
