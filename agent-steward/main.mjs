const ze = [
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
const st = /* @__PURE__ */ new Set([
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
function P(e) {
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
    const f = P(a);
    return r += f, (f > 32768 || r > 65536) && i("Resource_limit"), a;
  }
  function s(a, f) {
    if ((++t > 4096 || f > 16 || (r += 16) > 65536) && i("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return o(a);
    if (typeof a == "number")
      return Number.isFinite(a) || i("Invalid_request"), a;
    (typeof a != "object" || n.has(a)) && i("Invalid_request");
    const w = Array.isArray(a), I = Object.getPrototypeOf(a);
    (w ? I !== Array.prototype : I !== Object.prototype && I !== null) && i("Invalid_request"), n.add(a);
    try {
      const _ = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(_).some((T) => typeof T != "string") && i("Invalid_request"), w)
        return a.length > 4096 && i("Resource_limit"), Object.keys(_).length !== a.length + 1 && i("Invalid_request"), Array.from({ length: a.length }, (T, D) => {
          const H = _[String(D)];
          return (!H || !("value" in H)) && i("Invalid_request"), s(H.value, f + 1);
        });
      const x = /* @__PURE__ */ Object.create(null);
      for (const T of Object.keys(_)) {
        const D = _[T];
        "value" in D || i("Invalid_request"), D.value !== void 0 && (x[o(T)] = s(D.value, f + 1));
      }
      return x;
    } finally {
      n.delete(a);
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
function De(e) {
  if (e === void 0) return !1;
  const t = g(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && i("Invalid_request"), t.includeChildren === !0;
}
function at(e) {
  typeof e != "string" && i("Invalid_request"), g(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || i("Invalid_request"), t;
}
function q(e) {
  return new Proxy(Object.freeze(e), {
    get(t, r, n) {
      if (r !== "then")
        return typeof r == "string" && !Object.prototype.hasOwnProperty.call(t, r) && i("Unsupported"), Reflect.get(t, r, n);
    }
  });
}
function Ze(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function pe(e) {
  const t = g(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema"].includes(r) && i("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && i("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(r) || typeof n != "boolean") && i("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && i("Invalid_request"), t;
}
function ee(e, t = !1) {
  const r = g(e);
  (!r || typeof r != "object" || Array.isArray(r)) && i("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && i("Resource_limit");
  for (const [o, s] of n)
    Y(o), s === null ? t || i("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && i("Unsupported");
  return Object.fromEntries(n);
}
function ct(e) {
  const t = g(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && i("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && i("Invalid_request"), r === "keepUUID" && n && i("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function lt(e) {
  const t = g(e);
  let r = 0, n = 0;
  const o = (s) => {
    ++r > 32 && i("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
    for (const f of Object.keys(s))
      (f === "uuid" || f === "customUUID") && i("Unsupported"), ["content", "properties", "children"].includes(f) || i("Invalid_request");
    typeof s.content != "string" && i("Invalid_request");
    const a = ee(
      "properties" in s ? s.properties : {}
    );
    return n += Object.keys(a).length, n > 32 && i("Resource_limit"), "children" in s && !Array.isArray(s.children) && i("Invalid_request"), {
      content: R(s.content),
      properties: a,
      children: Array.isArray(s.children) ? s.children.map(o) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(o);
}
function Ne(e) {
  const t = g(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && i("Invalid_request"), ee("properties" in t ? t.properties : {});
}
function Y(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && i("Invalid_request"), P(e) > 64 && i("Resource_limit"), e;
}
function R(e) {
  return typeof e != "string" && i("Invalid_request"), g(e);
}
function ut(e, t, r = !1) {
  if (e === void 0) return;
  const n = g(e);
  (!n || typeof n != "object" || Array.isArray(n)) && i("Invalid_request");
  for (const [o, s] of Object.entries(n))
    t.includes(o) || i("Invalid_request"), r && typeof s != "boolean" && i("Invalid_request"), (!r || s !== !1) && i("Unsupported");
}
function dt(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || i("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > ze.length || t.some((r) => !ze.includes(r)) || new Set(t).size !== t.length) && i("Invalid_request"), q({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let V = null, Z = null, _e = !1, K = !1;
const F = /* @__PURE__ */ new Set(), Pe = [], te = [];
let qe = 0;
function $e(e) {
  return F.add(e), Promise.prototype.then.call(
    e,
    () => F.delete(e),
    () => F.delete(e)
  ), e;
}
class ft extends Promise {
  then(t, r) {
    return $e(super.then(t, r));
  }
}
function l(e) {
  if (!V) return Promise.reject(new B("Invalid_request"));
  const t = e(V).catch((r) => {
    throw typeof r == "string" && st.has(r) ? new B(r) : r;
  });
  return $e(t);
}
function gt(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new B("Unsupported")) : _e ? e === void 0 ? Promise.resolve() : Promise.reject(new B("Unsupported")) : new ft(
    (t, r) => Pe.push({ callback: e, resolve: t, reject: r })
  );
}
const yt = 32, pt = 8192, ht = 2048;
let G = 0;
function bt(e) {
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
function mt(e, t) {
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
function W(e, t) {
  if (te.length >= yt) {
    G++;
    return;
  }
  const r = mt(
    t.map(bt).join(" "),
    ht
  ), n = P(r);
  if (qe + n > pt) {
    G++;
    return;
  }
  qe += n, te.push({ level: e, text: r });
}
function We(e, ...t) {
  (typeof e != "string" || !e.length) && i("Invalid_request");
  const r = g({ query: e, inputs: t });
  return l(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function vt(e) {
  const t = g(e);
  (!t || typeof t.text != "string" || !t.text.length) && i("Invalid_request");
  for (const r of Object.keys(t)) r !== "text" && i("Unsupported");
  return l((r) => r.querySimple(t));
}
const Be = /* @__PURE__ */ new Map(), ge = /* @__PURE__ */ new Map(), de = /* @__PURE__ */ new Map();
function kt(e) {
  let t = "";
  for (const r of e) t += `${r.length}:${r}`;
  return t;
}
function wt(e) {
  return l(
    (t) => t.allocateCallback(
      (r, n) => ie(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && i("Invalid_request"), t.slot));
}
function It(e, t, r) {
  const n = kt(e);
  r.set(n, t);
  let o = ge.get(n);
  return o || (o = wt((s) => {
    const a = Be.get(n);
    if (a) return a(s);
  }), ge.set(n, o)), o;
}
function Je(e) {
  Be.delete(e);
  const t = ge.get(e);
  return t ? (ge.delete(e), t) : null;
}
function Qe(e) {
  e.length !== 0 && Promise.all(e).then((t) => l((r) => r.releaseCallbacks(t))).catch(
    (t) => W("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function At(e, t) {
  const r = de.get(e), n = [];
  for (const o of t.keys())
    if (!r || !r.has(o)) {
      const s = Je(o);
      s && n.push(s);
    }
  Qe(n);
}
function _t(e, t) {
  const r = [];
  for (const n of [...de.get(e) ?? []])
    if (!t.has(n)) {
      const o = Je(n);
      o && r.push(o);
    }
  for (const [n, o] of t) Be.set(n, o);
  t.size === 0 ? de.delete(e) : de.set(e, new Set(t.keys())), Qe(r);
}
async function fe(e, t, r, n) {
  if (t > 64 && i("Resource_limit"), e !== null && typeof e == "object" && re.has(e))
    return await fe(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await It(r, e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return P(e) > 65536 && i("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || i("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && i("Resource_limit");
    const o = [];
    for (let s = 0; s < e.length; s++)
      o.push(await fe(e[s], t + 1, [...r, String(s)], n));
    return o;
  }
  if (typeof e == "object") {
    const o = Object.getPrototypeOf(e);
    o !== Object.prototype && o !== null && i("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e)) {
      P(a) > 128 && i("Resource_limit");
      const f = e[a];
      f !== void 0 && (s[a] = await fe(f, t + 1, [...r, a], n));
    }
    return s;
  }
  i("Invalid_request");
}
const xe = /* @__PURE__ */ new Map();
let je = !1, Se = !1, Oe = !1;
function Ye() {
  if (xe.size !== 0) {
    if (!V) {
      Oe = !0;
      return;
    }
    Se = !0, !je && (je = !0, $e(Promise.resolve().then(Pt)));
  }
}
async function Ce(e, t) {
  const r = /* @__PURE__ */ new Map();
  try {
    const n = await fe(await t(), 0, [e], r);
    await l((o) => o.setUiTree(e, n)), _t(e, r);
  } catch (n) {
    throw At(e, r), n;
  }
}
async function Pt() {
  for (; Se; ) {
    Se = !1;
    for (const [e, t] of xe)
      try {
        await Ce(e, t);
      } catch (r) {
        W("error", [r instanceof Error ? r : String(r)]);
      }
  }
  je = !1;
}
const re = /* @__PURE__ */ new WeakSet();
function qt(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, Ye());
    }
  };
  return re.add(r), r;
}
function he(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request"), P(e) > 64 && i("Resource_limit"), e;
}
function v(e, t) {
  for (const r of Object.keys(e))
    t.includes(r) || i("Invalid_request");
}
function y(e, t) {
  return Object.freeze({ type: e, ...t });
}
const p = q({
  text(e) {
    return typeof e == "string" ? y("text", { content: e }) : (v(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), y("text", e));
  },
  button(e) {
    return v(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && i("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && i("Invalid_request"), y("button", e);
  },
  input(e) {
    return v(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && i("Invalid_request"), y("text-input", e);
  },
  checkbox(e) {
    return v(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && i("Invalid_request"), y("checkbox", e);
  },
  link(e) {
    return v(e, ["label", "url"]), y("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? y("column", { children: e }) : (v(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), y("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? y("row", { children: e }) : (v(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !re.has(e.flexWrap) && i("Invalid_request"), y("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return y("grid", { columns: 1, children: e });
    v(e, ["columns", "gap", "padding", "children"]);
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && re.has(r)) && i("Invalid_request"), y("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return v(e, ["diameter", "fill", "stroke", "strokeWidth"]), y("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return v(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && i("Invalid_request"), y("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? y("overlay", { children: e }) : (v(e, ["alignment", "children"]), y("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return v(e, ["alignment", "child"]), y("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return v(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && i("Invalid_request"), y("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && re.has(t)) && i("Invalid_request"), y("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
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
    return Array.isArray(e) ? y("canvas", { children: e }) : (v(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && i("Invalid_request"), y("canvas", {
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
    return v(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), y("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return v(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && i("Invalid_request"), y("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return v(e, ["tex", "display", "color", "fontSize"]), y("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? y("rich-text", { runs: e }) : (v(e, ["runs"]), y("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return v(e, ["key", "group", "child"]), y("drop-target", e);
  },
  dragSource(e) {
    v(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && i("Invalid_request");
    return y("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return v(e, ["uuid", "editable"]), y("block", e);
  }
});
function ce(e, t, r) {
  if (!K) return Promise.reject(new B("Unsupported"));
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
      (a, f) => ie(a, async () => (await r(f), []))
    )
  );
}
function He(e) {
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
const X = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, Me = {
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
  return typeof t != "function" && i("Invalid_request"), X[e].push(t), Me[e] ? Promise.resolve() : l(
    (r) => r.subscribeEvent(
      e,
      (n, o) => ie(n, async () => {
        const s = g(o);
        for (const a of X[e]) await a(s);
        return [];
      })
    )
  ).then(
    () => {
      Me[e] = !0;
    },
    (r) => {
      const n = X[e].indexOf(t);
      throw n >= 0 && X[e].splice(n, 1), r;
    }
  );
}
const jt = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], St = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function Le(e) {
  const t = g(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  for (const f of Object.keys(r))
    ["url", "method", "headers", "body"].includes(f) || i("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && i("Invalid_request"), P(r.url) > 2048 && i("Resource_limit");
  const o = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  jt.includes(o) || i("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && i("Invalid_request");
    const f = Object.entries(r.headers);
    f.length > 32 && i("Resource_limit");
    const w = /* @__PURE__ */ new Set();
    for (const [I, _] of f) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(I) || P(I) > 64 || typeof _ != "string" || /[\u0000-\u001f\u007f]/.test(_)) && i("Invalid_request"), P(_) > 2048 && i("Resource_limit");
      const x = I.toLowerCase();
      (St.has(x) || w.has(x)) && i("Invalid_request"), w.add(x), s[I] = _;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && i("Invalid_request"), P(r.body) > 24 * 1024 && i("Resource_limit"));
  const a = { url: r.url, method: o, headers: s };
  return typeof r.body == "string" && (a.body = r.body), g(a);
}
function Ot(e) {
  const t = g(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && i("Invalid_request"), q({
    status: r.status,
    headers: Ze(r.headers),
    body: r.body
  });
}
const ne = /* @__PURE__ */ new Map();
let Q = null;
function Tt(e) {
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
async function $t(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = ne.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Ze(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (ne.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (ne.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function Bt() {
  if (!Q) {
    const e = z(
      "network",
      (t) => $t(t)
    );
    Q = e, e.catch(() => {
      Q === e && (Q = null);
    });
  }
  return Q;
}
function xt(e, t) {
  const r = g(t), n = ["key", "title", "width", "height", "chrome"];
  (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => !n.includes(s)) || typeof r.key != "string" || typeof r.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.title.length || r.width !== void 0 && (typeof r.width != "number" || r.width <= 0 || r.width > 1) || r.height !== void 0 && (typeof r.height != "number" || r.height <= 0 || r.height > 1) || r.chrome !== void 0 && r.chrome !== "framed" && r.chrome !== "frameless") && i("Invalid_request"), (P(r.key) > 64 || P(r.title) > 128) && i("Resource_limit");
  const o = { key: r.key, title: r.title, kind: e };
  return typeof r.width == "number" && (o.width = r.width), typeof r.height == "number" && (o.height = r.height), typeof r.chrome == "string" && (o.chrome = r.chrome), o;
}
async function be(e, t, r) {
  r !== void 0 && typeof r != "function" && i("Invalid_request");
  const n = xt(e, t), o = n.key;
  await l((s) => s.registerSurface(n)), r !== void 0 && (await Ce(o, r), xe.set(o, r));
}
function k(e, ...t) {
  const r = g([e, ...t]);
  return l((n) => n.graphSchema(r));
}
const le = /* @__PURE__ */ new Set();
function Ge(e) {
  typeof e != "function" && i("Invalid_request"), (!Z?.grantedCapabilities.includes("graph_read") || !Z.grantedCapabilities.includes("db_query")) && i("Permission_denied"), X.db.length || z("db", async (r) => {
    for (const n of [...le])
      le.has(n) && await n(r);
  });
  const t = (r) => e(r);
  return le.add(t), () => {
    le.delete(t);
  };
}
const b = q({
  ready: gt,
  get baseInfo() {
    return Z || i("Invalid_request"), Z;
  },
  Editor: q({
    getAllTags: () => k("getAllTags"),
    getAllProperties: () => k("getAllProperties"),
    getTagsByName: (e) => k("getTagsByName", e),
    getTag: (e) => k("getTag", d(e)),
    getTagObjects: (e) => k("getTagObjects", d(e)),
    getProperty: (e) => k("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: r, ...n } = t;
      if (r === void 0)
        return k("createTag", e, n);
      const o = g(r);
      Array.isArray(o) || i("Invalid_request"), o.length > 32 && i("Resource_limit");
      for (const s of o)
        (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request"), Y(s.name);
      return k("createTagWithProperties", e, n, o);
    },
    upsertProperty(e, t = {}, r = {}) {
      return k("upsertProperty", e, t, r);
    },
    removeProperty: (e) => k("removeProperty", e),
    addBlockTag(e, t) {
      return k("addBlockTag", d(e), d(t));
    },
    removeBlockTag(e, t) {
      return k("removeBlockTag", d(e), d(t));
    },
    addTagProperty(e, t) {
      return k("addTagProperty", d(e), d(t));
    },
    removeTagProperty(e, t) {
      return k("removeTagProperty", d(e), d(t));
    },
    addTagExtends(e, t) {
      return k("addTagExtends", d(e), d(t));
    },
    removeTagExtends(e, t) {
      return k("removeTagExtends", d(e), d(t));
    },
    setPropertyNodeTags(e, t) {
      return k("setPropertyNodeTags", d(e), t);
    },
    addPropertyValueChoices(e, t) {
      return k("addPropertyValueChoices", d(e), t.map(d));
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
      (e === null || typeof e != "object") && i("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await l((r) => r.setBulletThreading(t));
    },
    insertBatchBlock(e, t, r = {}) {
      const n = d(e), o = lt(t), s = ct(r);
      return l((a) => a.insertBatchBlock(n, o, s));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = d(e), o = R(t), s = Ne(r);
      return l(
        (a) => a.insertPageBlock(n, o, "prepend", s)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = d(e), o = R(t), s = Ne(r);
      return l(
        (a) => a.insertPageBlock(n, o, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const r = d(e), n = ee(t, !0);
      return l((o) => o.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = d(e), n = ee(t);
      return l((o) => o.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = d(e), o = R(t), s = g(r);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      const { properties: a = {}, ...f } = s, w = ee(a), I = pe(f);
      return l(
        (_) => _.createBlockWithProperties(n, o, I, w)
      );
    },
    getCurrentPageBlocksTree() {
      return l((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return l((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = d(e), n = at(t);
      return l((o) => o.getBlockProperty(r, n));
    },
    getPageProperties(e) {
      const t = d(e);
      return l((r) => r.getPageProperties(t));
    },
    getTodayPage() {
      return l((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && i("Unsupported"), l((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = d(e);
      return l((r) => r.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = d(e);
      return l((r) => r.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = d(e);
      return l((r) => r.removeBlock(t));
    },
    moveBlock(e, t, r = {}) {
      const n = d(e), o = d(t), s = g(r);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([a, f]) => !["before", "children"].includes(a) || typeof f != "boolean"
      ) || s.before && s.children) && i("Invalid_request"), l((a) => a.moveBlock(n, o, s));
    },
    createPage(e, t, r = {}) {
      const n = R(e), o = g(r);
      if (n.trim() || i("Invalid_request"), t !== void 0) {
        const s = g(t);
        (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request"), Object.keys(s).length && i("Unsupported");
      }
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      for (const [s, a] of Object.entries(o))
        s === "customUUID" ? (typeof a != "string" && i("Invalid_request"), pe({ customUUID: a })) : s === "redirect" ? a !== !1 && i("Unsupported") : ["journal", "class", "schema"].includes(s) ? i("Unsupported") : i("Invalid_request");
      return l((s) => s.createPage(n, o));
    },
    renamePage(e, t) {
      const r = d(e), n = R(t);
      return n.trim() || i("Invalid_request"), l((o) => o.renamePage(r, n));
    },
    deletePage(e) {
      const t = d(e);
      return l((r) => r.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = d(e);
      return l((r) => r.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = d(e);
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
      const r = De(t), n = d(e);
      return l(
        (o) => r ? o.getBlockTree(n) : o.getBlock(n)
      );
    },
    getPage(e, t) {
      De(t) && i("Unsupported");
      const r = d(e);
      return l((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = d(e);
      return l((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = d(e), o = R(t), s = pe(r);
      return l((a) => a.insertBlock(n, o, s));
    },
    updateBlock(e, t, r = {}) {
      const n = d(e), o = R(t), s = g(r);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      for (const f of Object.keys(s))
        f === "schema" && i("Unsupported"), f !== "properties" && i("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request"), Object.keys(a).length > 32 && i("Resource_limit");
      for (const [f, w] of Object.entries(a))
        Y(f), w !== null && !["string", "number", "boolean"].includes(typeof w) && i("Unsupported");
      return l(
        (f) => f.updateBlock(
          n,
          o,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const o = d(e), s = Y(t), a = g(r);
      if (a === null && i("Invalid_request"), Array.isArray(a) || n?.reset || n?.entityId) {
        const f = g(n ?? {});
        for (const [w, I] of Object.entries(f))
          (!["reset", "entityId"].includes(w) || typeof I != "boolean") && i("Invalid_request");
        return k(
          "assignProperty",
          o,
          s,
          Array.isArray(a) ? a : [a],
          f.reset ?? !1,
          f.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && i("Unsupported"), ut(n, ["reset", "entityId"], !0), l((f) => f.upsertBlockProperty(o, s, a));
    },
    removeBlockProperty(e, t) {
      const r = d(e), n = Y(t);
      return l((o) => o.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = d(e);
      return l((r) => r.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return ce("block-context-menu", e, t);
    }
  }),
  DB: q({
    onChanged: Ge,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && i("Invalid_request"), Ge(({ blocks: r, txData: n, txMeta: o }) => {
        const s = r.find((a) => a.uuid === e);
        if (s) return t(s, n, o);
      });
    },
    q: We,
    datascriptQuery: We,
    querySimple: vt
  }),
  state: qt,
  ui: p,
  useSettingsSchema(e) {
    if (!K) return Promise.reject(new B("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && i("Invalid_request");
    const t = e.map((r) => {
      const n = g(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && i("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && i("Invalid_request"), n;
    });
    return l((r) => r.useSettingsSchema(t));
  },
  Settings: q({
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
  Network: q({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = Le(e);
      return Ot(await l((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = Le(e), n = Tt(t);
      await Bt();
      const o = g(await l((a) => a.networkFetchStream(r)));
      (!o || typeof o != "object" || Array.isArray(o) || typeof o.streamId != "number" || !Number.isInteger(
        o.streamId
      )) && i("Invalid_request");
      const s = o.streamId;
      return ne.set(s, n), q({
        streamId: s,
        async cancel() {
          ne.delete(s), await l((a) => a.networkCancelStream(s));
        }
      });
    }
  }),
  UI: q({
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
      return be("panel", e, t);
    },
    async setTree(e, t) {
      const r = he(e);
      await Ce(r, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && i("Invalid_request"), be("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && i("Invalid_request"), be("popup", e, t);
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
      const r = he(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await l((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = he(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await l((n) => n.exportSurfaceSvg(r, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return z("key", e);
    }
  }),
  App: q({
    navigate(e) {
      return l((t) => t.navigate(He(e)));
    },
    openInSidebar(e) {
      return l((t) => t.openInSidebar(He(e)));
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
      return ce("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return ce("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return ce("command-palette", e, t);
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
      const e = g(await l((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request"), e;
    }
  }),
  Commands: q({
    registerEditorCommand(e, t) {
      if (!K) return Promise.reject(new B("Unsupported"));
      typeof t != "function" && i("Invalid_request");
      const r = g(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((o) => {
        const s = o.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && i("Invalid_request"), (P(r.key) > 64 || P(r.label) > 128) && i("Resource_limit");
      const n = { key: r.key, label: r.label };
      return l(
        (o) => o.registerEditorCommand(
          n,
          (s) => ie(s, async () => {
            const a = await t();
            return g(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: b });
Object.defineProperty(globalThis, "console", {
  value: q({
    log: (...e) => W("info", e),
    info: (...e) => W("info", e),
    warn: (...e) => W("warn", e),
    error: (...e) => W("error", e),
    debug: (...e) => W("debug", e)
  })
});
async function Xe() {
  for (; ; ) {
    for (; F.size; ) await Promise.allSettled([...F]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), F.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function ie(e, t) {
  V && i("Invalid_request"), V = e;
  try {
    const r = await t();
    return Oe && (Oe = !1, Ye()), await Xe(), r;
  } finally {
    try {
      for (; te.length; ) {
        const r = te.shift();
        await l((n) => n.log(r.level, r.text));
      }
      if (G) {
        const r = G;
        G = 0, await l(
          (n) => n.log("warn", `${r} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      te.length = 0, qe = 0, G = 0, V = null;
    }
  }
}
async function Vt(e) {
  if (K && i("Invalid_request"), _e) return [];
  K = !0;
  try {
    return await ie(e, async () => {
      Z = dt(await l((r) => r.getPluginInfo())), _e = !0;
      const t = [];
      for (const r of Pe.splice(0))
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
      return await Promise.all(t), await Xe(), [];
    });
  } catch (t) {
    for (const r of Pe.splice(0))
      r.reject(t);
    throw t;
  } finally {
    K = !1;
  }
}
const Ct = `[:find ?st ?su ?tt ?tu
  :where
  [?b :block/page ?sp]
  [?b :block/refs ?tp]
  [?sp :block/title ?st]
  [?sp :block/uuid ?su]
  [?tp :block/title ?tt]
  [?tp :block/uuid ?tu]]`, me = "Agent Steward", Et = 14, N = "#e2e8f0", ue = "#94a3b8", Ut = "#0f172a", Rt = "#334155", ve = "#38bdf8", zt = "#34d399", Ve = "#a78bfa", Ke = "#fbbf24";
function Dt(e) {
  let t = 5381;
  for (let r = 0; r < e.length; r += 1)
    t = ((t << 5) + t ^ e.charCodeAt(r)) >>> 0;
  return t.toString(36);
}
function ke(e, t = 180) {
  const r = Array.from(e);
  return r.length > t ? `${r.slice(0, t - 1).join("")}…` : e;
}
function Nt(e) {
  let t = 0;
  for (const r of e) {
    const n = r.codePointAt(0) ?? 0;
    t += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return t;
}
function Fe(e, t) {
  if (Nt(e) <= t) return e;
  let r = 0, n = 0;
  for (const o of e) {
    const s = o.codePointAt(0) ?? 0, a = s < 128 ? 1 : s < 2048 ? 2 : s < 65536 ? 3 : 4;
    if (r + a > t) break;
    r += a, n += o.length;
  }
  return `${e.slice(0, n)}
… [truncated]`;
}
function Wt(e) {
  return Array.isArray(e) ? e.filter(
    (t) => Array.isArray(t) && t.length >= 4 && t.every((r) => typeof r == "string")
  ) : [];
}
function Ht(e) {
  let t = e.toLowerCase().replace(/[^a-z0-9]+/g, "");
  return t.length > 4 && t.endsWith("s") && (t = t.slice(0, -1)), t;
}
function we(e) {
  const t = `${e.title} ${e.name}`.toLowerCase();
  return /\d{1,2}(st|nd|rd|th), \d{4}/.test(t) || /(january|february|march|april|may|june|july|august|september|october|november|december)/.test(t) || /^\d{4}[-_]\d{2}[-_]\d{2}/.test(t);
}
function Te(e, t = [], r = 0) {
  for (const n of e) {
    const o = String(n.content ?? "").trim();
    o && t.push(`${"  ".repeat(Math.min(r, 4))}${o}`), Array.isArray(n.children) && Te(n.children, t, r + 1);
  }
  return t;
}
function et(e, t = []) {
  for (const r of e)
    t.push(r), Array.isArray(r.children) && et(r.children, t);
  return t;
}
function Mt(e) {
  const t = String(e.marker ?? "").trim().toUpperCase();
  if (t) return t;
  const r = String(e.content ?? "").trim().split(/\s+/, 1)[0]?.toUpperCase() ?? "";
  return ["TODO", "DOING", "NOW", "LATER", "DONE"].includes(r) ? r : "";
}
function Lt(e) {
  const t = /* @__PURE__ */ new Map();
  for (const r of e) {
    const n = r.match(/\[\[[^\]]+\]\]/g) ?? [];
    for (const o of n) {
      const s = o.slice(2, -2);
      t.set(s, (t.get(s) ?? 0) + 1);
    }
  }
  return t;
}
function Ie(e) {
  return e instanceof Error && e.message ? e.message : String(e ?? "unknown error");
}
function Ae(e, t, r) {
  const n = e[t];
  return typeof n == "string" && n.trim() ? n.trim() : r;
}
function Gt(e) {
  if (!/^http:\/\//i.test(e)) return !1;
  let r = e.slice(7).split(/[/?#]/)[0].split("@").pop() ?? "";
  return r.startsWith("[") ? r = r.slice(1, r.indexOf("]")) : (r.match(/:/g) ?? []).length === 1 && (r = r.slice(0, r.indexOf(":"))), r = r.toLowerCase(), !(r === "localhost" || r === "::1" || r.startsWith("127."));
}
b.ready(async () => {
  await b.useSettingsSchema([
    { key: "baseUrl", type: "string", title: "OpenAI-compatible base URL", default: "http://127.0.0.1:11434/v1" },
    { key: "model", type: "string", title: "Model", default: "llama3.1" },
    { key: "apiKey", type: "string", title: "API key", description: "Optional for hosted providers; local Ollama can leave this empty." }
  ]);
  const e = b.state([]), t = b.state([]), r = b.state(!1), n = b.state(!1), o = b.state("Run a scan. The agents inspect structure locally and never rewrite the graph without review."), s = b.state("");
  let a = 0;
  async function f() {
    const u = await b.Editor.getPage(me);
    return u?.uuid ? u : await b.Editor.createPage(me, {}, { redirect: !1 });
  }
  async function w() {
    return await b.Editor.getTodayPage();
  }
  async function I() {
    if (r.value) return;
    r.value = !0;
    const u = ++a;
    e.value = [], s.value = "", o.value = "Agents are scanning the graph…";
    try {
      const m = (await b.Editor.getAllPages()).filter((c) => c?.uuid && c.title && c.title !== me), M = Wt(await b.DB.q(Ct)), C = new Map(m.map((c) => [c.uuid, c])), E = /* @__PURE__ */ new Map(), O = /* @__PURE__ */ new Map(), ye = /* @__PURE__ */ new Set(), $ = [];
      for (const c of M) {
        const [, h, , A] = c;
        if (!C.has(h) || !C.has(A) || h === A) continue;
        const L = `${h}->${A}`;
        ye.has(L) || (ye.add(L), $.push(c)), O.has(h) || O.set(h, /* @__PURE__ */ new Set()), E.has(A) || E.set(A, /* @__PURE__ */ new Set()), O.get(h).add(A), E.get(A).add(h);
      }
      const j = (c) => (E.get(c)?.size ?? 0) + (O.get(c)?.size ?? 0), S = [], tt = m.filter((c) => !we(c) && j(c.uuid) === 0).sort((c, h) => (h.updatedAt ?? 0) - (c.updatedAt ?? 0)).slice(0, 4);
      for (const c of tt)
        S.push({
          id: `orphan:${c.uuid}`,
          agent: "Graph Gardener",
          kind: "orphan",
          title: `Orphan page: ${c.title}`,
          evidence: "No inbound or outbound page references were found. Applying adds a clearly marked rediscovery link to today's journal.",
          actionLabel: "Link from today",
          targetTitle: c.title,
          targetUuid: c.uuid
        });
      const rt = new Set($.map((c) => `${c[3]}->${c[1]}`)), nt = $.filter((c) => !rt.has(`${c[1]}->${c[3]}`)).sort((c, h) => j(h[3]) - j(c[3])).slice(0, 4);
      for (const c of nt)
        S.push({
          id: `backlink:${c[1]}:${c[3]}`,
          agent: "Graph Gardener",
          kind: "backlink",
          title: `Possible missing backlink: ${c[2]} → ${c[0]}`,
          evidence: `${c[0]} references ${c[2]}, but the target page does not reference it back. Applying adds one explicit Related link for review.`,
          actionLabel: "Add backlink",
          sourceTitle: c[0],
          targetTitle: c[2],
          targetUuid: c[3]
        });
      const oe = /* @__PURE__ */ new Map();
      for (const c of m) {
        if (we(c)) continue;
        const h = Ht(c.title);
        h && (oe.has(h) || oe.set(h, []), oe.get(h).push(c));
      }
      const it = [...oe.values()].filter((c) => c.length > 1).slice(0, 3);
      for (const c of it) {
        const h = c.map((A) => A.title).sort();
        S.push({
          id: `duplicate:${h.join("|")}`,
          agent: "Graph Gardener",
          kind: "duplicate",
          title: `Possible duplicate concept: ${h.join(" / ")}`,
          evidence: "Titles normalize to the same concept after case, punctuation, and simple plural normalization. Applying writes a merge-review note instead of merging automatically.",
          actionLabel: "Write merge plan",
          targetTitle: h[0],
          report: `Merge review: ${h.map((A) => `[[${A}]]`).join(" / ")} — compare scope, choose a canonical page, then manually move or rewrite references.`
        });
      }
      const ot = m.filter((c) => !we(c) && j(c.uuid) >= 2).sort((c, h) => j(h.uuid) - j(c.uuid)).slice(0, 8);
      let Ee = 0;
      for (const c of ot) {
        if (Ee >= 3) break;
        try {
          const h = await b.Editor.getPageBlocksTree(c.uuid);
          if (Te(h).slice(0, 12).some((J) => /(^|\s)(type|tags)::/i.test(J) || /#(?:\w|-)+/.test(J))) continue;
          const ae = /(^|\/)projects?(\/|$)/i.test(c.name) || /project/i.test(c.title) ? "project" : /(^|\/)people(\/|$)|(^|\/)persons?(\/|$)/i.test(c.name) ? "person" : "concept";
          S.push({
            id: `entity:${c.uuid}`,
            agent: "Entity Curator",
            kind: "entity-type",
            title: `Unclassified entity page: ${c.title}`,
            evidence: `The page has ${j(c.uuid)} graph connections but no visible type or tag classification in its first blocks. Applying adds a reviewable type property.`,
            actionLabel: `Mark ${ae}`,
            targetTitle: c.title,
            targetUuid: c.uuid,
            entityType: ae
          }), Ee += 1;
        } catch {
        }
      }
      const se = await w();
      if (se?.uuid) {
        const c = await b.Editor.getPageBlocksTree(se.uuid), h = Te(c), A = et(c).map(Mt), L = A.filter((U) => ["TODO", "DOING", "NOW", "LATER"].includes(U)).length, ae = A.filter((U) => U === "DONE").length, J = [...Lt(h).entries()].sort((U, Re) => Re[1] - U[1] || U[0].localeCompare(Re[0])).slice(0, 3).map(([U]) => `[[${U}]]`), Ue = `Agent Steward insight: ${L} open task${L === 1 ? "" : "s"}, ${ae} completed${J.length ? `; active topics ${J.join(", ")}` : "; no strong recurring page topics yet"}.`;
        S.unshift({
          id: `journal:${se.uuid}:${Dt(Ue)}`,
          agent: "Journal Analyst",
          kind: "journal-insight",
          title: "Today insight is ready",
          evidence: `${h.length ? `${h.length} journal blocks analyzed.` : "Today has no blocks yet."} Applying appends this additive insight to today's journal.`,
          actionLabel: "Write insight",
          targetUuid: se.uuid,
          report: Ue
        });
      }
      if (u !== a) return;
      e.value = S.slice(0, Et), o.value = S.length ? `${S.length} evidence-backed suggestion${S.length === 1 ? "" : "s"} across ${m.length} pages and ${$.length} unique page links.` : `No stewardship suggestions found across ${m.length} pages and ${$.length} unique page links.`;
    } catch (m) {
      o.value = `Scan failed: ${Ie(m)}`;
    } finally {
      u === a && (r.value = !1);
    }
  }
  async function _(u) {
    if (!t.value.includes(u.id)) {
      o.value = `Applying: ${u.title}`;
      try {
        if (u.kind === "orphan") {
          const m = await w();
          if (!m?.uuid) throw new Error("No today journal is available");
          await b.Editor.appendBlockInPage(
            m.uuid,
            `Rediscovered orphan note: [[${u.targetTitle}]] — suggested by Agent Steward.`
          );
        } else if (u.kind === "backlink") {
          if (!u.targetUuid) throw new Error("Missing target page");
          await b.Editor.appendBlockInPage(
            u.targetUuid,
            `Related: [[${u.sourceTitle}]] — backlink suggested by Agent Steward.`
          );
        } else if (u.kind === "duplicate") {
          const m = await f();
          await b.Editor.appendBlockInPage(m.uuid, u.report ?? u.title);
        } else if (u.kind === "entity-type") {
          if (!u.targetUuid || !u.entityType) throw new Error("Missing entity target");
          await b.Editor.prependBlockInPage(u.targetUuid, `type:: ${u.entityType}`);
        } else if (u.kind === "journal-insight") {
          if (!u.targetUuid || !u.report) throw new Error("Missing journal target");
          await b.Editor.appendBlockInPage(u.targetUuid, u.report);
        }
        t.value = [...t.value, u.id], o.value = `Applied: ${u.title}`;
      } catch (m) {
        o.value = `Apply failed: ${Ie(m)}`;
      }
    }
  }
  async function x() {
    if (!n.value) {
      if (!e.value.length) {
        o.value = "Run a scan before asking for an AI brief.";
        return;
      }
      n.value = !0, s.value = "", o.value = "AI agent is refining the evidence brief…";
      try {
        const u = await b.Settings.all(), m = Ae(u, "baseUrl", "http://127.0.0.1:11434/v1").replace(/\/+$/, ""), M = Ae(u, "model", "llama3.1"), C = Ae(u, "apiKey", "");
        if (Gt(m))
          throw new Error("cleartext HTTP is only allowed for loopback providers; use HTTPS or a local Ollama endpoint");
        const E = e.value.slice(0, 10).map(
          (j, S) => `${S + 1}. [${j.agent}] ${j.title}
Evidence: ${j.evidence}`
        ).join(`
`), O = await b.Network.fetch({
          url: `${m}/chat/completions`,
          method: "POST",
          headers: {
            "content-type": "application/json",
            ...C ? { authorization: `Bearer ${C}` } : {}
          },
          body: JSON.stringify({
            model: M,
            stream: !1,
            messages: [
              {
                role: "system",
                content: "You are the coordinating steward inside Logseq. Prioritize the supplied evidence-backed graph maintenance findings. Be concise, skeptical, and never instruct automatic destructive merges."
              },
              {
                role: "user",
                content: `Write a short operations brief with the three highest-value next actions.

${Fe(E, 6e3)}`
              }
            ]
          })
        });
        if (O.status < 200 || O.status >= 300)
          throw new Error(`provider returned HTTP ${O.status}: ${ke(O.body ?? "", 160)}`);
        const $ = JSON.parse(O.body).choices?.[0]?.message?.content;
        if (typeof $ != "string" || !$.trim()) throw new Error("provider returned an empty brief");
        s.value = Fe($.trim(), 5e3), o.value = "AI brief ready. Deterministic scan results remain the source of truth.";
      } catch (u) {
        o.value = `AI brief unavailable: ${Ie(u)}`;
      } finally {
        n.value = !1;
      }
    }
  }
  function T(u, m, M) {
    const C = e.value.filter((E) => E.agent === u).length;
    return p.column({ gap: 4, padding: 10, widthViewport: 0.22, background: "#111827", borderColor: M, borderWidth: 1, cornerRadius: 10 }, [
      p.text({ content: u, size: 13, weight: 750, color: M }),
      p.text({ content: m, size: 11, color: ue, lineHeight: 15 }),
      p.text({ content: `${C} suggestion${C === 1 ? "" : "s"}`, size: 11, weight: 700, color: N })
    ]);
  }
  function D(u) {
    const m = t.value.includes(u.id);
    return p.column({ gap: 6, padding: 10, background: "#111827", borderColor: m ? zt : Rt, borderWidth: 1, cornerRadius: 10 }, [
      p.row({ main: "space-between", cross: "center", gap: 8 }, [
        p.column({ gap: 2, widthViewport: 0.52 }, [
          p.text({ content: u.title, size: 14, weight: 700, color: N, lineHeight: 19 }),
          p.text({ content: u.agent, size: 11, weight: 700, color: u.agent === "Graph Gardener" ? ve : u.agent === "Journal Analyst" ? Ke : Ve })
        ]),
        p.button({
          label: m ? "Applied" : u.actionLabel,
          variant: m ? "outline" : "primary",
          onPress: () => {
            _(u);
          }
        })
      ]),
      p.text({ content: ke(u.evidence, 260), size: 12, color: ue, lineHeight: 17 }),
      ...u.report ? [p.text({ content: ke(u.report, 340), size: 12, color: N, lineHeight: 17 })] : []
    ]);
  }
  await b.UI.popup(
    { key: "main", title: "Agent Steward", width: 0.82, height: 0.84, chrome: "framed" },
    () => {
      const u = e.value.map(D);
      return p.column({ gap: 10, padding: 14, background: Ut }, [
        p.row({ main: "space-between", cross: "center" }, [
          p.column({ gap: 3 }, [
            p.text({ content: "Agent Steward", size: 22, weight: 800, color: N }),
            p.text({ content: "Review-first multi-agent graph maintenance", size: 12, color: ue })
          ]),
          p.row({ gap: 8 }, [
            p.button({ label: r.value ? "Scanning…" : "Scan graph", variant: "primary", onPress: () => void I() }),
            p.button({ label: n.value ? "Thinking…" : "AI brief", variant: "outline", onPress: () => void x() }),
            p.button({ label: "Close", variant: "outline", onPress: () => void b.UI.setPopupVisible("main", !1) })
          ])
        ]),
        p.row({ gap: 8, flexWrap: !0 }, [
          T("Graph Gardener", "Orphans, duplicate concepts, and missing backlinks", ve),
          T("Journal Analyst", "Daily insight and knowledge-gap signals", Ke),
          T("Entity Curator", "Entity classification and maintenance suggestions", Ve)
        ]),
        p.text({ content: o.value, size: 12, color: N, lineHeight: 17 }),
        ...s.value ? [p.column({ gap: 5, padding: 10, background: "#172033", borderColor: "#4263eb", borderWidth: 1, cornerRadius: 10 }, [
          p.text({ content: "Coordinating agent brief", size: 12, weight: 800, color: ve }),
          p.text({ content: s.value, size: 12, color: N, lineHeight: 17 })
        ])] : [],
        ...u.length ? [p.scroll(p.column({ gap: 8, padding: 2 }, u))] : [p.column({ main: "center", cross: "center", gap: 8, padding: 30 }, [
          p.text({ content: "No queue yet", size: 16, weight: 750, color: N }),
          p.text({ content: "Run a scan to inspect the real graph. Structural analysis works locally; AI enrichment is optional.", size: 12, color: ue })
        ])]
      ]);
    }
  );
  const H = () => {
    b.UI.setPopupVisible("main", !0), !e.value.length && !r.value && I();
  };
  await b.App.registerToolbarItem(
    { key: "agent-steward", label: "Open Agent Steward", icon: "hierarchy" },
    H
  ), await b.App.registerCommandPalette(
    { key: "agent-steward-open", label: "Agent Steward: open console" },
    H
  );
});
export {
  Vt as run
};
