const Me = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class W extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const it = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function o(e) {
  throw new W(e);
}
function C(e) {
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
  function i(a) {
    const l = C(a);
    return r += l, (l > 32768 || r > 65536) && o("Resource_limit"), a;
  }
  function s(a, l) {
    if ((++t > 4096 || l > 16 || (r += 16) > 65536) && o("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return i(a);
    if (typeof a == "number")
      return Number.isFinite(a) || o("Invalid_request"), a;
    (typeof a != "object" || n.has(a)) && o("Invalid_request");
    const b = Array.isArray(a), g = Object.getPrototypeOf(a);
    (b ? g !== Array.prototype : g !== Object.prototype && g !== null) && o("Invalid_request"), n.add(a);
    try {
      const w = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(w).some((O) => typeof O != "string") && o("Invalid_request"), b)
        return a.length > 4096 && o("Resource_limit"), Object.keys(w).length !== a.length + 1 && o("Invalid_request"), Array.from({ length: a.length }, (O, E) => {
          const J = w[String(E)];
          return (!J || !("value" in J)) && o("Invalid_request"), s(J.value, l + 1);
        });
      const j = /* @__PURE__ */ Object.create(null);
      for (const O of Object.keys(w)) {
        const E = w[O];
        "value" in E || o("Invalid_request"), E.value !== void 0 && (j[i(O)] = s(E.value, l + 1));
      }
      return j;
    } finally {
      n.delete(a);
    }
  }
  return s(e, 0);
}
function f(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && o("Invalid_request"), e;
  if (typeof e == "string")
    return d(e), e.length || o("Invalid_request"), e;
  const t = d(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && o("Invalid_request"), { uuid: t.uuid };
}
function De(e) {
  if (e === void 0) return !1;
  const t = d(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function st(e) {
  typeof e != "string" && o("Invalid_request"), d(e);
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
function Ke(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function ke(e) {
  const t = d(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema"].includes(r) && o("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && o("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(r) || typeof n != "boolean") && o("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && o("Invalid_request"), t;
}
function ie(e, t = !1) {
  const r = d(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && o("Resource_limit");
  for (const [i, s] of n)
    ne(i), s === null ? t || o("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && o("Unsupported");
  return Object.fromEntries(n);
}
function at(e) {
  const t = d(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && o("Invalid_request"), r === "keepUUID" && n && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function ct(e) {
  const t = d(e);
  let r = 0, n = 0;
  const i = (s) => {
    ++r > 32 && o("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
    for (const l of Object.keys(s))
      (l === "uuid" || l === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(l) || o("Invalid_request");
    typeof s.content != "string" && o("Invalid_request");
    const a = ie(
      "properties" in s ? s.properties : {}
    );
    return n += Object.keys(a).length, n > 32 && o("Resource_limit"), "children" in s && !Array.isArray(s.children) && o("Invalid_request"), {
      content: N(s.content),
      properties: a,
      children: Array.isArray(s.children) ? s.children.map(i) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(i);
}
function We(e) {
  const t = d(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && o("Invalid_request"), ie("properties" in t ? t.properties : {});
}
function ne(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && o("Invalid_request"), C(e) > 64 && o("Resource_limit"), e;
}
function N(e) {
  return typeof e != "string" && o("Invalid_request"), d(e);
}
function lt(e, t, r = !1) {
  if (e === void 0) return;
  const n = d(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  for (const [i, s] of Object.entries(n))
    t.includes(i) || o("Invalid_request"), r && typeof s != "boolean" && o("Invalid_request"), (!r || s !== !1) && o("Unsupported");
}
function ut(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > Me.length || t.some((r) => !Me.includes(r)) || new Set(t).size !== t.length) && o("Invalid_request"), T({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let F = null, Q = null, Ae = !1, K = !1;
const X = /* @__PURE__ */ new Set(), qe = [], se = [];
let Pe = 0;
function Ce(e) {
  return X.add(e), Promise.prototype.then.call(
    e,
    () => X.delete(e),
    () => X.delete(e)
  ), e;
}
class ft extends Promise {
  then(t, r) {
    return Ce(super.then(t, r));
  }
}
function c(e) {
  if (!F) return Promise.reject(new W("Invalid_request"));
  const t = e(F).catch((r) => {
    throw typeof r == "string" && it.has(r) ? new W(r) : r;
  });
  return Ce(t);
}
function dt(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new W("Unsupported")) : Ae ? e === void 0 ? Promise.resolve() : Promise.reject(new W("Unsupported")) : new ft(
    (t, r) => qe.push({ callback: e, resolve: t, reject: r })
  );
}
const yt = 32, gt = 8192, ht = 2048;
let Z = 0;
function pt(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(d(e));
  } catch (t) {
    if (t instanceof W) return `<${t.code}>`;
    throw t;
  }
}
function vt(e, t) {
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
function $(e, t) {
  if (se.length >= yt) {
    Z++;
    return;
  }
  const r = vt(
    t.map(pt).join(" "),
    ht
  ), n = C(r);
  if (Pe + n > gt) {
    Z++;
    return;
  }
  Pe += n, se.push({ level: e, text: r });
}
function Ne(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const r = d({ query: e, inputs: t });
  return c(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function mt(e) {
  const t = d(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const r of Object.keys(t)) r !== "text" && o("Unsupported");
  return c((r) => r.querySimple(t));
}
const Oe = /* @__PURE__ */ new Map(), ve = /* @__PURE__ */ new Map(), he = /* @__PURE__ */ new Map();
function bt(e) {
  let t = "";
  for (const r of e) t += `${r.length}:${r}`;
  return t;
}
function kt(e) {
  return c(
    (t) => t.allocateCallback(
      (r, n) => le(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function wt(e, t, r) {
  const n = bt(e);
  r.set(n, t);
  let i = ve.get(n);
  return i || (i = kt((s) => {
    const a = Oe.get(n);
    if (a) return a(s);
  }), ve.set(n, i)), i;
}
function Xe(e) {
  Oe.delete(e);
  const t = ve.get(e);
  return t ? (ve.delete(e), t) : null;
}
function Qe(e) {
  e.length !== 0 && Promise.all(e).then((t) => c((r) => r.releaseCallbacks(t))).catch(
    (t) => $("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function It(e, t) {
  const r = he.get(e), n = [];
  for (const i of t.keys())
    if (!r || !r.has(i)) {
      const s = Xe(i);
      s && n.push(s);
    }
  Qe(n);
}
function _t(e, t) {
  const r = [];
  for (const n of [...he.get(e) ?? []])
    if (!t.has(n)) {
      const i = Xe(n);
      i && r.push(i);
    }
  for (const [n, i] of t) Oe.set(n, i);
  t.size === 0 ? he.delete(e) : he.set(e, new Set(t.keys())), Qe(r);
}
async function pe(e, t, r, n) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && ae.has(e))
    return await pe(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await wt(r, e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return C(e) > 65536 && o("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || o("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && o("Resource_limit");
    const i = [];
    for (let s = 0; s < e.length; s++)
      i.push(await pe(e[s], t + 1, [...r, String(s)], n));
    return i;
  }
  if (typeof e == "object") {
    const i = Object.getPrototypeOf(e);
    i !== Object.prototype && i !== null && o("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e)) {
      C(a) > 128 && o("Resource_limit");
      const l = e[a];
      l !== void 0 && (s[a] = await pe(l, t + 1, [...r, a], n));
    }
    return s;
  }
  o("Invalid_request");
}
const Te = /* @__PURE__ */ new Map();
let xe = !1, je = !1, Se = !1;
function Je() {
  if (Te.size !== 0) {
    if (!F) {
      Se = !0;
      return;
    }
    je = !0, !xe && (xe = !0, Ce(Promise.resolve().then(At)));
  }
}
async function Ee(e, t) {
  const r = /* @__PURE__ */ new Map();
  try {
    const n = await pe(await t(), 0, [e], r);
    await c((i) => i.setUiTree(e, n)), _t(e, r);
  } catch (n) {
    throw It(e, r), n;
  }
}
async function At() {
  for (; je; ) {
    je = !1;
    for (const [e, t] of Te)
      try {
        await Ee(e, t);
      } catch (r) {
        $("error", [r instanceof Error ? r : String(r)]);
      }
  }
  xe = !1;
}
const ae = /* @__PURE__ */ new WeakSet();
function qt(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, Je());
    }
  };
  return ae.add(r), r;
}
function we(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), C(e) > 64 && o("Resource_limit"), e;
}
function k(e, t) {
  for (const r of Object.keys(e))
    t.includes(r) || o("Invalid_request");
}
function h(e, t) {
  return Object.freeze({ type: e, ...t });
}
const y = T({
  text(e) {
    return typeof e == "string" ? h("text", { content: e }) : (k(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), h("text", e));
  },
  button(e) {
    return k(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && o("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && o("Invalid_request"), h("button", e);
  },
  input(e) {
    return k(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && o("Invalid_request"), h("text-input", e);
  },
  checkbox(e) {
    return k(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && o("Invalid_request"), h("checkbox", e);
  },
  link(e) {
    return k(e, ["label", "url"]), h("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? h("column", { children: e }) : (k(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), h("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? h("row", { children: e }) : (k(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !ae.has(e.flexWrap) && o("Invalid_request"), h("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return h("grid", { columns: 1, children: e });
    k(e, ["columns", "gap", "padding", "children"]);
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && ae.has(r)) && o("Invalid_request"), h("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return k(e, ["diameter", "fill", "stroke", "strokeWidth"]), h("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return k(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && o("Invalid_request"), h("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? h("overlay", { children: e }) : (k(e, ["alignment", "children"]), h("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return k(e, ["alignment", "child"]), h("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return k(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && o("Invalid_request"), h("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && ae.has(t)) && o("Invalid_request"), h("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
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
    return Array.isArray(e) ? h("canvas", { children: e }) : (k(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && o("Invalid_request"), h("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return k(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && o("Invalid_request"), Object.freeze({ type: "node", ...e });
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
    return k(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), h("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return k(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && o("Invalid_request"), h("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return k(e, ["tex", "display", "color", "fontSize"]), h("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? h("rich-text", { runs: e }) : (k(e, ["runs"]), h("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return k(e, ["key", "group", "child"]), h("drop-target", e);
  },
  dragSource(e) {
    k(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && o("Invalid_request");
    return h("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return k(e, ["uuid", "editable"]), h("block", e);
  }
});
function de(e, t, r) {
  if (!K) return Promise.reject(new W("Unsupported"));
  typeof r != "function" && o("Invalid_request");
  const n = d(t);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && o("Invalid_request"), e === "shortcut" && typeof n.binding != "string" && o("Invalid_request");
  const i = {
    kind: e,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (i.icon = n.icon), typeof n.text == "string" && n.text.length > 0 && n.text.length <= 8 && (i.text = n.text), n.flip === !0 && (i.flip = !0), typeof n.binding == "string" && (i.binding = n.binding), c(
    (s) => s.registerChrome(
      d(i),
      (a, l) => le(a, async () => (await r(l), []))
    )
  );
}
function He(e) {
  const t = d(e);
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
const oe = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, $e = {
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function H(e, t) {
  return typeof t != "function" && o("Invalid_request"), oe[e].push(t), $e[e] ? Promise.resolve() : c(
    (r) => r.subscribeEvent(
      e,
      (n, i) => le(n, async () => {
        const s = d(i);
        for (const a of oe[e]) await a(s);
        return [];
      })
    )
  ).then(
    () => {
      $e[e] = !0;
    },
    (r) => {
      const n = oe[e].indexOf(t);
      throw n >= 0 && oe[e].splice(n, 1), r;
    }
  );
}
const Pt = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], xt = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function Ve(e) {
  const t = d(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t;
  for (const l of Object.keys(r))
    ["url", "method", "headers", "body"].includes(l) || o("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && o("Invalid_request"), C(r.url) > 2048 && o("Resource_limit");
  const i = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  Pt.includes(i) || o("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && o("Invalid_request");
    const l = Object.entries(r.headers);
    l.length > 32 && o("Resource_limit");
    const b = /* @__PURE__ */ new Set();
    for (const [g, w] of l) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(g) || C(g) > 64 || typeof w != "string" || /[\u0000-\u001f\u007f]/.test(w)) && o("Invalid_request"), C(w) > 2048 && o("Resource_limit");
      const j = g.toLowerCase();
      (xt.has(j) || b.has(j)) && o("Invalid_request"), b.add(j), s[g] = w;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && o("Invalid_request"), C(r.body) > 24 * 1024 && o("Resource_limit"));
  const a = { url: r.url, method: i, headers: s };
  return typeof r.body == "string" && (a.body = r.body), d(a);
}
function jt(e) {
  const t = d(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && o("Invalid_request"), T({
    status: r.status,
    headers: Ke(r.headers),
    body: r.body
  });
}
const ce = /* @__PURE__ */ new Map();
let ee = null;
function St(e) {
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
async function Bt(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = ce.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Ke(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (ce.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (ce.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function Ct() {
  if (!ee) {
    const e = H(
      "network",
      (t) => Bt(t)
    );
    ee = e, e.catch(() => {
      ee === e && (ee = null);
    });
  }
  return ee;
}
function Ot(e, t) {
  const r = d(t), n = ["key", "title", "width", "height", "chrome"];
  (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => !n.includes(s)) || typeof r.key != "string" || typeof r.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.title.length || r.width !== void 0 && (typeof r.width != "number" || r.width <= 0 || r.width > 1) || r.height !== void 0 && (typeof r.height != "number" || r.height <= 0 || r.height > 1) || r.chrome !== void 0 && r.chrome !== "framed" && r.chrome !== "frameless") && o("Invalid_request"), (C(r.key) > 64 || C(r.title) > 128) && o("Resource_limit");
  const i = { key: r.key, title: r.title, kind: e };
  return typeof r.width == "number" && (i.width = r.width), typeof r.height == "number" && (i.height = r.height), typeof r.chrome == "string" && (i.chrome = r.chrome), i;
}
async function Ie(e, t, r) {
  r !== void 0 && typeof r != "function" && o("Invalid_request");
  const n = Ot(e, t), i = n.key;
  await c((s) => s.registerSurface(n)), r !== void 0 && (await Ee(i, r), Te.set(i, r));
}
function _(e, ...t) {
  const r = d([e, ...t]);
  return c((n) => n.graphSchema(r));
}
const ye = /* @__PURE__ */ new Set();
function Le(e) {
  typeof e != "function" && o("Invalid_request"), (!Q?.grantedCapabilities.includes("graph_read") || !Q.grantedCapabilities.includes("db_query")) && o("Permission_denied"), oe.db.length || H("db", async (r) => {
    for (const n of [...ye])
      ye.has(n) && await n(r);
  });
  const t = (r) => e(r);
  return ye.add(t), () => {
    ye.delete(t);
  };
}
const x = T({
  ready: dt,
  get baseInfo() {
    return Q || o("Invalid_request"), Q;
  },
  Editor: T({
    getAllTags: () => _("getAllTags"),
    getAllProperties: () => _("getAllProperties"),
    getTagsByName: (e) => _("getTagsByName", e),
    getTag: (e) => _("getTag", f(e)),
    getTagObjects: (e) => _("getTagObjects", f(e)),
    getProperty: (e) => _("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: r, ...n } = t;
      if (r === void 0)
        return _("createTag", e, n);
      const i = d(r);
      Array.isArray(i) || o("Invalid_request"), i.length > 32 && o("Resource_limit");
      for (const s of i)
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), ne(s.name);
      return _("createTagWithProperties", e, n, i);
    },
    upsertProperty(e, t = {}, r = {}) {
      return _("upsertProperty", e, t, r);
    },
    removeProperty: (e) => _("removeProperty", e),
    addBlockTag(e, t) {
      return _("addBlockTag", f(e), f(t));
    },
    removeBlockTag(e, t) {
      return _("removeBlockTag", f(e), f(t));
    },
    addTagProperty(e, t) {
      return _("addTagProperty", f(e), f(t));
    },
    removeTagProperty(e, t) {
      return _("removeTagProperty", f(e), f(t));
    },
    addTagExtends(e, t) {
      return _("addTagExtends", f(e), f(t));
    },
    removeTagExtends(e, t) {
      return _("removeTagExtends", f(e), f(t));
    },
    setPropertyNodeTags(e, t) {
      return _("setPropertyNodeTags", f(e), t);
    },
    addPropertyValueChoices(e, t) {
      return _("addPropertyValueChoices", f(e), t.map(f));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return H("macro-render", e);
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
      const n = f(e), i = ct(t), s = at(r);
      return c((a) => a.insertBatchBlock(n, i, s));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = f(e), i = N(t), s = We(r);
      return c(
        (a) => a.insertPageBlock(n, i, "prepend", s)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = f(e), i = N(t), s = We(r);
      return c(
        (a) => a.insertPageBlock(n, i, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const r = f(e), n = ie(t, !0);
      return c((i) => i.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = f(e), n = ie(t);
      return c((i) => i.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = f(e), i = N(t), s = d(r);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      const { properties: a = {}, ...l } = s, b = ie(a), g = ke(l);
      return c(
        (w) => w.createBlockWithProperties(n, i, g, b)
      );
    },
    getCurrentPageBlocksTree() {
      return c((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return c((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = f(e), n = st(t);
      return c((i) => i.getBlockProperty(r, n));
    },
    getPageProperties(e) {
      const t = f(e);
      return c((r) => r.getPageProperties(t));
    },
    getTodayPage() {
      return c((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && o("Unsupported"), c((t) => t.getAllPages());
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
      const n = f(e), i = f(t), s = d(r);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([a, l]) => !["before", "children"].includes(a) || typeof l != "boolean"
      ) || s.before && s.children) && o("Invalid_request"), c((a) => a.moveBlock(n, i, s));
    },
    createPage(e, t, r = {}) {
      const n = N(e), i = d(r);
      if (n.trim() || o("Invalid_request"), t !== void 0) {
        const s = d(t);
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Object.keys(s).length && o("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const [s, a] of Object.entries(i))
        s === "customUUID" ? (typeof a != "string" && o("Invalid_request"), ke({ customUUID: a })) : s === "redirect" ? a !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(s) ? o("Unsupported") : o("Invalid_request");
      return c((s) => s.createPage(n, i));
    },
    renamePage(e, t) {
      const r = f(e), n = N(t);
      return n.trim() || o("Invalid_request"), c((i) => i.renamePage(r, n));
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
      const r = De(t), n = f(e);
      return c(
        (i) => r ? i.getBlockTree(n) : i.getBlock(n)
      );
    },
    getPage(e, t) {
      De(t) && o("Unsupported");
      const r = f(e);
      return c((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = f(e);
      return c((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = f(e), i = N(t), s = ke(r);
      return c((a) => a.insertBlock(n, i, s));
    },
    updateBlock(e, t, r = {}) {
      const n = f(e), i = N(t), s = d(r);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      for (const l of Object.keys(s))
        l === "schema" && o("Unsupported"), l !== "properties" && o("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && o("Invalid_request"), Object.keys(a).length > 32 && o("Resource_limit");
      for (const [l, b] of Object.entries(a))
        ne(l), b !== null && !["string", "number", "boolean"].includes(typeof b) && o("Unsupported");
      return c(
        (l) => l.updateBlock(
          n,
          i,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const i = f(e), s = ne(t), a = d(r);
      if (a === null && o("Invalid_request"), Array.isArray(a) || n?.reset || n?.entityId) {
        const l = d(n ?? {});
        for (const [b, g] of Object.entries(l))
          (!["reset", "entityId"].includes(b) || typeof g != "boolean") && o("Invalid_request");
        return _(
          "assignProperty",
          i,
          s,
          Array.isArray(a) ? a : [a],
          l.reset ?? !1,
          l.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && o("Unsupported"), lt(n, ["reset", "entityId"], !0), c((l) => l.upsertBlockProperty(i, s, a));
    },
    removeBlockProperty(e, t) {
      const r = f(e), n = ne(t);
      return c((i) => i.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = f(e);
      return c((r) => r.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return de("block-context-menu", e, t);
    }
  }),
  DB: T({
    onChanged: Le,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), Le(({ blocks: r, txData: n, txMeta: i }) => {
        const s = r.find((a) => a.uuid === e);
        if (s) return t(s, n, i);
      });
    },
    q: Ne,
    datascriptQuery: Ne,
    querySimple: mt
  }),
  state: qt,
  ui: y,
  useSettingsSchema(e) {
    if (!K) return Promise.reject(new W("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((r) => {
      const n = d(r);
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
      const r = d(t);
      return typeof r != "boolean" && typeof r != "number" && typeof r != "string" && o("Unsupported"), c((n) => n.updateSetting(e, r));
    }
  }),
  Network: T({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = Ve(e);
      return jt(await c((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = Ve(e), n = St(t);
      await Ct();
      const i = d(await c((a) => a.networkFetchStream(r)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && o("Invalid_request");
      const s = i.streamId;
      return ce.set(s, n), T({
        streamId: s,
        async cancel() {
          ce.delete(s), await c((a) => a.networkCancelStream(s));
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
      const i = await c((a) => a.showToast(e, n)), s = d(i);
      return typeof s.key == "string" ? s.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return Ie("panel", e, t);
    },
    async setTree(e, t) {
      const r = we(e);
      await Ee(r, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && o("Invalid_request"), Ie("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && o("Invalid_request"), Ie("popup", e, t);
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
      const r = we(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await c((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = we(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await c((n) => n.exportSurfaceSvg(r, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return H("key", e);
    }
  }),
  App: T({
    navigate(e) {
      return c((t) => t.navigate(He(e)));
    },
    openInSidebar(e) {
      return c((t) => t.openInSidebar(He(e)));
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
      return H("settings", e);
    },
    onThemeModeChanged(e) {
      return H("theme", e);
    },
    onGraphChanged(e) {
      return H("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return H("link-hover", e);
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
  Commands: T({
    registerEditorCommand(e, t) {
      if (!K) return Promise.reject(new W("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const r = d(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((i) => {
        const s = i.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && o("Invalid_request"), (C(r.key) > 64 || C(r.label) > 128) && o("Resource_limit");
      const n = { key: r.key, label: r.label };
      return c(
        (i) => i.registerEditorCommand(
          n,
          (s) => le(s, async () => {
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
  value: T({
    log: (...e) => $("info", e),
    info: (...e) => $("info", e),
    warn: (...e) => $("warn", e),
    error: (...e) => $("error", e),
    debug: (...e) => $("debug", e)
  })
});
async function et() {
  for (; ; ) {
    for (; X.size; ) await Promise.allSettled([...X]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), X.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function le(e, t) {
  F && o("Invalid_request"), F = e;
  try {
    const r = await t();
    return Se && (Se = !1, Je()), await et(), r;
  } finally {
    try {
      for (; se.length; ) {
        const r = se.shift();
        await c((n) => n.log(r.level, r.text));
      }
      if (Z) {
        const r = Z;
        Z = 0, await c(
          (n) => n.log("warn", `${r} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      se.length = 0, Pe = 0, Z = 0, F = null;
    }
  }
}
async function Wt(e) {
  if (K && o("Invalid_request"), Ae) return [];
  K = !0;
  try {
    return await le(e, async () => {
      Q = ut(await c((r) => r.getPluginInfo())), Ae = !0;
      const t = [];
      for (const r of qe.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const n = r.callback?.(Q);
            return r.resolve(), n;
          }).then(
            () => r.resolve(),
            (n) => {
              throw r.reject(n), n;
            }
          )
        );
      return await Promise.all(t), await et(), [];
    });
  } catch (t) {
    for (const r of qe.splice(0))
      r.reject(t);
    throw t;
  } finally {
    K = !1;
  }
}
const q = 15, G = q * q, U = 34, B = 28, Be = U * (q - 1), Y = Be + B * 2, z = 0, S = 1, V = 2, ge = "#e2e8f0", te = "#94a3b8", Tt = "#151a21f2", Et = "#2a323d", Rt = "#d3a557", Ut = "#7c4a21", Ye = "#5f3517", _e = "#38bdf8", Ge = "#f43f5e";
function re(e) {
  return e === S ? "Black" : "White";
}
function zt(e) {
  return e === S ? V : S;
}
function Ze(e) {
  const t = Math.floor(e / q), r = e % q;
  return `${String.fromCharCode(65 + r)}${t + 1}`;
}
function Re(e, t) {
  return e >= 0 && e < q && t >= 0 && t < q;
}
function tt(e, t, r) {
  const n = Math.floor(t / q), i = t % q, s = [[1, 0], [0, 1], [1, 1], [1, -1]];
  for (const [a, l] of s) {
    const b = [t];
    for (const g of [-1, 1])
      for (let w = 1; w < q; w += 1) {
        const j = n + a * w * g, O = i + l * w * g;
        if (!Re(j, O)) break;
        const E = j * q + O;
        if (e[E] !== r) break;
        g < 0 ? b.unshift(E) : b.push(E);
      }
    if (b.length >= 5) return b;
  }
  return null;
}
function Mt(e, t, r, n, i, s) {
  let a = 1, l = 0;
  for (const b of [-1, 1])
    for (let g = 1; g < 5; g += 1) {
      const w = t + n * g * b, j = r + i * g * b;
      if (!Re(w, j)) break;
      const O = e[w * q + j];
      if (O === s) a += 1;
      else {
        O === z && (l += 1);
        break;
      }
    }
  return a >= 5 ? 1e6 : a === 4 && l === 2 ? 9e4 : a === 4 && l === 1 ? 12e3 : a === 3 && l === 2 ? 4200 : a === 3 && l === 1 ? 700 : a === 2 && l === 2 ? 240 : a === 2 && l === 1 ? 60 : a * 4 + l;
}
function Fe(e, t, r) {
  const n = Math.floor(t / q), i = t % q, s = [[1, 0], [0, 1], [1, 1], [1, -1]];
  let a = 0;
  e[t] = r;
  for (const [b, g] of s) a += Mt(e, n, i, b, g, r);
  e[t] = z;
  const l = 18 - Math.hypot(n - 7, i - 7);
  return a + l;
}
function Dt(e) {
  const t = [];
  for (let i = 0; i < G; i += 1) e[i] === z && t.push(i);
  if (!t.length) return -1;
  if (e[112] === z) return 112;
  for (const i of [V, S])
    for (const s of t) {
      e[s] = i;
      const a = tt(e, s, i) !== null;
      if (e[s] = z, a) return s;
    }
  let r = t[0], n = -1;
  for (const i of t) {
    const s = Fe(e, i, V) * 1.08 + Fe(e, i, S);
    s > n && (n = s, r = i);
  }
  return r;
}
x.ready(async () => {
  const e = x.state(Array(G).fill(z)), t = x.state([]), r = x.state(S), n = x.state(0), i = x.state([]), s = x.state(-1), a = x.state("ai"), l = x.state("Your move as Black. Click an intersection to begin."), b = x.state(0), g = { scale: 1, offsetX: 0, offsetY: 0 };
  function w(v = n.value, u = r.value) {
    v === 3 ? l.value = "Draw. Start a new game to play again." : v ? l.value = `${re(v)} wins. Review the line or start a new game.` : a.value === "ai" ? l.value = u === S ? "Your move as Black." : "Computer is moving as White." : l.value = `${re(u)} to move.`;
  }
  function j(v, u, m) {
    m[v] = u;
    const A = tt(m, v, u);
    return t.value = [...t.value, v], A ? (n.value = u, i.value = A) : t.value.length === G ? (n.value = 3, i.value = []) : r.value = zt(u), A;
  }
  function O(v) {
    if (n.value || e.value[v] !== z || a.value === "ai" && r.value !== S) return;
    const u = e.value.slice();
    if (j(v, r.value, u), !n.value && a.value === "ai") {
      const m = Dt(u);
      m >= 0 && j(m, V, u);
    }
    e.value = u, s.value = -1, w();
  }
  function E(v = a.value) {
    a.value = v, e.value = Array(G).fill(z), t.value = [], r.value = S, n.value = 0, i.value = [], s.value = -1, l.value = v === "ai" ? "Your move as Black. Click an intersection to begin." : "Black to move. Click an intersection to place a stone.";
  }
  function J() {
    if (!t.value.length) {
      l.value = "There is no move to undo.";
      return;
    }
    const v = t.value.length % 2 === 0, u = a.value === "ai" && v && t.value.length >= 2 ? 2 : 1, m = t.value.slice(0, Math.max(0, t.value.length - u)), A = Array(G).fill(z);
    for (let P = 0; P < m.length; P += 1)
      A[m[P]] = P % 2 === 0 ? S : V;
    e.value = A, t.value = m, n.value = 0, i.value = [], r.value = m.length % 2 === 0 ? S : V, l.value = `Undid ${u === 2 ? "the last round" : "the last move"}. ${re(r.value)} to move.`;
  }
  async function rt() {
    try {
      const u = (await x.App.getHostInfo())?.viewport, m = typeof u?.width == "number" && u.width > 0 ? u.width : 1150, A = typeof u?.height == "number" && u.height > 0 ? u.height : 760, P = Math.max(120, m - 330), M = Math.max(180, A - 16), D = Math.max(0.24, Math.min(1.08, Math.min(P / Y, M / Y)));
      g.scale = D, g.offsetX = 12 + Math.max(0, (P - Y * D) / 2), g.offsetY = 8 + Math.max(0, (M - Y * D) / 2);
    } catch {
      g.scale = 0.9, g.offsetX = 20, g.offsetY = 8;
    }
    b.value += 1;
  }
  function nt(v) {
    return {
      x: B + v % q * U,
      y: B + Math.floor(v / q) * U
    };
  }
  function ot(v) {
    const u = v;
    if (!u || typeof u.x != "number" || typeof u.y != "number") return -1;
    const m = g.scale || 1, A = u.x / m, P = u.y / m, M = Math.round((A - B) / U), D = Math.round((P - B) / U);
    if (!Re(D, M)) return -1;
    const fe = B + M * U, be = B + D * U;
    return Math.hypot(A - fe, P - be) <= U * 0.48 ? D * q + M : -1;
  }
  function ue(v, u, m = "outline", A = v) {
    return y.button({
      label: A,
      variant: m,
      onPress: u,
      children: [
        y.row({ paddingHorizontal: 11, paddingVertical: 7, main: "center", cross: "center" }, [
          y.text({ content: v, size: 12, weight: m === "primary" ? 700 : 550 })
        ])
      ]
    });
  }
  function me(v, u) {
    return y.row({ main: "space-between", cross: "center" }, [
      y.text({ content: v, size: 12, color: te }),
      y.text({ content: u, size: 12, weight: 650, color: ge })
    ]);
  }
  await x.UI.popup({ key: "main", title: "Gomoku", width: 1, height: 1, chrome: "frameless" }, () => {
    b.value;
    const v = g.scale, u = (p) => p * v, m = (p) => Math.max(1, Math.round(u(p))), A = (p) => {
      const I = nt(p);
      return { x: u(I.x), y: u(I.y) };
    }, P = [
      y.positioned({
        key: "board-surface",
        x: 0,
        y: 0,
        child: y.column({ width: m(Y), height: m(Y), background: Rt, borderColor: Ut, borderWidth: m(2), cornerRadius: m(14), shadow: !0 }, [])
      })
    ], M = [];
    for (let p = 0; p < q; p += 1) {
      const I = B + p * U;
      M.push({ type: "move", x: u(B), y: u(I) }, { type: "line", x: u(B + Be), y: u(I) }), M.push({ type: "move", x: u(I), y: u(B) }, { type: "line", x: u(I), y: u(B + Be) });
    }
    P.push(y.path({ key: "grid", x: 0, y: 0, commands: M, stroke: Ye, strokeWidth: Math.max(1, v) }));
    for (const p of [3, 7, 11])
      for (const I of [3, 7, 11]) {
        const R = u(B + I * U), L = u(B + p * U);
        P.push(y.positioned({
          key: `hoshi-${p}-${I}`,
          x: R - u(3),
          y: L - u(3),
          child: y.circle({ diameter: m(6), fill: Ye })
        }));
      }
    const D = new Set(i.value);
    for (let p = 0; p < G; p += 1) {
      const I = e.value[p];
      if (I === z) continue;
      const R = A(p), L = t.value.length > 0 && t.value[t.value.length - 1] === p, ze = D.has(p);
      P.push(y.positioned({
        key: `stone-${p}`,
        x: R.x - u(14),
        y: R.y - u(14),
        child: y.circle({
          diameter: m(28),
          fill: I === S ? "#111827" : "#f8fafc",
          stroke: ze ? Ge : L ? _e : I === S ? "#020617" : "#64748b",
          strokeWidth: Math.max(1, u(ze || L ? 3 : 1))
        })
      }));
    }
    if (s.value >= 0 && e.value[s.value] === z && !n.value) {
      const p = A(s.value);
      P.push(y.positioned({
        key: "hover-preview",
        x: p.x - u(13),
        y: p.y - u(13),
        child: y.circle({
          diameter: m(26),
          fill: r.value === S ? "#11182755" : "#f8fafc66",
          stroke: _e,
          strokeWidth: Math.max(1, u(2))
        })
      }));
    }
    if (i.value.length >= 5) {
      const p = A(i.value[0]), I = A(i.value[i.value.length - 1]);
      P.push(y.path({
        key: "win-line",
        x: 0,
        y: 0,
        commands: [{ type: "move", x: p.x, y: p.y }, { type: "line", x: I.x, y: I.y }],
        stroke: Ge,
        strokeWidth: Math.max(1, u(5))
      }));
    }
    const fe = t.value.slice(-6).reverse().map((p, I) => {
      const R = t.value.length - I, L = R % 2 === 1 ? S : V;
      return y.row({ gap: 8, main: "space-between" }, [
        y.text({ content: `${R}. ${re(L)}`, size: 12, color: ge }),
        y.text({ content: Ze(p), size: 12, weight: 650, color: te, mono: !0 })
      ]);
    }), be = y.column({ gap: 13, padding: 18, width: 272, background: Tt, borderColor: Et, borderWidth: 1, cornerRadius: 18, shadow: !0 }, [
      y.row({ main: "space-between", cross: "center" }, [
        y.column({ gap: 3 }, [
          y.text({ content: "Gomoku", size: 22, weight: 750, color: ge }),
          y.text({ content: a.value === "ai" ? "VS COMPUTER" : "TWO PLAYERS", size: 10, weight: 750, color: _e })
        ]),
        ue("Close", () => void x.UI.setPopupVisible("main", !1), "ghost", "Close Gomoku")
      ]),
      y.text({ content: l.value, size: 13, color: n.value ? "#fda4af" : ge, lineHeight: 19 }),
      y.column({ gap: 7 }, [
        me("Turn", n.value ? "Finished" : re(r.value)),
        me("Moves", String(t.value.length)),
        me("Last move", t.value.length ? Ze(t.value[t.value.length - 1]) : "—")
      ]),
      y.row({ gap: 8, flexWrap: !0 }, [
        ue("New game", () => E(), "primary"),
        ue("Undo", J, "outline"),
        ue(a.value === "ai" ? "Two players" : "Vs computer", () => E(a.value === "ai" ? "local" : "ai"), "outline", "Switch game mode")
      ]),
      y.column({ gap: 7 }, [
        y.text({ content: "LATEST MOVES", size: 10, weight: 750, color: te }),
        ...fe.length ? fe : [y.text({ content: "No stones yet.", size: 12, color: te })]
      ]),
      y.text({ content: "Five in a row wins. Click an empty intersection.", size: 11, color: te, lineHeight: 16 })
    ]);
    return y.overlay([
      y.canvas({
        children: P,
        background: "#121416",
        offsetX: g.offsetX,
        offsetY: g.offsetY,
        scale: 1,
        onPointer: (p) => {
          const I = p, R = ot(p);
          I?.type === "move" ? s.value !== R && (s.value = R) : I?.type === "up" && R >= 0 && O(R);
        }
      }),
      y.align({ alignment: "top-trailing", child: y.column({ padding: 18 }, [be]) })
    ]);
  });
  async function Ue() {
    await rt(), await x.UI.setPopupVisible("main", !0);
  }
  await x.App.registerToolbarItem(
    { key: "gomoku-game", label: "Open Gomoku", icon: "grid-3x3" },
    Ue
  ), await x.App.registerCommandPalette(
    { key: "gomoku-game-open", label: "Gomoku: open game" },
    Ue
  );
});
export {
  Wt as run
};
