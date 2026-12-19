const Ke = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class H extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const yt = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function i(e) {
  throw new H(e);
}
function E(e) {
  let t = 0;
  for (const n of e) {
    const r = n.codePointAt(0);
    r >= 55296 && r <= 57343 && i("Invalid_request"), t += r < 128 ? 1 : r < 2048 ? 2 : r < 65536 ? 3 : 4;
  }
  return t;
}
function h(e) {
  let t = 0, n = 0;
  const r = /* @__PURE__ */ new Set();
  function o(a) {
    const c = E(a);
    return n += c, (c > 32768 || n > 65536) && i("Resource_limit"), a;
  }
  function s(a, c) {
    if ((++t > 4096 || c > 16 || (n += 16) > 65536) && i("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return o(a);
    if (typeof a == "number")
      return Number.isFinite(a) || i("Invalid_request"), a;
    (typeof a != "object" || r.has(a)) && i("Invalid_request");
    const f = Array.isArray(a), p = Object.getPrototypeOf(a);
    (f ? p !== Array.prototype : p !== Object.prototype && p !== null) && i("Invalid_request"), r.add(a);
    try {
      const y = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(y).some((_) => typeof _ != "string") && i("Invalid_request"), f)
        return a.length > 4096 && i("Resource_limit"), Object.keys(y).length !== a.length + 1 && i("Invalid_request"), Array.from({ length: a.length }, (_, T) => {
          const V = y[String(T)];
          return (!V || !("value" in V)) && i("Invalid_request"), s(V.value, c + 1);
        });
      const I = /* @__PURE__ */ Object.create(null);
      for (const _ of Object.keys(y)) {
        const T = y[_];
        "value" in T || i("Invalid_request"), T.value !== void 0 && (I[o(_)] = s(T.value, c + 1));
      }
      return I;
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
    return h(e), e.length || i("Invalid_request"), e;
  const t = h(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && i("Invalid_request"), { uuid: t.uuid };
}
function Xe(e) {
  if (e === void 0) return !1;
  const t = h(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && i("Invalid_request"), t.includeChildren === !0;
}
function gt(e) {
  typeof e != "string" && i("Invalid_request"), h(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || i("Invalid_request"), t;
}
function R(e) {
  return new Proxy(Object.freeze(e), {
    get(t, n, r) {
      if (n !== "then")
        return typeof n == "string" && !Object.prototype.hasOwnProperty.call(t, n) && i("Unsupported"), Reflect.get(t, n, r);
    }
  });
}
function at(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function Ce(e) {
  const t = h(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [n, r] of Object.entries(t))
    ["properties", "schema"].includes(n) && i("Unsupported"), n === "customUUID" ? (typeof r != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      r
    )) && i("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(n) || typeof r != "boolean") && i("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && i("Invalid_request"), t;
}
function fe(e, t = !1) {
  const n = h(e);
  (!n || typeof n != "object" || Array.isArray(n)) && i("Invalid_request");
  const r = Object.entries(n);
  r.length > 32 && i("Resource_limit");
  for (const [o, s] of r)
    le(o), s === null ? t || i("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && i("Unsupported");
  return Object.fromEntries(r);
}
function ht(e) {
  const t = h(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [n, r] of Object.entries(t))
    (n === "uuid" || n === "customUUID") && i("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof r != "boolean") && i("Invalid_request"), n === "keepUUID" && r && i("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function pt(e) {
  const t = h(e);
  let n = 0, r = 0;
  const o = (s) => {
    ++n > 32 && i("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
    for (const c of Object.keys(s))
      (c === "uuid" || c === "customUUID") && i("Unsupported"), ["content", "properties", "children"].includes(c) || i("Invalid_request");
    typeof s.content != "string" && i("Invalid_request");
    const a = fe(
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
function Qe(e) {
  const t = h(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "properties")) && i("Invalid_request"), fe("properties" in t ? t.properties : {});
}
function le(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && i("Invalid_request"), E(e) > 64 && i("Resource_limit"), e;
}
function L(e) {
  return typeof e != "string" && i("Invalid_request"), h(e);
}
function vt(e, t, n = !1) {
  if (e === void 0) return;
  const r = h(e);
  (!r || typeof r != "object" || Array.isArray(r)) && i("Invalid_request");
  for (const [o, s] of Object.entries(r))
    t.includes(o) || i("Invalid_request"), n && typeof s != "boolean" && i("Invalid_request"), (!n || s !== !1) && i("Unsupported");
}
function mt(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || i("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > Ke.length || t.some((n) => !Ke.includes(n)) || new Set(t).size !== t.length) && i("Invalid_request"), R({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let ne = null, ie = null, Me = !1, re = !1;
const oe = /* @__PURE__ */ new Set(), Ee = [], de = [];
let Re = 0;
function Ve(e) {
  return oe.add(e), Promise.prototype.then.call(
    e,
    () => oe.delete(e),
    () => oe.delete(e)
  ), e;
}
class bt extends Promise {
  then(t, n) {
    return Ve(super.then(t, n));
  }
}
function l(e) {
  if (!ne) return Promise.reject(new H("Invalid_request"));
  const t = e(ne).catch((n) => {
    throw typeof n == "string" && yt.has(n) ? new H(n) : n;
  });
  return Ve(t);
}
function kt(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new H("Unsupported")) : Me ? e === void 0 ? Promise.resolve() : Promise.reject(new H("Unsupported")) : new bt(
    (t, n) => Ee.push({ callback: e, resolve: t, reject: n })
  );
}
const wt = 32, It = 8192, _t = 2048;
let te = 0;
function At(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(h(e));
  } catch (t) {
    if (t instanceof H) return `<${t.code}>`;
    throw t;
  }
}
function qt(e, t) {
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
function G(e, t) {
  if (de.length >= wt) {
    te++;
    return;
  }
  const n = qt(
    t.map(At).join(" "),
    _t
  ), r = E(n);
  if (Re + r > It) {
    te++;
    return;
  }
  Re += r, de.push({ level: e, text: n });
}
function Je(e, ...t) {
  (typeof e != "string" || !e.length) && i("Invalid_request");
  const n = h({ query: e, inputs: t });
  return l(
    (r) => r.datascriptQuery(n.query, n.inputs)
  );
}
function Pt(e) {
  const t = h(e);
  (!t || typeof t.text != "string" || !t.text.length) && i("Invalid_request");
  for (const n of Object.keys(t)) n !== "text" && i("Unsupported");
  return l((n) => n.querySimple(t));
}
const Le = /* @__PURE__ */ new Map(), Pe = /* @__PURE__ */ new Map(), Ae = /* @__PURE__ */ new Map();
function xt(e) {
  let t = "";
  for (const n of e) t += `${n.length}:${n}`;
  return t;
}
function jt(e) {
  return l(
    (t) => t.allocateCallback(
      (n, r) => pe(n, async () => (await e(r ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && i("Invalid_request"), t.slot));
}
function St(e, t, n) {
  const r = xt(e);
  n.set(r, t);
  let o = Pe.get(r);
  return o || (o = jt((s) => {
    const a = Le.get(r);
    if (a) return a(s);
  }), Pe.set(r, o)), o;
}
function ct(e) {
  Le.delete(e);
  const t = Pe.get(e);
  return t ? (Pe.delete(e), t) : null;
}
function lt(e) {
  e.length !== 0 && Promise.all(e).then((t) => l((n) => n.releaseCallbacks(t))).catch(
    (t) => G("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function Ct(e, t) {
  const n = Ae.get(e), r = [];
  for (const o of t.keys())
    if (!n || !n.has(o)) {
      const s = ct(o);
      s && r.push(s);
    }
  lt(r);
}
function Bt(e, t) {
  const n = [];
  for (const r of [...Ae.get(e) ?? []])
    if (!t.has(r)) {
      const o = ct(r);
      o && n.push(o);
    }
  for (const [r, o] of t) Le.set(r, o);
  t.size === 0 ? Ae.delete(e) : Ae.set(e, new Set(t.keys())), lt(n);
}
async function qe(e, t, n, r) {
  if (t > 64 && i("Resource_limit"), e !== null && typeof e == "object" && ye.has(e))
    return await qe(e.value, t, n, r);
  if (typeof e == "function")
    return { slot: await St(n, e, r) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return E(e) > 65536 && i("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || i("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && i("Resource_limit");
    const o = [];
    for (let s = 0; s < e.length; s++)
      o.push(await qe(e[s], t + 1, [...n, String(s)], r));
    return o;
  }
  if (typeof e == "object") {
    const o = Object.getPrototypeOf(e);
    o !== Object.prototype && o !== null && i("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e)) {
      E(a) > 128 && i("Resource_limit");
      const c = e[a];
      c !== void 0 && (s[a] = await qe(c, t + 1, [...n, a], r));
    }
    return s;
  }
  i("Invalid_request");
}
const Ye = /* @__PURE__ */ new Map();
let Ue = !1, ze = !1, De = !1;
function ut() {
  if (Ye.size !== 0) {
    if (!ne) {
      De = !0;
      return;
    }
    ze = !0, !Ue && (Ue = !0, Ve(Promise.resolve().then(Ot)));
  }
}
async function Ge(e, t) {
  const n = /* @__PURE__ */ new Map();
  try {
    const r = await qe(await t(), 0, [e], n);
    await l((o) => o.setUiTree(e, r)), Bt(e, n);
  } catch (r) {
    throw Ct(e, n), r;
  }
}
async function Ot() {
  for (; ze; ) {
    ze = !1;
    for (const [e, t] of Ye)
      try {
        await Ge(e, t);
      } catch (n) {
        G("error", [n instanceof Error ? n : String(n)]);
      }
  }
  Ue = !1;
}
const ye = /* @__PURE__ */ new WeakSet();
function Tt(e) {
  let t = e;
  const n = {
    get value() {
      return t;
    },
    set value(r) {
      Object.is(r, t) || (t = r, ut());
    }
  };
  return ye.add(n), n;
}
function Be(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request"), E(e) > 64 && i("Resource_limit"), e;
}
function A(e, t) {
  for (const n of Object.keys(e))
    t.includes(n) || i("Invalid_request");
}
function b(e, t) {
  return Object.freeze({ type: e, ...t });
}
const g = R({
  text(e) {
    return typeof e == "string" ? b("text", { content: e }) : (A(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), b("text", e));
  },
  button(e) {
    return A(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && i("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && i("Invalid_request"), b("button", e);
  },
  input(e) {
    return A(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && i("Invalid_request"), b("text-input", e);
  },
  checkbox(e) {
    return A(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && i("Invalid_request"), b("checkbox", e);
  },
  link(e) {
    return A(e, ["label", "url"]), b("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? b("column", { children: e }) : (A(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), b("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? b("row", { children: e }) : (A(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !ye.has(e.flexWrap) && i("Invalid_request"), b("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return b("grid", { columns: 1, children: e });
    A(e, ["columns", "gap", "padding", "children"]);
    const n = e.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && ye.has(n)) && i("Invalid_request"), b("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return A(e, ["diameter", "fill", "stroke", "strokeWidth"]), b("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return A(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && i("Invalid_request"), b("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? b("overlay", { children: e }) : (A(e, ["alignment", "children"]), b("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return A(e, ["alignment", "child"]), b("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return A(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && i("Invalid_request"), b("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && ye.has(t)) && i("Invalid_request"), b("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
  },
  divider() {
    return b("divider", {});
  },
  spacer(e) {
    return b("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return b("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? b("canvas", { children: e }) : (A(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && i("Invalid_request"), b("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return A(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && i("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return A(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return A(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), b("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return A(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && i("Invalid_request"), b("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return A(e, ["tex", "display", "color", "fontSize"]), b("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? b("rich-text", { runs: e }) : (A(e, ["runs"]), b("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return A(e, ["key", "group", "child"]), b("drop-target", e);
  },
  dragSource(e) {
    A(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && i("Invalid_request");
    return b("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return A(e, ["uuid", "editable"]), b("block", e);
  }
});
function ke(e, t, n) {
  if (!re) return Promise.reject(new H("Unsupported"));
  typeof n != "function" && i("Invalid_request");
  const r = h(t);
  (!r || typeof r.key != "string" || typeof r.label != "string" || !r.key.length || !r.label.length || r.key.length > 64 || r.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(r.key)) && i("Invalid_request"), e === "shortcut" && typeof r.binding != "string" && i("Invalid_request");
  const o = {
    kind: e,
    key: r.key,
    label: r.label
  };
  return typeof r.icon == "string" && (o.icon = r.icon), typeof r.text == "string" && r.text.length > 0 && r.text.length <= 8 && (o.text = r.text), r.flip === !0 && (o.flip = !0), typeof r.binding == "string" && (o.binding = r.binding), l(
    (s) => s.registerChrome(
      h(o),
      (a, c) => pe(a, async () => (await n(c), []))
    )
  );
}
function et(e) {
  const t = h(e);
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
const ue = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, tt = {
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
  return typeof t != "function" && i("Invalid_request"), ue[e].push(t), tt[e] ? Promise.resolve() : l(
    (n) => n.subscribeEvent(
      e,
      (r, o) => pe(r, async () => {
        const s = h(o);
        for (const a of ue[e]) await a(s);
        return [];
      })
    )
  ).then(
    () => {
      tt[e] = !0;
    },
    (n) => {
      const r = ue[e].indexOf(t);
      throw r >= 0 && ue[e].splice(r, 1), n;
    }
  );
}
const Mt = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], Et = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function nt(e) {
  const t = h(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const n = t;
  for (const c of Object.keys(n))
    ["url", "method", "headers", "body"].includes(c) || i("Invalid_request");
  const r = typeof n.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(n.url)?.[1] : void 0;
  (typeof n.url != "string" || r === void 0 || r.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(r)) && i("Invalid_request"), E(n.url) > 2048 && i("Resource_limit");
  const o = n.method === void 0 ? "GET" : String(n.method).toUpperCase();
  Mt.includes(o) || i("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (n.headers !== void 0) {
    (!n.headers || typeof n.headers != "object" || Array.isArray(n.headers)) && i("Invalid_request");
    const c = Object.entries(n.headers);
    c.length > 32 && i("Resource_limit");
    const f = /* @__PURE__ */ new Set();
    for (const [p, y] of c) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(p) || E(p) > 64 || typeof y != "string" || /[\u0000-\u001f\u007f]/.test(y)) && i("Invalid_request"), E(y) > 2048 && i("Resource_limit");
      const I = p.toLowerCase();
      (Et.has(I) || f.has(I)) && i("Invalid_request"), f.add(I), s[p] = y;
    }
  }
  n.body !== void 0 && (typeof n.body != "string" && i("Invalid_request"), E(n.body) > 24 * 1024 && i("Resource_limit"));
  const a = { url: n.url, method: o, headers: s };
  return typeof n.body == "string" && (a.body = n.body), h(a);
}
function Rt(e) {
  const t = h(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const n = t;
  return (typeof n.status != "number" || !Number.isInteger(n.status) || !n.headers || typeof n.headers != "object" || Array.isArray(n.headers) || typeof n.body != "string") && i("Invalid_request"), R({
    status: n.status,
    headers: at(n.headers),
    body: n.body
  });
}
const ge = /* @__PURE__ */ new Map();
let ae = null;
function Ut(e) {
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
async function zt(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const n = ge.get(t);
  if (!n) return;
  const r = e.type;
  r === "response" && n.onResponse ? await n.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: at(
      e.headers || {}
    )
  }) : r === "chunk" && n.onChunk ? await n.onChunk(typeof e.chunk == "string" ? e.chunk : "") : r === "done" ? (ge.delete(t), n.onDone && await n.onDone({ truncated: e.truncated === !0 })) : r === "error" && (ge.delete(t), n.onError && await n.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function Dt() {
  if (!ae) {
    const e = Y(
      "network",
      (t) => zt(t)
    );
    ae = e, e.catch(() => {
      ae === e && (ae = null);
    });
  }
  return ae;
}
function Wt(e, t) {
  const n = h(t), r = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((s) => !r.includes(s)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && i("Invalid_request"), (E(n.key) > 64 || E(n.title) > 128) && i("Resource_limit");
  const o = { key: n.key, title: n.title, kind: e };
  return typeof n.width == "number" && (o.width = n.width), typeof n.height == "number" && (o.height = n.height), typeof n.chrome == "string" && (o.chrome = n.chrome), o;
}
async function Oe(e, t, n) {
  n !== void 0 && typeof n != "function" && i("Invalid_request");
  const r = Wt(e, t), o = r.key;
  await l((s) => s.registerSurface(r)), n !== void 0 && (await Ge(o, n), Ye.set(o, n));
}
function B(e, ...t) {
  const n = h([e, ...t]);
  return l((r) => r.graphSchema(n));
}
const we = /* @__PURE__ */ new Set();
function rt(e) {
  typeof e != "function" && i("Invalid_request"), (!ie?.grantedCapabilities.includes("graph_read") || !ie.grantedCapabilities.includes("db_query")) && i("Permission_denied"), ue.db.length || Y("db", async (n) => {
    for (const r of [...we])
      we.has(r) && await r(n);
  });
  const t = (n) => e(n);
  return we.add(t), () => {
    we.delete(t);
  };
}
const j = R({
  ready: kt,
  get baseInfo() {
    return ie || i("Invalid_request"), ie;
  },
  Editor: R({
    getAllTags: () => B("getAllTags"),
    getAllProperties: () => B("getAllProperties"),
    getTagsByName: (e) => B("getTagsByName", e),
    getTag: (e) => B("getTag", d(e)),
    getTagObjects: (e) => B("getTagObjects", d(e)),
    getProperty: (e) => B("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: n, ...r } = t;
      if (n === void 0)
        return B("createTag", e, r);
      const o = h(n);
      Array.isArray(o) || i("Invalid_request"), o.length > 32 && i("Resource_limit");
      for (const s of o)
        (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request"), le(s.name);
      return B("createTagWithProperties", e, r, o);
    },
    upsertProperty(e, t = {}, n = {}) {
      return B("upsertProperty", e, t, n);
    },
    removeProperty: (e) => B("removeProperty", e),
    addBlockTag(e, t) {
      return B("addBlockTag", d(e), d(t));
    },
    removeBlockTag(e, t) {
      return B("removeBlockTag", d(e), d(t));
    },
    addTagProperty(e, t) {
      return B("addTagProperty", d(e), d(t));
    },
    removeTagProperty(e, t) {
      return B("removeTagProperty", d(e), d(t));
    },
    addTagExtends(e, t) {
      return B("addTagExtends", d(e), d(t));
    },
    removeTagExtends(e, t) {
      return B("removeTagExtends", d(e), d(t));
    },
    setPropertyNodeTags(e, t) {
      return B("setPropertyNodeTags", d(e), t);
    },
    addPropertyValueChoices(e, t) {
      return B("addPropertyValueChoices", d(e), t.map(d));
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
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await l((n) => n.setBulletThreading(t));
    },
    insertBatchBlock(e, t, n = {}) {
      const r = d(e), o = pt(t), s = ht(n);
      return l((a) => a.insertBatchBlock(r, o, s));
    },
    prependBlockInPage(e, t, n = {}) {
      const r = d(e), o = L(t), s = Qe(n);
      return l(
        (a) => a.insertPageBlock(r, o, "prepend", s)
      );
    },
    appendBlockInPage(e, t, n = {}) {
      const r = d(e), o = L(t), s = Qe(n);
      return l(
        (a) => a.insertPageBlock(r, o, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const n = d(e), r = fe(t, !0);
      return l((o) => o.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const n = d(e), r = fe(t);
      return l((o) => o.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    createBlock(e, t, n = {}) {
      const r = d(e), o = L(t), s = h(n);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      const { properties: a = {}, ...c } = s, f = fe(a), p = Ce(c);
      return l(
        (y) => y.createBlockWithProperties(r, o, p, f)
      );
    },
    getCurrentPageBlocksTree() {
      return l((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return l((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const n = d(e), r = gt(t);
      return l((o) => o.getBlockProperty(n, r));
    },
    getPageProperties(e) {
      const t = d(e);
      return l((n) => n.getPageProperties(t));
    },
    getTodayPage() {
      return l((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && i("Unsupported"), l((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = d(e);
      return l((n) => n.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = d(e);
      return l((n) => n.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = d(e);
      return l((n) => n.removeBlock(t));
    },
    moveBlock(e, t, n = {}) {
      const r = d(e), o = d(t), s = h(n);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([a, c]) => !["before", "children"].includes(a) || typeof c != "boolean"
      ) || s.before && s.children) && i("Invalid_request"), l((a) => a.moveBlock(r, o, s));
    },
    createPage(e, t, n = {}) {
      const r = L(e), o = h(n);
      if (r.trim() || i("Invalid_request"), t !== void 0) {
        const s = h(t);
        (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request"), Object.keys(s).length && i("Unsupported");
      }
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      for (const [s, a] of Object.entries(o))
        s === "customUUID" ? (typeof a != "string" && i("Invalid_request"), Ce({ customUUID: a })) : s === "redirect" ? a !== !1 && i("Unsupported") : ["journal", "class", "schema"].includes(s) ? i("Unsupported") : i("Invalid_request");
      return l((s) => s.createPage(r, o));
    },
    renamePage(e, t) {
      const n = d(e), r = L(t);
      return r.trim() || i("Invalid_request"), l((o) => o.renamePage(n, r));
    },
    deletePage(e) {
      const t = d(e);
      return l((n) => n.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = d(e);
      return l((n) => n.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = d(e);
      return l((n) => n.getSiblingBlock("next", t));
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
      const n = Xe(t), r = d(e);
      return l(
        (o) => n ? o.getBlockTree(r) : o.getBlock(r)
      );
    },
    getPage(e, t) {
      Xe(t) && i("Unsupported");
      const n = d(e);
      return l((r) => r.getPage(n));
    },
    getBlockProperties(e) {
      const t = d(e);
      return l((n) => n.getBlockProperties(t));
    },
    insertBlock(e, t, n) {
      const r = d(e), o = L(t), s = Ce(n);
      return l((a) => a.insertBlock(r, o, s));
    },
    updateBlock(e, t, n = {}) {
      const r = d(e), o = L(t), s = h(n);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      for (const c of Object.keys(s))
        c === "schema" && i("Unsupported"), c !== "properties" && i("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request"), Object.keys(a).length > 32 && i("Resource_limit");
      for (const [c, f] of Object.entries(a))
        le(c), f !== null && !["string", "number", "boolean"].includes(typeof f) && i("Unsupported");
      return l(
        (c) => c.updateBlock(
          r,
          o,
          a
        )
      );
    },
    upsertBlockProperty(e, t, n, r) {
      const o = d(e), s = le(t), a = h(n);
      if (a === null && i("Invalid_request"), Array.isArray(a) || r?.reset || r?.entityId) {
        const c = h(r ?? {});
        for (const [f, p] of Object.entries(c))
          (!["reset", "entityId"].includes(f) || typeof p != "boolean") && i("Invalid_request");
        return B(
          "assignProperty",
          o,
          s,
          Array.isArray(a) ? a : [a],
          c.reset ?? !1,
          c.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && i("Unsupported"), vt(r, ["reset", "entityId"], !0), l((c) => c.upsertBlockProperty(o, s, a));
    },
    removeBlockProperty(e, t) {
      const n = d(e), r = le(t);
      return l((o) => o.removeBlockProperty(n, r));
    },
    getPageLinkedReferences(e) {
      const t = d(e);
      return l((n) => n.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return ke("block-context-menu", e, t);
    }
  }),
  DB: R({
    onChanged: rt,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && i("Invalid_request"), rt(({ blocks: n, txData: r, txMeta: o }) => {
        const s = n.find((a) => a.uuid === e);
        if (s) return t(s, r, o);
      });
    },
    q: Je,
    datascriptQuery: Je,
    querySimple: Pt
  }),
  state: Tt,
  ui: g,
  useSettingsSchema(e) {
    if (!re) return Promise.reject(new H("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && i("Invalid_request");
    const t = e.map((n) => {
      const r = h(n);
      return (!r || typeof r != "object" || Array.isArray(r) || typeof r.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !["boolean", "number", "string", "enum"].includes(String(r.type))) && i("Invalid_request"), r.type === "enum" && !Array.isArray(r.choices) && i("Invalid_request"), r;
    });
    return l((n) => n.useSettingsSchema(t));
  },
  Settings: R({
    async all() {
      const e = await l((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request"), e;
    },
    async get(e) {
      const t = await l((r) => r.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
      const n = t;
      return Object.prototype.hasOwnProperty.call(n, e) ? n[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request");
      const n = h(t);
      return typeof n != "boolean" && typeof n != "number" && typeof n != "string" && i("Unsupported"), l((r) => r.updateSetting(e, n));
    }
  }),
  Network: R({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = nt(e);
      return Rt(await l((n) => n.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const n = nt(e), r = Ut(t);
      await Dt();
      const o = h(await l((a) => a.networkFetchStream(n)));
      (!o || typeof o != "object" || Array.isArray(o) || typeof o.streamId != "number" || !Number.isInteger(
        o.streamId
      )) && i("Invalid_request");
      const s = o.streamId;
      return ge.set(s, r), R({
        streamId: s,
        async cancel() {
          ge.delete(s), await l((a) => a.networkCancelStream(s));
        }
      });
    }
  }),
  UI: R({
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(e) {
      typeof e != "string" && i("Invalid_request"), await l((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, n) {
      const r = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(r)) && i("Invalid_request");
      const o = await l((a) => a.showToast(e, r)), s = h(o);
      return typeof s.key == "string" ? s.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return Oe("panel", e, t);
    },
    async setTree(e, t) {
      const n = Be(e);
      await Ge(n, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && i("Invalid_request"), Oe("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && i("Invalid_request"), Oe("popup", e, t);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(e, t) {
      (typeof e != "string" || typeof t != "boolean") && i("Invalid_request"), await l((n) => n.setSurfaceVisible(e, t));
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
      await l((n) => n.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const n = Be(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await l((r) => r.exportSurfacePng(n, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const n = Be(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await l((r) => r.exportSurfaceSvg(n, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return Y("key", e);
    }
  }),
  App: R({
    navigate(e) {
      return l((t) => t.navigate(et(e)));
    },
    openInSidebar(e) {
      return l((t) => t.openInSidebar(et(e)));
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
      return ke("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return ke("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return ke("command-palette", e, t);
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
      const e = h(await l((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request"), e;
    }
  }),
  Commands: R({
    registerEditorCommand(e, t) {
      if (!re) return Promise.reject(new H("Unsupported"));
      typeof t != "function" && i("Invalid_request");
      const n = h(e);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((o) => {
        const s = o.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && i("Invalid_request"), (E(n.key) > 64 || E(n.label) > 128) && i("Resource_limit");
      const r = { key: n.key, label: n.label };
      return l(
        (o) => o.registerEditorCommand(
          r,
          (s) => pe(s, async () => {
            const a = await t();
            return h(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: j });
Object.defineProperty(globalThis, "console", {
  value: R({
    log: (...e) => G("info", e),
    info: (...e) => G("info", e),
    warn: (...e) => G("warn", e),
    error: (...e) => G("error", e),
    debug: (...e) => G("debug", e)
  })
});
async function ft() {
  for (; ; ) {
    for (; oe.size; ) await Promise.allSettled([...oe]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), oe.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function pe(e, t) {
  ne && i("Invalid_request"), ne = e;
  try {
    const n = await t();
    return De && (De = !1, ut()), await ft(), n;
  } finally {
    try {
      for (; de.length; ) {
        const n = de.shift();
        await l((r) => r.log(n.level, n.text));
      }
      if (te) {
        const n = te;
        te = 0, await l(
          (r) => r.log("warn", `${n} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      de.length = 0, Re = 0, te = 0, ne = null;
    }
  }
}
async function Zt(e) {
  if (re && i("Invalid_request"), Me) return [];
  re = !0;
  try {
    return await pe(e, async () => {
      ie = mt(await l((n) => n.getPluginInfo())), Me = !0;
      const t = [];
      for (const n of Ee.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const r = n.callback?.(ie);
            return n.resolve(), r;
          }).then(
            () => n.resolve(),
            (r) => {
              throw n.reject(r), r;
            }
          )
        );
      return await Promise.all(t), await ft(), [];
    });
  } catch (t) {
    for (const n of Ee.splice(0))
      n.reject(t);
    throw t;
  } finally {
    re = !1;
  }
}
const w = 15, Z = w * w, D = 34, M = 28, We = D * (w - 1), J = We + M * 2, O = 0, S = 1, N = 2, Ie = "#e2e8f0", ce = "#94a3b8", $t = "#151a21f2", Nt = "#2a323d", Ht = "#d3a557", Vt = "#7c4a21", ot = "#5f3517", _e = "#38bdf8", it = "#f43f5e";
function ee(e) {
  return e === S ? "Black" : "White";
}
function $e(e) {
  return e === S ? N : S;
}
function Te(e) {
  const t = Math.floor(e / w), n = e % w;
  return `${String.fromCharCode(65 + n)}${t + 1}`;
}
function he(e, t) {
  return e >= 0 && e < w && t >= 0 && t < w;
}
function dt(e, t, n) {
  const r = Math.floor(t / w), o = t % w, s = [[1, 0], [0, 1], [1, 1], [1, -1]];
  for (const [a, c] of s) {
    const f = [t];
    for (const p of [-1, 1])
      for (let y = 1; y < w; y += 1) {
        const I = r + a * y * p, _ = o + c * y * p;
        if (!he(I, _)) break;
        const T = I * w + _;
        if (e[T] !== n) break;
        p < 0 ? f.unshift(T) : f.push(T);
      }
    if (f.length >= 5) return f;
  }
  return null;
}
function Ne(e) {
  const t = /* @__PURE__ */ new Set();
  let n = 0;
  for (let o = 0; o < Z; o += 1) {
    if (e[o] === O) continue;
    n += 1;
    const s = Math.floor(o / w), a = o % w;
    for (let c = -2; c <= 2; c += 1)
      for (let f = -2; f <= 2; f += 1) {
        const p = s + c, y = a + f;
        if (!he(p, y)) continue;
        const I = p * w + y;
        e[I] === O && t.add(I);
      }
  }
  if (!n) return [112];
  if (t.size) return [...t];
  const r = [];
  for (let o = 0; o < Z; o += 1) e[o] === O && r.push(o);
  return r;
}
function st(e, t, n) {
  if (e[t] !== O) return -1e6;
  const r = Math.floor(t / w), o = t % w, s = [[1, 0], [0, 1], [1, 1], [1, -1]];
  e[t] = n;
  const a = [];
  for (const [f, p] of s) {
    let y = 0;
    for (let I = 0; I < 5; I += 1) {
      const _ = r - f * I, T = o - p * I, V = _ + f * 4, je = T + p * 4;
      if (!he(_, T) || !he(V, je)) continue;
      let W = 0, F = 0, ve = !1;
      for (let K = 0; K < 5; K += 1) {
        const me = e[(_ + f * K) * w + T + p * K];
        me === n ? W += 1 : me === O ? F += 1 : ve = !0;
      }
      if (ve) continue;
      let $ = 0;
      W >= 5 ? $ = 1e6 : W === 4 ? $ = 65e3 : W === 3 ? $ = 2400 + F * 220 : W === 2 ? $ = 170 + F * 35 : $ = W * 6 + F, $ > y && (y = $);
    }
    a.push(y);
  }
  e[t] = O, a.sort((f, p) => p - f);
  let c = a[0] + a[1] * 0.68 + a[2] * 0.24 + a[3] * 0.1;
  return a[0] >= 65e3 && a[1] >= 65e3 ? c += 18e4 : a[0] >= 65e3 && a[1] >= 2400 ? c += 7e4 : a[0] >= 2400 && a[1] >= 2400 && (c += 18e3), c;
}
function Lt(e) {
  const t = Math.floor(e / w), n = e % w;
  return 18 - Math.hypot(t - 7, n - 7);
}
function Yt(e, t, n) {
  const r = st(e, t, n), o = st(e, t, $e(n));
  return r * 1.08 + o * 0.94 + Lt(t);
}
function xe(e, t, n) {
  for (const r of n) {
    e[r] = t;
    const o = dt(e, r, t) !== null;
    if (e[r] = O, o) return r;
  }
  return -1;
}
function He(e, t, n) {
  return n.map((r) => ({ index: r, score: Yt(e, r, t) })).sort((r, o) => o.score - r.score || Math.abs(r.index % w - 7) - Math.abs(o.index % w - 7));
}
function Gt(e, t = "hard") {
  const n = Ne(e);
  if (!n.length) return -1;
  const r = xe(e, N, n);
  if (r >= 0) return r;
  const o = xe(e, S, n);
  if (o >= 0) return o;
  if (e[112] === O && n.includes(112)) return 112;
  const s = He(e, N, n);
  if (!s.length) return n[0];
  if (t === "easy") {
    const f = s.slice(0, Math.min(7, s.length));
    return f[Math.floor(Math.random() * f.length)].index;
  }
  if (t === "normal") return s[0].index;
  let a = s[0].index, c = -1 / 0;
  for (const f of s.slice(0, 10)) {
    e[f.index] = N;
    let p = 0;
    const y = He(e, S, Ne(e)).slice(0, 8);
    y.length && (p = y[0].score), e[f.index] = O;
    const I = f.score - p * 0.86;
    I > c && (c = I, a = f.index);
  }
  return a;
}
j.ready(async () => {
  const e = j.state(Array(Z).fill(O)), t = j.state([]), n = j.state(S), r = j.state(0), o = j.state([]), s = j.state(-1), a = j.state(-1), c = j.state({ black: 0, white: 0, draws: 0 }), f = j.state("ai"), p = j.state("hard"), y = j.state("Your move as Black. Click an intersection to begin."), I = j.state(0), _ = { scale: 1, offsetX: 0, offsetY: 0 };
  function T(v = r.value, u = n.value) {
    v === 3 ? y.value = "Draw. Start a new game to play again." : v ? y.value = `${ee(v)} wins. Review the line or start a new game.` : f.value === "ai" ? y.value = u === S ? "Your move as Black." : "Computer is moving as White." : y.value = `${ee(u)} to move.`;
  }
  function V(v, u, k) {
    k[v] = u;
    const q = dt(k, v, u);
    return t.value = [...t.value, v], q ? (r.value = u, o.value = q, c.value = u === S ? { ...c.value, black: c.value.black + 1 } : { ...c.value, white: c.value.white + 1 }) : t.value.length === Z ? (r.value = 3, o.value = [], c.value = { ...c.value, draws: c.value.draws + 1 }) : n.value = $e(u), q;
  }
  function je(v) {
    if (r.value || e.value[v] !== O || f.value === "ai" && n.value !== S) return;
    const u = e.value.slice();
    if (V(v, n.value, u), !r.value && f.value === "ai") {
      const k = Gt(u, p.value);
      k >= 0 && V(k, N, u);
    }
    e.value = u, s.value = -1, a.value = -1, T();
  }
  function W(v = f.value) {
    f.value = v, e.value = Array(Z).fill(O), t.value = [], n.value = S, r.value = 0, o.value = [], s.value = -1, a.value = -1, y.value = v === "ai" ? "Your move as Black. Click an intersection to begin." : "Black to move. Click an intersection to place a stone.";
  }
  function F() {
    if (!t.value.length) {
      y.value = "There is no move to undo.";
      return;
    }
    const v = t.value.length % 2 === 0, u = f.value === "ai" && v && t.value.length >= 2 ? 2 : 1, k = t.value.slice(0, Math.max(0, t.value.length - u)), q = Array(Z).fill(O);
    for (let C = 0; C < k.length; C += 1)
      q[k[C]] = C % 2 === 0 ? S : N;
    const x = r.value;
    x === S || x === N ? c.value = x === S ? { ...c.value, black: Math.max(0, c.value.black - 1) } : { ...c.value, white: Math.max(0, c.value.white - 1) } : x === 3 && (c.value = { ...c.value, draws: Math.max(0, c.value.draws - 1) }), e.value = q, t.value = k, r.value = 0, o.value = [], a.value = -1, n.value = k.length % 2 === 0 ? S : N, y.value = `Undid ${u === 2 ? "the last round" : "the last move"}. ${ee(n.value)} to move.`;
  }
  function ve() {
    if (r.value || e.value.every((z) => z !== O) || f.value === "ai" && n.value !== S) return;
    const v = f.value === "ai" ? S : n.value, u = Ne(e.value), k = xe(e.value, v, u), q = xe(e.value, $e(v), u), x = He(e.value, v, u), C = k >= 0 ? k : q >= 0 ? q : x[0]?.index ?? -1;
    C < 0 || (a.value = C, y.value = `Hint: ${ee(v)} can play ${Te(C)}.`);
  }
  async function $() {
    try {
      const u = (await j.App.getHostInfo())?.viewport, k = typeof u?.width == "number" && u.width > 0 ? u.width : 1150, q = typeof u?.height == "number" && u.height > 0 ? u.height : 760, x = Math.max(120, k - 330), C = Math.max(180, q - 16), z = Math.max(0.24, Math.min(1.08, Math.min(x / J, C / J)));
      _.scale = z, _.offsetX = 12 + Math.max(0, (x - J * z) / 2), _.offsetY = 8 + Math.max(0, (C - J * z) / 2);
    } catch {
      _.scale = 0.9, _.offsetX = 20, _.offsetY = 8;
    }
    I.value += 1;
  }
  function K(v) {
    return {
      x: M + v % w * D,
      y: M + Math.floor(v / w) * D
    };
  }
  function me(v) {
    const u = v;
    if (!u || typeof u.x != "number" || typeof u.y != "number") return -1;
    const k = _.scale || 1, q = u.x / k, x = u.y / k, C = Math.round((q - M) / D), z = Math.round((x - M) / D);
    if (!he(z, C)) return -1;
    const be = M + C * D, Se = M + z * D;
    return Math.hypot(q - be, x - Se) <= D * 0.48 ? z * w + C : -1;
  }
  function X(v, u, k = "outline", q = v) {
    return g.button({
      label: q,
      variant: k,
      onPress: u,
      children: [
        g.row({ paddingHorizontal: 11, paddingVertical: 7, main: "center", cross: "center" }, [
          g.text({ content: v, size: 12, weight: k === "primary" ? 700 : 550 })
        ])
      ]
    });
  }
  function se(v, u) {
    return g.row({ main: "space-between", cross: "center" }, [
      g.text({ content: v, size: 12, color: ce }),
      g.text({ content: u, size: 12, weight: 650, color: Ie })
    ]);
  }
  await j.UI.popup({ key: "main", title: "Gomoku", width: 1, height: 1, chrome: "frameless" }, () => {
    I.value;
    const v = _.scale, u = (m) => m * v, k = (m) => Math.max(1, Math.round(u(m))), q = (m) => {
      const P = K(m);
      return { x: u(P.x), y: u(P.y) };
    }, x = [
      g.positioned({
        key: "board-surface",
        x: 0,
        y: 0,
        child: g.column({ width: k(J), height: k(J), background: Ht, borderColor: Vt, borderWidth: k(2), cornerRadius: k(14), shadow: !0 }, [])
      })
    ], C = [];
    for (let m = 0; m < w; m += 1) {
      const P = M + m * D;
      C.push({ type: "move", x: u(M), y: u(P) }, { type: "line", x: u(M + We), y: u(P) }), C.push({ type: "move", x: u(P), y: u(M) }, { type: "line", x: u(P), y: u(M + We) });
    }
    x.push(g.path({ key: "grid", x: 0, y: 0, commands: C, stroke: ot, strokeWidth: Math.max(1, v) }));
    for (const m of [3, 7, 11])
      for (const P of [3, 7, 11]) {
        const U = u(M + P * D), Q = u(M + m * D);
        x.push(g.positioned({
          key: `hoshi-${m}-${P}`,
          x: U - u(3),
          y: Q - u(3),
          child: g.circle({ diameter: k(6), fill: ot })
        }));
      }
    const z = new Set(o.value);
    for (let m = 0; m < Z; m += 1) {
      const P = e.value[m];
      if (P === O) continue;
      const U = q(m), Q = t.value.length > 0 && t.value[t.value.length - 1] === m, Fe = z.has(m);
      x.push(g.positioned({
        key: `stone-${m}`,
        x: U.x - u(14),
        y: U.y - u(14),
        child: g.circle({
          diameter: k(28),
          fill: P === S ? "#111827" : "#f8fafc",
          stroke: Fe ? it : Q ? _e : P === S ? "#020617" : "#64748b",
          strokeWidth: Math.max(1, u(Fe || Q ? 3 : 1))
        })
      }));
    }
    if (a.value >= 0 && e.value[a.value] === O && !r.value) {
      const m = q(a.value);
      x.push(g.positioned({
        key: "hint-ring",
        x: m.x - u(16),
        y: m.y - u(16),
        child: g.circle({
          diameter: k(32),
          fill: "#38bdf822",
          stroke: _e,
          strokeWidth: Math.max(1, u(3))
        })
      }));
    }
    if (s.value >= 0 && e.value[s.value] === O && !r.value) {
      const m = q(s.value);
      x.push(g.positioned({
        key: "hover-preview",
        x: m.x - u(13),
        y: m.y - u(13),
        child: g.circle({
          diameter: k(26),
          fill: n.value === S ? "#11182755" : "#f8fafc66",
          stroke: _e,
          strokeWidth: Math.max(1, u(2))
        })
      }));
    }
    if (o.value.length >= 5) {
      const m = q(o.value[0]), P = q(o.value[o.value.length - 1]);
      x.push(g.path({
        key: "win-line",
        x: 0,
        y: 0,
        commands: [{ type: "move", x: m.x, y: m.y }, { type: "line", x: P.x, y: P.y }],
        stroke: it,
        strokeWidth: Math.max(1, u(5))
      }));
    }
    const be = t.value.slice(-6).reverse().map((m, P) => {
      const U = t.value.length - P, Q = U % 2 === 1 ? S : N;
      return g.row({ gap: 8, main: "space-between" }, [
        g.text({ content: `${U}. ${ee(Q)}`, size: 12, color: Ie }),
        g.text({ content: Te(m), size: 12, weight: 650, color: ce, mono: !0 })
      ]);
    }), Se = g.column({ gap: 13, padding: 18, width: 272, background: $t, borderColor: Nt, borderWidth: 1, cornerRadius: 18, shadow: !0 }, [
      g.row({ main: "space-between", cross: "center" }, [
        g.column({ gap: 3 }, [
          g.text({ content: "Gomoku", size: 22, weight: 750, color: Ie }),
          g.text({ content: f.value === "ai" ? "VS COMPUTER" : "TWO PLAYERS", size: 10, weight: 750, color: _e })
        ]),
        X("Close", () => void j.UI.setPopupVisible("main", !1), "ghost", "Close Gomoku")
      ]),
      g.text({ content: y.value, size: 13, color: r.value ? "#fda4af" : Ie, lineHeight: 19 }),
      g.column({ gap: 7 }, [
        se("Turn", r.value ? "Finished" : ee(n.value)),
        se("Moves", String(t.value.length)),
        se("Last move", t.value.length ? Te(t.value[t.value.length - 1]) : "—"),
        se("Computer", f.value === "ai" ? p.value[0].toUpperCase() + p.value.slice(1) : "Off"),
        se("Score B–W", `${c.value.black}–${c.value.white}${c.value.draws ? ` · ${c.value.draws}D` : ""}`)
      ]),
      g.row({ gap: 8, flexWrap: !0 }, [
        X("New game", () => W(), "primary"),
        X("Undo", F, "outline"),
        X("Hint", ve, "outline"),
        X(f.value === "ai" ? "Two players" : "Vs computer", () => W(f.value === "ai" ? "local" : "ai"), "outline", "Switch game mode"),
        X(`AI ${p.value}`, () => {
          p.value = p.value === "easy" ? "normal" : p.value === "normal" ? "hard" : "easy", y.value = `Computer difficulty set to ${p.value}.`;
        }, "outline", "Switch computer difficulty")
      ]),
      g.column({ gap: 7 }, [
        g.text({ content: "LATEST MOVES", size: 10, weight: 750, color: ce }),
        ...be.length ? be : [g.text({ content: "No stones yet.", size: 12, color: ce })]
      ]),
      g.text({ content: "Five in a row wins. Click an empty intersection.", size: 11, color: ce, lineHeight: 16 })
    ]);
    return g.overlay([
      g.canvas({
        children: x,
        background: "#121416",
        offsetX: _.offsetX,
        offsetY: _.offsetY,
        scale: 1,
        onPointer: (m) => {
          const P = m, U = me(m);
          P?.type === "move" ? s.value !== U && (s.value = U) : P?.type === "up" && U >= 0 && je(U);
        }
      }),
      g.align({ alignment: "top-trailing", child: g.column({ padding: 18 }, [Se]) })
    ]);
  });
  async function Ze() {
    await $(), await j.UI.setPopupVisible("main", !0);
  }
  await j.App.registerToolbarItem(
    { key: "gomoku-game", label: "Open Gomoku", icon: "grid-3x3" },
    Ze
  ), await j.App.registerCommandPalette(
    { key: "gomoku-game-open", label: "Gomoku: open game" },
    Ze
  );
});
export {
  Zt as run
};
