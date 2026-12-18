const Ve = [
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
const qt = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function o(e) {
  throw new B(e);
}
function j(e) {
  let t = 0;
  for (const r of e) {
    const n = r.codePointAt(0);
    n >= 55296 && n <= 57343 && o("Invalid_request"), t += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return t;
}
function d(e) {
  let t = 0, r = 0;
  const n = /* @__PURE__ */ new Set();
  function s(a) {
    const f = j(a);
    return r += f, (f > 32768 || r > 65536) && o("Resource_limit"), a;
  }
  function i(a, f) {
    if ((++t > 4096 || f > 16 || (r += 16) > 65536) && o("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return s(a);
    if (typeof a == "number")
      return Number.isFinite(a) || o("Invalid_request"), a;
    (typeof a != "object" || n.has(a)) && o("Invalid_request");
    const b = Array.isArray(a), k = Object.getPrototypeOf(a);
    (b ? k !== Array.prototype : k !== Object.prototype && k !== null) && o("Invalid_request"), n.add(a);
    try {
      const _ = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(_).some((H) => typeof H != "string") && o("Invalid_request"), b)
        return a.length > 4096 && o("Resource_limit"), Object.keys(_).length !== a.length + 1 && o("Invalid_request"), Array.from({ length: a.length }, (H, U) => {
          const te = _[String(U)];
          return (!te || !("value" in te)) && o("Invalid_request"), i(te.value, f + 1);
        });
      const R = /* @__PURE__ */ Object.create(null);
      for (const H of Object.keys(_)) {
        const U = _[H];
        "value" in U || o("Invalid_request"), U.value !== void 0 && (R[s(H)] = i(U.value, f + 1));
      }
      return R;
    } finally {
      n.delete(a);
    }
  }
  return i(e, 0);
}
function u(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && o("Invalid_request"), e;
  if (typeof e == "string")
    return d(e), e.length || o("Invalid_request"), e;
  const t = d(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && o("Invalid_request"), { uuid: t.uuid };
}
function Le(e) {
  if (e === void 0) return !1;
  const t = d(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function At(e) {
  typeof e != "string" && o("Invalid_request"), d(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || o("Invalid_request"), t;
}
function S(e) {
  return new Proxy(Object.freeze(e), {
    get(t, r, n) {
      if (r !== "then")
        return typeof r == "string" && !Object.prototype.hasOwnProperty.call(t, r) && o("Unsupported"), Reflect.get(t, r, n);
    }
  });
}
function ct(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function me(e) {
  const t = d(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema"].includes(r) && o("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && o("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(r) || typeof n != "boolean") && o("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && o("Invalid_request"), t;
}
function se(e, t = !1) {
  const r = d(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && o("Resource_limit");
  for (const [s, i] of n)
    ne(s), i === null ? t || o("Invalid_request") : typeof i != "string" && typeof i != "number" && typeof i != "boolean" && o("Unsupported");
  return Object.fromEntries(n);
}
function xt(e) {
  const t = d(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && o("Invalid_request"), r === "keepUUID" && n && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function Pt(e) {
  const t = d(e);
  let r = 0, n = 0;
  const s = (i) => {
    ++r > 32 && o("Resource_limit"), (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
    for (const f of Object.keys(i))
      (f === "uuid" || f === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(f) || o("Invalid_request");
    typeof i.content != "string" && o("Invalid_request");
    const a = se(
      "properties" in i ? i.properties : {}
    );
    return n += Object.keys(a).length, n > 32 && o("Resource_limit"), "children" in i && !Array.isArray(i.children) && o("Invalid_request"), {
      content: z(i.content),
      properties: a,
      children: Array.isArray(i.children) ? i.children.map(s) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(s);
}
function Ke(e) {
  const t = d(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && o("Invalid_request"), se("properties" in t ? t.properties : {});
}
function ne(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && o("Invalid_request"), j(e) > 64 && o("Resource_limit"), e;
}
function z(e) {
  return typeof e != "string" && o("Invalid_request"), d(e);
}
function jt(e, t, r = !1) {
  if (e === void 0) return;
  const n = d(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  for (const [s, i] of Object.entries(n))
    t.includes(s) || o("Invalid_request"), r && typeof i != "boolean" && o("Invalid_request"), (!r || i !== !1) && o("Unsupported");
}
function St(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > Ve.length || t.some((r) => !Ve.includes(r)) || new Set(t).size !== t.length) && o("Invalid_request"), S({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let Z = null, J = null, xe = !1, Y = !1;
const Q = /* @__PURE__ */ new Set(), Pe = [], ae = [];
let je = 0;
function Re(e) {
  return Q.add(e), Promise.prototype.then.call(
    e,
    () => Q.delete(e),
    () => Q.delete(e)
  ), e;
}
class Ct extends Promise {
  then(t, r) {
    return Re(super.then(t, r));
  }
}
function c(e) {
  if (!Z) return Promise.reject(new B("Invalid_request"));
  const t = e(Z).catch((r) => {
    throw typeof r == "string" && qt.has(r) ? new B(r) : r;
  });
  return Re(t);
}
function Ot(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new B("Unsupported")) : xe ? e === void 0 ? Promise.resolve() : Promise.reject(new B("Unsupported")) : new Ct(
    (t, r) => Pe.push({ callback: e, resolve: t, reject: r })
  );
}
const Tt = 32, Bt = 8192, Et = 2048;
let X = 0;
function Rt(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(d(e));
  } catch (t) {
    if (t instanceof B) return `<${t.code}>`;
    throw t;
  }
}
function Ut(e, t) {
  let r = 0, n = "";
  for (const s of e) {
    const i = s.codePointAt(0);
    if (i >= 55296 && i <= 57343) continue;
    const a = i < 128 ? 1 : i < 2048 ? 2 : i < 65536 ? 3 : 4;
    if (r + a > t) break;
    n += s, r += a;
  }
  return n;
}
function L(e, t) {
  if (ae.length >= Tt) {
    X++;
    return;
  }
  const r = Ut(
    t.map(Rt).join(" "),
    Et
  ), n = j(r);
  if (je + n > Bt) {
    X++;
    return;
  }
  je += n, ae.push({ level: e, text: r });
}
function Ge(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const r = d({ query: e, inputs: t });
  return c(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function zt(e) {
  const t = d(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const r of Object.keys(t)) r !== "text" && o("Unsupported");
  return c((r) => r.querySimple(t));
}
const Ue = /* @__PURE__ */ new Map(), pe = /* @__PURE__ */ new Map(), ge = /* @__PURE__ */ new Map();
function Mt(e) {
  let t = "";
  for (const r of e) t += `${r.length}:${r}`;
  return t;
}
function Dt(e) {
  return c(
    (t) => t.allocateCallback(
      (r, n) => ue(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function Wt(e, t, r) {
  const n = Mt(e);
  r.set(n, t);
  let s = pe.get(n);
  return s || (s = Dt((i) => {
    const a = Ue.get(n);
    if (a) return a(i);
  }), pe.set(n, s)), s;
}
function lt(e) {
  Ue.delete(e);
  const t = pe.get(e);
  return t ? (pe.delete(e), t) : null;
}
function ut(e) {
  e.length !== 0 && Promise.all(e).then((t) => c((r) => r.releaseCallbacks(t))).catch(
    (t) => L("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function Ht(e, t) {
  const r = ge.get(e), n = [];
  for (const s of t.keys())
    if (!r || !r.has(s)) {
      const i = lt(s);
      i && n.push(i);
    }
  ut(n);
}
function Nt(e, t) {
  const r = [];
  for (const n of [...ge.get(e) ?? []])
    if (!t.has(n)) {
      const s = lt(n);
      s && r.push(s);
    }
  for (const [n, s] of t) Ue.set(n, s);
  t.size === 0 ? ge.delete(e) : ge.set(e, new Set(t.keys())), ut(r);
}
async function he(e, t, r, n) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && ce.has(e))
    return await he(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await Wt(r, e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return j(e) > 65536 && o("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || o("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && o("Resource_limit");
    const s = [];
    for (let i = 0; i < e.length; i++)
      s.push(await he(e[i], t + 1, [...r, String(i)], n));
    return s;
  }
  if (typeof e == "object") {
    const s = Object.getPrototypeOf(e);
    s !== Object.prototype && s !== null && o("Invalid_request");
    const i = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e)) {
      j(a) > 128 && o("Resource_limit");
      const f = e[a];
      f !== void 0 && (i[a] = await he(f, t + 1, [...r, a], n));
    }
    return i;
  }
  o("Invalid_request");
}
const ze = /* @__PURE__ */ new Map();
let Se = !1, Ce = !1, Oe = !1;
function ft() {
  if (ze.size !== 0) {
    if (!Z) {
      Oe = !0;
      return;
    }
    Ce = !0, !Se && (Se = !0, Re(Promise.resolve().then($t)));
  }
}
async function Me(e, t) {
  const r = /* @__PURE__ */ new Map();
  try {
    const n = await he(await t(), 0, [e], r);
    await c((s) => s.setUiTree(e, n)), Nt(e, r);
  } catch (n) {
    throw Ht(e, r), n;
  }
}
async function $t() {
  for (; Ce; ) {
    Ce = !1;
    for (const [e, t] of ze)
      try {
        await Me(e, t);
      } catch (r) {
        L("error", [r instanceof Error ? r : String(r)]);
      }
  }
  Se = !1;
}
const ce = /* @__PURE__ */ new WeakSet();
function Ft(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, ft());
    }
  };
  return ce.add(r), r;
}
function ve(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), j(e) > 64 && o("Resource_limit"), e;
}
function h(e, t) {
  for (const r of Object.keys(e))
    t.includes(r) || o("Invalid_request");
}
function y(e, t) {
  return Object.freeze({ type: e, ...t });
}
const l = S({
  text(e) {
    return typeof e == "string" ? y("text", { content: e }) : (h(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), y("text", e));
  },
  button(e) {
    return h(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && o("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && o("Invalid_request"), y("button", e);
  },
  input(e) {
    return h(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && o("Invalid_request"), y("text-input", e);
  },
  checkbox(e) {
    return h(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && o("Invalid_request"), y("checkbox", e);
  },
  link(e) {
    return h(e, ["label", "url"]), y("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? y("column", { children: e }) : (h(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), y("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? y("row", { children: e }) : (h(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !ce.has(e.flexWrap) && o("Invalid_request"), y("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return y("grid", { columns: 1, children: e });
    h(e, ["columns", "gap", "padding", "children"]);
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && ce.has(r)) && o("Invalid_request"), y("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return h(e, ["diameter", "fill", "stroke", "strokeWidth"]), y("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return h(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && o("Invalid_request"), y("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? y("overlay", { children: e }) : (h(e, ["alignment", "children"]), y("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return h(e, ["alignment", "child"]), y("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return h(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && o("Invalid_request"), y("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && ce.has(t)) && o("Invalid_request"), y("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
  },
  divider() {
    return y("divider", {});
  },
  spacer(e) {
    return y("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return y("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? y("canvas", { children: e }) : (h(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && o("Invalid_request"), y("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return h(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && o("Invalid_request"), Object.freeze({ type: "node", ...e });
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
    return h(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), y("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return h(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && o("Invalid_request"), y("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return h(e, ["tex", "display", "color", "fontSize"]), y("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? y("rich-text", { runs: e }) : (h(e, ["runs"]), y("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return h(e, ["key", "group", "child"]), y("drop-target", e);
  },
  dragSource(e) {
    h(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && o("Invalid_request");
    return y("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return h(e, ["uuid", "editable"]), y("block", e);
  }
});
function fe(e, t, r) {
  if (!Y) return Promise.reject(new B("Unsupported"));
  typeof r != "function" && o("Invalid_request");
  const n = d(t);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && o("Invalid_request"), e === "shortcut" && typeof n.binding != "string" && o("Invalid_request");
  const s = {
    kind: e,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (s.icon = n.icon), typeof n.text == "string" && n.text.length > 0 && n.text.length <= 8 && (s.text = n.text), n.flip === !0 && (s.flip = !0), typeof n.binding == "string" && (s.binding = n.binding), c(
    (i) => i.registerChrome(
      d(s),
      (a, f) => ue(a, async () => (await r(f), []))
    )
  );
}
function Xe(e) {
  const t = d(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t.kind, n = Object.keys(t);
  if (r === "page") {
    const s = t.title, i = t.uuid;
    if (typeof s == "string" && s.length > 0 && n.length === 2)
      return { kind: r, title: s };
    if (typeof i == "string" && n.length === 2) return { kind: r, uuid: i };
    o("Invalid_request");
  }
  if (r === "block") {
    const s = t.uuid;
    if (typeof s == "string" && n.length === 2) return { kind: r, uuid: s };
    o("Invalid_request");
  }
  if (r === "journal") {
    const s = t.date;
    if (typeof s == "string" && n.length === 2 && /^\d{4}-\d{2}-\d{2}$/.test(s))
      return { kind: r, date: s };
    o("Invalid_request");
  }
  o("Invalid_request");
}
const oe = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, Ze = {
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function M(e, t) {
  return typeof t != "function" && o("Invalid_request"), oe[e].push(t), Ze[e] ? Promise.resolve() : c(
    (r) => r.subscribeEvent(
      e,
      (n, s) => ue(n, async () => {
        const i = d(s);
        for (const a of oe[e]) await a(i);
        return [];
      })
    )
  ).then(
    () => {
      Ze[e] = !0;
    },
    (r) => {
      const n = oe[e].indexOf(t);
      throw n >= 0 && oe[e].splice(n, 1), r;
    }
  );
}
const Vt = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], Lt = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function Ye(e) {
  const t = d(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t;
  for (const f of Object.keys(r))
    ["url", "method", "headers", "body"].includes(f) || o("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && o("Invalid_request"), j(r.url) > 2048 && o("Resource_limit");
  const s = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  Vt.includes(s) || o("Invalid_request");
  const i = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && o("Invalid_request");
    const f = Object.entries(r.headers);
    f.length > 32 && o("Resource_limit");
    const b = /* @__PURE__ */ new Set();
    for (const [k, _] of f) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(k) || j(k) > 64 || typeof _ != "string" || /[\u0000-\u001f\u007f]/.test(_)) && o("Invalid_request"), j(_) > 2048 && o("Resource_limit");
      const R = k.toLowerCase();
      (Lt.has(R) || b.has(R)) && o("Invalid_request"), b.add(R), i[k] = _;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && o("Invalid_request"), j(r.body) > 24 * 1024 && o("Resource_limit"));
  const a = { url: r.url, method: s, headers: i };
  return typeof r.body == "string" && (a.body = r.body), d(a);
}
function Kt(e) {
  const t = d(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && o("Invalid_request"), S({
    status: r.status,
    headers: ct(r.headers),
    body: r.body
  });
}
const le = /* @__PURE__ */ new Map();
let re = null;
function Gt(e) {
  if (e === void 0) return {};
  (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request");
  const t = e, r = {};
  for (const n of Object.keys(t)) {
    ["onResponse", "onChunk", "onDone", "onError"].includes(n) || o("Invalid_request");
    const s = t[n];
    typeof s != "function" && o("Invalid_request"), n === "onResponse" ? r.onResponse = s : n === "onChunk" ? r.onChunk = s : n === "onDone" ? r.onDone = s : r.onError = s;
  }
  return r;
}
async function Xt(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = le.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: ct(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (le.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (le.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function Zt() {
  if (!re) {
    const e = M(
      "network",
      (t) => Xt(t)
    );
    re = e, e.catch(() => {
      re === e && (re = null);
    });
  }
  return re;
}
function Yt(e, t) {
  const r = d(t), n = ["key", "title", "width", "height", "chrome"];
  (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((i) => !n.includes(i)) || typeof r.key != "string" || typeof r.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.title.length || r.width !== void 0 && (typeof r.width != "number" || r.width <= 0 || r.width > 1) || r.height !== void 0 && (typeof r.height != "number" || r.height <= 0 || r.height > 1) || r.chrome !== void 0 && r.chrome !== "framed" && r.chrome !== "frameless") && o("Invalid_request"), (j(r.key) > 64 || j(r.title) > 128) && o("Resource_limit");
  const s = { key: r.key, title: r.title, kind: e };
  return typeof r.width == "number" && (s.width = r.width), typeof r.height == "number" && (s.height = r.height), typeof r.chrome == "string" && (s.chrome = r.chrome), s;
}
async function we(e, t, r) {
  r !== void 0 && typeof r != "function" && o("Invalid_request");
  const n = Yt(e, t), s = n.key;
  await c((i) => i.registerSurface(n)), r !== void 0 && (await Me(s, r), ze.set(s, r));
}
function v(e, ...t) {
  const r = d([e, ...t]);
  return c((n) => n.graphSchema(r));
}
const de = /* @__PURE__ */ new Set();
function Qe(e) {
  typeof e != "function" && o("Invalid_request"), (!J?.grantedCapabilities.includes("graph_read") || !J.grantedCapabilities.includes("db_query")) && o("Permission_denied"), oe.db.length || M("db", async (r) => {
    for (const n of [...de])
      de.has(n) && await n(r);
  });
  const t = (r) => e(r);
  return de.add(t), () => {
    de.delete(t);
  };
}
const x = S({
  ready: Ot,
  get baseInfo() {
    return J || o("Invalid_request"), J;
  },
  Editor: S({
    getAllTags: () => v("getAllTags"),
    getAllProperties: () => v("getAllProperties"),
    getTagsByName: (e) => v("getTagsByName", e),
    getTag: (e) => v("getTag", u(e)),
    getTagObjects: (e) => v("getTagObjects", u(e)),
    getProperty: (e) => v("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: r, ...n } = t;
      if (r === void 0)
        return v("createTag", e, n);
      const s = d(r);
      Array.isArray(s) || o("Invalid_request"), s.length > 32 && o("Resource_limit");
      for (const i of s)
        (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request"), ne(i.name);
      return v("createTagWithProperties", e, n, s);
    },
    upsertProperty(e, t = {}, r = {}) {
      return v("upsertProperty", e, t, r);
    },
    removeProperty: (e) => v("removeProperty", e),
    addBlockTag(e, t) {
      return v("addBlockTag", u(e), u(t));
    },
    removeBlockTag(e, t) {
      return v("removeBlockTag", u(e), u(t));
    },
    addTagProperty(e, t) {
      return v("addTagProperty", u(e), u(t));
    },
    removeTagProperty(e, t) {
      return v("removeTagProperty", u(e), u(t));
    },
    addTagExtends(e, t) {
      return v("addTagExtends", u(e), u(t));
    },
    removeTagExtends(e, t) {
      return v("removeTagExtends", u(e), u(t));
    },
    setPropertyNodeTags(e, t) {
      return v("setPropertyNodeTags", u(e), t);
    },
    addPropertyValueChoices(e, t) {
      return v("addPropertyValueChoices", u(e), t.map(u));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return M("macro-render", e);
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
      const n = u(e), s = Pt(t), i = xt(r);
      return c((a) => a.insertBatchBlock(n, s, i));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = u(e), s = z(t), i = Ke(r);
      return c(
        (a) => a.insertPageBlock(n, s, "prepend", i)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = u(e), s = z(t), i = Ke(r);
      return c(
        (a) => a.insertPageBlock(n, s, "append", i)
      );
    },
    patchBlockProperties(e, t) {
      const r = u(e), n = se(t, !0);
      return c((s) => s.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = u(e), n = se(t);
      return c((s) => s.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = u(e), s = z(t), i = d(r);
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      const { properties: a = {}, ...f } = i, b = se(a), k = me(f);
      return c(
        (_) => _.createBlockWithProperties(n, s, k, b)
      );
    },
    getCurrentPageBlocksTree() {
      return c((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return c((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = u(e), n = At(t);
      return c((s) => s.getBlockProperty(r, n));
    },
    getPageProperties(e) {
      const t = u(e);
      return c((r) => r.getPageProperties(t));
    },
    getTodayPage() {
      return c((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && o("Unsupported"), c((t) => t.getAllPages());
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
      const n = u(e), s = u(t), i = d(r);
      return (!i || typeof i != "object" || Array.isArray(i) || Object.entries(i).some(
        ([a, f]) => !["before", "children"].includes(a) || typeof f != "boolean"
      ) || i.before && i.children) && o("Invalid_request"), c((a) => a.moveBlock(n, s, i));
    },
    createPage(e, t, r = {}) {
      const n = z(e), s = d(r);
      if (n.trim() || o("Invalid_request"), t !== void 0) {
        const i = d(t);
        (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request"), Object.keys(i).length && o("Unsupported");
      }
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      for (const [i, a] of Object.entries(s))
        i === "customUUID" ? (typeof a != "string" && o("Invalid_request"), me({ customUUID: a })) : i === "redirect" ? a !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(i) ? o("Unsupported") : o("Invalid_request");
      return c((i) => i.createPage(n, s));
    },
    renamePage(e, t) {
      const r = u(e), n = z(t);
      return n.trim() || o("Invalid_request"), c((s) => s.renamePage(r, n));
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
      const r = Le(t), n = u(e);
      return c(
        (s) => r ? s.getBlockTree(n) : s.getBlock(n)
      );
    },
    getPage(e, t) {
      Le(t) && o("Unsupported");
      const r = u(e);
      return c((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = u(e);
      return c((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = u(e), s = z(t), i = me(r);
      return c((a) => a.insertBlock(n, s, i));
    },
    updateBlock(e, t, r = {}) {
      const n = u(e), s = z(t), i = d(r);
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const f of Object.keys(i))
        f === "schema" && o("Unsupported"), f !== "properties" && o("Invalid_request");
      const a = "properties" in i ? i.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && o("Invalid_request"), Object.keys(a).length > 32 && o("Resource_limit");
      for (const [f, b] of Object.entries(a))
        ne(f), b !== null && !["string", "number", "boolean"].includes(typeof b) && o("Unsupported");
      return c(
        (f) => f.updateBlock(
          n,
          s,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const s = u(e), i = ne(t), a = d(r);
      if (a === null && o("Invalid_request"), Array.isArray(a) || n?.reset || n?.entityId) {
        const f = d(n ?? {});
        for (const [b, k] of Object.entries(f))
          (!["reset", "entityId"].includes(b) || typeof k != "boolean") && o("Invalid_request");
        return v(
          "assignProperty",
          s,
          i,
          Array.isArray(a) ? a : [a],
          f.reset ?? !1,
          f.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && o("Unsupported"), jt(n, ["reset", "entityId"], !0), c((f) => f.upsertBlockProperty(s, i, a));
    },
    removeBlockProperty(e, t) {
      const r = u(e), n = ne(t);
      return c((s) => s.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = u(e);
      return c((r) => r.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return fe("block-context-menu", e, t);
    }
  }),
  DB: S({
    onChanged: Qe,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), Qe(({ blocks: r, txData: n, txMeta: s }) => {
        const i = r.find((a) => a.uuid === e);
        if (i) return t(i, n, s);
      });
    },
    q: Ge,
    datascriptQuery: Ge,
    querySimple: zt
  }),
  state: Ft,
  ui: l,
  useSettingsSchema(e) {
    if (!Y) return Promise.reject(new B("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((r) => {
      const n = d(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && o("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && o("Invalid_request"), n;
    });
    return c((r) => r.useSettingsSchema(t));
  },
  Settings: S({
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
      const r = d(t);
      return typeof r != "boolean" && typeof r != "number" && typeof r != "string" && o("Unsupported"), c((n) => n.updateSetting(e, r));
    }
  }),
  Network: S({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = Ye(e);
      return Kt(await c((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = Ye(e), n = Gt(t);
      await Zt();
      const s = d(await c((a) => a.networkFetchStream(r)));
      (!s || typeof s != "object" || Array.isArray(s) || typeof s.streamId != "number" || !Number.isInteger(
        s.streamId
      )) && o("Invalid_request");
      const i = s.streamId;
      return le.set(i, n), S({
        streamId: i,
        async cancel() {
          le.delete(i), await c((a) => a.networkCancelStream(i));
        }
      });
    }
  }),
  UI: S({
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
      const s = await c((a) => a.showToast(e, n)), i = d(s);
      return typeof i.key == "string" ? i.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return we("panel", e, t);
    },
    async setTree(e, t) {
      const r = ve(e);
      await Me(r, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && o("Invalid_request"), we("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && o("Invalid_request"), we("popup", e, t);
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
      const r = ve(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await c((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = ve(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await c((n) => n.exportSurfaceSvg(r, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return M("key", e);
    }
  }),
  App: S({
    navigate(e) {
      return c((t) => t.navigate(Xe(e)));
    },
    openInSidebar(e) {
      return c((t) => t.openInSidebar(Xe(e)));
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
      return fe("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return fe("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return fe("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return M("settings", e);
    },
    onThemeModeChanged(e) {
      return M("theme", e);
    },
    onGraphChanged(e) {
      return M("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return M("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = d(await c((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    }
  }),
  Commands: S({
    registerEditorCommand(e, t) {
      if (!Y) return Promise.reject(new B("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const r = d(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((s) => {
        const i = s.codePointAt(0);
        return i < 32 || i >= 127 && i <= 159;
      })) && o("Invalid_request"), (j(r.key) > 64 || j(r.label) > 128) && o("Resource_limit");
      const n = { key: r.key, label: r.label };
      return c(
        (s) => s.registerEditorCommand(
          n,
          (i) => ue(i, async () => {
            const a = await t();
            return d(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: x });
Object.defineProperty(globalThis, "console", {
  value: S({
    log: (...e) => L("info", e),
    info: (...e) => L("info", e),
    warn: (...e) => L("warn", e),
    error: (...e) => L("error", e),
    debug: (...e) => L("debug", e)
  })
});
async function dt() {
  for (; ; ) {
    for (; Q.size; ) await Promise.allSettled([...Q]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), Q.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function ue(e, t) {
  Z && o("Invalid_request"), Z = e;
  try {
    const r = await t();
    return Oe && (Oe = !1, ft()), await dt(), r;
  } finally {
    try {
      for (; ae.length; ) {
        const r = ae.shift();
        await c((n) => n.log(r.level, r.text));
      }
      if (X) {
        const r = X;
        X = 0, await c(
          (n) => n.log("warn", `${r} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      ae.length = 0, je = 0, X = 0, Z = null;
    }
  }
}
async function lr(e) {
  if (Y && o("Invalid_request"), xe) return [];
  Y = !0;
  try {
    return await ue(e, async () => {
      J = St(await c((r) => r.getPluginInfo())), xe = !0;
      const t = [];
      for (const r of Pe.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const n = r.callback?.(J);
            return r.resolve(), n;
          }).then(
            () => r.resolve(),
            (n) => {
              throw r.reject(n), n;
            }
          )
        );
      return await Promise.all(t), await dt(), [];
    });
  } catch (t) {
    for (const r of Pe.splice(0))
      r.reject(t);
    throw t;
  } finally {
    Y = !1;
  }
}
const P = ["U", "R", "F", "D", "L", "B"], Je = ["", "'", "2"], $ = 34, ie = 4, K = $ * 3 + ie * 2, De = 12, O = K + De, A = 20, Te = A * 2 + K * 4 + De * 3, Be = A * 2 + K * 3 + De * 2, et = "#111c2df2", tt = "#31445f", F = "#e5edf7", V = "#91a4bd", ke = "#38bdf8", Qt = "#172335", Jt = "#0f172a", W = x.state(0), We = x.state(0), E = x.state([]), be = x.state([]), q = x.state("U"), G = x.state("Solved cube. Scramble it or click a face/button to turn."), m = { scale: 1, offsetX: 0, offsetY: 0, panelWidth: 272, compact: !1 };
let ye = null, rt = 0, nt = 0, Ie = 2654435769;
const _e = {
  U: "#f8fafc",
  R: "#dc2626",
  F: "#16a34a",
  D: "#facc15",
  L: "#f97316",
  B: "#2563eb"
}, er = /* @__PURE__ */ new Set(["U", "D"]), tr = { U: 0, R: 1, F: 2, D: 3, L: 4, B: 5 }, yt = [
  { face: "U", x: A + O, y: A },
  { face: "L", x: A, y: A + O },
  { face: "F", x: A + O, y: A + O },
  { face: "R", x: A + O * 2, y: A + O },
  { face: "B", x: A + O * 3, y: A + O },
  { face: "D", x: A + O, y: A + O * 2 }
], gt = {
  U: { normal: [0, 1, 0], right: [1, 0, 0], down: [0, 0, 1] },
  R: { normal: [1, 0, 0], right: [0, 0, -1], down: [0, -1, 0] },
  F: { normal: [0, 0, 1], right: [1, 0, 0], down: [0, -1, 0] },
  D: { normal: [0, -1, 0], right: [1, 0, 0], down: [0, 0, -1] },
  L: { normal: [-1, 0, 0], right: [0, 0, 1], down: [0, -1, 0] },
  B: { normal: [0, 0, -1], right: [-1, 0, 0], down: [0, -1, 0] }
}, ht = (e, t) => e[0] * t[0] + e[1] * t[1] + e[2] * t[2], rr = (e, t) => [
  e[1] * t[2] - e[2] * t[1],
  e[2] * t[0] - e[0] * t[2],
  e[0] * t[1] - e[1] * t[0]
], ot = (e, t) => {
  const r = rr(e, t), n = ht(e, t);
  return [
    -r[0] + e[0] * n,
    -r[1] + e[1] * n,
    -r[2] + e[2] * n
  ];
}, pt = (e, t) => `${e.join(",")}|${t.join(",")}`, Ee = [], bt = /* @__PURE__ */ new Map();
for (const e of P) {
  const t = gt[e];
  for (let r = 0; r < 3; r += 1)
    for (let n = 0; n < 3; n += 1) {
      const s = [0, 0, 0];
      for (let i = 0; i < 3; i += 1)
        s[i] = t.normal[i] + (n - 1) * t.right[i] + (r - 1) * t.down[i];
      bt.set(pt(s, t.normal), Ee.length), Ee.push({ position: s, normal: [...t.normal] });
    }
}
function He() {
  return P.flatMap((e) => Array(9).fill(e));
}
let ee = He();
function nr(e, t) {
  const r = gt[t].normal, n = [...e];
  return Ee.forEach((s, i) => {
    if (ht(s.position, r) !== 1) return;
    const a = ot(r, s.position), f = ot(r, s.normal), b = bt.get(pt(a, f));
    b !== void 0 && (n[b] = e[i]);
  }), n;
}
function Ne(e) {
  const t = e.endsWith("2") ? 2 : e.endsWith("'") ? 3 : 1;
  for (let r = 0; r < t; r += 1) ee = nr(ee, e[0]);
}
function D() {
  return ee.every((e, t) => e === P[Math.floor(t / 9)]);
}
function qe() {
  return Ie = Math.imul(Ie, 1664525) + 1013904223 >>> 0, Ie / 4294967296;
}
function T(e, t) {
  return `${e}${t}`;
}
function or(e) {
  if (e.endsWith("2")) return e;
  const t = e[0];
  return T(t, e.endsWith("'") ? "" : "'");
}
function ir() {
  const e = {};
  for (const t of P) {
    const r = tr[t] * 9;
    e[t] = ee.slice(r, r + 9);
  }
  return e;
}
function mt(e) {
  if (D()) {
    G.value = E.value.length ? `Solved in ${E.value.length} turns. Scramble again or reset.` : "Solved cube. Scramble it or click a face/button to turn.";
    return;
  }
  G.value = e ?? "Keep turning. Click a sticker for a clockwise face turn, or use notation buttons.";
}
function N(e) {
  Ne(e), E.value = [...E.value, e], W.value += 1, mt(`${e} applied. ${D() ? "Solved!" : "Cube is still mixed."}`);
}
function it() {
  const e = E.value, t = e[e.length - 1];
  if (!t) {
    G.value = "Nothing to undo yet.", W.value += 1;
    return;
  }
  Ne(or(t)), E.value = e.slice(0, -1), W.value += 1, mt(`Undid ${t}.`);
}
function st() {
  ee = He(), E.value = [], be.value = [], W.value += 1, G.value = "Solved cube. Scramble it or click a face/button to turn.";
}
function at() {
  ee = He();
  const e = [];
  let t = null;
  for (let r = 0; r < 18; r += 1) {
    let n = P[Math.floor(qe() * P.length)];
    for (; n === t; ) n = P[Math.floor(qe() * P.length)];
    const s = Je[Math.floor(qe() * Je.length)];
    e.push(T(n, s)), t = n;
  }
  for (const r of e) Ne(r);
  E.value = [], be.value = e, W.value += 1, G.value = "Scrambled. Solve it with face clicks or notation buttons.";
}
function sr(e, t) {
  for (const r of yt)
    if (e >= r.x && e < r.x + K && t >= r.y && t < r.y + K) return r;
  return null;
}
function ar(e) {
  const t = e;
  if (!t || typeof t.x != "number" || typeof t.y != "number") return null;
  const r = m.scale || 1;
  return sr(t.x / r, t.y / r)?.face ?? null;
}
function vt(e, t) {
  const r = e < 560 || t < 560, n = r ? 150 : e < 760 ? 200 : 292;
  m.panelWidth = n, m.compact = r;
  const s = Math.max(80, r ? e - 24 : e - n - 54), i = Math.max(140, r ? t - 186 : t - 16), a = Math.max(0.18, Math.min(1.08, Math.min(s / Te, i / Be)));
  m.scale = a, m.offsetX = 12 + Math.max(0, (s - Te * a) / 2), m.offsetY = 8 + Math.max(0, (i - Be * a) / 2), We.value += 1;
}
async function cr() {
  try {
    const t = (await x.App.getHostInfo())?.viewport, r = typeof t?.width == "number" && t.width > 0 ? t.width : 1150, n = typeof t?.height == "number" && t.height > 0 ? t.height : 760;
    vt(r, n);
  } catch {
    m.scale = 0.9, m.offsetX = 20, m.offsetY = 8, We.value += 1;
  }
}
function I(e, t, r = "outline") {
  return l.button({ label: e, variant: r, onPress: t });
}
function Ae(e, t) {
  return l.row({ main: "space-between", cross: "center" }, [
    l.text({ content: e, size: 12, color: V }),
    l.text({ content: t, size: 12, weight: 650, color: F })
  ]);
}
x.ready(async () => {
  async function e() {
    await cr(), await x.UI.setPopupVisible("main", !0);
  }
  await x.App.registerToolbarItem(
    { key: "rubiks-cube-game", label: "Open Rubik's Cube", icon: "grid-3x3" },
    e
  ), await x.App.registerCommandPalette(
    { key: "rubiks-cube-game-open", label: "Rubik's Cube: open game" },
    e
  ), await x.UI.popup({ key: "main", title: "Rubik's Cube", width: 1, height: 1, chrome: "frameless" }, () => {
    W.value, We.value;
    const t = m.scale, r = (g) => g * t, n = (g) => Math.max(1, Math.round(r(g))), s = ir(), i = E.value, a = i.length ? i[i.length - 1] : null, f = a ? a[0] : null, b = [
      l.positioned({
        key: "viewport-probe",
        x: 0,
        y: 0,
        measure: !0,
        child: l.column({ widthViewport: 1, heightViewport: 1 }, [])
      }),
      l.positioned({
        key: "net-surface",
        x: 0,
        y: 0,
        child: l.column({ width: n(Te), height: n(Be), background: Qt, borderColor: "#29415f", borderWidth: n(2), cornerRadius: n(14) }, [])
      })
    ];
    for (const g of yt) {
      const p = g.face === f;
      b.push(l.positioned({
        key: `face-shell-${g.face}`,
        x: r(g.x - 3),
        y: r(g.y - 3),
        child: l.column({
          width: n(K + 6),
          height: n(K + 6),
          background: p ? "#0ea5e733" : "#00000000",
          borderColor: p ? ke : "#26374f",
          borderWidth: n(p ? 3 : 1),
          cornerRadius: n(8)
        }, [])
      })), s[g.face].forEach((w, C) => {
        const $e = Math.floor(C / 3), It = C % 3, Fe = w, _t = C === 4;
        b.push(l.positioned({
          key: `sticker-${g.face}-${C}`,
          x: r(g.x + It * ($ + ie)),
          y: r(g.y + $e * ($ + ie)),
          child: l.column({
            width: n($),
            height: n($),
            background: _e[Fe],
            borderColor: Jt,
            borderWidth: n(1),
            cornerRadius: n(5)
          }, [])
        })), _t && b.push(l.positioned({
          key: `center-${g.face}`,
          x: r(g.x + $ + ie + 12),
          y: r(g.y + $ + ie + 9),
          child: l.text({ content: g.face, size: n(12), weight: 800, color: er.has(Fe) ? "#111827" : "#f8fafc" })
        }));
      });
    }
    const k = i.slice(-10), _ = k.length ? k.join(" ") : "No turns yet.", R = be.value.length ? be.value.join(" ") : "No active scramble.", H = [
      l.row({ gap: 6, flexWrap: !0, cross: "center" }, [
        l.text({ content: `Face: ${q.value}`, size: 12, weight: 800, color: _e[q.value] }),
        I("Change", () => {
          const g = P.indexOf(q.value);
          q.value = P[(g + 1) % P.length], W.value += 1;
        }, "outline")
      ]),
      l.row({ gap: 6, flexWrap: !0 }, [
        I("Clockwise", () => N(T(q.value, "")), "primary"),
        I("Inverse", () => N(T(q.value, "'")), "outline"),
        I("Half turn", () => N(T(q.value, "2")), "outline")
      ])
    ], U = I("Close", () => void x.UI.setPopupVisible("main", !1), "outline"), te = l.column({ gap: 8, padding: 10, widthViewport: 1, background: et, borderColor: tt, borderWidth: 1 }, [
      l.row({ main: "space-between", cross: "center" }, [
        l.text({ content: "Rubik's Cube", size: 16, weight: 750, color: F }),
        l.text({ content: D() ? "solved" : "mixed", size: 11, weight: 700, color: D() ? "#34d399" : ke }),
        U
      ]),
      l.text({ content: G.value, size: 12, color: F, lineHeight: 17 }),
      l.row({ gap: 6, flexWrap: !0 }, [
        I("Scramble", at, "primary"),
        I("Undo", it, "outline"),
        I("Reset", st, "outline")
      ]),
      l.row({ gap: 6, flexWrap: !0, cross: "center" }, [
        l.text({ content: `Face: ${q.value}`, size: 12, weight: 800, color: _e[q.value] }),
        I("Change", () => {
          const g = P.indexOf(q.value);
          q.value = P[(g + 1) % P.length], W.value += 1;
        }, "outline"),
        I("Clockwise", () => N(T(q.value, "")), "primary"),
        I("Inverse", () => N(T(q.value, "'")), "outline"),
        I("Half", () => N(T(q.value, "2")), "outline")
      ]),
      l.row({ gap: 10, flexWrap: !0 }, [
        l.text({ content: `Turns ${i.length}`, size: 11, color: V }),
        l.text({ content: `Last ${a ?? "—"}`, size: 11, color: V })
      ])
    ]), wt = l.column({ gap: 11, padding: 16, width: m.panelWidth, background: et, borderColor: tt, borderWidth: 1, cornerRadius: 16 }, [
      l.row({ main: "space-between", cross: "center" }, [
        l.text({ content: "Rubik's Cube", size: 20, weight: 750, color: F }),
        l.text({ content: D() ? "solved" : "mixed", size: 11, weight: 700, color: D() ? "#34d399" : ke }),
        U
      ]),
      l.text({ content: G.value, size: 13, color: D() && i.length ? "#6ee7b7" : F, lineHeight: 19 }),
      l.column({ gap: 7 }, [
        Ae("Turns", String(i.length)),
        Ae("Last turn", a ?? "—"),
        Ae("State", D() ? "Solved" : "Mixed")
      ]),
      l.row({ gap: 8, flexWrap: !0 }, [
        I("Scramble", at, "primary"),
        I("Undo", it, "outline"),
        I("Reset", st, "outline")
      ]),
      l.column({ gap: 7 }, [
        l.text({ content: "Face turns", size: 11, weight: 700, color: V }),
        ...H
      ]),
      ...m.compact ? [] : [
        l.column({ gap: 6 }, [
          l.text({ content: "Scramble", size: 11, weight: 700, color: V }),
          l.text({ content: R, size: 11, color: F, mono: !0, lineHeight: 16 })
        ]),
        l.column({ gap: 6 }, [
          l.text({ content: "Latest turns", size: 11, weight: 700, color: V }),
          l.text({ content: _, size: 11, color: F, mono: !0, lineHeight: 16 })
        ]),
        l.text({ content: "Click any sticker to turn that face clockwise, or select a face and apply clockwise, inverse, or half turns in standard notation.", size: 11, color: V, lineHeight: 16 })
      ]
    ]), kt = m.compact ? te : wt;
    return l.overlay([
      l.canvas({
        children: b,
        background: "#1f2937",
        offsetX: m.offsetX,
        offsetY: m.offsetY,
        scale: 1,
        panEnabled: !0,
        onViewport: (g) => {
          const p = g;
          !p || typeof p.offsetX != "number" || (m.offsetX = p.offsetX, m.offsetY = p.offsetY ?? m.offsetY);
        },
        onMeasure: (g) => {
          const w = g?.measurements?.["viewport-probe"];
          typeof w?.width == "number" && typeof w.height == "number" && w.width > 0 && w.height > 0 && (Math.abs(w.width - rt) > 1 || Math.abs(w.height - nt) > 1) && (rt = w.width, nt = w.height, vt(w.width, w.height));
        },
        onPointer: (g) => {
          const p = g, w = ar(g);
          if (p?.type === "down") {
            ye = w && typeof p.x == "number" && typeof p.y == "number" ? { face: w, x: p.x, y: p.y } : null;
            return;
          }
          if (p?.type === "cancel") {
            ye = null;
            return;
          }
          if (p?.type !== "up") return;
          const C = ye;
          if (ye = null, !C || w !== C.face || typeof p.x != "number" || typeof p.y != "number") return;
          Math.hypot(p.x - C.x, p.y - C.y) <= 8 && N(T(C.face, ""));
        }
      }),
      l.align({ alignment: m.compact ? "bottom" : "top-trailing", child: l.column({ padding: m.compact ? 6 : 18 }, [l.scroll(kt)]) })
    ]);
  });
});
export {
  lr as run
};
