const dt = [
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
const Ht = /* @__PURE__ */ new Set([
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
function L(e) {
  let t = 0;
  for (const n of e) {
    const r = n.codePointAt(0);
    r >= 55296 && r <= 57343 && o("Invalid_request"), t += r < 128 ? 1 : r < 2048 ? 2 : r < 65536 ? 3 : 4;
  }
  return t;
}
function k(e) {
  let t = 0, n = 0;
  const r = /* @__PURE__ */ new Set();
  function i(c) {
    const b = L(c);
    return n += b, (b > 32768 || n > 65536) && o("Resource_limit"), c;
  }
  function s(c, b) {
    if ((++t > 4096 || b > 16 || (n += 16) > 65536) && o("Resource_limit"), c === null) return null;
    if (typeof c == "boolean") return c;
    if (typeof c == "string") return i(c);
    if (typeof c == "number")
      return Number.isFinite(c) || o("Invalid_request"), c;
    (typeof c != "object" || r.has(c)) && o("Invalid_request");
    const P = Array.isArray(c), q = Object.getPrototypeOf(c);
    (P ? q !== Array.prototype : q !== Object.prototype && q !== null) && o("Invalid_request"), r.add(c);
    try {
      const w = Object.getOwnPropertyDescriptors(c);
      if (Reflect.ownKeys(w).some((C) => typeof C != "string") && o("Invalid_request"), P)
        return c.length > 4096 && o("Resource_limit"), Object.keys(w).length !== c.length + 1 && o("Invalid_request"), Array.from({ length: c.length }, (C, j) => {
          const G = w[String(j)];
          return (!G || !("value" in G)) && o("Invalid_request"), s(G.value, b + 1);
        });
      const B = /* @__PURE__ */ Object.create(null);
      for (const C of Object.keys(w)) {
        const j = w[C];
        "value" in j || o("Invalid_request"), j.value !== void 0 && (B[i(C)] = s(j.value, b + 1));
      }
      return B;
    } finally {
      r.delete(c);
    }
  }
  return s(e, 0);
}
function v(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && o("Invalid_request"), e;
  if (typeof e == "string")
    return k(e), e.length || o("Invalid_request"), e;
  const t = k(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && o("Invalid_request"), { uuid: t.uuid };
}
function gt(e) {
  if (e === void 0) return !1;
  const t = k(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function Lt(e) {
  typeof e != "string" && o("Invalid_request"), k(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || o("Invalid_request"), t;
}
function W(e) {
  return new Proxy(Object.freeze(e), {
    get(t, n, r) {
      if (n !== "then")
        return typeof n == "string" && !Object.prototype.hasOwnProperty.call(t, n) && o("Unsupported"), Reflect.get(t, n, r);
    }
  });
}
function Pt(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function He(e) {
  const t = k(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    ["properties", "schema"].includes(n) && o("Unsupported"), n === "customUUID" ? (typeof r != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      r
    )) && o("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(n) || typeof r != "boolean") && o("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && o("Invalid_request"), t;
}
function _e(e, t = !1) {
  const n = k(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  const r = Object.entries(n);
  r.length > 32 && o("Resource_limit");
  for (const [i, s] of r)
    we(i), s === null ? t || o("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && o("Unsupported");
  return Object.fromEntries(r);
}
function Vt(e) {
  const t = k(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    (n === "uuid" || n === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof r != "boolean") && o("Invalid_request"), n === "keepUUID" && r && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function Wt(e) {
  const t = k(e);
  let n = 0, r = 0;
  const i = (s) => {
    ++n > 32 && o("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
    for (const b of Object.keys(s))
      (b === "uuid" || b === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(b) || o("Invalid_request");
    typeof s.content != "string" && o("Invalid_request");
    const c = _e(
      "properties" in s ? s.properties : {}
    );
    return r += Object.keys(c).length, r > 32 && o("Resource_limit"), "children" in s && !Array.isArray(s.children) && o("Invalid_request"), {
      content: te(s.content),
      properties: c,
      children: Array.isArray(s.children) ? s.children.map(i) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(i);
}
function yt(e) {
  const t = k(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "properties")) && o("Invalid_request"), _e("properties" in t ? t.properties : {});
}
function we(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && o("Invalid_request"), L(e) > 64 && o("Resource_limit"), e;
}
function te(e) {
  return typeof e != "string" && o("Invalid_request"), k(e);
}
function Gt(e, t, n = !1) {
  if (e === void 0) return;
  const r = k(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  for (const [i, s] of Object.entries(r))
    t.includes(i) || o("Invalid_request"), n && typeof s != "boolean" && o("Invalid_request"), (!n || s !== !1) && o("Unsupported");
}
function Ft(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > dt.length || t.some((n) => !dt.includes(n)) || new Set(t).size !== t.length) && o("Invalid_request"), W({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let de = null, he = null, Ge = !1, ge = !1;
const ye = /* @__PURE__ */ new Set(), Fe = [], Ie = [];
let Xe = 0;
function Je(e) {
  return ye.add(e), Promise.prototype.then.call(
    e,
    () => ye.delete(e),
    () => ye.delete(e)
  ), e;
}
class Xt extends Promise {
  then(t, n) {
    return Je(super.then(t, n));
  }
}
function g(e) {
  if (!de) return Promise.reject(new Q("Invalid_request"));
  const t = e(de).catch((n) => {
    throw typeof n == "string" && Ht.has(n) ? new Q(n) : n;
  });
  return Je(t);
}
function Yt(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new Q("Unsupported")) : Ge ? e === void 0 ? Promise.resolve() : Promise.reject(new Q("Unsupported")) : new Xt(
    (t, n) => Fe.push({ callback: e, resolve: t, reject: n })
  );
}
const Kt = 32, Zt = 8192, Qt = 2048;
let ue = 0;
function Jt(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(k(e));
  } catch (t) {
    if (t instanceof Q) return `<${t.code}>`;
    throw t;
  }
}
function en(e, t) {
  let n = 0, r = "";
  for (const i of e) {
    const s = i.codePointAt(0);
    if (s >= 55296 && s <= 57343) continue;
    const c = s < 128 ? 1 : s < 2048 ? 2 : s < 65536 ? 3 : 4;
    if (n + c > t) break;
    r += i, n += c;
  }
  return r;
}
function oe(e, t) {
  if (Ie.length >= Kt) {
    ue++;
    return;
  }
  const n = en(
    t.map(Jt).join(" "),
    Qt
  ), r = L(n);
  if (Xe + r > Zt) {
    ue++;
    return;
  }
  Xe += r, Ie.push({ level: e, text: n });
}
function ht(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const n = k({ query: e, inputs: t });
  return g(
    (r) => r.datascriptQuery(n.query, n.inputs)
  );
}
function tn(e) {
  const t = k(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const n of Object.keys(t)) n !== "text" && o("Unsupported");
  return g((n) => n.querySimple(t));
}
const et = /* @__PURE__ */ new Map(), Ue = /* @__PURE__ */ new Map(), Me = /* @__PURE__ */ new Map();
function nn(e) {
  let t = "";
  for (const n of e) t += `${n.length}:${n}`;
  return t;
}
function rn(e) {
  return g(
    (t) => t.allocateCallback(
      (n, r) => Pe(n, async () => (await e(r ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function on(e, t, n) {
  const r = nn(e);
  n.set(r, t);
  let i = Ue.get(r);
  return i || (i = rn((s) => {
    const c = et.get(r);
    if (c) return c(s);
  }), Ue.set(r, i)), i;
}
function xt(e) {
  et.delete(e);
  const t = Ue.get(e);
  return t ? (Ue.delete(e), t) : null;
}
function St(e) {
  e.length !== 0 && Promise.all(e).then((t) => g((n) => n.releaseCallbacks(t))).catch(
    (t) => oe("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function sn(e, t) {
  const n = Me.get(e), r = [];
  for (const i of t.keys())
    if (!n || !n.has(i)) {
      const s = xt(i);
      s && r.push(s);
    }
  St(r);
}
function an(e, t) {
  const n = [];
  for (const r of [...Me.get(e) ?? []])
    if (!t.has(r)) {
      const i = xt(r);
      i && n.push(i);
    }
  for (const [r, i] of t) et.set(r, i);
  t.size === 0 ? Me.delete(e) : Me.set(e, new Set(t.keys())), St(n);
}
async function Be(e, t, n, r) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && Ae.has(e))
    return await Be(e.value, t, n, r);
  if (typeof e == "function")
    return { slot: await on(n, e, r) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return L(e) > 65536 && o("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || o("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && o("Resource_limit");
    const i = [];
    for (let s = 0; s < e.length; s++)
      i.push(await Be(e[s], t + 1, [...n, String(s)], r));
    return i;
  }
  if (typeof e == "object") {
    const i = Object.getPrototypeOf(e);
    i !== Object.prototype && i !== null && o("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const c of Object.keys(e)) {
      L(c) > 128 && o("Resource_limit");
      const b = e[c];
      b !== void 0 && (s[c] = await Be(b, t + 1, [...n, c], r));
    }
    return s;
  }
  o("Invalid_request");
}
const tt = /* @__PURE__ */ new Map();
let Ye = !1, Ke = !1, Ze = !1;
function jt() {
  if (tt.size !== 0) {
    if (!de) {
      Ze = !0;
      return;
    }
    Ke = !0, !Ye && (Ye = !0, Je(Promise.resolve().then(cn)));
  }
}
async function nt(e, t) {
  const n = /* @__PURE__ */ new Map();
  try {
    const r = await Be(await t(), 0, [e], n);
    await g((i) => i.setUiTree(e, r)), an(e, n);
  } catch (r) {
    throw sn(e, n), r;
  }
}
async function cn() {
  for (; Ke; ) {
    Ke = !1;
    for (const [e, t] of tt)
      try {
        await nt(e, t);
      } catch (n) {
        oe("error", [n instanceof Error ? n : String(n)]);
      }
  }
  Ye = !1;
}
const Ae = /* @__PURE__ */ new WeakSet();
function ln(e) {
  let t = e;
  const n = {
    get value() {
      return t;
    },
    set value(r) {
      Object.is(r, t) || (t = r, jt());
    }
  };
  return Ae.add(n), n;
}
function Le(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), L(e) > 64 && o("Resource_limit"), e;
}
function T(e, t) {
  for (const n of Object.keys(e))
    t.includes(n) || o("Invalid_request");
}
function A(e, t) {
  return Object.freeze({ type: e, ...t });
}
const y = W({
  text(e) {
    return typeof e == "string" ? A("text", { content: e }) : (T(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), A("text", e));
  },
  button(e) {
    return T(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && o("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && o("Invalid_request"), A("button", e);
  },
  input(e) {
    return T(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && o("Invalid_request"), A("text-input", e);
  },
  checkbox(e) {
    return T(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && o("Invalid_request"), A("checkbox", e);
  },
  link(e) {
    return T(e, ["label", "url"]), A("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? A("column", { children: e }) : (T(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), A("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? A("row", { children: e }) : (T(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !Ae.has(e.flexWrap) && o("Invalid_request"), A("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return A("grid", { columns: 1, children: e });
    T(e, ["columns", "gap", "padding", "children"]);
    const n = e.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && Ae.has(n)) && o("Invalid_request"), A("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return T(e, ["diameter", "fill", "stroke", "strokeWidth"]), A("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return T(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && o("Invalid_request"), A("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? A("overlay", { children: e }) : (T(e, ["alignment", "children"]), A("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return T(e, ["alignment", "child"]), A("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return T(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && o("Invalid_request"), A("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && Ae.has(t)) && o("Invalid_request"), A("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
  },
  divider() {
    return A("divider", {});
  },
  spacer(e) {
    return A("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return A("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? A("canvas", { children: e }) : (T(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && o("Invalid_request"), A("canvas", {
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
    return T(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), A("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return T(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && o("Invalid_request"), A("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return T(e, ["tex", "display", "color", "fontSize"]), A("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? A("rich-text", { runs: e }) : (T(e, ["runs"]), A("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return T(e, ["key", "group", "child"]), A("drop-target", e);
  },
  dragSource(e) {
    T(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && o("Invalid_request");
    return A("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return T(e, ["uuid", "editable"]), A("block", e);
  }
});
function je(e, t, n) {
  if (!ge) return Promise.reject(new Q("Unsupported"));
  typeof n != "function" && o("Invalid_request");
  const r = k(t);
  (!r || typeof r.key != "string" || typeof r.label != "string" || !r.key.length || !r.label.length || r.key.length > 64 || r.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(r.key)) && o("Invalid_request"), e === "shortcut" && typeof r.binding != "string" && o("Invalid_request");
  const i = {
    kind: e,
    key: r.key,
    label: r.label
  };
  return typeof r.icon == "string" && (i.icon = r.icon), typeof r.text == "string" && r.text.length > 0 && r.text.length <= 8 && (i.text = r.text), r.flip === !0 && (i.flip = !0), typeof r.binding == "string" && (i.binding = r.binding), g(
    (s) => s.registerChrome(
      k(i),
      (c, b) => Pe(c, async () => (await n(b), []))
    )
  );
}
function pt(e) {
  const t = k(e);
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
const ke = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, bt = {
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function ne(e, t) {
  return typeof t != "function" && o("Invalid_request"), ke[e].push(t), bt[e] ? Promise.resolve() : g(
    (n) => n.subscribeEvent(
      e,
      (r, i) => Pe(r, async () => {
        const s = k(i);
        for (const c of ke[e]) await c(s);
        return [];
      })
    )
  ).then(
    () => {
      bt[e] = !0;
    },
    (n) => {
      const r = ke[e].indexOf(t);
      throw r >= 0 && ke[e].splice(r, 1), n;
    }
  );
}
const un = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], fn = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function mt(e) {
  const t = k(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  for (const b of Object.keys(n))
    ["url", "method", "headers", "body"].includes(b) || o("Invalid_request");
  const r = typeof n.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(n.url)?.[1] : void 0;
  (typeof n.url != "string" || r === void 0 || r.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(r)) && o("Invalid_request"), L(n.url) > 2048 && o("Resource_limit");
  const i = n.method === void 0 ? "GET" : String(n.method).toUpperCase();
  un.includes(i) || o("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (n.headers !== void 0) {
    (!n.headers || typeof n.headers != "object" || Array.isArray(n.headers)) && o("Invalid_request");
    const b = Object.entries(n.headers);
    b.length > 32 && o("Resource_limit");
    const P = /* @__PURE__ */ new Set();
    for (const [q, w] of b) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(q) || L(q) > 64 || typeof w != "string" || /[\u0000-\u001f\u007f]/.test(w)) && o("Invalid_request"), L(w) > 2048 && o("Resource_limit");
      const B = q.toLowerCase();
      (fn.has(B) || P.has(B)) && o("Invalid_request"), P.add(B), s[q] = w;
    }
  }
  n.body !== void 0 && (typeof n.body != "string" && o("Invalid_request"), L(n.body) > 24 * 1024 && o("Resource_limit"));
  const c = { url: n.url, method: i, headers: s };
  return typeof n.body == "string" && (c.body = n.body), k(c);
}
function dn(e) {
  const t = k(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  return (typeof n.status != "number" || !Number.isInteger(n.status) || !n.headers || typeof n.headers != "object" || Array.isArray(n.headers) || typeof n.body != "string") && o("Invalid_request"), W({
    status: n.status,
    headers: Pt(n.headers),
    body: n.body
  });
}
const qe = /* @__PURE__ */ new Map();
let me = null;
function gn(e) {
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
async function yn(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const n = qe.get(t);
  if (!n) return;
  const r = e.type;
  r === "response" && n.onResponse ? await n.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Pt(
      e.headers || {}
    )
  }) : r === "chunk" && n.onChunk ? await n.onChunk(typeof e.chunk == "string" ? e.chunk : "") : r === "done" ? (qe.delete(t), n.onDone && await n.onDone({ truncated: e.truncated === !0 })) : r === "error" && (qe.delete(t), n.onError && await n.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function hn() {
  if (!me) {
    const e = ne(
      "network",
      (t) => yn(t)
    );
    me = e, e.catch(() => {
      me === e && (me = null);
    });
  }
  return me;
}
function pn(e, t) {
  const n = k(t), r = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((s) => !r.includes(s)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && o("Invalid_request"), (L(n.key) > 64 || L(n.title) > 128) && o("Resource_limit");
  const i = { key: n.key, title: n.title, kind: e };
  return typeof n.width == "number" && (i.width = n.width), typeof n.height == "number" && (i.height = n.height), typeof n.chrome == "string" && (i.chrome = n.chrome), i;
}
async function Ve(e, t, n) {
  n !== void 0 && typeof n != "function" && o("Invalid_request");
  const r = pn(e, t), i = r.key;
  await g((s) => s.registerSurface(r)), n !== void 0 && (await nt(i, n), tt.set(i, n));
}
function M(e, ...t) {
  const n = k([e, ...t]);
  return g((r) => r.graphSchema(n));
}
const Ce = /* @__PURE__ */ new Set();
function vt(e) {
  typeof e != "function" && o("Invalid_request"), (!he?.grantedCapabilities.includes("graph_read") || !he.grantedCapabilities.includes("db_query")) && o("Permission_denied"), ke.db.length || ne("db", async (n) => {
    for (const r of [...Ce])
      Ce.has(r) && await r(n);
  });
  const t = (n) => e(n);
  return Ce.add(t), () => {
    Ce.delete(t);
  };
}
const S = W({
  ready: Yt,
  get baseInfo() {
    return he || o("Invalid_request"), he;
  },
  Editor: W({
    getAllTags: () => M("getAllTags"),
    getAllProperties: () => M("getAllProperties"),
    getTagsByName: (e) => M("getTagsByName", e),
    getTag: (e) => M("getTag", v(e)),
    getTagObjects: (e) => M("getTagObjects", v(e)),
    getProperty: (e) => M("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: n, ...r } = t;
      if (n === void 0)
        return M("createTag", e, r);
      const i = k(n);
      Array.isArray(i) || o("Invalid_request"), i.length > 32 && o("Resource_limit");
      for (const s of i)
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), we(s.name);
      return M("createTagWithProperties", e, r, i);
    },
    upsertProperty(e, t = {}, n = {}) {
      return M("upsertProperty", e, t, n);
    },
    removeProperty: (e) => M("removeProperty", e),
    addBlockTag(e, t) {
      return M("addBlockTag", v(e), v(t));
    },
    removeBlockTag(e, t) {
      return M("removeBlockTag", v(e), v(t));
    },
    addTagProperty(e, t) {
      return M("addTagProperty", v(e), v(t));
    },
    removeTagProperty(e, t) {
      return M("removeTagProperty", v(e), v(t));
    },
    addTagExtends(e, t) {
      return M("addTagExtends", v(e), v(t));
    },
    removeTagExtends(e, t) {
      return M("removeTagExtends", v(e), v(t));
    },
    setPropertyNodeTags(e, t) {
      return M("setPropertyNodeTags", v(e), t);
    },
    addPropertyValueChoices(e, t) {
      return M("addPropertyValueChoices", v(e), t.map(v));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return ne("macro-render", e);
    },
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(e) {
      (e === null || typeof e != "object") && o("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await g((n) => n.setBulletThreading(t));
    },
    insertBatchBlock(e, t, n = {}) {
      const r = v(e), i = Wt(t), s = Vt(n);
      return g((c) => c.insertBatchBlock(r, i, s));
    },
    prependBlockInPage(e, t, n = {}) {
      const r = v(e), i = te(t), s = yt(n);
      return g(
        (c) => c.insertPageBlock(r, i, "prepend", s)
      );
    },
    appendBlockInPage(e, t, n = {}) {
      const r = v(e), i = te(t), s = yt(n);
      return g(
        (c) => c.insertPageBlock(r, i, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const n = v(e), r = _e(t, !0);
      return g((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const n = v(e), r = _e(t);
      return g((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    createBlock(e, t, n = {}) {
      const r = v(e), i = te(t), s = k(n);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      const { properties: c = {}, ...b } = s, P = _e(c), q = He(b);
      return g(
        (w) => w.createBlockWithProperties(r, i, q, P)
      );
    },
    getCurrentPageBlocksTree() {
      return g((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return g((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const n = v(e), r = Lt(t);
      return g((i) => i.getBlockProperty(n, r));
    },
    getPageProperties(e) {
      const t = v(e);
      return g((n) => n.getPageProperties(t));
    },
    getTodayPage() {
      return g((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && o("Unsupported"), g((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = v(e);
      return g((n) => n.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = v(e);
      return g((n) => n.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = v(e);
      return g((n) => n.removeBlock(t));
    },
    moveBlock(e, t, n = {}) {
      const r = v(e), i = v(t), s = k(n);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([c, b]) => !["before", "children"].includes(c) || typeof b != "boolean"
      ) || s.before && s.children) && o("Invalid_request"), g((c) => c.moveBlock(r, i, s));
    },
    createPage(e, t, n = {}) {
      const r = te(e), i = k(n);
      if (r.trim() || o("Invalid_request"), t !== void 0) {
        const s = k(t);
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Object.keys(s).length && o("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const [s, c] of Object.entries(i))
        s === "customUUID" ? (typeof c != "string" && o("Invalid_request"), He({ customUUID: c })) : s === "redirect" ? c !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(s) ? o("Unsupported") : o("Invalid_request");
      return g((s) => s.createPage(r, i));
    },
    renamePage(e, t) {
      const n = v(e), r = te(t);
      return r.trim() || o("Invalid_request"), g((i) => i.renamePage(n, r));
    },
    deletePage(e) {
      const t = v(e);
      return g((n) => n.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = v(e);
      return g((n) => n.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = v(e);
      return g((n) => n.getSiblingBlock("next", t));
    },
    async checkEditing() {
      return (await g((e) => e.getEditingState()))?.blockUuid ?? !1;
    },
    async getEditingBlockContent() {
      return (await g((e) => e.getEditingState()))?.text ?? null;
    },
    getCurrentBlock: () => g((e) => e.getCurrentBlock()),
    getCurrentPage: () => g((e) => e.getCurrentPage()),
    getBlock(e, t) {
      const n = gt(t), r = v(e);
      return g(
        (i) => n ? i.getBlockTree(r) : i.getBlock(r)
      );
    },
    getPage(e, t) {
      gt(t) && o("Unsupported");
      const n = v(e);
      return g((r) => r.getPage(n));
    },
    getBlockProperties(e) {
      const t = v(e);
      return g((n) => n.getBlockProperties(t));
    },
    insertBlock(e, t, n) {
      const r = v(e), i = te(t), s = He(n);
      return g((c) => c.insertBlock(r, i, s));
    },
    updateBlock(e, t, n = {}) {
      const r = v(e), i = te(t), s = k(n);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      for (const b of Object.keys(s))
        b === "schema" && o("Unsupported"), b !== "properties" && o("Invalid_request");
      const c = "properties" in s ? s.properties : {};
      (!c || typeof c != "object" || Array.isArray(c)) && o("Invalid_request"), Object.keys(c).length > 32 && o("Resource_limit");
      for (const [b, P] of Object.entries(c))
        we(b), P !== null && !["string", "number", "boolean"].includes(typeof P) && o("Unsupported");
      return g(
        (b) => b.updateBlock(
          r,
          i,
          c
        )
      );
    },
    upsertBlockProperty(e, t, n, r) {
      const i = v(e), s = we(t), c = k(n);
      if (c === null && o("Invalid_request"), Array.isArray(c) || r?.reset || r?.entityId) {
        const b = k(r ?? {});
        for (const [P, q] of Object.entries(b))
          (!["reset", "entityId"].includes(P) || typeof q != "boolean") && o("Invalid_request");
        return M(
          "assignProperty",
          i,
          s,
          Array.isArray(c) ? c : [c],
          b.reset ?? !1,
          b.entityId ?? !1
        );
      }
      return typeof c != "string" && typeof c != "number" && typeof c != "boolean" && o("Unsupported"), Gt(r, ["reset", "entityId"], !0), g((b) => b.upsertBlockProperty(i, s, c));
    },
    removeBlockProperty(e, t) {
      const n = v(e), r = we(t);
      return g((i) => i.removeBlockProperty(n, r));
    },
    getPageLinkedReferences(e) {
      const t = v(e);
      return g((n) => n.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return je("block-context-menu", e, t);
    }
  }),
  DB: W({
    onChanged: vt,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), vt(({ blocks: n, txData: r, txMeta: i }) => {
        const s = n.find((c) => c.uuid === e);
        if (s) return t(s, r, i);
      });
    },
    q: ht,
    datascriptQuery: ht,
    querySimple: tn
  }),
  state: ln,
  ui: y,
  useSettingsSchema(e) {
    if (!ge) return Promise.reject(new Q("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((n) => {
      const r = k(n);
      return (!r || typeof r != "object" || Array.isArray(r) || typeof r.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !["boolean", "number", "string", "enum"].includes(String(r.type))) && o("Invalid_request"), r.type === "enum" && !Array.isArray(r.choices) && o("Invalid_request"), r;
    });
    return g((n) => n.useSettingsSchema(t));
  },
  Settings: W({
    async all() {
      const e = await g((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    },
    async get(e) {
      const t = await g((r) => r.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
      const n = t;
      return Object.prototype.hasOwnProperty.call(n, e) ? n[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request");
      const n = k(t);
      return typeof n != "boolean" && typeof n != "number" && typeof n != "string" && o("Unsupported"), g((r) => r.updateSetting(e, n));
    }
  }),
  Network: W({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = mt(e);
      return dn(await g((n) => n.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const n = mt(e), r = gn(t);
      await hn();
      const i = k(await g((c) => c.networkFetchStream(n)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && o("Invalid_request");
      const s = i.streamId;
      return qe.set(s, r), W({
        streamId: s,
        async cancel() {
          qe.delete(s), await g((c) => c.networkCancelStream(s));
        }
      });
    }
  }),
  UI: W({
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(e) {
      typeof e != "string" && o("Invalid_request"), await g((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, n) {
      const r = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(r)) && o("Invalid_request");
      const i = await g((c) => c.showToast(e, r)), s = k(i);
      return typeof s.key == "string" ? s.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return Ve("panel", e, t);
    },
    async setTree(e, t) {
      const n = Le(e);
      await nt(n, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && o("Invalid_request"), Ve("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && o("Invalid_request"), Ve("popup", e, t);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(e, t) {
      (typeof e != "string" || typeof t != "boolean") && o("Invalid_request"), await g((n) => n.setSurfaceVisible(e, t));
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
      await g((n) => n.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const n = Le(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await g((r) => r.exportSurfacePng(n, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const n = Le(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await g((r) => r.exportSurfaceSvg(n, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return ne("key", e);
    }
  }),
  App: W({
    navigate(e) {
      return g((t) => t.navigate(pt(e)));
    },
    openInSidebar(e) {
      return g((t) => t.openInSidebar(pt(e)));
    },
    /* Browser-style navigation history. These are the portable equivalent
       of Logseq's go/backward and go/forward command invocations. */
    navigateBack() {
      return g((e) => e.navigateBack());
    },
    navigateForward() {
      return g((e) => e.navigateForward());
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
      return je("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return je("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return je("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return ne("settings", e);
    },
    onThemeModeChanged(e) {
      return ne("theme", e);
    },
    onGraphChanged(e) {
      return ne("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return ne("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = k(await g((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    }
  }),
  Commands: W({
    registerEditorCommand(e, t) {
      if (!ge) return Promise.reject(new Q("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const n = k(e);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((i) => {
        const s = i.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && o("Invalid_request"), (L(n.key) > 64 || L(n.label) > 128) && o("Resource_limit");
      const r = { key: n.key, label: n.label };
      return g(
        (i) => i.registerEditorCommand(
          r,
          (s) => Pe(s, async () => {
            const c = await t();
            return k(c), c;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: S });
Object.defineProperty(globalThis, "console", {
  value: W({
    log: (...e) => oe("info", e),
    info: (...e) => oe("info", e),
    warn: (...e) => oe("warn", e),
    error: (...e) => oe("error", e),
    debug: (...e) => oe("debug", e)
  })
});
async function Ct() {
  for (; ; ) {
    for (; ye.size; ) await Promise.allSettled([...ye]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), ye.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function Pe(e, t) {
  de && o("Invalid_request"), de = e;
  try {
    const n = await t();
    return Ze && (Ze = !1, jt()), await Ct(), n;
  } finally {
    try {
      for (; Ie.length; ) {
        const n = Ie.shift();
        await g((r) => r.log(n.level, n.text));
      }
      if (ue) {
        const n = ue;
        ue = 0, await g(
          (r) => r.log("warn", `${n} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      Ie.length = 0, Xe = 0, ue = 0, de = null;
    }
  }
}
async function jn(e) {
  if (ge && o("Invalid_request"), Ge) return [];
  ge = !0;
  try {
    return await Pe(e, async () => {
      he = Ft(await g((n) => n.getPluginInfo())), Ge = !0;
      const t = [];
      for (const n of Fe.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const r = n.callback?.(he);
            return n.resolve(), r;
          }).then(
            () => n.resolve(),
            (r) => {
              throw n.reject(r), r;
            }
          )
        );
      return await Promise.all(t), await Ct(), [];
    });
  } catch (t) {
    for (const n of Fe.splice(0))
      n.reject(t);
    throw t;
  } finally {
    ge = !1;
  }
}
const fe = 96, Qe = 180, bn = 24, mn = 80, vn = 240, wn = 240, wt = 80, kn = 1120, _n = 680, ce = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/, In = "#33415566", Oe = "#7dd3fc", An = "#22d3ee", kt = "#c4b5fd", _t = "#fbbf24", It = "#f472b6", Ee = "#e2e8f0", ve = "#94a3b8", At = "#020617", Te = "#0f172acc", We = "#33415580";
function le(e) {
  return typeof e == "string" ? e : "";
}
function qt(e, t = 28) {
  const n = Array.from(e);
  return n.length > t ? `${n.slice(0, t - 1).join("")}…` : e;
}
function qn(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n += 1)
    t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
  return t >>> 0;
}
function Pn(e) {
  let t = e || 1;
  return () => (t = Math.imul(t ^ t >>> 15, t | 1), t ^= t + Math.imul(t ^ t >>> 7, t | 61), ((t ^ t >>> 14) >>> 0) / 4294967296);
}
function Re(e, t) {
  return e < t ? `${e}->${t}` : `${t}->${e}`;
}
function xn(e, t, n, r) {
  const i = e.length, s = Pn(qn(e.join("|"))), c = /* @__PURE__ */ new Map();
  e.forEach((I, N) => c.set(I, N));
  const b = [...e].sort((I, N) => (t[N] ?? 0) - (t[I] ?? 0) || I.localeCompare(N)), P = r && c.has(r) ? r : "", q = Math.max(2, Math.min(10, Math.round(Math.sqrt(Math.max(1, i))))), w = b.filter((I) => I !== P).slice(0, q), B = new Set(w), C = /* @__PURE__ */ new Map();
  w.forEach((I, N) => {
    C.set(I, Math.PI * 2 * N / Math.max(1, w.length) - Math.PI / 2);
  });
  const j = /* @__PURE__ */ new Map();
  for (const I of n)
    j.has(I.source) || j.set(I.source, []), j.has(I.target) || j.set(I.target, []), j.get(I.source).push(I.target), j.get(I.target).push(I.source);
  const G = 150 + Math.sqrt(i) * 10, re = 285 + Math.sqrt(i) * 15;
  return e.map((I, N) => {
    let z = 0, Z = 0;
    if (I !== P)
      if (B.has(I)) {
        const Y = C.get(I) ?? 0;
        z = Math.cos(Y) * G, Z = Math.sin(Y) * G;
      } else {
        const Y = j.get(I) ?? [];
        let m = "", _ = -1;
        for (const be of Y) {
          const xe = t[be] ?? 0;
          C.has(be) && xe > _ && (m = be, _ = xe);
        }
        const D = m ? C.get(m) ?? 0 : Math.PI * 2 * (N * 0.61803398875 % 1), $ = (s() - 0.5) * (m ? 0.42 : 0.18), X = (s() - 0.5) * 72, ze = Math.min(46, Math.sqrt(Math.max(0, t[I] ?? 0)) * 9), J = re + X - ze, pe = D + $;
        z = Math.cos(pe) * J, Z = Math.sin(pe) * J;
      }
    return {
      id: I,
      title: I,
      degree: t[I] ?? 0,
      x: z,
      y: Z,
      radius: 5 + Math.min(10, Math.sqrt(t[I] ?? 0) * 2.2)
    };
  });
}
function Sn(e, t, n, r, i, s, c, b = 0) {
  const P = {}, q = {}, w = /* @__PURE__ */ new Map();
  for (const [m, _, D, $] of e) {
    if (!_ || !$ || _ === $) continue;
    P[_] = m || _, P[$] = D || $;
    const X = Re(_, $);
    w.has(X) || (w.set(X, { id: X, source: _, target: $ }), q[_] = (q[_] ?? 0) + 1, q[$] = (q[$] ?? 0) + 1);
  }
  if (t && !P[t] && (P[t] = n, q[t] = q[t] ?? 0), c)
    for (const [m, _] of c) q[m] = _;
  const B = [...w.values()], C = /* @__PURE__ */ new Map();
  for (const m of B)
    C.has(m.source) || C.set(m.source, []), C.has(m.target) || C.set(m.target, []), C.get(m.source).push(m.target), C.get(m.target).push(m.source);
  let j = /* @__PURE__ */ new Set();
  if (r === "local") {
    j.add(t);
    let m = [t];
    for (let _ = 0; _ < i; _ += 1) {
      const D = [];
      for (const $ of m)
        for (const X of C.get($) ?? [])
          j.has(X) || (j.add(X), D.push(X));
      m = D;
    }
  } else
    for (const m of Object.keys(P)) j.add(m);
  const G = s.trim().toLowerCase();
  if (G) {
    const m = /* @__PURE__ */ new Set();
    for (const _ of j)
      if ((P[_] ?? "").toLowerCase().includes(G)) {
        m.add(_);
        for (const D of C.get(_) ?? []) m.add(D);
      }
    j = m;
  }
  const re = j.size;
  let I = [...j];
  I.length > fe && (I.sort((m, _) => m === t ? -1 : _ === t ? 1 : (q[_] ?? 0) - (q[m] ?? 0) || (P[m] ?? "").localeCompare(P[_] ?? "")), I = I.slice(0, fe));
  const N = new Set(I);
  let z = B.filter((m) => N.has(m.source) && N.has(m.target));
  const Z = z.length;
  if (z.length > Qe) {
    const m = /* @__PURE__ */ new Map();
    z.forEach((_, D) => {
      m.set(_.id, (q[_.source] ?? 0) + (q[_.target] ?? 0) - D * 1e-4);
    }), z.sort((_, D) => (m.get(D.id) ?? 0) - (m.get(_.id) ?? 0)), z = z.slice(0, Qe);
  }
  const Y = xn(I, q, z, t);
  for (const m of Y) m.title = P[m.id] ?? m.id;
  return {
    nodes: Y,
    edges: z,
    centerId: t,
    totalNodes: Math.max(re, b),
    totalEdges: Z,
    truncated: re > Y.length || Z > z.length,
    mode: r,
    depth: i,
    query: s
  };
}
S.ready(async () => {
  const e = S.state(null), t = S.state(!1), n = S.state(""), r = S.state("local"), i = S.state(1), s = S.state(""), c = S.state(null), b = S.state(null), P = S.state(1), q = S.state(0), w = { offsetX: 180, offsetY: 80, scale: 1 }, B = { width: kn, height: _n };
  let C = null, j = null;
  async function G() {
    try {
      const l = (await S.App.getHostInfo())?.viewport;
      typeof l?.width == "number" && l.width > 0 && (B.width = l.width), typeof l?.height == "number" && l.height > 0 && (B.height = l.height);
    } catch {
    }
  }
  function re(a, l = "") {
    return `[:find (sample ${a} ?edge)
      :with ?b
      :where
      [?b :block/page ?sp]
      [?b :block/refs ?tp]
      [?sp :block/uuid ?su]
      [?tp :block/uuid ?tu]
      [?tp :block/name ?tn]
      ${l}
      [(tuple ?su ?tu) ?edge]]`;
  }
  function I(a, l) {
    const f = [...new Set(a.filter((h) => ce.test(h)))];
    if (!f.length) return null;
    const u = f.map((h) => `#uuid "${h}"`).join(" ");
    return re(vn, `[(ground #{${u}}) ?ids]
      ${l === "both" ? `[(contains? ?ids ?su)]
        [(contains? ?ids ?tu)]` : `(or-join [?su ?tu ?ids]
        [(contains? ?ids ?su)]
        [(contains? ?ids ?tu)])`}`);
  }
  function N(a, l) {
    if (Array.isArray(a)) {
      if (a.length === 2 && typeof a[0] == "string" && typeof a[1] == "string" && ce.test(a[0]) && ce.test(a[1])) {
        l.push([a[0], a[1]]);
        return;
      }
      for (const f of a) N(f, l);
    }
  }
  function z(a) {
    const l = [];
    N(a, l);
    const f = /* @__PURE__ */ new Set(), u = [];
    for (const [d, h] of l) {
      if (d === h) continue;
      const x = Re(d, h);
      f.has(x) || (f.add(x), u.push([d, h]));
    }
    return u;
  }
  async function Z(a) {
    return z(await S.DB.q(a));
  }
  async function Y(a, l) {
    const f = I(a, l);
    return f ? Z(f) : [];
  }
  function m(a) {
    return String(a instanceof Error ? a.message : a).includes("Resource_limit");
  }
  async function _(a, l, f = 0) {
    try {
      return await Y(a, l);
    } catch (u) {
      if (!m(u) || a.length <= 1 || f >= 5) throw u;
      const d = Math.ceil(a.length / 2), h = await _(a.slice(0, d), l, f + 1), x = await _(a.slice(d), l, f + 1);
      return D(h, x);
    }
  }
  function D(...a) {
    const l = /* @__PURE__ */ new Set(), f = [];
    for (const u of a)
      for (const d of u) {
        const h = Re(d[0], d[1]);
        l.has(h) || (l.add(h), f.push(d));
      }
    return f;
  }
  function $(a) {
    const l = [...new Set(a.filter((u) => ce.test(u)))];
    return l.length ? `[:find ?title ?uuid
      :where
      [?page :block/title ?title]
      [?page :block/uuid ?uuid]
      [(ground #{${l.map((u) => `#uuid "${u}"`).join(" ")}}) ?ids]
      [(contains? ?ids ?uuid)]]` : null;
  }
  function X(a) {
    return (Array.isArray(a) ? a : []).filter(
      (l) => Array.isArray(l) && l.length >= 2 && typeof l[0] == "string" && typeof l[1] == "string"
    );
  }
  async function ze(a) {
    const l = /* @__PURE__ */ new Map(), f = [...new Set(a.filter((u) => ce.test(u)))];
    for (let u = 0; u < f.length; u += wt) {
      const d = $(f.slice(u, u + wt));
      if (d)
        for (const [h, x] of X(await S.DB.q(d))) l.set(x, h || x);
    }
    return l;
  }
  async function J(a, l = []) {
    const f = new Set(l);
    for (const [d, h] of a)
      f.add(d), f.add(h);
    const u = await ze([...f]);
    return a.map(([d, h]) => [
      u.get(d) || d,
      d,
      u.get(h) || h,
      h
    ]);
  }
  function pe(...a) {
    const l = /* @__PURE__ */ new Set(), f = [];
    for (const u of a)
      for (const d of u) {
        const h = Re(d[1], d[3]);
        l.has(h) || (l.add(h), f.push(d));
      }
    return f;
  }
  function be(a, l) {
    const f = /* @__PURE__ */ new Map();
    for (const u of a)
      u[1] === l && u[3] !== l ? f.set(u[3], u[2] || u[3]) : u[3] === l && u[1] !== l && f.set(u[1], u[0] || u[1]);
    return [...f.entries()].map(([u, d]) => ({ id: u, title: d })).sort((u, d) => u.title.localeCompare(d.title) || u.id.localeCompare(d.id));
  }
  function xe(a, l, f) {
    const u = /* @__PURE__ */ new Map();
    for (const d of a)
      u.set(d[1], (u.get(d[1]) ?? 0) + 1), u.set(d[3], (u.get(d[3]) ?? 0) + 1);
    return [...u.keys()].sort((d, h) => d === l ? -1 : h === l ? 1 : (u.get(h) ?? 0) - (u.get(d) ?? 0) || (f.get(d) ?? d).localeCompare(f.get(h) ?? h) || d.localeCompare(h));
  }
  async function Ot(a, l) {
    const f = await _([a], "either"), u = await J(f, [a]);
    if (!u.length) return u;
    const d = be(u, a), h = [a, ...d.slice(0, fe - 1).map((H) => H.id)], x = await J(await _(h, "both"));
    if (l === 1) return pe(u, x);
    const O = [a, ...d.slice(0, mn).map((H) => H.id)], E = await J(await _(O, "either")), K = /* @__PURE__ */ new Map();
    for (const H of E)
      K.set(H[1], H[0] || H[1]), K.set(H[3], H[2] || H[3]);
    const F = xe(E, a, K).slice(0, fe), V = await J(await _(F, "both"));
    return pe(u, E, V);
  }
  async function Et(a) {
    let l = [];
    for (let O = 0; O < 2; O += 1)
      l = D(l, await Z(re(wn)));
    const f = /* @__PURE__ */ new Map();
    for (const [O, E] of l)
      f.set(O, (f.get(O) ?? 0) + 1), f.set(E, (f.get(E) ?? 0) + 1);
    const u = [...f.entries()].sort((O, E) => E[1] - O[1] || O[0].localeCompare(E[0])).slice(0, fe).map(([O]) => O);
    a && ce.test(a) && !u.includes(a) && (u.length >= fe ? u[u.length - 1] = a : u.push(a));
    const d = new Set(u), h = l.filter(([O, E]) => d.has(O) || d.has(E)).slice(0, Qe);
    return { rows: await J(h, u), degrees: f, scannedNodes: f.size };
  }
  async function ie() {
    if (!t.value) {
      t.value = !0, n.value = "";
      try {
        let a = await S.Editor.getCurrentPage();
        const l = a?.page?.id;
        l != null && (a = await S.Editor.getPage(l));
        const f = le(a?.uuid) || le(a?.name) || le(a?.title), u = le(a?.title) || le(a?.originalName) || le(a?.name) || "Current page", d = r.value === "global" ? await Et(f) : null, h = d ? d.rows : await Ot(f, i.value), x = f || h[0]?.[1] || "";
        e.value = Sn(h, x, u, r.value, i.value, s.value, d?.degrees, d?.scannedNodes ?? 0), b.value = x || null, await G(), rt(!1);
      } catch (a) {
        n.value = a instanceof Error ? a.message : String(a);
      } finally {
        t.value = !1;
      }
    }
  }
  function rt(a = !0) {
    const l = e.value;
    if (!l || l.nodes.length === 0) return;
    let f = 1 / 0, u = -1 / 0, d = 1 / 0, h = -1 / 0;
    for (const K of l.nodes)
      f = Math.min(f, K.x), u = Math.max(u, K.x), d = Math.min(d, K.y), h = Math.max(h, K.y);
    const x = Math.max(120, u - f + 260), O = Math.max(120, h - d + 200), E = Math.max(0.25, Math.min(1.8, Math.min(B.width / x, B.height / O)));
    w.scale = E, w.offsetX = 70 + (B.width - x * E) / 2 - f * E, w.offsetY = 70 + (B.height - O * E) / 2 - d * E, P.value = w.scale >= 1.15 ? 2 : w.scale >= 0.7 ? 1 : 0, a && (q.value += 1);
  }
  function Tt(a, l) {
    const f = e.value;
    if (!f) return null;
    let u = null, d = 1 / 0;
    for (const h of f.nodes) {
      const x = Math.hypot(h.x - a, h.y - l), O = Math.max(12, h.radius + 5);
      x <= O && x < d && (u = h, d = x);
    }
    return u;
  }
  function Mt(a) {
    const l = a;
    if (!l || typeof l.x != "number" || typeof l.y != "number") return;
    const f = Tt(l.x, l.y);
    if (l.type === "down") {
      C = { x: l.x, y: l.y, id: f?.id ?? null };
      return;
    }
    if (l.type === "move") {
      const u = f?.id ?? null;
      c.value !== u && (c.value = u);
      return;
    }
    if (l.type === "up" && C) {
      const u = Math.hypot(l.x - C.x, l.y - C.y), d = f?.id ?? null, h = C.id;
      if (C = null, u < 7 && d && d === h) {
        b.value = d;
        const x = Date.now();
        j?.id === d && x - j.at < 450 ? (j = null, S.UI.setPopupVisible("main", !1).then(
          () => S.App.navigate({ kind: "page", uuid: d })
        )) : j = { id: d, at: x };
      }
    }
  }
  function Bt(a) {
    const l = a;
    if (!l || typeof l.deltaY != "number") return;
    const f = w.scale, u = Math.min(3.2, Math.max(0.25, f * Math.exp(l.deltaY * 15e-4)));
    if (Math.abs(u - f) < 1e-4) return;
    const d = typeof l.x == "number" ? l.x : 0, h = typeof l.y == "number" ? l.y : 0, x = w.offsetX + d * f, O = w.offsetY + h * f;
    w.scale = u, w.offsetX = x - d * u, w.offsetY = O - h * u;
    const E = u >= 1.15 ? 2 : u >= 0.7 ? 1 : 0;
    P.value !== E ? P.value = E : q.value += 1;
  }
  await S.UI.popup({ key: "main", title: "Graph View", width: 1, height: 1, chrome: "frameless" }, () => {
    q.value;
    const a = e.value, l = [], f = /* @__PURE__ */ new Map();
    if (a) {
      for (const p of a.edges)
        f.has(p.source) || f.set(p.source, /* @__PURE__ */ new Set()), f.has(p.target) || f.set(p.target, /* @__PURE__ */ new Set()), f.get(p.source).add(p.target), f.get(p.target).add(p.source);
      const F = new Map(a.nodes.map((p) => [p.id, p])), V = [], H = [];
      let ot = 0;
      const it = (p, R, U, se) => {
        p.length && (l.push(y.path({
          key: `${se}-batch-${ot}`,
          x: 0,
          y: 0,
          commands: [...p],
          stroke: R,
          strokeWidth: U
        })), p.length = 0, ot += 1);
      }, st = () => it(V, In, 1, "edge"), at = () => it(H, Oe, 2, "active-edge"), ee = c.value, ct = ee ? f.get(ee) ?? /* @__PURE__ */ new Set() : /* @__PURE__ */ new Set(), Rt = new Set([...a.nodes].sort((p, R) => R.degree - p.degree || p.title.localeCompare(R.title)).slice(0, P.value >= 2 ? 18 : 10).map((p) => p.id));
      for (const p of a.edges) {
        const R = F.get(p.source), U = F.get(p.target);
        if (!R || !U) continue;
        ee !== null && (p.source === ee || p.target === ee) ? (H.push(
          { type: "move", x: R.x, y: R.y },
          { type: "line", x: U.x, y: U.y }
        ), H.length >= 240 && at()) : (V.push(
          { type: "move", x: R.x, y: R.y },
          { type: "line", x: U.x, y: U.y }
        ), V.length >= 240 && st());
      }
      st(), at();
      const Ut = ct.size <= bn;
      for (const p of a.nodes) {
        const R = p.id === a.centerId, U = p.id === ee || p.id === b.value, se = ee !== null && ct.has(p.id), lt = ee !== null && !U && !se, Ne = Rt.has(p.id), zt = R || U || se && Ut || Ne, $e = R ? _t : U ? Oe : se ? kt : Ne ? It : An, Dt = lt ? "#64748b" : Ee, Se = Math.max(3, Math.round(p.radius * 2));
        if (R || U || Ne) {
          const ae = Se + (U ? 12 : 8);
          l.push(y.positioned({
            key: `halo-${p.id}`,
            x: p.x - ae / 2,
            y: p.y - ae / 2,
            child: y.circle({ diameter: ae, fill: `${$e}22`, stroke: `${$e}44`, strokeWidth: 1 })
          }));
        }
        if (l.push(y.positioned({
          key: `node-${p.id}`,
          x: p.x - Se / 2,
          y: p.y - Se / 2,
          child: y.circle({
            diameter: Se,
            fill: lt ? "#475569" : $e,
            stroke: U ? "#f8fafc" : "#020617",
            strokeWidth: U ? 2 : 1
          })
        })), zt) {
          const ae = qt(p.title, 24), ut = Math.max(34, Array.from(ae).length * 7 + 14), ft = a.nodes.find(($t) => $t.id === a.centerId), Nt = ft ? p.x > ft.x : !1;
          l.push(y.positioned({
            key: `label-${p.id}`,
            x: R ? p.x - ut / 2 : Nt ? p.x - p.radius - 10 - ut : p.x + p.radius + 10,
            y: R ? p.y + p.radius + 10 : p.y - 11,
            child: y.row({
              paddingHorizontal: 7,
              paddingVertical: 3,
              background: U ? "#0f172af2" : "#020617cc",
              borderColor: U ? `${Oe}88` : "#33415555",
              borderWidth: 1,
              cornerRadius: 8
            }, [y.text({ content: ae, size: R ? 13 : 11, weight: R || U ? 700 : 500, color: Dt, lineHeight: 15 })])
          }));
        }
      }
    }
    const u = a?.nodes.find((F) => F.id === b.value) ?? null, d = u ? f.get(u.id)?.size ?? 0 : 0, h = n.value || (a ? `${a.nodes.length} shown · ${a.edges.length} links · ${a.totalNodes} connected pages scanned${a.truncated ? " · ranked cap" : ""}` : t.value ? "Scanning graph relationships…" : "Open from a page to explore its local graph."), x = y.column({
      gap: 8,
      padding: 12,
      width: 318,
      background: Te,
      borderColor: We,
      borderWidth: 1,
      cornerRadius: 14,
      shadow: !0
    }, [
      y.row({ gap: 8, cross: "center" }, [
        y.column({ gap: 2, shrink: 1 }, [
          y.text({ content: "Graph View", size: 17, weight: 700, color: Ee, lineHeight: 21 }),
          y.text({ content: r.value === "local" ? "Entity neighborhood" : "Ranked graph constellation", size: 11, color: ve, lineHeight: 14 })
        ]),
        y.button({
          label: r.value === "local" ? "Local" : "Global",
          variant: "outline",
          onPress: () => {
            r.value = r.value === "local" ? "global" : "local", ie();
          }
        })
      ]),
      y.row({ gap: 6, cross: "center" }, [
        y.input({
          value: s.value,
          placeholder: "Filter visible titles…",
          onChange: (F) => {
            s.value = String(F?.value ?? "");
          },
          onSubmit: () => void ie()
        }),
        y.button({ label: t.value ? "…" : "Apply", variant: "primary", onPress: () => void ie() })
      ]),
      y.text({ content: h, size: 11, color: n.value ? "#fca5a5" : ve, lineHeight: 15 })
    ]), O = y.row({
      gap: 6,
      padding: 8,
      cross: "center",
      background: Te,
      borderColor: We,
      borderWidth: 1,
      cornerRadius: 12,
      shadow: !0
    }, [
      ...r.value === "local" ? [y.button({
        label: `Depth ${i.value}`,
        variant: "outline",
        onPress: () => {
          i.value = i.value === 1 ? 2 : 1, ie();
        }
      })] : [],
      y.button({ label: "Fit", variant: "outline", onPress: () => void G().then(() => rt()) }),
      y.button({ label: "Close", variant: "ghost", onPress: () => void S.UI.setPopupVisible("main", !1) })
    ]), E = (F, V) => y.row({ gap: 7, cross: "center" }, [
      y.circle({ diameter: 8, fill: F }),
      y.text({ content: V, size: 11, color: ve, lineHeight: 14 })
    ]), K = u ? y.column({
      gap: 8,
      padding: 12,
      width: 292,
      background: Te,
      borderColor: `${Oe}66`,
      borderWidth: 1,
      cornerRadius: 14,
      shadow: !0
    }, [
      y.column({ gap: 3 }, [
        y.text({ content: qt(u.title, 38), size: 15, weight: 700, color: Ee, lineHeight: 19 }),
        y.text({ content: `${u.degree} references · ${d} visible neighbors`, size: 11, color: ve, lineHeight: 14 })
      ]),
      y.row({ gap: 6, flexWrap: !0 }, [
        y.button({
          label: "Open page",
          variant: "primary",
          onPress: () => void S.UI.setPopupVisible("main", !1).then(
            () => S.App.navigate({ kind: "page", uuid: u.id })
          )
        }),
        y.button({ label: "Clear", variant: "outline", onPress: () => {
          b.value = null;
        } })
      ]),
      y.text({ content: "Click another entity to inspect it. Double-click opens it directly.", size: 10, color: "#64748b", lineHeight: 13 })
    ]) : y.column({
      gap: 7,
      padding: 11,
      background: "#02061799",
      borderColor: "#33415544",
      borderWidth: 1,
      cornerRadius: 12
    }, [
      E(_t, "Current page"),
      E(It, "Highly connected hub"),
      E(kt, "Neighbor of focus"),
      y.text({ content: "Drag to pan · wheel to zoom · click an entity", size: 10, color: "#64748b", lineHeight: 13 })
    ]);
    return !a || a.nodes.length === 0 ? y.overlay([
      y.column({ background: At, heightViewport: 1 }, []),
      y.align({ alignment: "top-leading", child: y.column({ padding: 16 }, [x]) }),
      y.align({ alignment: "top-trailing", child: y.column({ padding: 16 }, [O]) }),
      y.align({ alignment: "center", child: y.column({ gap: 8, padding: 18, width: 360, cross: "center", background: Te, borderColor: We, borderWidth: 1, cornerRadius: 16, shadow: !0 }, [
        y.text({ content: t.value ? "Scanning relationships…" : "No connected entities in this scope", size: 15, weight: 700, color: Ee, align: "center" }),
        y.text({ content: n.value || "Try Global mode, depth 2, or clear the title filter.", size: 12, color: n.value ? "#fca5a5" : ve, align: "center", lineHeight: 16 })
      ]) })
    ]) : y.overlay([
      y.canvas({
        children: l,
        background: At,
        offsetX: w.offsetX,
        offsetY: w.offsetY,
        scale: w.scale,
        panEnabled: !0,
        onPointer: Mt,
        onWheel: Bt,
        onViewport: (F) => {
          const V = F;
          !V || typeof V.offsetX != "number" || (w.offsetX = V.offsetX, w.offsetY = V.offsetY ?? w.offsetY, w.scale = V.scale ?? w.scale);
        }
      }),
      y.align({ alignment: "top-leading", child: y.column({ padding: 16 }, [x]) }),
      y.align({ alignment: "top-trailing", child: y.column({ padding: 16 }, [O]) }),
      y.align({ alignment: "bottom-leading", child: y.column({ padding: 16 }, [K]) })
    ]);
  });
  async function De() {
    await S.UI.setPopupVisible("main", !0), await ie();
  }
  await S.App.registerToolbarItem(
    { key: "graph-view", label: "Open graph view", icon: "hierarchy" },
    De
  ), await S.App.registerShortcut(
    { key: "graph-view-open", label: "Open graph view", binding: "ctrl+alt+g" },
    De
  ), await S.App.registerCommandPalette(
    { key: "graph-view-palette", label: "Graph View: open graph explorer" },
    De
  ), S.App.onGraphChanged(() => {
    e.value && ie();
  });
});
export {
  jn as run
};
