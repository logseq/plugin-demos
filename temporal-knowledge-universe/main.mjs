const Ne = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class F extends Error {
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
function o(e) {
  throw new F(e);
}
function H(e) {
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
  function i(a) {
    const v = H(a);
    return n += v, (v > 32768 || n > 65536) && o("Resource_limit"), a;
  }
  function s(a, v) {
    if ((++t > 4096 || v > 16 || (n += 16) > 65536) && o("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return i(a);
    if (typeof a == "number")
      return Number.isFinite(a) || o("Invalid_request"), a;
    (typeof a != "object" || r.has(a)) && o("Invalid_request");
    const z = Array.isArray(a), D = Object.getPrototypeOf(a);
    (z ? D !== Array.prototype : D !== Object.prototype && D !== null) && o("Invalid_request"), r.add(a);
    try {
      const x = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(x).some((G) => typeof G != "string") && o("Invalid_request"), z)
        return a.length > 4096 && o("Resource_limit"), Object.keys(x).length !== a.length + 1 && o("Invalid_request"), Array.from({ length: a.length }, (G, Y) => {
          const se = x[String(Y)];
          return (!se || !("value" in se)) && o("Invalid_request"), s(se.value, v + 1);
        });
      const L = /* @__PURE__ */ Object.create(null);
      for (const G of Object.keys(x)) {
        const Y = x[G];
        "value" in Y || o("Invalid_request"), Y.value !== void 0 && (L[i(G)] = s(Y.value, v + 1));
      }
      return L;
    } finally {
      r.delete(a);
    }
  }
  return s(e, 0);
}
function p(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && o("Invalid_request"), e;
  if (typeof e == "string")
    return k(e), e.length || o("Invalid_request"), e;
  const t = k(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && o("Invalid_request"), { uuid: t.uuid };
}
function He(e) {
  if (e === void 0) return !1;
  const t = k(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function ft(e) {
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
function Je(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function qe(e) {
  const t = k(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    ["properties", "schema"].includes(n) && o("Unsupported"), n === "customUUID" ? (typeof r != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      r
    )) && o("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(n) || typeof r != "boolean") && o("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && o("Invalid_request"), t;
}
function fe(e, t = !1) {
  const n = k(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  const r = Object.entries(n);
  r.length > 32 && o("Resource_limit");
  for (const [i, s] of r)
    le(i), s === null ? t || o("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && o("Unsupported");
  return Object.fromEntries(r);
}
function dt(e) {
  const t = k(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    (n === "uuid" || n === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof r != "boolean") && o("Invalid_request"), n === "keepUUID" && r && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function yt(e) {
  const t = k(e);
  let n = 0, r = 0;
  const i = (s) => {
    ++n > 32 && o("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
    for (const v of Object.keys(s))
      (v === "uuid" || v === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(v) || o("Invalid_request");
    typeof s.content != "string" && o("Invalid_request");
    const a = fe(
      "properties" in s ? s.properties : {}
    );
    return r += Object.keys(a).length, r > 32 && o("Resource_limit"), "children" in s && !Array.isArray(s.children) && o("Invalid_request"), {
      content: Z(s.content),
      properties: a,
      children: Array.isArray(s.children) ? s.children.map(i) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(i);
}
function We(e) {
  const t = k(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "properties")) && o("Invalid_request"), fe("properties" in t ? t.properties : {});
}
function le(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && o("Invalid_request"), H(e) > 64 && o("Resource_limit"), e;
}
function Z(e) {
  return typeof e != "string" && o("Invalid_request"), k(e);
}
function gt(e, t, n = !1) {
  if (e === void 0) return;
  const r = k(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  for (const [i, s] of Object.entries(r))
    t.includes(i) || o("Invalid_request"), n && typeof s != "boolean" && o("Invalid_request"), (!n || s !== !1) && o("Unsupported");
}
function ht(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > Ne.length || t.some((n) => !Ne.includes(n)) || new Set(t).size !== t.length) && o("Invalid_request"), W({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let ne = null, ie = null, Se = !1, re = !1;
const oe = /* @__PURE__ */ new Set(), Me = [], de = [];
let Te = 0;
function Be(e) {
  return oe.add(e), Promise.prototype.then.call(
    e,
    () => oe.delete(e),
    () => oe.delete(e)
  ), e;
}
class pt extends Promise {
  then(t, n) {
    return Be(super.then(t, n));
  }
}
function l(e) {
  if (!ne) return Promise.reject(new F("Invalid_request"));
  const t = e(ne).catch((n) => {
    throw typeof n == "string" && ut.has(n) ? new F(n) : n;
  });
  return Be(t);
}
function mt(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new F("Unsupported")) : Se ? e === void 0 ? Promise.resolve() : Promise.reject(new F("Unsupported")) : new pt(
    (t, n) => Me.push({ callback: e, resolve: t, reject: n })
  );
}
const vt = 32, bt = 8192, kt = 2048;
let te = 0;
function wt(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(k(e));
  } catch (t) {
    if (t instanceof F) return `<${t.code}>`;
    throw t;
  }
}
function It(e, t) {
  let n = 0, r = "";
  for (const i of e) {
    const s = i.codePointAt(0);
    if (s >= 55296 && s <= 57343) continue;
    const a = s < 128 ? 1 : s < 2048 ? 2 : s < 65536 ? 3 : 4;
    if (n + a > t) break;
    r += i, n += a;
  }
  return r;
}
function J(e, t) {
  if (de.length >= vt) {
    te++;
    return;
  }
  const n = It(
    t.map(wt).join(" "),
    kt
  ), r = H(n);
  if (Te + r > bt) {
    te++;
    return;
  }
  Te += r, de.push({ level: e, text: n });
}
function Ve(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const n = k({ query: e, inputs: t });
  return l(
    (r) => r.datascriptQuery(n.query, n.inputs)
  );
}
function _t(e) {
  const t = k(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const n of Object.keys(t)) n !== "text" && o("Unsupported");
  return l((n) => n.querySimple(t));
}
const Ee = /* @__PURE__ */ new Map(), xe = /* @__PURE__ */ new Map(), Ie = /* @__PURE__ */ new Map();
function xt(e) {
  let t = "";
  for (const n of e) t += `${n.length}:${n}`;
  return t;
}
function At(e) {
  return l(
    (t) => t.allocateCallback(
      (n, r) => he(n, async () => (await e(r ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function qt(e, t, n) {
  const r = xt(e);
  n.set(r, t);
  let i = xe.get(r);
  return i || (i = At((s) => {
    const a = Ee.get(r);
    if (a) return a(s);
  }), xe.set(r, i)), i;
}
function et(e) {
  Ee.delete(e);
  const t = xe.get(e);
  return t ? (xe.delete(e), t) : null;
}
function tt(e) {
  e.length !== 0 && Promise.all(e).then((t) => l((n) => n.releaseCallbacks(t))).catch(
    (t) => J("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function Pt(e, t) {
  const n = Ie.get(e), r = [];
  for (const i of t.keys())
    if (!n || !n.has(i)) {
      const s = et(i);
      s && r.push(s);
    }
  tt(r);
}
function jt(e, t) {
  const n = [];
  for (const r of [...Ie.get(e) ?? []])
    if (!t.has(r)) {
      const i = et(r);
      i && n.push(i);
    }
  for (const [r, i] of t) Ee.set(r, i);
  t.size === 0 ? Ie.delete(e) : Ie.set(e, new Set(t.keys())), tt(n);
}
async function _e(e, t, n, r) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && ye.has(e))
    return await _e(e.value, t, n, r);
  if (typeof e == "function")
    return { slot: await qt(n, e, r) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return H(e) > 65536 && o("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || o("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && o("Resource_limit");
    const i = [];
    for (let s = 0; s < e.length; s++)
      i.push(await _e(e[s], t + 1, [...n, String(s)], r));
    return i;
  }
  if (typeof e == "object") {
    const i = Object.getPrototypeOf(e);
    i !== Object.prototype && i !== null && o("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e)) {
      H(a) > 128 && o("Resource_limit");
      const v = e[a];
      v !== void 0 && (s[a] = await _e(v, t + 1, [...n, a], r));
    }
    return s;
  }
  o("Invalid_request");
}
const Ue = /* @__PURE__ */ new Map();
let Oe = !1, Ce = !1, ze = !1;
function nt() {
  if (Ue.size !== 0) {
    if (!ne) {
      ze = !0;
      return;
    }
    Ce = !0, !Oe && (Oe = !0, Be(Promise.resolve().then(St)));
  }
}
async function Re(e, t) {
  const n = /* @__PURE__ */ new Map();
  try {
    const r = await _e(await t(), 0, [e], n);
    await l((i) => i.setUiTree(e, r)), jt(e, n);
  } catch (r) {
    throw Pt(e, n), r;
  }
}
async function St() {
  for (; Ce; ) {
    Ce = !1;
    for (const [e, t] of Ue)
      try {
        await Re(e, t);
      } catch (n) {
        J("error", [n instanceof Error ? n : String(n)]);
      }
  }
  Oe = !1;
}
const ye = /* @__PURE__ */ new WeakSet();
function Mt(e) {
  let t = e;
  const n = {
    get value() {
      return t;
    },
    set value(r) {
      Object.is(r, t) || (t = r, nt());
    }
  };
  return ye.add(n), n;
}
function Pe(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), H(e) > 64 && o("Resource_limit"), e;
}
function C(e, t) {
  for (const n of Object.keys(e))
    t.includes(n) || o("Invalid_request");
}
function P(e, t) {
  return Object.freeze({ type: e, ...t });
}
const w = W({
  text(e) {
    return typeof e == "string" ? P("text", { content: e }) : (C(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), P("text", e));
  },
  button(e) {
    return C(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && o("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && o("Invalid_request"), P("button", e);
  },
  input(e) {
    return C(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && o("Invalid_request"), P("text-input", e);
  },
  checkbox(e) {
    return C(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && o("Invalid_request"), P("checkbox", e);
  },
  link(e) {
    return C(e, ["label", "url"]), P("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? P("column", { children: e }) : (C(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), P("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? P("row", { children: e }) : (C(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !ye.has(e.flexWrap) && o("Invalid_request"), P("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return P("grid", { columns: 1, children: e });
    C(e, ["columns", "gap", "padding", "children"]);
    const n = e.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && ye.has(n)) && o("Invalid_request"), P("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return C(e, ["diameter", "fill", "stroke", "strokeWidth"]), P("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return C(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && o("Invalid_request"), P("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? P("overlay", { children: e }) : (C(e, ["alignment", "children"]), P("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return C(e, ["alignment", "child"]), P("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return C(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && o("Invalid_request"), P("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && ye.has(t)) && o("Invalid_request"), P("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
  },
  divider() {
    return P("divider", {});
  },
  spacer(e) {
    return P("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return P("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? P("canvas", { children: e }) : (C(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && o("Invalid_request"), P("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return C(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && o("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return C(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return C(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), P("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return C(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && o("Invalid_request"), P("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return C(e, ["tex", "display", "color", "fontSize"]), P("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? P("rich-text", { runs: e }) : (C(e, ["runs"]), P("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return C(e, ["key", "group", "child"]), P("drop-target", e);
  },
  dragSource(e) {
    C(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && o("Invalid_request");
    return P("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return C(e, ["uuid", "editable"]), P("block", e);
  }
});
function me(e, t, n) {
  if (!re) return Promise.reject(new F("Unsupported"));
  typeof n != "function" && o("Invalid_request");
  const r = k(t);
  (!r || typeof r.key != "string" || typeof r.label != "string" || !r.key.length || !r.label.length || r.key.length > 64 || r.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(r.key)) && o("Invalid_request"), e === "shortcut" && typeof r.binding != "string" && o("Invalid_request");
  const i = {
    kind: e,
    key: r.key,
    label: r.label
  };
  return typeof r.icon == "string" && (i.icon = r.icon), typeof r.text == "string" && r.text.length > 0 && r.text.length <= 8 && (i.text = r.text), r.flip === !0 && (i.flip = !0), typeof r.binding == "string" && (i.binding = r.binding), l(
    (s) => s.registerChrome(
      k(i),
      (a, v) => he(a, async () => (await n(v), []))
    )
  );
}
function Le(e) {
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
const ue = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, Ye = {
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function Q(e, t) {
  return typeof t != "function" && o("Invalid_request"), ue[e].push(t), Ye[e] ? Promise.resolve() : l(
    (n) => n.subscribeEvent(
      e,
      (r, i) => he(r, async () => {
        const s = k(i);
        for (const a of ue[e]) await a(s);
        return [];
      })
    )
  ).then(
    () => {
      Ye[e] = !0;
    },
    (n) => {
      const r = ue[e].indexOf(t);
      throw r >= 0 && ue[e].splice(r, 1), n;
    }
  );
}
const Tt = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], Ot = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function Ke(e) {
  const t = k(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  for (const v of Object.keys(n))
    ["url", "method", "headers", "body"].includes(v) || o("Invalid_request");
  const r = typeof n.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(n.url)?.[1] : void 0;
  (typeof n.url != "string" || r === void 0 || r.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(r)) && o("Invalid_request"), H(n.url) > 2048 && o("Resource_limit");
  const i = n.method === void 0 ? "GET" : String(n.method).toUpperCase();
  Tt.includes(i) || o("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (n.headers !== void 0) {
    (!n.headers || typeof n.headers != "object" || Array.isArray(n.headers)) && o("Invalid_request");
    const v = Object.entries(n.headers);
    v.length > 32 && o("Resource_limit");
    const z = /* @__PURE__ */ new Set();
    for (const [D, x] of v) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(D) || H(D) > 64 || typeof x != "string" || /[\u0000-\u001f\u007f]/.test(x)) && o("Invalid_request"), H(x) > 2048 && o("Resource_limit");
      const L = D.toLowerCase();
      (Ot.has(L) || z.has(L)) && o("Invalid_request"), z.add(L), s[D] = x;
    }
  }
  n.body !== void 0 && (typeof n.body != "string" && o("Invalid_request"), H(n.body) > 24 * 1024 && o("Resource_limit"));
  const a = { url: n.url, method: i, headers: s };
  return typeof n.body == "string" && (a.body = n.body), k(a);
}
function Ct(e) {
  const t = k(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  return (typeof n.status != "number" || !Number.isInteger(n.status) || !n.headers || typeof n.headers != "object" || Array.isArray(n.headers) || typeof n.body != "string") && o("Invalid_request"), W({
    status: n.status,
    headers: Je(n.headers),
    body: n.body
  });
}
const ge = /* @__PURE__ */ new Map();
let ae = null;
function zt(e) {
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
async function Bt(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const n = ge.get(t);
  if (!n) return;
  const r = e.type;
  r === "response" && n.onResponse ? await n.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Je(
      e.headers || {}
    )
  }) : r === "chunk" && n.onChunk ? await n.onChunk(typeof e.chunk == "string" ? e.chunk : "") : r === "done" ? (ge.delete(t), n.onDone && await n.onDone({ truncated: e.truncated === !0 })) : r === "error" && (ge.delete(t), n.onError && await n.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function Et() {
  if (!ae) {
    const e = Q(
      "network",
      (t) => Bt(t)
    );
    ae = e, e.catch(() => {
      ae === e && (ae = null);
    });
  }
  return ae;
}
function Ut(e, t) {
  const n = k(t), r = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((s) => !r.includes(s)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && o("Invalid_request"), (H(n.key) > 64 || H(n.title) > 128) && o("Resource_limit");
  const i = { key: n.key, title: n.title, kind: e };
  return typeof n.width == "number" && (i.width = n.width), typeof n.height == "number" && (i.height = n.height), typeof n.chrome == "string" && (i.chrome = n.chrome), i;
}
async function je(e, t, n) {
  n !== void 0 && typeof n != "function" && o("Invalid_request");
  const r = Ut(e, t), i = r.key;
  await l((s) => s.registerSurface(r)), n !== void 0 && (await Re(i, n), Ue.set(i, n));
}
function U(e, ...t) {
  const n = k([e, ...t]);
  return l((r) => r.graphSchema(n));
}
const ve = /* @__PURE__ */ new Set();
function Xe(e) {
  typeof e != "function" && o("Invalid_request"), (!ie?.grantedCapabilities.includes("graph_read") || !ie.grantedCapabilities.includes("db_query")) && o("Permission_denied"), ue.db.length || Q("db", async (n) => {
    for (const r of [...ve])
      ve.has(r) && await r(n);
  });
  const t = (n) => e(n);
  return ve.add(t), () => {
    ve.delete(t);
  };
}
const E = W({
  ready: mt,
  get baseInfo() {
    return ie || o("Invalid_request"), ie;
  },
  Editor: W({
    getAllTags: () => U("getAllTags"),
    getAllProperties: () => U("getAllProperties"),
    getTagsByName: (e) => U("getTagsByName", e),
    getTag: (e) => U("getTag", p(e)),
    getTagObjects: (e) => U("getTagObjects", p(e)),
    getProperty: (e) => U("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: n, ...r } = t;
      if (n === void 0)
        return U("createTag", e, r);
      const i = k(n);
      Array.isArray(i) || o("Invalid_request"), i.length > 32 && o("Resource_limit");
      for (const s of i)
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), le(s.name);
      return U("createTagWithProperties", e, r, i);
    },
    upsertProperty(e, t = {}, n = {}) {
      return U("upsertProperty", e, t, n);
    },
    removeProperty: (e) => U("removeProperty", e),
    addBlockTag(e, t) {
      return U("addBlockTag", p(e), p(t));
    },
    removeBlockTag(e, t) {
      return U("removeBlockTag", p(e), p(t));
    },
    addTagProperty(e, t) {
      return U("addTagProperty", p(e), p(t));
    },
    removeTagProperty(e, t) {
      return U("removeTagProperty", p(e), p(t));
    },
    addTagExtends(e, t) {
      return U("addTagExtends", p(e), p(t));
    },
    removeTagExtends(e, t) {
      return U("removeTagExtends", p(e), p(t));
    },
    setPropertyNodeTags(e, t) {
      return U("setPropertyNodeTags", p(e), t);
    },
    addPropertyValueChoices(e, t) {
      return U("addPropertyValueChoices", p(e), t.map(p));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return Q("macro-render", e);
    },
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(e) {
      (e === null || typeof e != "object") && o("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await l((n) => n.setBulletThreading(t));
    },
    insertBatchBlock(e, t, n = {}) {
      const r = p(e), i = yt(t), s = dt(n);
      return l((a) => a.insertBatchBlock(r, i, s));
    },
    prependBlockInPage(e, t, n = {}) {
      const r = p(e), i = Z(t), s = We(n);
      return l(
        (a) => a.insertPageBlock(r, i, "prepend", s)
      );
    },
    appendBlockInPage(e, t, n = {}) {
      const r = p(e), i = Z(t), s = We(n);
      return l(
        (a) => a.insertPageBlock(r, i, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const n = p(e), r = fe(t, !0);
      return l((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const n = p(e), r = fe(t);
      return l((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    createBlock(e, t, n = {}) {
      const r = p(e), i = Z(t), s = k(n);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      const { properties: a = {}, ...v } = s, z = fe(a), D = qe(v);
      return l(
        (x) => x.createBlockWithProperties(r, i, D, z)
      );
    },
    getCurrentPageBlocksTree() {
      return l((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return l((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const n = p(e), r = ft(t);
      return l((i) => i.getBlockProperty(n, r));
    },
    getPageProperties(e) {
      const t = p(e);
      return l((n) => n.getPageProperties(t));
    },
    getTodayPage() {
      return l((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && o("Unsupported"), l((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = p(e);
      return l((n) => n.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = p(e);
      return l((n) => n.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = p(e);
      return l((n) => n.removeBlock(t));
    },
    moveBlock(e, t, n = {}) {
      const r = p(e), i = p(t), s = k(n);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([a, v]) => !["before", "children"].includes(a) || typeof v != "boolean"
      ) || s.before && s.children) && o("Invalid_request"), l((a) => a.moveBlock(r, i, s));
    },
    createPage(e, t, n = {}) {
      const r = Z(e), i = k(n);
      if (r.trim() || o("Invalid_request"), t !== void 0) {
        const s = k(t);
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Object.keys(s).length && o("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const [s, a] of Object.entries(i))
        s === "customUUID" ? (typeof a != "string" && o("Invalid_request"), qe({ customUUID: a })) : s === "redirect" ? a !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(s) ? o("Unsupported") : o("Invalid_request");
      return l((s) => s.createPage(r, i));
    },
    renamePage(e, t) {
      const n = p(e), r = Z(t);
      return r.trim() || o("Invalid_request"), l((i) => i.renamePage(n, r));
    },
    deletePage(e) {
      const t = p(e);
      return l((n) => n.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = p(e);
      return l((n) => n.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = p(e);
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
      const n = He(t), r = p(e);
      return l(
        (i) => n ? i.getBlockTree(r) : i.getBlock(r)
      );
    },
    getPage(e, t) {
      He(t) && o("Unsupported");
      const n = p(e);
      return l((r) => r.getPage(n));
    },
    getBlockProperties(e) {
      const t = p(e);
      return l((n) => n.getBlockProperties(t));
    },
    insertBlock(e, t, n) {
      const r = p(e), i = Z(t), s = qe(n);
      return l((a) => a.insertBlock(r, i, s));
    },
    updateBlock(e, t, n = {}) {
      const r = p(e), i = Z(t), s = k(n);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      for (const v of Object.keys(s))
        v === "schema" && o("Unsupported"), v !== "properties" && o("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && o("Invalid_request"), Object.keys(a).length > 32 && o("Resource_limit");
      for (const [v, z] of Object.entries(a))
        le(v), z !== null && !["string", "number", "boolean"].includes(typeof z) && o("Unsupported");
      return l(
        (v) => v.updateBlock(
          r,
          i,
          a
        )
      );
    },
    upsertBlockProperty(e, t, n, r) {
      const i = p(e), s = le(t), a = k(n);
      if (a === null && o("Invalid_request"), Array.isArray(a) || r?.reset || r?.entityId) {
        const v = k(r ?? {});
        for (const [z, D] of Object.entries(v))
          (!["reset", "entityId"].includes(z) || typeof D != "boolean") && o("Invalid_request");
        return U(
          "assignProperty",
          i,
          s,
          Array.isArray(a) ? a : [a],
          v.reset ?? !1,
          v.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && o("Unsupported"), gt(r, ["reset", "entityId"], !0), l((v) => v.upsertBlockProperty(i, s, a));
    },
    removeBlockProperty(e, t) {
      const n = p(e), r = le(t);
      return l((i) => i.removeBlockProperty(n, r));
    },
    getPageLinkedReferences(e) {
      const t = p(e);
      return l((n) => n.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return me("block-context-menu", e, t);
    }
  }),
  DB: W({
    onChanged: Xe,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), Xe(({ blocks: n, txData: r, txMeta: i }) => {
        const s = n.find((a) => a.uuid === e);
        if (s) return t(s, r, i);
      });
    },
    q: Ve,
    datascriptQuery: Ve,
    querySimple: _t
  }),
  state: Mt,
  ui: w,
  useSettingsSchema(e) {
    if (!re) return Promise.reject(new F("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((n) => {
      const r = k(n);
      return (!r || typeof r != "object" || Array.isArray(r) || typeof r.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !["boolean", "number", "string", "enum"].includes(String(r.type))) && o("Invalid_request"), r.type === "enum" && !Array.isArray(r.choices) && o("Invalid_request"), r;
    });
    return l((n) => n.useSettingsSchema(t));
  },
  Settings: W({
    async all() {
      const e = await l((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    },
    async get(e) {
      const t = await l((r) => r.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
      const n = t;
      return Object.prototype.hasOwnProperty.call(n, e) ? n[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request");
      const n = k(t);
      return typeof n != "boolean" && typeof n != "number" && typeof n != "string" && o("Unsupported"), l((r) => r.updateSetting(e, n));
    }
  }),
  Network: W({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = Ke(e);
      return Ct(await l((n) => n.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const n = Ke(e), r = zt(t);
      await Et();
      const i = k(await l((a) => a.networkFetchStream(n)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && o("Invalid_request");
      const s = i.streamId;
      return ge.set(s, r), W({
        streamId: s,
        async cancel() {
          ge.delete(s), await l((a) => a.networkCancelStream(s));
        }
      });
    }
  }),
  UI: W({
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(e) {
      typeof e != "string" && o("Invalid_request"), await l((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, n) {
      const r = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(r)) && o("Invalid_request");
      const i = await l((a) => a.showToast(e, r)), s = k(i);
      return typeof s.key == "string" ? s.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return je("panel", e, t);
    },
    async setTree(e, t) {
      const n = Pe(e);
      await Re(n, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && o("Invalid_request"), je("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && o("Invalid_request"), je("popup", e, t);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(e, t) {
      (typeof e != "string" || typeof t != "boolean") && o("Invalid_request"), await l((n) => n.setSurfaceVisible(e, t));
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
      await l((n) => n.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const n = Pe(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await l((r) => r.exportSurfacePng(n, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const n = Pe(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await l((r) => r.exportSurfaceSvg(n, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return Q("key", e);
    }
  }),
  App: W({
    navigate(e) {
      return l((t) => t.navigate(Le(e)));
    },
    openInSidebar(e) {
      return l((t) => t.openInSidebar(Le(e)));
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
      return Q("settings", e);
    },
    onThemeModeChanged(e) {
      return Q("theme", e);
    },
    onGraphChanged(e) {
      return Q("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return Q("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = k(await l((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    }
  }),
  Commands: W({
    registerEditorCommand(e, t) {
      if (!re) return Promise.reject(new F("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const n = k(e);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((i) => {
        const s = i.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && o("Invalid_request"), (H(n.key) > 64 || H(n.label) > 128) && o("Resource_limit");
      const r = { key: n.key, label: n.label };
      return l(
        (i) => i.registerEditorCommand(
          r,
          (s) => he(s, async () => {
            const a = await t();
            return k(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: E });
Object.defineProperty(globalThis, "console", {
  value: W({
    log: (...e) => J("info", e),
    info: (...e) => J("info", e),
    warn: (...e) => J("warn", e),
    error: (...e) => J("error", e),
    debug: (...e) => J("debug", e)
  })
});
async function rt() {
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
async function he(e, t) {
  ne && o("Invalid_request"), ne = e;
  try {
    const n = await t();
    return ze && (ze = !1, nt()), await rt(), n;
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
      de.length = 0, Te = 0, te = 0, ne = null;
    }
  }
}
async function Ft(e) {
  if (re && o("Invalid_request"), Se) return [];
  re = !0;
  try {
    return await he(e, async () => {
      ie = ht(await l((n) => n.getPluginInfo())), Se = !0;
      const t = [];
      for (const n of Me.splice(0))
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
      return await Promise.all(t), await rt(), [];
    });
  } catch (t) {
    for (const n of Me.splice(0))
      n.reject(t);
    throw t;
  } finally {
    re = !1;
  }
}
const Rt = `[:find ?st ?su ?tt ?tu
  :where
  [?b :block/page ?sp]
  [?b :block/refs ?tp]
  [?sp :block/title ?st]
  [?sp :block/uuid ?su]
  [?tp :block/title ?tt]
  [?tp :block/uuid ?tu]]`, $t = 60, Dt = 120, be = ["#38bdf8", "#a78bfa", "#34d399", "#fbbf24", "#fb7185", "#22d3ee", "#c084fc", "#f97316"], Fe = "#020617", Nt = "#0f172ae8", Ht = "#334155", Ge = "#e2e8f0", X = "#94a3b8", Wt = "#1e3a5f", ke = "#f8fafc", Ze = "#f59e0b";
function Vt(e) {
  return (Array.isArray(e) ? e : []).filter(
    (t) => Array.isArray(t) && t.length >= 4 && t.every((n) => typeof n == "string")
  );
}
function ce(e, t = 28) {
  const n = Array.from(e);
  return n.length > t ? `${n.slice(0, Math.max(1, t - 1)).join("")}…` : e;
}
function Lt(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n += 1)
    t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
  return t >>> 0;
}
function we(e) {
  const t = typeof e.createdAt == "number" && Number.isFinite(e.createdAt) ? e.createdAt : 0, n = typeof e.updatedAt == "number" && Number.isFinite(e.updatedAt) ? e.updatedAt : 0;
  return t > 1e9 ? t : n > 1e9 ? n : 0;
}
function Yt(e) {
  const t = `${e.title ?? ""} ${e.name ?? ""}`;
  return e.type === "journal" || /\d{1,2}(st|nd|rd|th), \d{4}/i.test(t) || /^\d{4}[-_]\d{2}[-_]\d{2}/.test(t);
}
function Kt(e) {
  const t = e.toLowerCase();
  if (t.includes("/")) {
    const r = t.split("/")[0].replace(/[^\p{L}\p{N}]+/gu, "");
    if (r.length >= 2) return r;
  }
  const n = /* @__PURE__ */ new Set(["the", "and", "for", "with", "notes", "note", "page"]);
  for (const r of t.split(/[^\p{L}\p{N}]+/gu))
    if (r.length >= 3 && !n.has(r)) return r;
  return "notes";
}
function Xt(e) {
  return e instanceof Error && e.message ? e.message : String(e ?? "unknown error");
}
function Qe(e) {
  if (!e) return "unknown time";
  try {
    return new Date(e).toISOString().slice(0, 10);
  } catch {
    return "unknown time";
  }
}
E.ready(async () => {
  const e = E.state(null), t = E.state(!1), n = E.state("Scan the graph to build its temporal constellation."), r = E.state(1), i = E.state(-0.38), s = E.state(0.58), a = E.state(null), v = E.state(0), z = { width: 1280, height: 820 };
  let D = [], x = null, L = 0;
  async function G() {
    try {
      const f = (await E.App.getHostInfo())?.viewport;
      typeof f?.width == "number" && f.width > 0 && (z.width = f.width), typeof f?.height == "number" && f.height > 0 && (z.height = f.height);
    } catch {
    }
  }
  function Y() {
    const c = Math.max(760, Math.round(z.width)), f = Math.max(280, Math.round(z.height)), I = c < 980 ? 224 : 286, h = Math.max(420, c - I - 24);
    return {
      width: c,
      height: f,
      universeWidth: h,
      centerX: Math.round(h / 2),
      centerY: Math.round((f - 96) / 2 + 16),
      timelineY: f - 62,
      railStart: 42,
      railEnd: Math.max(160, h - 56)
    };
  }
  function se(c, f) {
    const I = new Map(c.map((u) => [u.id, u])), h = /* @__PURE__ */ new Map();
    for (const u of f)
      h.has(u.source) || h.set(u.source, []), h.has(u.target) || h.set(u.target, []), h.get(u.source).push(u.target), h.get(u.target).push(u.source);
    for (let u = 0; u < 3; u += 1) {
      let S = !1;
      for (const B of c) {
        const T = /* @__PURE__ */ new Map();
        for (const $ of h.get(B.id) ?? []) {
          const g = I.get($);
          g && T.set(g.cluster, (T.get(g.cluster) ?? 0) + 1);
        }
        const R = [...T.entries()].sort(($, g) => g[1] - $[1] || $[0].localeCompare(g[0]))[0];
        R && R[1] >= 2 && R[0] !== B.cluster && (B.cluster = R[0], S = !0);
      }
      if (!S) break;
    }
    const _ = /* @__PURE__ */ new Map();
    for (const u of c) _.set(u.cluster, (_.get(u.cluster) ?? 0) + 1);
    const m = [..._.entries()].sort((u, S) => S[1] - u[1] || u[0].localeCompare(S[0])).slice(0, 7).map(([u]) => u), A = new Set(m);
    for (const u of c)
      A.has(u.cluster) || (u.cluster = "deep field");
    const y = /* @__PURE__ */ new Map();
    for (const u of c) y.set(u.cluster, (y.get(u.cluster) ?? 0) + 1);
    const q = [...y.keys()].sort((u, S) => (y.get(S) ?? 0) - (y.get(u) ?? 0) || u.localeCompare(S)).map((u, S) => ({ key: u, color: be[S % be.length], count: y.get(u) ?? 0 })), O = new Map(q.map((u) => [u.key, u.color]));
    for (const u of c) u.color = O.get(u.cluster) ?? be[0];
    return q;
  }
  function ot(c, f, I) {
    const h = /* @__PURE__ */ new Map();
    I.forEach((m, A) => {
      const y = A * 2.399963 + 0.4, j = I.length <= 1 ? 0 : A / (I.length - 1) * 2 - 1, q = Math.sqrt(Math.max(0, 1 - j * j));
      h.set(m.key, {
        x: Math.cos(y) * q * 210,
        y: j * 145,
        z: Math.sin(y) * q * 210
      });
    });
    for (const m of c) {
      const A = h.get(m.cluster) ?? { x: 0, y: 0, z: 0 }, y = Lt(m.id), j = y % 628 / 100, q = 24 + y % 71;
      m.x = A.x + Math.cos(j) * q, m.y = A.y + ((y >>> 8) % 101 - 50), m.z = A.z + Math.sin(j) * q, m.vx = 0, m.vy = 0, m.vz = 0;
    }
    const _ = f.map((m) => [c.findIndex((A) => A.id === m.source), c.findIndex((A) => A.id === m.target)]).filter(([m, A]) => m >= 0 && A >= 0);
    for (let m = 0; m < 78; m += 1) {
      const A = 1 - m / 92;
      for (let y = 0; y < c.length; y += 1)
        for (let j = y + 1; j < c.length; j += 1) {
          const q = c[y], O = c[j];
          let u = q.x - O.x, S = q.y - O.y, B = q.z - O.z, T = u * u + S * S + B * B;
          T < 4 && (u = 1, S = 0.5, B = 0.25, T = 4);
          const R = Math.sqrt(T), $ = Math.min(9, 2350 / T * A), g = u / R * $, b = S / R * $, N = B / R * $;
          q.vx += g, q.vy += b, q.vz += N, O.vx -= g, O.vy -= b, O.vz -= N;
        }
      for (const [y, j] of _) {
        const q = c[y], O = c[j], u = O.x - q.x, S = O.y - q.y, B = O.z - q.z, T = Math.max(1, Math.sqrt(u * u + S * S + B * B)), R = (T - 104) * 0.014 * A, $ = u / T * R, g = S / T * R, b = B / T * R;
        q.vx += $, q.vy += g, q.vz += b, O.vx -= $, O.vy -= g, O.vz -= b;
      }
      for (const y of c) {
        const j = h.get(y.cluster) ?? { x: 0, y: 0, z: 0 };
        y.vx += (j.x - y.x) * 6e-3 * A - y.x * 15e-4, y.vy += (j.y - y.y) * 6e-3 * A - y.y * 15e-4, y.vz += (j.z - y.z) * 6e-3 * A - y.z * 15e-4, y.x += y.vx * 0.58, y.y += y.vy * 0.58, y.z += y.vz * 0.58, y.vx *= 0.62, y.vy *= 0.62, y.vz *= 0.62;
      }
    }
  }
  async function $e() {
    if (!t.value) {
      t.value = !0, n.value = "Measuring relationships, clusters, and page times…";
      try {
        await G();
        const c = (await E.Editor.getAllPages()).filter((g) => g?.uuid && (g.title || g.name)), f = Vt(await E.DB.q(Rt)), I = new Set(c.map((g) => g.uuid)), h = /* @__PURE__ */ new Map(), _ = /* @__PURE__ */ new Set(), m = [];
        for (const g of f) {
          const [, b, , N] = g;
          if (!I.has(b) || !I.has(N) || b === N) continue;
          const pe = b < N ? `${b}|${N}` : `${N}|${b}`;
          _.has(pe) || (_.add(pe), m.push({ source: b, target: N }), h.set(b, (h.get(b) ?? 0) + 1), h.set(N, (h.get(N) ?? 0) + 1));
        }
        const A = [...c].sort(
          (g, b) => (h.get(b.uuid) ?? 0) - (h.get(g.uuid) ?? 0) || we(b) - we(g) || String(g.title ?? g.name).localeCompare(String(b.title ?? b.name))
        ).slice(0, $t), y = new Set(A.map((g) => g.uuid)), j = m.filter((g) => y.has(g.source) && y.has(g.target)).slice(0, Dt), q = /* @__PURE__ */ new Map();
        for (const g of j)
          q.set(g.source, (q.get(g.source) ?? 0) + 1), q.set(g.target, (q.get(g.target) ?? 0) + 1);
        const O = A.map(we).filter((g) => g > 0).sort((g, b) => g - b), u = O[0] ?? 0, S = O[O.length - 1] ?? u, B = u && S > u ? (S - u) / Math.max(1, A.length) : 864e5, T = A.map((g, b) => ({
          id: g.uuid,
          title: String(g.title ?? g.name ?? "Untitled"),
          cluster: Kt(String(g.title ?? g.name ?? "notes")),
          color: be[0],
          createdAt: we(g) || (u ? u + b * B : b * B),
          updatedAt: typeof g.updatedAt == "number" ? g.updatedAt : 0,
          degree: q.get(g.uuid) ?? 0,
          journal: Yt(g),
          x: 0,
          y: 0,
          z: 0,
          vx: 0,
          vy: 0,
          vz: 0
        })), R = se(T, j);
        ot(T, j, R);
        const $ = T.map((g) => g.createdAt).sort((g, b) => g - b);
        e.value = {
          nodes: T,
          edges: j,
          totalPages: c.length,
          totalEdges: m.length,
          minTime: $[0] ?? 0,
          maxTime: $[$.length - 1] ?? 0,
          clusters: R
        }, a.value = T.find((g) => g.degree > 0)?.id ?? T[0]?.id ?? null, n.value = `Mapped ${T.length}/${c.length} pages into ${R.length} galaxies. Drag to rotate; drag the time rail to travel.`;
      } catch (c) {
        n.value = `Universe scan failed: ${Xt(c)}`;
      } finally {
        t.value = !1;
      }
    }
  }
  function it(c, f, I) {
    const h = Math.cos(s.value), _ = Math.sin(s.value), m = Math.cos(i.value), A = Math.sin(i.value), y = c.x * h + c.z * _, j = -c.x * _ + c.z * h, q = c.y * m - j * A, O = c.y * A + j * m, u = Math.max(0.38, Math.min(1.35, 520 / (520 + O)));
    return {
      ...c,
      sx: f + y * u,
      sy: I + q * u,
      scale: u,
      radius: Math.max(2, Math.round((c.journal ? 4.2 : 3.2 + Math.min(5, c.degree * 0.7)) * u))
    };
  }
  function Ae(c) {
    const f = Y(), I = Math.max(0, Math.min(1, (c - f.railStart) / Math.max(1, f.railEnd - f.railStart)));
    Math.abs(I - r.value) > 4e-3 && (r.value = I);
  }
  function st(c, f) {
    let I = null, h = Number.POSITIVE_INFINITY;
    for (const _ of D) {
      const m = Math.sqrt((_.sx - c) ** 2 + (_.sy - f) ** 2);
      m <= Math.max(16, _.radius + 6) && m < h && (I = _, h = m);
    }
    return I;
  }
  function at(c) {
    const f = c;
    if (typeof f.x != "number" || typeof f.y != "number") return;
    const I = Y();
    if (f.type === "down") {
      if (L = 0, f.y >= I.timelineY - 18) {
        x = { x: f.x, y: f.y, rotX: i.value, rotY: s.value, nodeId: null, mode: "timeline", moved: !0 }, Ae(f.x);
        return;
      }
      const h = st(f.x, f.y);
      x = {
        x: f.x,
        y: f.y,
        rotX: i.value,
        rotY: s.value,
        nodeId: h?.id ?? null,
        mode: h ? "node" : "rotate",
        moved: !1
      };
      return;
    }
    if (x) {
      if (f.type === "move") {
        if (L += 1, x.mode === "timeline") {
          L % 5 === 0 && Ae(f.x);
          return;
        }
        const h = f.x - x.x, _ = f.y - x.y;
        Math.abs(h) + Math.abs(_) > 7 && (x.moved = !0), x.moved && L % 5 === 0 && (s.value = x.rotY + h * 8e-3, i.value = Math.max(-1.35, Math.min(1.35, x.rotX + _ * 8e-3)));
        return;
      }
      if (f.type === "up" || f.type === "cancel") {
        const h = f.x - x.x, _ = f.y - x.y;
        x.mode === "timeline" ? Ae(f.x) : x.moved && (s.value = x.rotY + h * 8e-3, i.value = Math.max(-1.35, Math.min(1.35, x.rotX + _ * 8e-3))), f.type === "up" && x.nodeId && !x.moved && (a.value = x.nodeId), x = null;
      }
    }
  }
  function ct() {
    const c = e.value, f = Y();
    if (!c) return { nodes: [], edges: [], cutoff: 0, visibleCount: 0 };
    const I = Math.max(1, c.maxTime - c.minTime), h = r.value >= 0.999 ? c.maxTime : c.minTime + I * r.value, _ = new Set(c.nodes.filter((y) => r.value >= 0.999 || y.createdAt <= h).map((y) => y.id)), m = c.nodes.filter((y) => _.has(y.id)).map((y) => it(y, f.centerX, f.centerY)).sort((y, j) => y.scale - j.scale), A = c.edges.filter((y) => _.has(y.source) && _.has(y.target));
    return { nodes: m, edges: A, cutoff: h, visibleCount: m.length };
  }
  function lt() {
    const c = e.value?.nodes.find((f) => f.id === a.value);
    c && (E.App.navigate({ kind: "page", uuid: c.id }), n.value = `Opened ${c.title}.`);
  }
  await E.UI.popup(
    { key: "main", title: "Temporal Knowledge Universe", width: 1, height: 1, chrome: "frameless" },
    () => {
      v.value;
      const c = e.value, f = Y(), I = ct();
      D = I.nodes;
      const h = new Map(I.nodes.map((d) => [d.id, d])), _ = [], m = [];
      let A = 0;
      const y = () => {
        m.length && (_.push(w.path({ key: `edges-${A}`, x: 0, y: 0, commands: [...m], stroke: Wt, strokeWidth: 1 })), m.length = 0, A += 1);
      };
      for (const d of I.edges) {
        const M = h.get(d.source), V = h.get(d.target);
        !M || !V || (m.push({ type: "move", x: Math.round(M.sx), y: Math.round(M.sy) }, { type: "line", x: Math.round(V.sx), y: Math.round(V.sy) }), m.length >= 240 && y());
      }
      y();
      const j = I.nodes.find((d) => d.id === a.value), q = [], O = (d, M, V, ee) => q.some(
        (K) => d < K.x + K.width && d + V > K.x && M < K.y + K.height && M + ee > K.y
      ), u = [
        ...j ? [j] : [],
        ...[...I.nodes].sort((d, M) => M.degree - d.degree || d.title.localeCompare(M.title))
      ], S = /* @__PURE__ */ new Set();
      for (const d of u) {
        if (S.size >= 7 || S.has(d.id) || d.scale <= 0.48) continue;
        const M = ce(d.title, 22), V = Math.round(d.sx + d.radius + 4), ee = Math.round(d.sy - 8), K = Math.max(34, M.length * (d.id === a.value ? 7 : 6) + 8);
        O(V, ee, K, 15) || (q.push({ x: V, y: ee, width: K, height: 15 }), S.add(d.id));
      }
      for (const d of I.nodes) {
        const M = d.id === a.value, V = Math.max(2, d.radius * 2);
        if (_.push(w.positioned({
          key: `planet-${d.id}`,
          x: Math.round(d.sx - d.radius),
          y: Math.round(d.sy - d.radius),
          child: w.circle({
            diameter: V,
            fill: M ? ke : d.journal ? Ze : d.color,
            stroke: M ? ke : "#020617",
            strokeWidth: M ? 2 : 1
          })
        })), S.has(d.id) && d.scale > 0.48) {
          const ee = ce(d.title, 22);
          _.push(w.positioned({
            key: `label-${d.id}`,
            x: Math.round(d.sx + d.radius + 4),
            y: Math.round(d.sy - 8),
            child: w.text({ content: ee, size: M ? 12 : 10, weight: M ? 750 : 550, color: M ? ke : X, lineHeight: 14 })
          }));
        }
      }
      const B = f.timelineY, T = f.railEnd - f.railStart, R = f.railStart + T * r.value;
      _.push(w.path({
        key: "time-rail",
        x: 0,
        y: 0,
        commands: [
          { type: "move", x: f.railStart, y: B },
          { type: "line", x: f.railEnd, y: B }
        ],
        stroke: "#475569",
        strokeWidth: 3
      }));
      const $ = [...I.nodes].sort((d, M) => d.createdAt - M.createdAt).filter((d, M) => M % Math.max(1, Math.floor(I.nodes.length / 12)) === 0).slice(0, 7), g = c ? Math.max(1, c.maxTime - c.minTime) : 1;
      for (const d of $) {
        if (!c) continue;
        const M = f.railStart + T * Math.max(0, Math.min(1, (d.createdAt - c.minTime) / g));
        _.push(w.positioned({
          key: `time-tick-${d.id}`,
          x: Math.round(M - 2),
          y: B - 2,
          child: w.circle({ diameter: 4, fill: d.journal ? Ze : d.color, stroke: Fe, strokeWidth: 1 })
        }));
      }
      _.push(w.positioned({
        key: "time-knob",
        x: Math.round(R - 7),
        y: B - 7,
        child: w.circle({ diameter: 14, fill: ke, stroke: "#38bdf8", strokeWidth: 2 })
      })), _.push(w.positioned({
        key: "time-caption",
        x: f.railStart,
        y: B + 14,
        child: w.text({
          content: c ? `time travel · ${Qe(I.cutoff)} · ${I.visibleCount}/${c.nodes.length} planets` : "time travel",
          size: 11,
          weight: 650,
          color: X,
          lineHeight: 15
        })
      }));
      const b = c?.nodes.find((d) => d.id === a.value) ?? null, N = b && c ? c.edges.filter((d) => d.source === b.id || d.target === b.id).map((d) => {
        const M = d.source === b.id ? d.target : d.source;
        return c.nodes.find((V) => V.id === M)?.title ?? "unknown";
      }).slice(0, 3) : [], pe = w.column({ gap: 10, padding: 14, widthViewport: 0.22, background: Nt, borderColor: Ht, borderWidth: 1, cornerRadius: 16, shadow: !0 }, [
        w.text({ content: "Knowledge Universe", size: 19, weight: 800, color: Ge, lineHeight: 24 }),
        w.text({ content: n.value, size: 11, color: n.value.includes("failed") ? "#fca5a5" : X, lineHeight: 15 }),
        w.row({ gap: 6, flexWrap: !0 }, [
          w.button({ label: t.value ? "Scanning…" : "Scan", variant: "primary", onPress: () => void $e() }),
          w.button({
            label: "Reset view",
            variant: "outline",
            onPress: () => {
              i.value = -0.38, s.value = 0.58;
            }
          }),
          w.button({ label: "Now", variant: "outline", onPress: () => {
            r.value = 1;
          } }),
          w.button({ label: "Close", variant: "ghost", onPress: () => void E.UI.setPopupVisible("main", !1) })
        ]),
        w.text({
          content: c ? `${c.nodes.length}/${c.totalPages} pages · ${I.edges.length}/${c.totalEdges} links · drag to rotate · click a planet` : "No universe yet",
          size: 11,
          weight: 650,
          color: Ge,
          lineHeight: 15
        }),
        w.text({ content: "GALAXIES", size: 10, weight: 800, color: X }),
        ...c ? c.clusters.slice(0, 5).map((d) => w.row({ gap: 7, cross: "center" }, [
          w.column({ width: 8, height: 8, background: d.color, cornerRadius: 4 }, []),
          w.text({ content: `${ce(d.key, 18)} · ${d.count}`, size: 11, color: X, lineHeight: 15 })
        ])) : [],
        w.text({ content: "SELECTED PLANET", size: 10, weight: 800, color: X }),
        w.text({ content: b ? ce(b.title, 34) : "Click a planet in the constellation.", size: 13, weight: 700, color: b ? b.color : X, lineHeight: 17 }),
        w.text({
          content: b ? `${b.cluster} · ${b.degree} links · born ${Qe(b.createdAt)}${b.journal ? " · journal event" : ""}` : "Timeline events and journal pages appear as amber bodies.",
          size: 11,
          color: X,
          lineHeight: 15
        }),
        ...N.length ? [w.text({ content: `Portal links: ${N.map((d) => ce(d, 18)).join(" · ")}`, size: 11, color: X, lineHeight: 15 })] : [],
        w.button({ label: "Open page", variant: "primary", onPress: lt })
      ]);
      return w.overlay([
        w.canvas({
          children: _,
          background: Fe,
          offsetX: 0,
          offsetY: 0,
          scale: 1,
          panEnabled: !1,
          onPointer: at
        }),
        w.align({ alignment: "top-trailing", child: w.column({ padding: 12 }, [w.scroll(pe)]) })
      ]);
    }
  );
  async function De() {
    const c = z.width, f = z.height;
    await G(), (z.width !== c || z.height !== f) && (v.value += 1), await E.UI.setPopupVisible("main", !0), e.value || await $e();
  }
  await E.App.registerToolbarItem(
    { key: "temporal-universe", label: "Open Temporal Universe", icon: "hierarchy" },
    De
  ), await E.App.registerCommandPalette(
    { key: "temporal-universe-open", label: "Temporal Universe: open constellation" },
    De
  ), E.App.onGraphChanged(() => {
    e.value && (n.value = "Graph changed. Scan again to refresh the universe.");
  });
});
export {
  Ft as run
};
