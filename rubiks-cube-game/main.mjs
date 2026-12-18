const Ne = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class S extends Error {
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
function o(e) {
  throw new S(e);
}
function q(e) {
  let t = 0;
  for (const r of e) {
    const n = r.codePointAt(0);
    n >= 55296 && n <= 57343 && o("Invalid_request"), t += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return t;
}
function f(e) {
  let t = 0, r = 0;
  const n = /* @__PURE__ */ new Set();
  function i(a) {
    const l = q(a);
    return r += l, (l > 32768 || r > 65536) && o("Resource_limit"), a;
  }
  function s(a, l) {
    if ((++t > 4096 || l > 16 || (r += 16) > 65536) && o("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return i(a);
    if (typeof a == "number")
      return Number.isFinite(a) || o("Invalid_request"), a;
    (typeof a != "object" || n.has(a)) && o("Invalid_request");
    const p = Array.isArray(a), k = Object.getPrototypeOf(a);
    (p ? k !== Array.prototype : k !== Object.prototype && k !== null) && o("Invalid_request"), n.add(a);
    try {
      const w = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(w).some((U) => typeof U != "string") && o("Invalid_request"), p)
        return a.length > 4096 && o("Resource_limit"), Object.keys(w).length !== a.length + 1 && o("Invalid_request"), Array.from({ length: a.length }, (U, R) => {
          const g = w[String(R)];
          return (!g || !("value" in g)) && o("Invalid_request"), s(g.value, l + 1);
        });
      const O = /* @__PURE__ */ Object.create(null);
      for (const U of Object.keys(w)) {
        const R = w[U];
        "value" in R || o("Invalid_request"), R.value !== void 0 && (O[i(U)] = s(R.value, l + 1));
      }
      return O;
    } finally {
      n.delete(a);
    }
  }
  return s(e, 0);
}
function u(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && o("Invalid_request"), e;
  if (typeof e == "string")
    return f(e), e.length || o("Invalid_request"), e;
  const t = f(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && o("Invalid_request"), { uuid: t.uuid };
}
function He(e) {
  if (e === void 0) return !1;
  const t = f(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function gt(e) {
  typeof e != "string" && o("Invalid_request"), f(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || o("Invalid_request"), t;
}
function A(e) {
  return new Proxy(Object.freeze(e), {
    get(t, r, n) {
      if (r !== "then")
        return typeof r == "string" && !Object.prototype.hasOwnProperty.call(t, r) && o("Unsupported"), Reflect.get(t, r, n);
    }
  });
}
function Je(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function be(e) {
  const t = f(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema"].includes(r) && o("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && o("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(r) || typeof n != "boolean") && o("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && o("Invalid_request"), t;
}
function oe(e, t = !1) {
  const r = f(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && o("Resource_limit");
  for (const [i, s] of n)
    J(i), s === null ? t || o("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && o("Unsupported");
  return Object.fromEntries(n);
}
function ht(e) {
  const t = f(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && o("Invalid_request"), r === "keepUUID" && n && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function pt(e) {
  const t = f(e);
  let r = 0, n = 0;
  const i = (s) => {
    ++r > 32 && o("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
    for (const l of Object.keys(s))
      (l === "uuid" || l === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(l) || o("Invalid_request");
    typeof s.content != "string" && o("Invalid_request");
    const a = oe(
      "properties" in s ? s.properties : {}
    );
    return n += Object.keys(a).length, n > 32 && o("Resource_limit"), "children" in s && !Array.isArray(s.children) && o("Invalid_request"), {
      content: B(s.content),
      properties: a,
      children: Array.isArray(s.children) ? s.children.map(i) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(i);
}
function $e(e) {
  const t = f(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && o("Invalid_request"), oe("properties" in t ? t.properties : {});
}
function J(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && o("Invalid_request"), q(e) > 64 && o("Resource_limit"), e;
}
function B(e) {
  return typeof e != "string" && o("Invalid_request"), f(e);
}
function bt(e, t, r = !1) {
  if (e === void 0) return;
  const n = f(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  for (const [i, s] of Object.entries(n))
    t.includes(i) || o("Invalid_request"), r && typeof s != "boolean" && o("Invalid_request"), (!r || s !== !1) && o("Unsupported");
}
function mt(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > Ne.length || t.some((r) => !Ne.includes(r)) || new Set(t).size !== t.length) && o("Invalid_request"), A({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let L = null, G = null, _e = !1, V = !1;
const K = /* @__PURE__ */ new Set(), qe = [], ie = [];
let Ae = 0;
function Te(e) {
  return K.add(e), Promise.prototype.then.call(
    e,
    () => K.delete(e),
    () => K.delete(e)
  ), e;
}
class vt extends Promise {
  then(t, r) {
    return Te(super.then(t, r));
  }
}
function c(e) {
  if (!L) return Promise.reject(new S("Invalid_request"));
  const t = e(L).catch((r) => {
    throw typeof r == "string" && yt.has(r) ? new S(r) : r;
  });
  return Te(t);
}
function kt(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new S("Unsupported")) : _e ? e === void 0 ? Promise.resolve() : Promise.reject(new S("Unsupported")) : new vt(
    (t, r) => qe.push({ callback: e, resolve: t, reject: r })
  );
}
const wt = 32, It = 8192, _t = 2048;
let H = 0;
function qt(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(f(e));
  } catch (t) {
    if (t instanceof S) return `<${t.code}>`;
    throw t;
  }
}
function At(e, t) {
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
function M(e, t) {
  if (ie.length >= wt) {
    H++;
    return;
  }
  const r = At(
    t.map(qt).join(" "),
    _t
  ), n = q(r);
  if (Ae + n > It) {
    H++;
    return;
  }
  Ae += n, ie.push({ level: e, text: r });
}
function Fe(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const r = f({ query: e, inputs: t });
  return c(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function Pt(e) {
  const t = f(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const r of Object.keys(t)) r !== "text" && o("Unsupported");
  return c((r) => r.querySimple(t));
}
const Be = /* @__PURE__ */ new Map(), he = /* @__PURE__ */ new Map(), ye = /* @__PURE__ */ new Map();
function xt(e) {
  let t = "";
  for (const r of e) t += `${r.length}:${r}`;
  return t;
}
function jt(e) {
  return c(
    (t) => t.allocateCallback(
      (r, n) => ce(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function St(e, t, r) {
  const n = xt(e);
  r.set(n, t);
  let i = he.get(n);
  return i || (i = jt((s) => {
    const a = Be.get(n);
    if (a) return a(s);
  }), he.set(n, i)), i;
}
function et(e) {
  Be.delete(e);
  const t = he.get(e);
  return t ? (he.delete(e), t) : null;
}
function tt(e) {
  e.length !== 0 && Promise.all(e).then((t) => c((r) => r.releaseCallbacks(t))).catch(
    (t) => M("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function Ct(e, t) {
  const r = ye.get(e), n = [];
  for (const i of t.keys())
    if (!r || !r.has(i)) {
      const s = et(i);
      s && n.push(s);
    }
  tt(n);
}
function Ot(e, t) {
  const r = [];
  for (const n of [...ye.get(e) ?? []])
    if (!t.has(n)) {
      const i = et(n);
      i && r.push(i);
    }
  for (const [n, i] of t) Be.set(n, i);
  t.size === 0 ? ye.delete(e) : ye.set(e, new Set(t.keys())), tt(r);
}
async function ge(e, t, r, n) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && se.has(e))
    return await ge(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await St(r, e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return q(e) > 65536 && o("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || o("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && o("Resource_limit");
    const i = [];
    for (let s = 0; s < e.length; s++)
      i.push(await ge(e[s], t + 1, [...r, String(s)], n));
    return i;
  }
  if (typeof e == "object") {
    const i = Object.getPrototypeOf(e);
    i !== Object.prototype && i !== null && o("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e)) {
      q(a) > 128 && o("Resource_limit");
      const l = e[a];
      l !== void 0 && (s[a] = await ge(l, t + 1, [...r, a], n));
    }
    return s;
  }
  o("Invalid_request");
}
const Ee = /* @__PURE__ */ new Map();
let Pe = !1, xe = !1, je = !1;
function rt() {
  if (Ee.size !== 0) {
    if (!L) {
      je = !0;
      return;
    }
    xe = !0, !Pe && (Pe = !0, Te(Promise.resolve().then(Tt)));
  }
}
async function Ue(e, t) {
  const r = /* @__PURE__ */ new Map();
  try {
    const n = await ge(await t(), 0, [e], r);
    await c((i) => i.setUiTree(e, n)), Ot(e, r);
  } catch (n) {
    throw Ct(e, r), n;
  }
}
async function Tt() {
  for (; xe; ) {
    xe = !1;
    for (const [e, t] of Ee)
      try {
        await Ue(e, t);
      } catch (r) {
        M("error", [r instanceof Error ? r : String(r)]);
      }
  }
  Pe = !1;
}
const se = /* @__PURE__ */ new WeakSet();
function Bt(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, rt());
    }
  };
  return se.add(r), r;
}
function me(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), q(e) > 64 && o("Resource_limit"), e;
}
function h(e, t) {
  for (const r of Object.keys(e))
    t.includes(r) || o("Invalid_request");
}
function y(e, t) {
  return Object.freeze({ type: e, ...t });
}
const d = A({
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
    return Array.isArray(e) ? y("row", { children: e }) : (h(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !se.has(e.flexWrap) && o("Invalid_request"), y("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return y("grid", { columns: 1, children: e });
    h(e, ["columns", "gap", "padding", "children"]);
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && se.has(r)) && o("Invalid_request"), y("grid", { ...e, children: t ?? e.children });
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
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && se.has(t)) && o("Invalid_request"), y("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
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
function le(e, t, r) {
  if (!V) return Promise.reject(new S("Unsupported"));
  typeof r != "function" && o("Invalid_request");
  const n = f(t);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && o("Invalid_request"), e === "shortcut" && typeof n.binding != "string" && o("Invalid_request");
  const i = {
    kind: e,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (i.icon = n.icon), typeof n.text == "string" && n.text.length > 0 && n.text.length <= 8 && (i.text = n.text), n.flip === !0 && (i.flip = !0), typeof n.binding == "string" && (i.binding = n.binding), c(
    (s) => s.registerChrome(
      f(i),
      (a, l) => ce(a, async () => (await r(l), []))
    )
  );
}
function Le(e) {
  const t = f(e);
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
const ee = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, Ve = {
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
  return typeof t != "function" && o("Invalid_request"), ee[e].push(t), Ve[e] ? Promise.resolve() : c(
    (r) => r.subscribeEvent(
      e,
      (n, i) => ce(n, async () => {
        const s = f(i);
        for (const a of ee[e]) await a(s);
        return [];
      })
    )
  ).then(
    () => {
      Ve[e] = !0;
    },
    (r) => {
      const n = ee[e].indexOf(t);
      throw n >= 0 && ee[e].splice(n, 1), r;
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
function Ke(e) {
  const t = f(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t;
  for (const l of Object.keys(r))
    ["url", "method", "headers", "body"].includes(l) || o("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && o("Invalid_request"), q(r.url) > 2048 && o("Resource_limit");
  const i = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  Et.includes(i) || o("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && o("Invalid_request");
    const l = Object.entries(r.headers);
    l.length > 32 && o("Resource_limit");
    const p = /* @__PURE__ */ new Set();
    for (const [k, w] of l) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(k) || q(k) > 64 || typeof w != "string" || /[\u0000-\u001f\u007f]/.test(w)) && o("Invalid_request"), q(w) > 2048 && o("Resource_limit");
      const O = k.toLowerCase();
      (Ut.has(O) || p.has(O)) && o("Invalid_request"), p.add(O), s[k] = w;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && o("Invalid_request"), q(r.body) > 24 * 1024 && o("Resource_limit"));
  const a = { url: r.url, method: i, headers: s };
  return typeof r.body == "string" && (a.body = r.body), f(a);
}
function Rt(e) {
  const t = f(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && o("Invalid_request"), A({
    status: r.status,
    headers: Je(r.headers),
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
async function Dt(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = ae.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Je(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (ae.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (ae.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function Mt() {
  if (!Q) {
    const e = E(
      "network",
      (t) => Dt(t)
    );
    Q = e, e.catch(() => {
      Q === e && (Q = null);
    });
  }
  return Q;
}
function Wt(e, t) {
  const r = f(t), n = ["key", "title", "width", "height", "chrome"];
  (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => !n.includes(s)) || typeof r.key != "string" || typeof r.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.title.length || r.width !== void 0 && (typeof r.width != "number" || r.width <= 0 || r.width > 1) || r.height !== void 0 && (typeof r.height != "number" || r.height <= 0 || r.height > 1) || r.chrome !== void 0 && r.chrome !== "framed" && r.chrome !== "frameless") && o("Invalid_request"), (q(r.key) > 64 || q(r.title) > 128) && o("Resource_limit");
  const i = { key: r.key, title: r.title, kind: e };
  return typeof r.width == "number" && (i.width = r.width), typeof r.height == "number" && (i.height = r.height), typeof r.chrome == "string" && (i.chrome = r.chrome), i;
}
async function ve(e, t, r) {
  r !== void 0 && typeof r != "function" && o("Invalid_request");
  const n = Wt(e, t), i = n.key;
  await c((s) => s.registerSurface(n)), r !== void 0 && (await Ue(i, r), Ee.set(i, r));
}
function m(e, ...t) {
  const r = f([e, ...t]);
  return c((n) => n.graphSchema(r));
}
const ue = /* @__PURE__ */ new Set();
function Ge(e) {
  typeof e != "function" && o("Invalid_request"), (!G?.grantedCapabilities.includes("graph_read") || !G.grantedCapabilities.includes("db_query")) && o("Permission_denied"), ee.db.length || E("db", async (r) => {
    for (const n of [...ue])
      ue.has(n) && await n(r);
  });
  const t = (r) => e(r);
  return ue.add(t), () => {
    ue.delete(t);
  };
}
const _ = A({
  ready: kt,
  get baseInfo() {
    return G || o("Invalid_request"), G;
  },
  Editor: A({
    getAllTags: () => m("getAllTags"),
    getAllProperties: () => m("getAllProperties"),
    getTagsByName: (e) => m("getTagsByName", e),
    getTag: (e) => m("getTag", u(e)),
    getTagObjects: (e) => m("getTagObjects", u(e)),
    getProperty: (e) => m("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: r, ...n } = t;
      if (r === void 0)
        return m("createTag", e, n);
      const i = f(r);
      Array.isArray(i) || o("Invalid_request"), i.length > 32 && o("Resource_limit");
      for (const s of i)
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), J(s.name);
      return m("createTagWithProperties", e, n, i);
    },
    upsertProperty(e, t = {}, r = {}) {
      return m("upsertProperty", e, t, r);
    },
    removeProperty: (e) => m("removeProperty", e),
    addBlockTag(e, t) {
      return m("addBlockTag", u(e), u(t));
    },
    removeBlockTag(e, t) {
      return m("removeBlockTag", u(e), u(t));
    },
    addTagProperty(e, t) {
      return m("addTagProperty", u(e), u(t));
    },
    removeTagProperty(e, t) {
      return m("removeTagProperty", u(e), u(t));
    },
    addTagExtends(e, t) {
      return m("addTagExtends", u(e), u(t));
    },
    removeTagExtends(e, t) {
      return m("removeTagExtends", u(e), u(t));
    },
    setPropertyNodeTags(e, t) {
      return m("setPropertyNodeTags", u(e), t);
    },
    addPropertyValueChoices(e, t) {
      return m("addPropertyValueChoices", u(e), t.map(u));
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
      (e === null || typeof e != "object") && o("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await c((r) => r.setBulletThreading(t));
    },
    insertBatchBlock(e, t, r = {}) {
      const n = u(e), i = pt(t), s = ht(r);
      return c((a) => a.insertBatchBlock(n, i, s));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = u(e), i = B(t), s = $e(r);
      return c(
        (a) => a.insertPageBlock(n, i, "prepend", s)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = u(e), i = B(t), s = $e(r);
      return c(
        (a) => a.insertPageBlock(n, i, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const r = u(e), n = oe(t, !0);
      return c((i) => i.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = u(e), n = oe(t);
      return c((i) => i.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = u(e), i = B(t), s = f(r);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      const { properties: a = {}, ...l } = s, p = oe(a), k = be(l);
      return c(
        (w) => w.createBlockWithProperties(n, i, k, p)
      );
    },
    getCurrentPageBlocksTree() {
      return c((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return c((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = u(e), n = gt(t);
      return c((i) => i.getBlockProperty(r, n));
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
      const n = u(e), i = u(t), s = f(r);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([a, l]) => !["before", "children"].includes(a) || typeof l != "boolean"
      ) || s.before && s.children) && o("Invalid_request"), c((a) => a.moveBlock(n, i, s));
    },
    createPage(e, t, r = {}) {
      const n = B(e), i = f(r);
      if (n.trim() || o("Invalid_request"), t !== void 0) {
        const s = f(t);
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Object.keys(s).length && o("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const [s, a] of Object.entries(i))
        s === "customUUID" ? (typeof a != "string" && o("Invalid_request"), be({ customUUID: a })) : s === "redirect" ? a !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(s) ? o("Unsupported") : o("Invalid_request");
      return c((s) => s.createPage(n, i));
    },
    renamePage(e, t) {
      const r = u(e), n = B(t);
      return n.trim() || o("Invalid_request"), c((i) => i.renamePage(r, n));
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
      const r = He(t), n = u(e);
      return c(
        (i) => r ? i.getBlockTree(n) : i.getBlock(n)
      );
    },
    getPage(e, t) {
      He(t) && o("Unsupported");
      const r = u(e);
      return c((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = u(e);
      return c((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = u(e), i = B(t), s = be(r);
      return c((a) => a.insertBlock(n, i, s));
    },
    updateBlock(e, t, r = {}) {
      const n = u(e), i = B(t), s = f(r);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      for (const l of Object.keys(s))
        l === "schema" && o("Unsupported"), l !== "properties" && o("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && o("Invalid_request"), Object.keys(a).length > 32 && o("Resource_limit");
      for (const [l, p] of Object.entries(a))
        J(l), p !== null && !["string", "number", "boolean"].includes(typeof p) && o("Unsupported");
      return c(
        (l) => l.updateBlock(
          n,
          i,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const i = u(e), s = J(t), a = f(r);
      if (a === null && o("Invalid_request"), Array.isArray(a) || n?.reset || n?.entityId) {
        const l = f(n ?? {});
        for (const [p, k] of Object.entries(l))
          (!["reset", "entityId"].includes(p) || typeof k != "boolean") && o("Invalid_request");
        return m(
          "assignProperty",
          i,
          s,
          Array.isArray(a) ? a : [a],
          l.reset ?? !1,
          l.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && o("Unsupported"), bt(n, ["reset", "entityId"], !0), c((l) => l.upsertBlockProperty(i, s, a));
    },
    removeBlockProperty(e, t) {
      const r = u(e), n = J(t);
      return c((i) => i.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = u(e);
      return c((r) => r.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return le("block-context-menu", e, t);
    }
  }),
  DB: A({
    onChanged: Ge,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), Ge(({ blocks: r, txData: n, txMeta: i }) => {
        const s = r.find((a) => a.uuid === e);
        if (s) return t(s, n, i);
      });
    },
    q: Fe,
    datascriptQuery: Fe,
    querySimple: Pt
  }),
  state: Bt,
  ui: d,
  useSettingsSchema(e) {
    if (!V) return Promise.reject(new S("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((r) => {
      const n = f(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && o("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && o("Invalid_request"), n;
    });
    return c((r) => r.useSettingsSchema(t));
  },
  Settings: A({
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
      const r = f(t);
      return typeof r != "boolean" && typeof r != "number" && typeof r != "string" && o("Unsupported"), c((n) => n.updateSetting(e, r));
    }
  }),
  Network: A({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = Ke(e);
      return Rt(await c((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = Ke(e), n = zt(t);
      await Mt();
      const i = f(await c((a) => a.networkFetchStream(r)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && o("Invalid_request");
      const s = i.streamId;
      return ae.set(s, n), A({
        streamId: s,
        async cancel() {
          ae.delete(s), await c((a) => a.networkCancelStream(s));
        }
      });
    }
  }),
  UI: A({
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
      const i = await c((a) => a.showToast(e, n)), s = f(i);
      return typeof s.key == "string" ? s.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return ve("panel", e, t);
    },
    async setTree(e, t) {
      const r = me(e);
      await Ue(r, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && o("Invalid_request"), ve("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && o("Invalid_request"), ve("popup", e, t);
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
      const r = me(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await c((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = me(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await c((n) => n.exportSurfaceSvg(r, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return E("key", e);
    }
  }),
  App: A({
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
      return le("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return le("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return le("command-palette", e, t);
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
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    }
  }),
  Commands: A({
    registerEditorCommand(e, t) {
      if (!V) return Promise.reject(new S("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const r = f(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((i) => {
        const s = i.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && o("Invalid_request"), (q(r.key) > 64 || q(r.label) > 128) && o("Resource_limit");
      const n = { key: r.key, label: r.label };
      return c(
        (i) => i.registerEditorCommand(
          n,
          (s) => ce(s, async () => {
            const a = await t();
            return f(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: _ });
Object.defineProperty(globalThis, "console", {
  value: A({
    log: (...e) => M("info", e),
    info: (...e) => M("info", e),
    warn: (...e) => M("warn", e),
    error: (...e) => M("error", e),
    debug: (...e) => M("debug", e)
  })
});
async function nt() {
  for (; ; ) {
    for (; K.size; ) await Promise.allSettled([...K]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), K.size) {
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
    return je && (je = !1, rt()), await nt(), r;
  } finally {
    try {
      for (; ie.length; ) {
        const r = ie.shift();
        await c((n) => n.log(r.level, r.text));
      }
      if (H) {
        const r = H;
        H = 0, await c(
          (n) => n.log("warn", `${r} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      ie.length = 0, Ae = 0, H = 0, L = null;
    }
  }
}
async function nr(e) {
  if (V && o("Invalid_request"), _e) return [];
  V = !0;
  try {
    return await ce(e, async () => {
      G = mt(await c((r) => r.getPluginInfo())), _e = !0;
      const t = [];
      for (const r of qe.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const n = r.callback?.(G);
            return r.resolve(), n;
          }).then(
            () => r.resolve(),
            (n) => {
              throw r.reject(n), n;
            }
          )
        );
      return await Promise.all(t), await nt(), [];
    });
  } catch (t) {
    for (const r of qe.splice(0))
      r.reject(t);
    throw t;
  } finally {
    V = !1;
  }
}
const P = ["U", "R", "F", "D", "L", "B"], Xe = ["", "'", "2"], D = 34, te = 4, W = D * 3 + te * 2, Re = 12, j = W + Re, I = 20, Se = I * 2 + W * 4 + Re * 3, Ce = I * 2 + W * 3 + Re * 2, Nt = "#111c2df2", Ht = "#31445f", re = "#e5edf7", ne = "#91a4bd", Ze = "#38bdf8", $t = "#172335", Ft = "#0f172a", N = _.state(0), ot = _.state(0), C = _.state([]), pe = _.state([]), z = _.state("U"), X = _.state("Solved cube. Scramble it or click a face/button to turn."), v = { scale: 1, offsetX: 0, offsetY: 0, panelWidth: 272, compact: !1 };
let fe = null, ke = 2654435769;
const Ye = {
  U: "#f8fafc",
  R: "#dc2626",
  F: "#16a34a",
  D: "#facc15",
  L: "#f97316",
  B: "#2563eb"
}, Lt = /* @__PURE__ */ new Set(["U", "D"]), Vt = { U: 0, R: 1, F: 2, D: 3, L: 4, B: 5 }, it = [
  { face: "U", x: I + j, y: I },
  { face: "L", x: I, y: I + j },
  { face: "F", x: I + j, y: I + j },
  { face: "R", x: I + j * 2, y: I + j },
  { face: "B", x: I + j * 3, y: I + j },
  { face: "D", x: I + j, y: I + j * 2 }
], st = {
  U: { normal: [0, 1, 0], right: [1, 0, 0], down: [0, 0, 1] },
  R: { normal: [1, 0, 0], right: [0, 0, -1], down: [0, -1, 0] },
  F: { normal: [0, 0, 1], right: [1, 0, 0], down: [0, -1, 0] },
  D: { normal: [0, -1, 0], right: [1, 0, 0], down: [0, 0, -1] },
  L: { normal: [-1, 0, 0], right: [0, 0, 1], down: [0, -1, 0] },
  B: { normal: [0, 0, -1], right: [-1, 0, 0], down: [0, -1, 0] }
}, at = (e, t) => e[0] * t[0] + e[1] * t[1] + e[2] * t[2], Kt = (e, t) => [
  e[1] * t[2] - e[2] * t[1],
  e[2] * t[0] - e[0] * t[2],
  e[0] * t[1] - e[1] * t[0]
], Qe = (e, t) => {
  const r = Kt(e, t), n = at(e, t);
  return [
    -r[0] + e[0] * n,
    -r[1] + e[1] * n,
    -r[2] + e[2] * n
  ];
}, ct = (e, t) => `${e.join(",")}|${t.join(",")}`, Oe = [], lt = /* @__PURE__ */ new Map();
for (const e of P) {
  const t = st[e];
  for (let r = 0; r < 3; r += 1)
    for (let n = 0; n < 3; n += 1) {
      const i = [0, 0, 0];
      for (let s = 0; s < 3; s += 1)
        i[s] = t.normal[s] + (n - 1) * t.right[s] + (r - 1) * t.down[s];
      lt.set(ct(i, t.normal), Oe.length), Oe.push({ position: i, normal: [...t.normal] });
    }
}
function ze() {
  return P.flatMap((e) => Array(9).fill(e));
}
let Z = ze();
function Gt(e, t) {
  const r = st[t].normal, n = [...e];
  return Oe.forEach((i, s) => {
    if (at(i.position, r) !== 1) return;
    const a = Qe(r, i.position), l = Qe(r, i.normal), p = lt.get(ct(a, l));
    p !== void 0 && (n[p] = e[s]);
  }), n;
}
function De(e) {
  const t = e.endsWith("2") ? 2 : e.endsWith("'") ? 3 : 1;
  for (let r = 0; r < t; r += 1) Z = Gt(Z, e[0]);
}
function $() {
  return Z.every((e, t) => e === P[Math.floor(t / 9)]);
}
function we() {
  return ke = Math.imul(ke, 1664525) + 1013904223 >>> 0, ke / 4294967296;
}
function F(e, t) {
  return `${e}${t}`;
}
function Xt(e) {
  if (e.endsWith("2")) return e;
  const t = e[0];
  return F(t, e.endsWith("'") ? "" : "'");
}
function Zt() {
  const e = {};
  for (const t of P) {
    const r = Vt[t] * 9;
    e[t] = Z.slice(r, r + 9);
  }
  return e;
}
function ut(e) {
  if ($()) {
    X.value = C.value.length ? `Solved in ${C.value.length} turns. Scramble again or reset.` : "Solved cube. Scramble it or click a face/button to turn.";
    return;
  }
  X.value = e ?? "Keep turning. Click a sticker for a clockwise face turn, or use notation buttons.";
}
function de(e) {
  De(e), C.value = [...C.value, e], N.value += 1, ut(`${e} applied. ${$() ? "Solved!" : "Cube is still mixed."}`);
}
function Yt() {
  const e = C.value, t = e[e.length - 1];
  if (!t) {
    X.value = "Nothing to undo yet.", N.value += 1;
    return;
  }
  De(Xt(t)), C.value = e.slice(0, -1), N.value += 1, ut(`Undid ${t}.`);
}
function Qt() {
  Z = ze(), C.value = [], pe.value = [], N.value += 1, X.value = "Solved cube. Scramble it or click a face/button to turn.";
}
function Jt() {
  Z = ze();
  const e = [];
  let t = null;
  for (let r = 0; r < 18; r += 1) {
    let n = P[Math.floor(we() * P.length)];
    for (; n === t; ) n = P[Math.floor(we() * P.length)];
    const i = Xe[Math.floor(we() * Xe.length)];
    e.push(F(n, i)), t = n;
  }
  for (const r of e) De(r);
  C.value = [], pe.value = e, N.value += 1, X.value = "Scrambled. Solve it with face clicks or notation buttons.";
}
function er(e, t) {
  for (const r of it)
    if (e >= r.x && e < r.x + W && t >= r.y && t < r.y + W) return r;
  return null;
}
function tr(e) {
  const t = e;
  if (!t || typeof t.x != "number" || typeof t.y != "number") return null;
  const r = v.scale || 1;
  return er(t.x / r, t.y / r)?.face ?? null;
}
async function rr() {
  try {
    const t = (await _.App.getHostInfo())?.viewport, r = typeof t?.width == "number" && t.width > 0 ? t.width : 1150, n = typeof t?.height == "number" && t.height > 0 ? t.height : 760, i = r < 560 ? 150 : r < 760 ? 200 : 292;
    v.panelWidth = i, v.compact = n < 560;
    const s = Math.max(80, r - i - 54), a = Math.max(180, n - 16), l = Math.max(0.18, Math.min(1.08, Math.min(s / Se, a / Ce)));
    v.scale = l, v.offsetX = 12 + Math.max(0, (s - Se * l) / 2), v.offsetY = 8 + Math.max(0, (a - Ce * l) / 2);
  } catch {
    v.scale = 0.9, v.offsetX = 20, v.offsetY = 8;
  }
  ot.value += 1;
}
function T(e, t, r = "outline") {
  return d.button({ label: e, variant: r, onPress: t });
}
function Ie(e, t) {
  return d.row({ main: "space-between", cross: "center" }, [
    d.text({ content: e, size: 12, color: ne }),
    d.text({ content: t, size: 12, weight: 650, color: re })
  ]);
}
_.ready(async () => {
  async function e() {
    await rr(), await _.UI.setPopupVisible("main", !0);
  }
  await _.App.registerToolbarItem(
    { key: "rubiks-cube-game", label: "Open Rubik's Cube", icon: "grid-3x3" },
    e
  ), await _.App.registerCommandPalette(
    { key: "rubiks-cube-game-open", label: "Rubik's Cube: open game" },
    e
  ), await _.UI.popup({ key: "main", title: "Rubik's Cube", width: 1, height: 1, chrome: "frameless" }, () => {
    N.value, ot.value;
    const t = v.scale, r = (g) => g * t, n = (g) => Math.max(1, Math.round(r(g))), i = Zt(), s = C.value, a = s.length ? s[s.length - 1] : null, l = a ? a[0] : null, p = [
      d.positioned({
        key: "net-surface",
        x: 0,
        y: 0,
        child: d.column({ width: n(Se), height: n(Ce), background: $t, borderColor: "#29415f", borderWidth: n(2), cornerRadius: n(14) }, [])
      })
    ];
    for (const g of it) {
      const b = g.face === l;
      p.push(d.positioned({
        key: `face-shell-${g.face}`,
        x: r(g.x - 3),
        y: r(g.y - 3),
        child: d.column({
          width: n(W + 6),
          height: n(W + 6),
          background: b ? "#0ea5e733" : "#00000000",
          borderColor: b ? Ze : "#26374f",
          borderWidth: n(b ? 3 : 1),
          cornerRadius: n(8)
        }, [])
      })), i[g.face].forEach((Y, x) => {
        const Me = Math.floor(x / 3), ft = x % 3, We = Y, dt = x === 4;
        p.push(d.positioned({
          key: `sticker-${g.face}-${x}`,
          x: r(g.x + ft * (D + te)),
          y: r(g.y + Me * (D + te)),
          child: d.column({
            width: n(D),
            height: n(D),
            background: Ye[We],
            borderColor: Ft,
            borderWidth: n(1),
            cornerRadius: n(5)
          }, [])
        })), dt && p.push(d.positioned({
          key: `center-${g.face}`,
          x: r(g.x + D + te + 12),
          y: r(g.y + D + te + 9),
          child: d.text({ content: g.face, size: n(12), weight: 800, color: Lt.has(We) ? "#111827" : "#f8fafc" })
        }));
      });
    }
    const k = s.slice(-10), w = k.length ? k.join(" ") : "No turns yet.", O = pe.value.length ? pe.value.join(" ") : "No active scramble.", U = [
      d.row({ gap: 6, flexWrap: !0, cross: "center" }, [
        d.text({ content: `Face: ${z.value}`, size: 12, weight: 800, color: Ye[z.value] }),
        T("Change", () => {
          const g = P.indexOf(z.value);
          z.value = P[(g + 1) % P.length], N.value += 1;
        }, "outline")
      ]),
      d.row({ gap: 6, flexWrap: !0 }, [
        T("Clockwise", () => de(F(z.value, "")), "primary"),
        T("Inverse", () => de(F(z.value, "'")), "outline"),
        T("Half turn", () => de(F(z.value, "2")), "outline")
      ])
    ], R = d.column({ gap: 11, padding: 16, width: v.panelWidth, background: Nt, borderColor: Ht, borderWidth: 1, cornerRadius: 16 }, [
      d.row({ main: "space-between", cross: "center" }, [
        d.text({ content: "Rubik's Cube", size: 20, weight: 750, color: re }),
        d.text({ content: $() ? "solved" : "mixed", size: 11, weight: 700, color: $() ? "#34d399" : Ze })
      ]),
      d.text({ content: X.value, size: 13, color: $() && s.length ? "#6ee7b7" : re, lineHeight: 19 }),
      d.column({ gap: 7 }, [
        Ie("Turns", String(s.length)),
        Ie("Last turn", a ?? "—"),
        Ie("State", $() ? "Solved" : "Mixed")
      ]),
      d.row({ gap: 8, flexWrap: !0 }, [
        T("Scramble", Jt, "primary"),
        T("Undo", Yt, "outline"),
        T("Reset", Qt, "outline")
      ]),
      d.column({ gap: 7 }, [
        d.text({ content: "Face turns", size: 11, weight: 700, color: ne }),
        ...U
      ]),
      ...v.compact ? [] : [
        d.column({ gap: 6 }, [
          d.text({ content: "Scramble", size: 11, weight: 700, color: ne }),
          d.text({ content: O, size: 11, color: re, mono: !0, lineHeight: 16 })
        ]),
        d.column({ gap: 6 }, [
          d.text({ content: "Latest turns", size: 11, weight: 700, color: ne }),
          d.text({ content: w, size: 11, color: re, mono: !0, lineHeight: 16 })
        ]),
        d.text({ content: "Click any sticker to turn that face clockwise, or select a face and apply clockwise, inverse, or half turns in standard notation.", size: 11, color: ne, lineHeight: 16 })
      ],
      T("Close", () => void _.UI.setPopupVisible("main", !1), "outline")
    ]);
    return d.overlay([
      d.canvas({
        children: p,
        background: "#1f2937",
        offsetX: v.offsetX,
        offsetY: v.offsetY,
        scale: 1,
        panEnabled: !0,
        onViewport: (g) => {
          const b = g;
          !b || typeof b.offsetX != "number" || (v.offsetX = b.offsetX, v.offsetY = b.offsetY ?? v.offsetY);
        },
        onPointer: (g) => {
          const b = g, Y = tr(g);
          if (b?.type === "down") {
            fe = Y && typeof b.x == "number" && typeof b.y == "number" ? { face: Y, x: b.x, y: b.y } : null;
            return;
          }
          if (b?.type === "cancel") {
            fe = null;
            return;
          }
          if (b?.type !== "up") return;
          const x = fe;
          if (fe = null, !x || Y !== x.face || typeof b.x != "number" || typeof b.y != "number") return;
          Math.hypot(b.x - x.x, b.y - x.y) <= 8 && de(F(x.face, ""));
        }
      }),
      d.align({ alignment: "top-trailing", child: d.column({ padding: 18 }, [d.scroll(R)]) })
    ]);
  });
});
export {
  nr as run
};
