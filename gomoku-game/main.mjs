const ze = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class M extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const ot = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function o(e) {
  throw new M(e);
}
function B(e) {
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
    const u = B(a);
    return r += u, (u > 32768 || r > 65536) && o("Resource_limit"), a;
  }
  function s(a, u) {
    if ((++t > 4096 || u > 16 || (r += 16) > 65536) && o("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return i(a);
    if (typeof a == "number")
      return Number.isFinite(a) || o("Invalid_request"), a;
    (typeof a != "object" || n.has(a)) && o("Invalid_request");
    const m = Array.isArray(a), g = Object.getPrototypeOf(a);
    (m ? g !== Array.prototype : g !== Object.prototype && g !== null) && o("Invalid_request"), n.add(a);
    try {
      const k = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(k).some((C) => typeof C != "string") && o("Invalid_request"), m)
        return a.length > 4096 && o("Resource_limit"), Object.keys(k).length !== a.length + 1 && o("Invalid_request"), Array.from({ length: a.length }, (C, T) => {
          const J = k[String(T)];
          return (!J || !("value" in J)) && o("Invalid_request"), s(J.value, u + 1);
        });
      const x = /* @__PURE__ */ Object.create(null);
      for (const C of Object.keys(k)) {
        const T = k[C];
        "value" in T || o("Invalid_request"), T.value !== void 0 && (x[i(C)] = s(T.value, u + 1));
      }
      return x;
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
function it(e) {
  typeof e != "string" && o("Invalid_request"), d(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || o("Invalid_request"), t;
}
function O(e) {
  return new Proxy(Object.freeze(e), {
    get(t, r, n) {
      if (r !== "then")
        return typeof r == "string" && !Object.prototype.hasOwnProperty.call(t, r) && o("Unsupported"), Reflect.get(t, r, n);
    }
  });
}
function Fe(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function be(e) {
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
function st(e) {
  const t = d(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && o("Invalid_request"), r === "keepUUID" && n && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function at(e) {
  const t = d(e);
  let r = 0, n = 0;
  const i = (s) => {
    ++r > 32 && o("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
    for (const u of Object.keys(s))
      (u === "uuid" || u === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(u) || o("Invalid_request");
    typeof s.content != "string" && o("Invalid_request");
    const a = ie(
      "properties" in s ? s.properties : {}
    );
    return n += Object.keys(a).length, n > 32 && o("Resource_limit"), "children" in s && !Array.isArray(s.children) && o("Invalid_request"), {
      content: W(s.content),
      properties: a,
      children: Array.isArray(s.children) ? s.children.map(i) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(i);
}
function Me(e) {
  const t = d(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && o("Invalid_request"), ie("properties" in t ? t.properties : {});
}
function ne(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && o("Invalid_request"), B(e) > 64 && o("Resource_limit"), e;
}
function W(e) {
  return typeof e != "string" && o("Invalid_request"), d(e);
}
function ct(e, t, r = !1) {
  if (e === void 0) return;
  const n = d(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  for (const [i, s] of Object.entries(n))
    t.includes(i) || o("Invalid_request"), r && typeof s != "boolean" && o("Invalid_request"), (!r || s !== !1) && o("Unsupported");
}
function lt(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > ze.length || t.some((r) => !ze.includes(r)) || new Set(t).size !== t.length) && o("Invalid_request"), O({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let F = null, Q = null, _e = !1, K = !1;
const X = /* @__PURE__ */ new Set(), Ae = [], se = [];
let qe = 0;
function Be(e) {
  return X.add(e), Promise.prototype.then.call(
    e,
    () => X.delete(e),
    () => X.delete(e)
  ), e;
}
class ut extends Promise {
  then(t, r) {
    return Be(super.then(t, r));
  }
}
function c(e) {
  if (!F) return Promise.reject(new M("Invalid_request"));
  const t = e(F).catch((r) => {
    throw typeof r == "string" && ot.has(r) ? new M(r) : r;
  });
  return Be(t);
}
function ft(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new M("Unsupported")) : _e ? e === void 0 ? Promise.resolve() : Promise.reject(new M("Unsupported")) : new ut(
    (t, r) => Ae.push({ callback: e, resolve: t, reject: r })
  );
}
const dt = 32, yt = 8192, gt = 2048;
let Z = 0;
function ht(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(d(e));
  } catch (t) {
    if (t instanceof M) return `<${t.code}>`;
    throw t;
  }
}
function pt(e, t) {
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
  if (se.length >= dt) {
    Z++;
    return;
  }
  const r = pt(
    t.map(ht).join(" "),
    gt
  ), n = B(r);
  if (qe + n > yt) {
    Z++;
    return;
  }
  qe += n, se.push({ level: e, text: r });
}
function Ne(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const r = d({ query: e, inputs: t });
  return c(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function vt(e) {
  const t = d(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const r of Object.keys(t)) r !== "text" && o("Unsupported");
  return c((r) => r.querySimple(t));
}
const Ce = /* @__PURE__ */ new Map(), pe = /* @__PURE__ */ new Map(), ge = /* @__PURE__ */ new Map();
function mt(e) {
  let t = "";
  for (const r of e) t += `${r.length}:${r}`;
  return t;
}
function bt(e) {
  return c(
    (t) => t.allocateCallback(
      (r, n) => le(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function kt(e, t, r) {
  const n = mt(e);
  r.set(n, t);
  let i = pe.get(n);
  return i || (i = bt((s) => {
    const a = Ce.get(n);
    if (a) return a(s);
  }), pe.set(n, i)), i;
}
function Ke(e) {
  Ce.delete(e);
  const t = pe.get(e);
  return t ? (pe.delete(e), t) : null;
}
function Xe(e) {
  e.length !== 0 && Promise.all(e).then((t) => c((r) => r.releaseCallbacks(t))).catch(
    (t) => $("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function wt(e, t) {
  const r = ge.get(e), n = [];
  for (const i of t.keys())
    if (!r || !r.has(i)) {
      const s = Ke(i);
      s && n.push(s);
    }
  Xe(n);
}
function It(e, t) {
  const r = [];
  for (const n of [...ge.get(e) ?? []])
    if (!t.has(n)) {
      const i = Ke(n);
      i && r.push(i);
    }
  for (const [n, i] of t) Ce.set(n, i);
  t.size === 0 ? ge.delete(e) : ge.set(e, new Set(t.keys())), Xe(r);
}
async function he(e, t, r, n) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && ae.has(e))
    return await he(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await kt(r, e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return B(e) > 65536 && o("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || o("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && o("Resource_limit");
    const i = [];
    for (let s = 0; s < e.length; s++)
      i.push(await he(e[s], t + 1, [...r, String(s)], n));
    return i;
  }
  if (typeof e == "object") {
    const i = Object.getPrototypeOf(e);
    i !== Object.prototype && i !== null && o("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e)) {
      B(a) > 128 && o("Resource_limit");
      const u = e[a];
      u !== void 0 && (s[a] = await he(u, t + 1, [...r, a], n));
    }
    return s;
  }
  o("Invalid_request");
}
const Oe = /* @__PURE__ */ new Map();
let Pe = !1, xe = !1, je = !1;
function Qe() {
  if (Oe.size !== 0) {
    if (!F) {
      je = !0;
      return;
    }
    xe = !0, !Pe && (Pe = !0, Be(Promise.resolve().then(_t)));
  }
}
async function Te(e, t) {
  const r = /* @__PURE__ */ new Map();
  try {
    const n = await he(await t(), 0, [e], r);
    await c((i) => i.setUiTree(e, n)), It(e, r);
  } catch (n) {
    throw wt(e, r), n;
  }
}
async function _t() {
  for (; xe; ) {
    xe = !1;
    for (const [e, t] of Oe)
      try {
        await Te(e, t);
      } catch (r) {
        $("error", [r instanceof Error ? r : String(r)]);
      }
  }
  Pe = !1;
}
const ae = /* @__PURE__ */ new WeakSet();
function At(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, Qe());
    }
  };
  return ae.add(r), r;
}
function ke(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), B(e) > 64 && o("Resource_limit"), e;
}
function b(e, t) {
  for (const r of Object.keys(e))
    t.includes(r) || o("Invalid_request");
}
function h(e, t) {
  return Object.freeze({ type: e, ...t });
}
const y = O({
  text(e) {
    return typeof e == "string" ? h("text", { content: e }) : (b(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), h("text", e));
  },
  button(e) {
    return b(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && o("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && o("Invalid_request"), h("button", e);
  },
  input(e) {
    return b(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && o("Invalid_request"), h("text-input", e);
  },
  checkbox(e) {
    return b(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && o("Invalid_request"), h("checkbox", e);
  },
  link(e) {
    return b(e, ["label", "url"]), h("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? h("column", { children: e }) : (b(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), h("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? h("row", { children: e }) : (b(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !ae.has(e.flexWrap) && o("Invalid_request"), h("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return h("grid", { columns: 1, children: e });
    b(e, ["columns", "gap", "padding", "children"]);
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && ae.has(r)) && o("Invalid_request"), h("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return b(e, ["diameter", "fill", "stroke", "strokeWidth"]), h("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return b(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && o("Invalid_request"), h("slider", e);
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
    return b(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && o("Invalid_request"), h("hoverable", e);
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
    return Array.isArray(e) ? h("canvas", { children: e }) : (b(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && o("Invalid_request"), h("canvas", {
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
    return b(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), h("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return b(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && o("Invalid_request"), h("media", e);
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
      t !== void 0 && typeof t != "function" && o("Invalid_request");
    return h("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return b(e, ["uuid", "editable"]), h("block", e);
  }
});
function fe(e, t, r) {
  if (!K) return Promise.reject(new M("Unsupported"));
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
      (a, u) => le(a, async () => (await r(u), []))
    )
  );
}
function We(e) {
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
}, He = {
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
  return typeof t != "function" && o("Invalid_request"), oe[e].push(t), He[e] ? Promise.resolve() : c(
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
      He[e] = !0;
    },
    (r) => {
      const n = oe[e].indexOf(t);
      throw n >= 0 && oe[e].splice(n, 1), r;
    }
  );
}
const qt = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], Pt = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function $e(e) {
  const t = d(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t;
  for (const u of Object.keys(r))
    ["url", "method", "headers", "body"].includes(u) || o("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && o("Invalid_request"), B(r.url) > 2048 && o("Resource_limit");
  const i = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  qt.includes(i) || o("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && o("Invalid_request");
    const u = Object.entries(r.headers);
    u.length > 32 && o("Resource_limit");
    const m = /* @__PURE__ */ new Set();
    for (const [g, k] of u) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(g) || B(g) > 64 || typeof k != "string" || /[\u0000-\u001f\u007f]/.test(k)) && o("Invalid_request"), B(k) > 2048 && o("Resource_limit");
      const x = g.toLowerCase();
      (Pt.has(x) || m.has(x)) && o("Invalid_request"), m.add(x), s[g] = k;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && o("Invalid_request"), B(r.body) > 24 * 1024 && o("Resource_limit"));
  const a = { url: r.url, method: i, headers: s };
  return typeof r.body == "string" && (a.body = r.body), d(a);
}
function xt(e) {
  const t = d(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && o("Invalid_request"), O({
    status: r.status,
    headers: Fe(r.headers),
    body: r.body
  });
}
const ce = /* @__PURE__ */ new Map();
let ee = null;
function jt(e) {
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
async function St(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = ce.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Fe(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (ce.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (ce.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function Bt() {
  if (!ee) {
    const e = H(
      "network",
      (t) => St(t)
    );
    ee = e, e.catch(() => {
      ee === e && (ee = null);
    });
  }
  return ee;
}
function Ct(e, t) {
  const r = d(t), n = ["key", "title", "width", "height", "chrome"];
  (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => !n.includes(s)) || typeof r.key != "string" || typeof r.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.title.length || r.width !== void 0 && (typeof r.width != "number" || r.width <= 0 || r.width > 1) || r.height !== void 0 && (typeof r.height != "number" || r.height <= 0 || r.height > 1) || r.chrome !== void 0 && r.chrome !== "framed" && r.chrome !== "frameless") && o("Invalid_request"), (B(r.key) > 64 || B(r.title) > 128) && o("Resource_limit");
  const i = { key: r.key, title: r.title, kind: e };
  return typeof r.width == "number" && (i.width = r.width), typeof r.height == "number" && (i.height = r.height), typeof r.chrome == "string" && (i.chrome = r.chrome), i;
}
async function we(e, t, r) {
  r !== void 0 && typeof r != "function" && o("Invalid_request");
  const n = Ct(e, t), i = n.key;
  await c((s) => s.registerSurface(n)), r !== void 0 && (await Te(i, r), Oe.set(i, r));
}
function A(e, ...t) {
  const r = d([e, ...t]);
  return c((n) => n.graphSchema(r));
}
const de = /* @__PURE__ */ new Set();
function Le(e) {
  typeof e != "function" && o("Invalid_request"), (!Q?.grantedCapabilities.includes("graph_read") || !Q.grantedCapabilities.includes("db_query")) && o("Permission_denied"), oe.db.length || H("db", async (r) => {
    for (const n of [...de])
      de.has(n) && await n(r);
  });
  const t = (r) => e(r);
  return de.add(t), () => {
    de.delete(t);
  };
}
const P = O({
  ready: ft,
  get baseInfo() {
    return Q || o("Invalid_request"), Q;
  },
  Editor: O({
    getAllTags: () => A("getAllTags"),
    getAllProperties: () => A("getAllProperties"),
    getTagsByName: (e) => A("getTagsByName", e),
    getTag: (e) => A("getTag", f(e)),
    getTagObjects: (e) => A("getTagObjects", f(e)),
    getProperty: (e) => A("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: r, ...n } = t;
      if (r === void 0)
        return A("createTag", e, n);
      const i = d(r);
      Array.isArray(i) || o("Invalid_request"), i.length > 32 && o("Resource_limit");
      for (const s of i)
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), ne(s.name);
      return A("createTagWithProperties", e, n, i);
    },
    upsertProperty(e, t = {}, r = {}) {
      return A("upsertProperty", e, t, r);
    },
    removeProperty: (e) => A("removeProperty", e),
    addBlockTag(e, t) {
      return A("addBlockTag", f(e), f(t));
    },
    removeBlockTag(e, t) {
      return A("removeBlockTag", f(e), f(t));
    },
    addTagProperty(e, t) {
      return A("addTagProperty", f(e), f(t));
    },
    removeTagProperty(e, t) {
      return A("removeTagProperty", f(e), f(t));
    },
    addTagExtends(e, t) {
      return A("addTagExtends", f(e), f(t));
    },
    removeTagExtends(e, t) {
      return A("removeTagExtends", f(e), f(t));
    },
    setPropertyNodeTags(e, t) {
      return A("setPropertyNodeTags", f(e), t);
    },
    addPropertyValueChoices(e, t) {
      return A("addPropertyValueChoices", f(e), t.map(f));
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
      const n = f(e), i = at(t), s = st(r);
      return c((a) => a.insertBatchBlock(n, i, s));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = f(e), i = W(t), s = Me(r);
      return c(
        (a) => a.insertPageBlock(n, i, "prepend", s)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = f(e), i = W(t), s = Me(r);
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
      const n = f(e), i = W(t), s = d(r);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      const { properties: a = {}, ...u } = s, m = ie(a), g = be(u);
      return c(
        (k) => k.createBlockWithProperties(n, i, g, m)
      );
    },
    getCurrentPageBlocksTree() {
      return c((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return c((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = f(e), n = it(t);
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
        ([a, u]) => !["before", "children"].includes(a) || typeof u != "boolean"
      ) || s.before && s.children) && o("Invalid_request"), c((a) => a.moveBlock(n, i, s));
    },
    createPage(e, t, r = {}) {
      const n = W(e), i = d(r);
      if (n.trim() || o("Invalid_request"), t !== void 0) {
        const s = d(t);
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Object.keys(s).length && o("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const [s, a] of Object.entries(i))
        s === "customUUID" ? (typeof a != "string" && o("Invalid_request"), be({ customUUID: a })) : s === "redirect" ? a !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(s) ? o("Unsupported") : o("Invalid_request");
      return c((s) => s.createPage(n, i));
    },
    renamePage(e, t) {
      const r = f(e), n = W(t);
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
      const n = f(e), i = W(t), s = be(r);
      return c((a) => a.insertBlock(n, i, s));
    },
    updateBlock(e, t, r = {}) {
      const n = f(e), i = W(t), s = d(r);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      for (const u of Object.keys(s))
        u === "schema" && o("Unsupported"), u !== "properties" && o("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && o("Invalid_request"), Object.keys(a).length > 32 && o("Resource_limit");
      for (const [u, m] of Object.entries(a))
        ne(u), m !== null && !["string", "number", "boolean"].includes(typeof m) && o("Unsupported");
      return c(
        (u) => u.updateBlock(
          n,
          i,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const i = f(e), s = ne(t), a = d(r);
      if (a === null && o("Invalid_request"), Array.isArray(a) || n?.reset || n?.entityId) {
        const u = d(n ?? {});
        for (const [m, g] of Object.entries(u))
          (!["reset", "entityId"].includes(m) || typeof g != "boolean") && o("Invalid_request");
        return A(
          "assignProperty",
          i,
          s,
          Array.isArray(a) ? a : [a],
          u.reset ?? !1,
          u.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && o("Unsupported"), ct(n, ["reset", "entityId"], !0), c((u) => u.upsertBlockProperty(i, s, a));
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
      return fe("block-context-menu", e, t);
    }
  }),
  DB: O({
    onChanged: Le,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), Le(({ blocks: r, txData: n, txMeta: i }) => {
        const s = r.find((a) => a.uuid === e);
        if (s) return t(s, n, i);
      });
    },
    q: Ne,
    datascriptQuery: Ne,
    querySimple: vt
  }),
  state: At,
  ui: y,
  useSettingsSchema(e) {
    if (!K) return Promise.reject(new M("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((r) => {
      const n = d(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && o("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && o("Invalid_request"), n;
    });
    return c((r) => r.useSettingsSchema(t));
  },
  Settings: O({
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
  Network: O({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = $e(e);
      return xt(await c((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = $e(e), n = jt(t);
      await Bt();
      const i = d(await c((a) => a.networkFetchStream(r)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && o("Invalid_request");
      const s = i.streamId;
      return ce.set(s, n), O({
        streamId: s,
        async cancel() {
          ce.delete(s), await c((a) => a.networkCancelStream(s));
        }
      });
    }
  }),
  UI: O({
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
      return we("panel", e, t);
    },
    async setTree(e, t) {
      const r = ke(e);
      await Te(r, () => t);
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
      const r = ke(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await c((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = ke(e);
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
  App: O({
    navigate(e) {
      return c((t) => t.navigate(We(e)));
    },
    openInSidebar(e) {
      return c((t) => t.openInSidebar(We(e)));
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
  Commands: O({
    registerEditorCommand(e, t) {
      if (!K) return Promise.reject(new M("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const r = d(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((i) => {
        const s = i.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && o("Invalid_request"), (B(r.key) > 64 || B(r.label) > 128) && o("Resource_limit");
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
Object.defineProperty(globalThis, "logseq", { value: P });
Object.defineProperty(globalThis, "console", {
  value: O({
    log: (...e) => $("info", e),
    info: (...e) => $("info", e),
    warn: (...e) => $("warn", e),
    error: (...e) => $("error", e),
    debug: (...e) => $("debug", e)
  })
});
async function Je() {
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
    return je && (je = !1, Qe()), await Je(), r;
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
      se.length = 0, qe = 0, Z = 0, F = null;
    }
  }
}
async function Mt(e) {
  if (K && o("Invalid_request"), _e) return [];
  K = !0;
  try {
    return await le(e, async () => {
      Q = lt(await c((r) => r.getPluginInfo())), _e = !0;
      const t = [];
      for (const r of Ae.splice(0))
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
      return await Promise.all(t), await Je(), [];
    });
  } catch (t) {
    for (const r of Ae.splice(0))
      r.reject(t);
    throw t;
  } finally {
    K = !1;
  }
}
const q = 15, Y = q * q, R = 34, S = 28, Se = R * (q - 1), G = Se + S * 2, U = 0, j = 1, L = 2, ye = "#e2e8f0", te = "#94a3b8", Ot = "#0f172a", Tt = "#334155", Et = "#d3a557", Rt = "#7c4a21", Ve = "#5f3517", Ie = "#38bdf8", Ge = "#f43f5e";
function re(e) {
  return e === j ? "Black" : "White";
}
function Ut(e) {
  return e === j ? L : j;
}
function Ye(e) {
  const t = Math.floor(e / q), r = e % q;
  return `${String.fromCharCode(65 + r)}${t + 1}`;
}
function Ee(e, t) {
  return e >= 0 && e < q && t >= 0 && t < q;
}
function et(e, t, r) {
  const n = Math.floor(t / q), i = t % q, s = [[1, 0], [0, 1], [1, 1], [1, -1]];
  for (const [a, u] of s) {
    const m = [t];
    for (const g of [-1, 1])
      for (let k = 1; k < q; k += 1) {
        const x = n + a * k * g, C = i + u * k * g;
        if (!Ee(x, C)) break;
        const T = x * q + C;
        if (e[T] !== r) break;
        g < 0 ? m.unshift(T) : m.push(T);
      }
    if (m.length >= 5) return m;
  }
  return null;
}
function zt(e, t, r, n, i, s) {
  let a = 1, u = 0;
  for (const m of [-1, 1])
    for (let g = 1; g < 5; g += 1) {
      const k = t + n * g * m, x = r + i * g * m;
      if (!Ee(k, x)) break;
      const C = e[k * q + x];
      if (C === s) a += 1;
      else {
        C === U && (u += 1);
        break;
      }
    }
  return a >= 5 ? 1e6 : a === 4 && u === 2 ? 9e4 : a === 4 && u === 1 ? 12e3 : a === 3 && u === 2 ? 4200 : a === 3 && u === 1 ? 700 : a === 2 && u === 2 ? 240 : a === 2 && u === 1 ? 60 : a * 4 + u;
}
function Ze(e, t, r) {
  const n = Math.floor(t / q), i = t % q, s = [[1, 0], [0, 1], [1, 1], [1, -1]];
  let a = 0;
  e[t] = r;
  for (const [m, g] of s) a += zt(e, n, i, m, g, r);
  e[t] = U;
  const u = 18 - Math.hypot(n - 7, i - 7);
  return a + u;
}
function Dt(e) {
  const t = [];
  for (let i = 0; i < Y; i += 1) e[i] === U && t.push(i);
  if (!t.length) return -1;
  if (e[112] === U) return 112;
  for (const i of [L, j])
    for (const s of t) {
      e[s] = i;
      const a = et(e, s, i) !== null;
      if (e[s] = U, a) return s;
    }
  let r = t[0], n = -1;
  for (const i of t) {
    const s = Ze(e, i, L) * 1.08 + Ze(e, i, j);
    s > n && (n = s, r = i);
  }
  return r;
}
P.ready(async () => {
  const e = P.state(Array(Y).fill(U)), t = P.state([]), r = P.state(j), n = P.state(0), i = P.state([]), s = P.state(-1), a = P.state("ai"), u = P.state("Your move as Black. Click an intersection to begin."), m = P.state(0), g = { scale: 1, offsetX: 0, offsetY: 0 };
  function k(v = n.value, l = r.value) {
    v === 3 ? u.value = "Draw. Start a new game to play again." : v ? u.value = `${re(v)} wins. Review the line or start a new game.` : a.value === "ai" ? u.value = l === j ? "Your move as Black." : "Computer is moving as White." : u.value = `${re(l)} to move.`;
  }
  function x(v, l, _) {
    _[v] = l;
    const w = et(_, v, l);
    return t.value = [...t.value, v], w ? (n.value = l, i.value = w) : t.value.length === Y ? (n.value = 3, i.value = []) : r.value = Ut(l), w;
  }
  function C(v) {
    if (n.value || e.value[v] !== U || a.value === "ai" && r.value !== j) return;
    const l = e.value.slice();
    if (x(v, r.value, l), !n.value && a.value === "ai") {
      const _ = Dt(l);
      _ >= 0 && x(_, L, l);
    }
    e.value = l, s.value = -1, k();
  }
  function T(v = a.value) {
    a.value = v, e.value = Array(Y).fill(U), t.value = [], r.value = j, n.value = 0, i.value = [], s.value = -1, u.value = v === "ai" ? "Your move as Black. Click an intersection to begin." : "Black to move. Click an intersection to place a stone.";
  }
  function J() {
    if (!t.value.length) {
      u.value = "There is no move to undo.";
      return;
    }
    const v = a.value === "ai" && t.value.length >= 2 ? 2 : 1, l = t.value.slice(0, Math.max(0, t.value.length - v)), _ = Array(Y).fill(U);
    for (let w = 0; w < l.length; w += 1)
      _[l[w]] = w % 2 === 0 ? j : L;
    e.value = _, t.value = l, n.value = 0, i.value = [], r.value = l.length % 2 === 0 ? j : L, u.value = `Undid ${v === 2 ? "the last round" : "the last move"}. ${re(r.value)} to move.`;
  }
  async function tt() {
    try {
      const l = (await P.App.getHostInfo())?.viewport, _ = typeof l?.width == "number" && l.width > 0 ? l.width : 1150, w = typeof l?.height == "number" && l.height > 0 ? l.height : 760, D = Math.max(300, _ - 330), N = Math.max(300, w - 16), z = Math.max(0.48, Math.min(1.08, Math.min(D / G, N / G)));
      g.scale = z, g.offsetX = 12 + Math.max(0, (D - G * z) / 2), g.offsetY = 8 + Math.max(0, (N - G * z) / 2);
    } catch {
      g.scale = 0.9, g.offsetX = 20, g.offsetY = 8;
    }
    m.value += 1;
  }
  function rt(v) {
    return {
      x: S + v % q * R,
      y: S + Math.floor(v / q) * R
    };
  }
  function nt(v) {
    const l = v;
    if (!l || typeof l.x != "number" || typeof l.y != "number") return -1;
    const _ = g.scale || 1, w = l.x / _, D = l.y / _, N = Math.round((w - S) / R), z = Math.round((D - S) / R);
    if (!Ee(z, N)) return -1;
    const me = S + N * R, p = S + z * R;
    return Math.hypot(w - me, D - p) <= R * 0.48 ? z * q + N : -1;
  }
  function ue(v, l, _ = "outline", w = v) {
    return y.button({
      label: w,
      variant: _,
      onPress: l,
      children: [
        y.row({ paddingHorizontal: 11, paddingVertical: 7, main: "center", cross: "center" }, [
          y.text({ content: v, size: 12, weight: _ === "primary" ? 700 : 550 })
        ])
      ]
    });
  }
  function ve(v, l) {
    return y.row({ main: "space-between", cross: "center" }, [
      y.text({ content: v, size: 12, color: te }),
      y.text({ content: l, size: 12, weight: 650, color: ye })
    ]);
  }
  await P.UI.popup({ key: "main", title: "Gomoku", width: 1, height: 1, chrome: "frameless" }, () => {
    m.value;
    const v = g.scale, l = (p) => p * v, _ = (p) => {
      const I = rt(p);
      return { x: l(I.x), y: l(I.y) };
    }, w = [
      y.positioned({
        key: "board-surface",
        x: 0,
        y: 0,
        child: y.column({ width: l(G), height: l(G), background: Et, borderColor: Rt, borderWidth: Math.max(1, l(2)), cornerRadius: l(12) }, [])
      })
    ], D = [];
    for (let p = 0; p < q; p += 1) {
      const I = S + p * R;
      D.push({ type: "move", x: l(S), y: l(I) }, { type: "line", x: l(S + Se), y: l(I) }), D.push({ type: "move", x: l(I), y: l(S) }, { type: "line", x: l(I), y: l(S + Se) });
    }
    w.push(y.path({ key: "grid", x: 0, y: 0, commands: D, stroke: Ve, strokeWidth: Math.max(1, v) }));
    for (const p of [3, 7, 11])
      for (const I of [3, 7, 11]) {
        const E = l(S + I * R), V = l(S + p * R);
        w.push(y.positioned({
          key: `hoshi-${p}-${I}`,
          x: E - l(3),
          y: V - l(3),
          child: y.circle({ diameter: l(6), fill: Ve })
        }));
      }
    const N = new Set(i.value);
    for (let p = 0; p < Y; p += 1) {
      const I = e.value[p];
      if (I === U) continue;
      const E = _(p), V = t.value.length > 0 && t.value[t.value.length - 1] === p, Ue = N.has(p);
      w.push(y.positioned({
        key: `stone-${p}`,
        x: E.x - l(14),
        y: E.y - l(14),
        child: y.circle({
          diameter: l(28),
          fill: I === j ? "#111827" : "#f8fafc",
          stroke: Ue ? Ge : V ? Ie : I === j ? "#020617" : "#64748b",
          strokeWidth: Math.max(1, l(Ue || V ? 3 : 1))
        })
      }));
    }
    if (s.value >= 0 && e.value[s.value] === U && !n.value) {
      const p = _(s.value);
      w.push(y.positioned({
        key: "hover-preview",
        x: p.x - l(13),
        y: p.y - l(13),
        child: y.circle({
          diameter: l(26),
          fill: r.value === j ? "#11182755" : "#f8fafc66",
          stroke: Ie,
          strokeWidth: Math.max(1, l(2))
        })
      }));
    }
    if (i.value.length >= 5) {
      const p = _(i.value[0]), I = _(i.value[i.value.length - 1]);
      w.push(y.path({
        key: "win-line",
        x: 0,
        y: 0,
        commands: [{ type: "move", x: p.x, y: p.y }, { type: "line", x: I.x, y: I.y }],
        stroke: Ge,
        strokeWidth: Math.max(1, l(5))
      }));
    }
    const z = t.value.slice(-6).reverse().map((p, I) => {
      const E = t.value.length - I, V = E % 2 === 1 ? j : L;
      return y.row({ gap: 8, main: "space-between" }, [
        y.text({ content: `${E}. ${re(V)}`, size: 12, color: ye }),
        y.text({ content: Ye(p), size: 12, weight: 650, color: te, mono: !0 })
      ]);
    }), me = y.column({ gap: 12, padding: 16, width: 272, background: Ot, borderColor: Tt, borderWidth: 1, cornerRadius: 16 }, [
      y.row({ main: "space-between", cross: "center" }, [
        y.text({ content: "Gomoku", size: 21, weight: 750, color: ye }),
        y.text({ content: a.value === "ai" ? "vs computer" : "two players", size: 11, color: Ie })
      ]),
      y.text({ content: u.value, size: 13, color: n.value ? "#fda4af" : ye, lineHeight: 19 }),
      y.column({ gap: 7 }, [
        ve("Turn", n.value ? "Finished" : re(r.value)),
        ve("Moves", String(t.value.length)),
        ve("Last move", t.value.length ? Ye(t.value[t.value.length - 1]) : "—")
      ]),
      y.row({ gap: 8, flexWrap: !0 }, [
        ue("New game", () => T(), "primary"),
        ue("Undo", J, "outline"),
        ue(a.value === "ai" ? "Two players" : "Vs computer", () => T(a.value === "ai" ? "local" : "ai"), "outline", "Switch game mode")
      ]),
      y.column({ gap: 7 }, [
        y.text({ content: "Latest moves", size: 11, weight: 700, color: te }),
        ...z.length ? z : [y.text({ content: "No stones yet.", size: 12, color: te })]
      ]),
      y.text({ content: "First unbroken line of five stones wins. Click an empty intersection; the blue ring previews placement.", size: 11, color: te, lineHeight: 16 }),
      ue("Close", () => void P.UI.setPopupVisible("main", !1), "outline", "Close Gomoku")
    ]);
    return y.overlay([
      y.canvas({
        children: w,
        background: "#1f2937",
        offsetX: g.offsetX,
        offsetY: g.offsetY,
        scale: 1,
        onPointer: (p) => {
          const I = p, E = nt(p);
          I?.type === "move" ? s.value !== E && (s.value = E) : I?.type === "up" && E >= 0 && C(E);
        }
      }),
      y.align({ alignment: "top-trailing", child: y.column({ padding: 18 }, [me]) })
    ]);
  });
  async function Re() {
    await tt(), await P.UI.setPopupVisible("main", !0);
  }
  await P.App.registerToolbarItem(
    { key: "gomoku-game", label: "Open Gomoku", icon: "grid-3x3" },
    Re
  ), await P.App.registerCommandPalette(
    { key: "gomoku-game-open", label: "Gomoku: open game" },
    Re
  );
});
export {
  Mt as run
};
