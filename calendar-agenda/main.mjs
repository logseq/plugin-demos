const Ke = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class U extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const wt = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function o(e) {
  throw new U(e);
}
function j(e) {
  let t = 0;
  for (const r of e) {
    const n = r.codePointAt(0);
    n >= 55296 && n <= 57343 && o("Invalid_request"), t += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return t;
}
function y(e) {
  let t = 0, r = 0;
  const n = /* @__PURE__ */ new Set();
  function i(a) {
    const u = j(a);
    return r += u, (u > 32768 || r > 65536) && o("Resource_limit"), a;
  }
  function s(a, u) {
    if ((++t > 4096 || u > 16 || (r += 16) > 65536) && o("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return i(a);
    if (typeof a == "number")
      return Number.isFinite(a) || o("Invalid_request"), a;
    (typeof a != "object" || n.has(a)) && o("Invalid_request");
    const b = Array.isArray(a), k = Object.getPrototypeOf(a);
    (b ? k !== Array.prototype : k !== Object.prototype && k !== null) && o("Invalid_request"), n.add(a);
    try {
      const w = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(w).some((D) => typeof D != "string") && o("Invalid_request"), b)
        return a.length > 4096 && o("Resource_limit"), Object.keys(w).length !== a.length + 1 && o("Invalid_request"), Array.from({ length: a.length }, (D, x) => {
          const G = w[String(x)];
          return (!G || !("value" in G)) && o("Invalid_request"), s(G.value, u + 1);
        });
      const O = /* @__PURE__ */ Object.create(null);
      for (const D of Object.keys(w)) {
        const x = w[D];
        "value" in x || o("Invalid_request"), x.value !== void 0 && (O[i(D)] = s(x.value, u + 1));
      }
      return O;
    } finally {
      n.delete(a);
    }
  }
  return s(e, 0);
}
function d(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && o("Invalid_request"), e;
  if (typeof e == "string")
    return y(e), e.length || o("Invalid_request"), e;
  const t = y(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && o("Invalid_request"), { uuid: t.uuid };
}
function Ye(e) {
  if (e === void 0) return !1;
  const t = y(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function st(e) {
  typeof e != "string" && o("Invalid_request"), y(e);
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
function at(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function Ae(e) {
  const t = y(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema"].includes(r) && o("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && o("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(r) || typeof n != "boolean") && o("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && o("Invalid_request"), t;
}
function ne(e, t = !1) {
  const r = y(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && o("Resource_limit");
  for (const [i, s] of n)
    te(i), s === null ? t || o("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && o("Unsupported");
  return Object.fromEntries(n);
}
function It(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && o("Invalid_request"), r === "keepUUID" && n && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function _t(e) {
  const t = y(e);
  let r = 0, n = 0;
  const i = (s) => {
    ++r > 32 && o("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
    for (const u of Object.keys(s))
      (u === "uuid" || u === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(u) || o("Invalid_request");
    typeof s.content != "string" && o("Invalid_request");
    const a = ne(
      "properties" in s ? s.properties : {}
    );
    return n += Object.keys(a).length, n > 32 && o("Resource_limit"), "children" in s && !Array.isArray(s.children) && o("Invalid_request"), {
      content: R(s.content),
      properties: a,
      children: Array.isArray(s.children) ? s.children.map(i) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(i);
}
function Ze(e) {
  const t = y(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && o("Invalid_request"), ne("properties" in t ? t.properties : {});
}
function te(e) {
  return (typeof e != "string" || !e.length) && o("Invalid_request"), j(e) > 64 && o("Resource_limit"), e.includes("/") || e.startsWith(":") ? st(e) : (/^[a-zA-Z0-9_-]+$/.test(e) || o("Invalid_request"), e);
}
function R(e) {
  return typeof e != "string" && o("Invalid_request"), y(e);
}
function At(e, t, r = !1) {
  if (e === void 0) return;
  const n = y(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  for (const [i, s] of Object.entries(n))
    t.includes(i) || o("Invalid_request"), r && typeof s != "boolean" && o("Invalid_request"), (!r || s !== !1) && o("Unsupported");
}
function qt(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > Ke.length || t.some((r) => !Ke.includes(r)) || new Set(t).size !== t.length) && o("Invalid_request"), S({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let K = null, Q = null, Te = !1, Y = !1;
const Z = /* @__PURE__ */ new Set(), Se = [], oe = [];
let De = 0;
function Ce(e) {
  return Z.add(e), Promise.prototype.then.call(
    e,
    () => Z.delete(e),
    () => Z.delete(e)
  ), e;
}
class Pt extends Promise {
  then(t, r) {
    return Ce(super.then(t, r));
  }
}
function c(e) {
  if (!K) return Promise.reject(new U("Invalid_request"));
  const t = e(K).catch((r) => {
    throw typeof r == "string" && wt.has(r) ? new U(r) : r;
  });
  return Ce(t);
}
function jt(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new U("Unsupported")) : Te ? e === void 0 ? Promise.resolve() : Promise.reject(new U("Unsupported")) : new Pt(
    (t, r) => Se.push({ callback: e, resolve: t, reject: r })
  );
}
const Tt = 32, St = 8192, Dt = 2048;
let L = 0;
function xt(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(y(e));
  } catch (t) {
    if (t instanceof U) return `<${t.code}>`;
    throw t;
  }
}
function Bt(e, t) {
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
function F(e, t) {
  if (oe.length >= Tt) {
    L++;
    return;
  }
  const r = Bt(
    t.map(xt).join(" "),
    Dt
  ), n = j(r);
  if (De + n > St) {
    L++;
    return;
  }
  De += n, oe.push({ level: e, text: r });
}
function Qe(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const r = y({ query: e, inputs: t });
  return c(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function Ot(e) {
  const t = y(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const r of Object.keys(t)) r !== "text" && o("Unsupported");
  return c((r) => r.querySimple(t));
}
const Ue = /* @__PURE__ */ new Map(), we = /* @__PURE__ */ new Map(), me = /* @__PURE__ */ new Map();
function Et(e) {
  let t = "";
  for (const r of e) t += `${r.length}:${r}`;
  return t;
}
function Ct(e) {
  return c(
    (t) => t.allocateCallback(
      (r, n) => ae(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function Ut(e, t, r) {
  const n = Et(e);
  r.set(n, t);
  let i = we.get(n);
  return i || (i = Ct((s) => {
    const a = Ue.get(n);
    if (a) return a(s);
  }), we.set(n, i)), i;
}
function ct(e) {
  Ue.delete(e);
  const t = we.get(e);
  return t ? (we.delete(e), t) : null;
}
function lt(e) {
  e.length !== 0 && Promise.all(e).then((t) => c((r) => r.releaseCallbacks(t))).catch(
    (t) => F("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function Mt(e, t) {
  const r = me.get(e), n = [];
  for (const i of t.keys())
    if (!r || !r.has(i)) {
      const s = ct(i);
      s && n.push(s);
    }
  lt(n);
}
function Rt(e, t) {
  const r = [];
  for (const n of [...me.get(e) ?? []])
    if (!t.has(n)) {
      const i = ct(n);
      i && r.push(i);
    }
  for (const [n, i] of t) Ue.set(n, i);
  t.size === 0 ? me.delete(e) : me.set(e, new Set(t.keys())), lt(r);
}
async function ke(e, t, r, n) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && ie.has(e))
    return await ke(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await Ut(r, e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return j(e) > 65536 && o("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || o("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && o("Resource_limit");
    const i = [];
    for (let s = 0; s < e.length; s++)
      i.push(await ke(e[s], t + 1, [...r, String(s)], n));
    return i;
  }
  if (typeof e == "object") {
    const i = Object.getPrototypeOf(e);
    i !== Object.prototype && i !== null && o("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e)) {
      j(a) > 128 && o("Resource_limit");
      const u = e[a];
      u !== void 0 && (s[a] = await ke(u, t + 1, [...r, a], n));
    }
    return s;
  }
  o("Invalid_request");
}
const Me = /* @__PURE__ */ new Map();
let xe = !1, Be = !1, Oe = !1;
function ut() {
  if (Me.size !== 0) {
    if (!K) {
      Oe = !0;
      return;
    }
    Be = !0, !xe && (xe = !0, Ce(Promise.resolve().then($t)));
  }
}
async function Re(e, t) {
  const r = /* @__PURE__ */ new Map();
  try {
    const n = await ke(await t(), 0, [e], r);
    await c((i) => i.setUiTree(e, n)), Rt(e, r);
  } catch (n) {
    throw Mt(e, r), n;
  }
}
async function $t() {
  for (; Be; ) {
    Be = !1;
    for (const [e, t] of Me)
      try {
        await Re(e, t);
      } catch (r) {
        F("error", [r instanceof Error ? r : String(r)]);
      }
  }
  xe = !1;
}
const ie = /* @__PURE__ */ new WeakSet();
function zt(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, ut());
    }
  };
  return ie.add(r), r;
}
function qe(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), j(e) > 64 && o("Resource_limit"), e;
}
function v(e, t) {
  for (const r of Object.keys(e))
    t.includes(r) || o("Invalid_request");
}
function p(e, t) {
  return Object.freeze({ type: e, ...t });
}
const f = S({
  text(e) {
    return typeof e == "string" ? p("text", { content: e }) : (v(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), p("text", e));
  },
  button(e) {
    return v(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && o("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && o("Invalid_request"), p("button", e);
  },
  input(e) {
    return v(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && o("Invalid_request"), p("text-input", e);
  },
  checkbox(e) {
    return v(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && o("Invalid_request"), p("checkbox", e);
  },
  link(e) {
    return v(e, ["label", "url"]), p("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? p("column", { children: e }) : (v(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), p("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? p("row", { children: e }) : (v(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !ie.has(e.flexWrap) && o("Invalid_request"), p("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return p("grid", { columns: 1, children: e });
    v(e, ["columns", "gap", "padding", "children"]);
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && ie.has(r)) && o("Invalid_request"), p("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return v(e, ["diameter", "fill", "stroke", "strokeWidth"]), p("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return v(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && o("Invalid_request"), p("slider", e);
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
    return v(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && o("Invalid_request"), p("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && ie.has(t)) && o("Invalid_request"), p("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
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
    return Array.isArray(e) ? p("canvas", { children: e }) : (v(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "zoomEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || e.zoomEnabled !== void 0 && typeof e.zoomEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && o("Invalid_request"), p("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return v(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && o("Invalid_request"), Object.freeze({ type: "node", ...e });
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
    return v(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && o("Invalid_request"), p("media", e);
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
      t !== void 0 && typeof t != "function" && o("Invalid_request");
    return p("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return v(e, ["uuid", "editable"]), p("block", e);
  }
});
function fe(e, t, r) {
  if (!Y) return Promise.reject(new U("Unsupported"));
  typeof r != "function" && o("Invalid_request");
  const n = y(t);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && o("Invalid_request"), e === "shortcut" && typeof n.binding != "string" && o("Invalid_request");
  const i = {
    kind: e,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (i.icon = n.icon), typeof n.text == "string" && n.text.length > 0 && n.text.length <= 8 && (i.text = n.text), n.flip === !0 && (i.flip = !0), typeof n.binding == "string" && (i.binding = n.binding), c(
    (s) => s.registerChrome(
      y(i),
      (a, u) => ae(a, async () => (await r(u), []))
    )
  );
}
function Ge(e) {
  const t = y(e);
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
const re = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, Je = {
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function $(e, t) {
  return typeof t != "function" && o("Invalid_request"), re[e].push(t), Je[e] ? Promise.resolve() : c(
    (r) => r.subscribeEvent(
      e,
      (n, i) => ae(n, async () => {
        const s = y(i);
        for (const a of re[e]) await a(s);
        return [];
      })
    )
  ).then(
    () => {
      Je[e] = !0;
    },
    (r) => {
      const n = re[e].indexOf(t);
      throw n >= 0 && re[e].splice(n, 1), r;
    }
  );
}
const Nt = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], Wt = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function Xe(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t;
  for (const u of Object.keys(r))
    ["url", "method", "headers", "body"].includes(u) || o("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && o("Invalid_request"), j(r.url) > 2048 && o("Resource_limit");
  const i = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  Nt.includes(i) || o("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && o("Invalid_request");
    const u = Object.entries(r.headers);
    u.length > 32 && o("Resource_limit");
    const b = /* @__PURE__ */ new Set();
    for (const [k, w] of u) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(k) || j(k) > 64 || typeof w != "string" || /[\u0000-\u001f\u007f]/.test(w)) && o("Invalid_request"), j(w) > 2048 && o("Resource_limit");
      const O = k.toLowerCase();
      (Wt.has(O) || b.has(O)) && o("Invalid_request"), b.add(O), s[k] = w;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && o("Invalid_request"), j(r.body) > 24 * 1024 && o("Resource_limit"));
  const a = { url: r.url, method: i, headers: s };
  return typeof r.body == "string" && (a.body = r.body), y(a);
}
function Ft(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && o("Invalid_request"), S({
    status: r.status,
    headers: at(r.headers),
    body: r.body
  });
}
const se = /* @__PURE__ */ new Map();
let X = null;
function Ht(e) {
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
async function Vt(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = se.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: at(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (se.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (se.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function Lt() {
  if (!X) {
    const e = $(
      "network",
      (t) => Vt(t)
    );
    X = e, e.catch(() => {
      X === e && (X = null);
    });
  }
  return X;
}
function Kt(e, t) {
  const r = y(t), n = ["key", "title", "width", "height", "chrome"];
  (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => !n.includes(s)) || typeof r.key != "string" || typeof r.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.title.length || r.width !== void 0 && (typeof r.width != "number" || r.width <= 0 || r.width > 1) || r.height !== void 0 && (typeof r.height != "number" || r.height <= 0 || r.height > 1) || r.chrome !== void 0 && r.chrome !== "framed" && r.chrome !== "frameless") && o("Invalid_request"), (j(r.key) > 64 || j(r.title) > 128) && o("Resource_limit");
  const i = { key: r.key, title: r.title, kind: e };
  return typeof r.width == "number" && (i.width = r.width), typeof r.height == "number" && (i.height = r.height), typeof r.chrome == "string" && (i.chrome = r.chrome), i;
}
async function Pe(e, t, r) {
  r !== void 0 && typeof r != "function" && o("Invalid_request");
  const n = Kt(e, t), i = n.key;
  await c((s) => s.registerSurface(n)), r !== void 0 && (await Re(i, r), Me.set(i, r));
}
function _(e, ...t) {
  const r = y([e, ...t]);
  return c((n) => n.graphSchema(r));
}
const ye = /* @__PURE__ */ new Set();
function et(e) {
  typeof e != "function" && o("Invalid_request"), (!Q?.grantedCapabilities.includes("graph_read") || !Q.grantedCapabilities.includes("db_query")) && o("Permission_denied"), re.db.length || $("db", async (r) => {
    for (const n of [...ye])
      ye.has(n) && await n(r);
  });
  const t = (r) => e(r);
  return ye.add(t), () => {
    ye.delete(t);
  };
}
const h = S({
  ready: jt,
  get baseInfo() {
    return Q || o("Invalid_request"), Q;
  },
  Editor: S({
    getAllTags: () => _("getAllTags"),
    getAllProperties: () => _("getAllProperties"),
    getTagsByName: (e) => _("getTagsByName", e),
    getTag: (e) => _("getTag", d(e)),
    getTagObjects: (e) => _("getTagObjects", d(e)),
    getProperty: (e) => _("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: r, ...n } = t;
      if (r === void 0)
        return _("createTag", e, n);
      const i = y(r);
      Array.isArray(i) || o("Invalid_request"), i.length > 32 && o("Resource_limit");
      for (const s of i)
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), te(s.name);
      return _("createTagWithProperties", e, n, i);
    },
    upsertProperty(e, t = {}, r = {}) {
      return _("upsertProperty", e, t, r);
    },
    removeProperty: (e) => _("removeProperty", e),
    addBlockTag(e, t) {
      return _("addBlockTag", d(e), d(t));
    },
    removeBlockTag(e, t) {
      return _("removeBlockTag", d(e), d(t));
    },
    addTagProperty(e, t) {
      return _("addTagProperty", d(e), d(t));
    },
    removeTagProperty(e, t) {
      return _("removeTagProperty", d(e), d(t));
    },
    addTagExtends(e, t) {
      return _("addTagExtends", d(e), d(t));
    },
    removeTagExtends(e, t) {
      return _("removeTagExtends", d(e), d(t));
    },
    setPropertyNodeTags(e, t) {
      return _("setPropertyNodeTags", d(e), t);
    },
    addPropertyValueChoices(e, t) {
      return _("addPropertyValueChoices", d(e), t.map(d));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return $("macro-render", e);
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
      const n = d(e), i = _t(t), s = It(r);
      return c((a) => a.insertBatchBlock(n, i, s));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = d(e), i = R(t), s = Ze(r);
      return c(
        (a) => a.insertPageBlock(n, i, "prepend", s)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = d(e), i = R(t), s = Ze(r);
      return c(
        (a) => a.insertPageBlock(n, i, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const r = d(e), n = ne(t, !0);
      return c((i) => i.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = d(e), n = ne(t);
      return c((i) => i.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = d(e), i = R(t), s = y(r);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      const { properties: a = {}, ...u } = s, b = ne(a), k = Ae(u);
      return c(
        (w) => w.createBlockWithProperties(n, i, k, b)
      );
    },
    getCurrentPageBlocksTree() {
      return c((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return c((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = d(e), n = st(t);
      return c((i) => i.getBlockProperty(r, n));
    },
    getPageProperties(e) {
      const t = d(e);
      return c((r) => r.getPageProperties(t));
    },
    getTodayPage() {
      return c((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && o("Unsupported"), c((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = d(e);
      return c((r) => r.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = d(e);
      return c((r) => r.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = d(e);
      return c((r) => r.removeBlock(t));
    },
    moveBlock(e, t, r = {}) {
      const n = d(e), i = d(t), s = y(r);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([a, u]) => !["before", "children"].includes(a) || typeof u != "boolean"
      ) || s.before && s.children) && o("Invalid_request"), c((a) => a.moveBlock(n, i, s));
    },
    createPage(e, t, r = {}) {
      const n = R(e), i = y(r);
      if (n.trim() || o("Invalid_request"), t !== void 0) {
        const s = y(t);
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Object.keys(s).length && o("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const [s, a] of Object.entries(i))
        s === "customUUID" ? (typeof a != "string" && o("Invalid_request"), Ae({ customUUID: a })) : s === "redirect" ? a !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(s) ? o("Unsupported") : o("Invalid_request");
      return c((s) => s.createPage(n, i));
    },
    renamePage(e, t) {
      const r = d(e), n = R(t);
      return n.trim() || o("Invalid_request"), c((i) => i.renamePage(r, n));
    },
    deletePage(e) {
      const t = d(e);
      return c((r) => r.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = d(e);
      return c((r) => r.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = d(e);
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
      const r = Ye(t), n = d(e);
      return c(
        (i) => r ? i.getBlockTree(n) : i.getBlock(n)
      );
    },
    getPage(e, t) {
      Ye(t) && o("Unsupported");
      const r = d(e);
      return c((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = d(e);
      return c((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = d(e), i = R(t), s = Ae(r);
      return c((a) => a.insertBlock(n, i, s));
    },
    updateBlock(e, t, r = {}) {
      const n = d(e), i = R(t), s = y(r);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      for (const u of Object.keys(s))
        u === "schema" && o("Unsupported"), u !== "properties" && o("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && o("Invalid_request"), Object.keys(a).length > 32 && o("Resource_limit");
      for (const [u, b] of Object.entries(a))
        te(u), b !== null && !["string", "number", "boolean"].includes(typeof b) && o("Unsupported");
      return c(
        (u) => u.updateBlock(
          n,
          i,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const i = d(e), s = te(t), a = y(r);
      a === null && o("Invalid_request");
      const u = t.includes("/") || t.startsWith(":");
      if (Array.isArray(a) || n?.reset || n?.entityId || u) {
        const b = y(n ?? {});
        for (const [k, w] of Object.entries(b))
          (!["reset", "entityId"].includes(k) || typeof w != "boolean") && o("Invalid_request");
        return _(
          "assignProperty",
          i,
          s,
          Array.isArray(a) ? a : [a],
          b.reset ?? !1,
          b.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && o("Unsupported"), At(n, ["reset", "entityId"], !0), c((b) => b.upsertBlockProperty(i, s, a));
    },
    removeBlockProperty(e, t) {
      const r = d(e), n = te(t);
      return c((i) => i.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = d(e);
      return c((r) => r.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return fe("block-context-menu", e, t);
    }
  }),
  DB: S({
    onChanged: et,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), et(({ blocks: r, txData: n, txMeta: i }) => {
        const s = r.find((a) => a.uuid === e);
        if (s) return t(s, n, i);
      });
    },
    q: Qe,
    datascriptQuery: Qe,
    querySimple: Ot
  }),
  state: zt,
  ui: f,
  useSettingsSchema(e) {
    if (!Y) return Promise.reject(new U("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((r) => {
      const n = y(r);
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
      const r = y(t);
      return typeof r != "boolean" && typeof r != "number" && typeof r != "string" && o("Unsupported"), c((n) => n.updateSetting(e, r));
    }
  }),
  Network: S({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = Xe(e);
      return Ft(await c((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = Xe(e), n = Ht(t);
      await Lt();
      const i = y(await c((a) => a.networkFetchStream(r)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && o("Invalid_request");
      const s = i.streamId;
      return se.set(s, n), S({
        streamId: s,
        async cancel() {
          se.delete(s), await c((a) => a.networkCancelStream(s));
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
      const i = await c((a) => a.showToast(e, n)), s = y(i);
      return typeof s.key == "string" ? s.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return Pe("panel", e, t);
    },
    async setTree(e, t) {
      const r = qe(e);
      await Re(r, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && o("Invalid_request"), Pe("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && o("Invalid_request"), Pe("popup", e, t);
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
      const r = qe(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await c((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = qe(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await c((n) => n.exportSurfaceSvg(r, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return $("key", e);
    }
  }),
  App: S({
    navigate(e) {
      return c((t) => t.navigate(Ge(e)));
    },
    openInSidebar(e) {
      return c((t) => t.openInSidebar(Ge(e)));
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
      return $("settings", e);
    },
    onThemeModeChanged(e) {
      return $("theme", e);
    },
    onGraphChanged(e) {
      return $("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return $("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = y(await c((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    }
  }),
  Commands: S({
    registerEditorCommand(e, t) {
      if (!Y) return Promise.reject(new U("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const r = y(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((i) => {
        const s = i.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && o("Invalid_request"), (j(r.key) > 64 || j(r.label) > 128) && o("Resource_limit");
      const n = { key: r.key, label: r.label };
      return c(
        (i) => i.registerEditorCommand(
          n,
          (s) => ae(s, async () => {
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
    log: (...e) => F("info", e),
    info: (...e) => F("info", e),
    warn: (...e) => F("warn", e),
    error: (...e) => F("error", e),
    debug: (...e) => F("debug", e)
  })
});
async function dt() {
  for (; ; ) {
    for (; Z.size; ) await Promise.allSettled([...Z]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), Z.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function ae(e, t) {
  K && o("Invalid_request"), K = e;
  try {
    const r = await t();
    return Oe && (Oe = !1, ut()), await dt(), r;
  } finally {
    try {
      for (; oe.length; ) {
        const r = oe.shift();
        await c((n) => n.log(r.level, r.text));
      }
      if (L) {
        const r = L;
        L = 0, await c(
          (n) => n.log("warn", `${r} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      oe.length = 0, De = 0, L = 0, K = null;
    }
  }
}
async function ir(e) {
  if (Y && o("Invalid_request"), Te) return [];
  Y = !0;
  try {
    return await ae(e, async () => {
      Q = qt(await c((r) => r.getPluginInfo())), Te = !0;
      const t = [];
      for (const r of Se.splice(0))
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
      return await Promise.all(t), await dt(), [];
    });
  } catch (t) {
    for (const r of Se.splice(0))
      r.reject(t);
    throw t;
  } finally {
    Y = !1;
  }
}
const ge = "#111827", tt = "#64748b", N = "#94a3b8", rt = "#e2e8f0", Yt = "#ffffff", nt = "#f8fafc", ft = "#2563eb", yt = "#d97706", gt = "#059669", ot = 300, Zt = 24, Qt = 10;
function pe(e) {
  return typeof e == "string" ? e.trim() : "";
}
function ee(e) {
  if (typeof e == "number" && Number.isFinite(e)) return e;
  if (typeof e == "string" && e.trim() && Number.isFinite(Number(e))) return Number(e);
  if (e && typeof e == "object") {
    const t = e;
    for (const r of ["value", "n", "int64"]) {
      const n = t[r];
      if (typeof n == "number" && Number.isFinite(n)) return n;
    }
  }
  return 0;
}
function Gt(e) {
  if (typeof e == "string") return e.replace(/^:/, "");
  if (e && typeof e == "object") {
    const t = e;
    for (const r of ["keyword", "name", "value"]) {
      const n = t[r];
      if (typeof n == "string") return n.replace(/^:/, "");
    }
  }
  return "";
}
function V(e) {
  if (typeof e == "string") return e;
  if (e && typeof e == "object") {
    const t = e;
    if (typeof t.uuid == "string") return t.uuid;
    if (typeof t.value == "string") return t.value;
  }
  return "";
}
function he(e, t) {
  const r = [], n = (i) => {
    if (Array.isArray(i)) {
      if (i.length >= t && i.slice(0, t).every((s) => !Array.isArray(s))) {
        r.push(i);
        return;
      }
      for (const s of i) n(s);
    }
  };
  return n(e), r;
}
function Ee(e, t = []) {
  if (typeof e == "number" && Number.isFinite(e))
    t.push(e);
  else if (Array.isArray(e))
    for (const r of e) Ee(r, t);
  else if (e && typeof e == "object")
    for (const r of Object.values(e)) Ee(r, t);
  return t;
}
function be(e, t = 82) {
  const r = Array.from(e.replace(/\s+/g, " ").trim());
  return r.length > t ? `${r.slice(0, t - 1).join("")}…` : r.join("");
}
function W(e, t, r) {
  return e * 1e4 + t * 100 + r;
}
function C(e) {
  const t = e % 100, r = Math.floor(e / 100) % 100;
  return { year: Math.floor(e / 1e4), month: r, day: t };
}
function M(e, t) {
  if (!e || !t) return !1;
  const r = new Date(e), n = C(t);
  return r.getFullYear() === n.year && r.getMonth() + 1 === n.month && r.getDate() === n.day;
}
function Jt(e) {
  const t = C(e);
  return new Date(t.year, t.month - 1, t.day, 12, 0, 0, 0).getTime();
}
function je() {
  const e = /* @__PURE__ */ new Date();
  return W(e.getFullYear(), e.getMonth() + 1, e.getDate());
}
const $e = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], Xt = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
function er(e, t) {
  return `${$e[t - 1]} ${e}`;
}
function ve(e) {
  const t = C(e);
  return `${Xt[new Date(t.year, t.month - 1, t.day).getDay()]}, ${$e[t.month - 1].slice(0, 3)} ${t.day}`;
}
function tr(e) {
  return e >= 11 && e <= 13 ? `${e}th` : e % 10 === 1 ? `${e}st` : e % 10 === 2 ? `${e}nd` : e % 10 === 3 ? `${e}rd` : `${e}th`;
}
function rr(e) {
  const t = C(e);
  return `${$e[t.month - 1].slice(0, 3)} ${tr(t.day)}, ${t.year}`;
}
function nr(e, t) {
  return new Date(e, t, 0).getDate();
}
function or(e) {
  return (e.split(".").pop() || "todo").split("-").map((r) => r.charAt(0).toUpperCase() + r.slice(1)).join(" ");
}
function it(e) {
  return e.endsWith(".done") ? gt : e.endsWith(".doing") ? yt : e.endsWith(".in-review") ? "#7c3aed" : e.endsWith(".canceled") ? N : ft;
}
h.ready(async () => {
  const e = je(), t = C(e), r = h.state(t.year), n = h.state(t.month), i = h.state(e), s = h.state([]), a = h.state({ journals: /* @__PURE__ */ new Map(), taskCounts: /* @__PURE__ */ new Map() }), u = h.state([]), b = h.state(""), k = h.state("Loading calendar…"), w = h.state(""), O = h.state(!1);
  let D = 0;
  async function x() {
    const g = ++D;
    try {
      const l = W(r.value, n.value, 1), A = C(l), m = new Date(A.year, A.month - 1, 1);
      m.setDate(m.getDate() - m.getDay());
      const I = new Date(m);
      I.setDate(I.getDate() + 41);
      const B = W(m.getFullYear(), m.getMonth() + 1, m.getDate()), E = W(I.getFullYear(), I.getMonth() + 1, I.getDate()), ce = await h.DB.datascriptQuery(`[:find ?uuid ?day
        :in $ ?start ?end
        :where
        [?page :block/journal-day ?day]
        [(>= ?day ?start)]
        [(<= ?day ?end)]
        [?page :block/uuid ?uuid]]`, B, E), z = /* @__PURE__ */ new Map();
      for (const T of he(ce, 2)) {
        const q = V(T[0]), P = ee(T[1]);
        q && P && z.set(P, q);
      }
      const le = new Date(m.getFullYear(), m.getMonth(), m.getDate()).getTime(), mt = new Date(I.getFullYear(), I.getMonth(), I.getDate() + 1).getTime(), kt = await h.DB.datascriptQuery(`[:find (max ${ot} ?e)
        :in $ ?startMs ?endMs
        :where
        [?e :block/tags ?tag]
        [?tag :db/ident :logseq.class/Task]
        [?e :logseq.property/status ?status]
        [(get-else $ ?e :logseq.property/scheduled 0) ?scheduled]
        [(get-else $ ?e :logseq.property/deadline 0) ?deadline]
        (or (and [(>= ?scheduled ?startMs)] [(< ?scheduled ?endMs)])
            (and [(>= ?deadline ?startMs)] [(< ?deadline ?endMs)]))]`, le, mt);
      if (g !== D) return;
      const Fe = Array.from(new Set(Ee(kt).map((T) => Math.trunc(T)).filter((T) => T > 0))).slice(0, ot), He = [], Ie = /* @__PURE__ */ new Map();
      if (Fe.length) {
        const T = await h.DB.datascriptQuery(`[:find ?e ?uuid ?title ?statusIdent ?scheduled ?deadline ?pageUuid ?pageTitle
          :in $ [?e ...]
          :where
          [?e :block/tags ?tag]
          [?tag :db/ident :logseq.class/Task]
          [?e :block/uuid ?uuid]
          [(get-else $ ?e :block/title "") ?title]
          [?e :logseq.property/status ?status]
          [?status :db/ident ?statusIdent]
          [(get-else $ ?e :logseq.property/scheduled 0) ?scheduled]
          [(get-else $ ?e :logseq.property/deadline 0) ?deadline]
          [?e :block/page ?page]
          [?page :block/uuid ?pageUuid]
          [(get-else $ ?page :block/title "Untitled") ?pageTitle]]`, Fe);
        if (g !== D) return;
        for (const q of he(T, 8)) {
          const P = ee(q[0]), ue = V(q[1]);
          if (!P || !ue) continue;
          const H = {
            entity: P,
            uuid: ue,
            title: pe(q[2]) || "Untitled task",
            statusIdent: Gt(q[3]),
            scheduled: ee(q[4]),
            deadline: ee(q[5]),
            pageUuid: V(q[6]),
            pageTitle: pe(q[7]) || "Untitled"
          };
          if (!(!H.scheduled && !H.deadline || H.pageTitle === "Recycle")) {
            He.push(H);
            for (let _e = 0; _e < 42; _e++) {
              const J = new Date(m);
              J.setDate(J.getDate() + _e);
              const de = W(J.getFullYear(), J.getMonth() + 1, J.getDate());
              (M(H.scheduled, de) || M(H.deadline, de)) && Ie.set(de, (Ie.get(de) ?? 0) + 1);
            }
          }
        }
      }
      s.value = He, a.value = { journals: z, taskCounts: Ie };
      const Ve = z.get(i.value) ?? "";
      if (b.value = Ve, Ve) {
        const T = await h.DB.datascriptQuery(`[:find ?uuid ?title ?order
          :in $ ?day
          :where
          [?page :block/journal-day ?day]
          [?b :block/page ?page]
          [?b :block/uuid ?uuid]
          [(get-else $ ?b :block/title "") ?title]
          [(get-else $ ?b :block/order "") ?order]]`, i.value);
        if (g !== D) return;
        const q = he(T, 3).map((P) => ({
          uuid: V(P[0]),
          title: pe(P[1]),
          order: pe(P[2])
        })).filter((P) => P.uuid && P.title);
        q.sort((P, ue) => P.order.localeCompare(ue.order)), u.value = q.slice(0, Qt);
      } else
        u.value = [];
      const Le = s.value.filter((T) => M(T.scheduled, i.value) || M(T.deadline, i.value));
      k.value = `${Le.length} task${Le.length === 1 ? "" : "s"} and ${u.value.length} journal entr${u.value.length === 1 ? "y" : "ies"} on ${ve(i.value)}.`;
    } catch (l) {
      if (g !== D) return;
      k.value = l instanceof Error ? l.message : String(l);
    }
  }
  async function G() {
    try {
      await h.UI.setPopupVisible("main", !0);
    } catch {
    }
  }
  function ze(g) {
    const l = new Date(r.value, n.value - 1 + g, 1);
    r.value = l.getFullYear(), n.value = l.getMonth() + 1;
    const A = C(i.value);
    i.value = W(r.value, n.value, Math.min(A.day, nr(r.value, n.value))), b.value = "", u.value = [], x();
  }
  function pt(g) {
    i.value = g, b.value = "", u.value = [];
    const l = C(g);
    (l.year !== r.value || l.month !== n.value) && (r.value = l.year, n.value = l.month), x();
  }
  async function Ne() {
    const g = w.value.replace(/\s+/g, " ").trim();
    if (!(!g || O.value)) {
      O.value = !0, k.value = `Scheduling “${be(g, 42)}” on ${ve(i.value)}…`;
      try {
        const l = await h.DB.datascriptQuery(`[:find ?e ?ident
        :where
        [?e :db/ident :logseq.property/status.todo]
        [?e :db/ident ?ident]]`), A = he(l, 2)[0], m = ee(A?.[0]);
        if (!m) throw new Error("The built-in Todo status is unavailable in this graph.");
        let I = b.value;
        if (!I) {
          const le = await h.Editor.createPage(rr(i.value), {}, { redirect: !1 });
          I = V(le?.uuid ?? le);
        }
        if (!I) throw new Error("The selected journal page is unavailable as the task capture location.");
        const B = await h.Editor.appendBlockInPage(I, g), E = typeof B == "string" ? B : V(B?.uuid ?? B);
        if (!E) throw new Error("The host did not return the new task UUID.");
        const ce = await h.Editor.getTagsByName("Task"), z = Array.isArray(ce) ? ce[0] : null;
        if (!z) throw new Error("The built-in Task tag is unavailable in this graph.");
        await h.Editor.addBlockTag(E, z.uuid ?? z.id), await h.Editor.upsertBlockProperty(E, "logseq.property/status", m, { entityId: !0 }), await h.Editor.upsertBlockProperty(E, "logseq.property/scheduled", Jt(i.value)), w.value = "", await x(), k.value = `Scheduled “${be(g, 42)}” on ${ve(i.value)}.`;
      } catch (l) {
        k.value = l instanceof Error ? l.message : String(l);
      } finally {
        O.value = !1, await G();
      }
    }
  }
  function ht(g) {
    const l = [
      g.deadline && M(g.deadline, i.value) ? "Deadline" : "",
      g.scheduled && M(g.scheduled, i.value) ? "Scheduled" : ""
    ].filter(Boolean);
    return f.column({ gap: 6, padding: 10, background: Yt, borderColor: rt, borderWidth: 1, cornerRadius: 10 }, [
      f.row({ gap: 7, cross: "center", flexWrap: !0 }, [
        f.circle({ diameter: 8, fill: it(g.statusIdent) }),
        f.text({ content: or(g.statusIdent), size: 11, weight: 650, color: it(g.statusIdent) }),
        f.text({ content: l.join(" · "), size: 11, color: l[0] === "Deadline" ? "#dc2626" : yt })
      ]),
      f.text({ content: be(g.title, 110), size: 13, weight: 600, color: ge, lineHeight: 18 }),
      f.row({ gap: 8, cross: "center" }, [
        f.text({ content: g.pageTitle, size: 11, color: N }),
        f.button({
          label: "Open",
          variant: "ghost",
          onPress: () => {
            h.App.navigate({ kind: "block", uuid: g.uuid });
          }
        })
      ])
    ]);
  }
  function bt(g) {
    const l = W(g.getFullYear(), g.getMonth() + 1, g.getDate()), A = g.getMonth() + 1 === n.value, m = l === i.value, I = l === je(), B = a.value.taskCounts.get(l) ?? 0, E = a.value.journals.has(l);
    return f.column({ gap: 2, padding: 3, cross: "center" }, [
      f.button({
        label: `${g.getDate()}`,
        variant: m ? "primary" : I ? "outline" : "ghost",
        onPress: () => pt(l)
      }),
      f.text({
        content: B ? `${B} task${B === 1 ? "" : "s"}` : E ? "journal" : " ",
        size: 10,
        color: A ? B ? ft : E ? gt : N : N
      })
    ]);
  }
  function vt() {
    const g = new Date(r.value, n.value - 1, 1), l = new Date(g);
    l.setDate(l.getDate() - l.getDay());
    const A = [];
    for (const m of ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"])
      A.push(f.text({ content: m, size: 11, weight: 650, color: N, align: "center" }));
    for (let m = 0; m < 42; m++) {
      const I = new Date(l);
      I.setDate(I.getDate() + m), A.push(bt(I));
    }
    return f.grid({ columns: 7, gap: 2, padding: 4 }, A);
  }
  await h.UI.popup(
    { key: "main", title: "Calendar Agenda", width: 0.86, height: 0.86, chrome: "framed" },
    () => {
      const g = s.value.filter((l) => M(l.scheduled, i.value) || M(l.deadline, i.value)).slice(0, Zt);
      return f.column({ gap: 10, padding: 2 }, [
        f.row({ gap: 8, cross: "center", flexWrap: !0 }, [
          f.button({ label: "← Previous", variant: "outline", onPress: () => ze(-1) }),
          f.button({
            label: "Today",
            variant: "outline",
            onPress: () => {
              const l = je(), A = C(l);
              r.value = A.year, n.value = A.month, i.value = l, x();
            }
          }),
          f.button({ label: "Next →", variant: "outline", onPress: () => ze(1) }),
          f.text({ content: er(r.value, n.value), size: 17, weight: 700, color: ge })
        ]),
        f.row({ gap: 12, flexWrap: !0 }, [
          f.column({ width: 392, shrink: 0, gap: 8, padding: 10, background: nt, borderColor: rt, borderWidth: 1, cornerRadius: 14 }, [
            vt()
          ]),
          f.column({ widthViewport: 0.38, gap: 8 }, [
            f.text({ content: ve(i.value), size: 16, weight: 700, color: ge }),
            f.text({ content: k.value, size: 12, color: tt, lineHeight: 17 }),
            f.row({ gap: 7, cross: "end" }, [
              f.column({ widthViewport: 0.25 }, [
                f.input({
                  value: w,
                  placeholder: "Task to schedule on this day…",
                  onChange: (l) => {
                    w.value = String(l?.value ?? "");
                  },
                  onSubmit: () => {
                    Ne();
                  }
                })
              ]),
              f.button({
                label: "Schedule task",
                variant: "primary",
                onPress: () => {
                  Ne();
                }
              })
            ]),
            f.scroll(f.column({ gap: 8, padding: 2 }, [
              ...g.length ? g.map(ht) : [f.column({ padding: 16, cross: "center", background: nt, cornerRadius: 10 }, [
                f.text({ content: "No dated tasks for this day.", size: 12, color: N })
              ])],
              f.divider(),
              f.row({ gap: 8, cross: "center" }, [
                f.text({ content: "Journal", size: 13, weight: 700, color: ge }),
                ...b.value ? [f.button({
                  label: "Open journal",
                  variant: "ghost",
                  onPress: () => {
                    h.App.navigate({ kind: "page", uuid: b.value });
                  }
                })] : []
              ]),
              ...u.value.length ? u.value.map((l) => f.text({ content: be(l.title, 110), size: 12, color: tt, lineHeight: 17 })) : [f.text({ content: b.value ? "No journal blocks captured here yet." : "No journal page exists for this day.", size: 12, color: N })]
            ]), "vertical")
          ])
        ])
      ]);
    }
  );
  const We = () => {
    x();
  };
  await h.App.registerToolbarItem(
    { key: "calendar-agenda-open", label: "Open calendar agenda", icon: "calendar" },
    We
  ), await h.App.registerCommandPalette(
    { key: "calendar-agenda-palette", label: "Calendar Agenda: open planner" },
    () => {
      h.UI.setPopupVisible("main", !0), We();
    }
  );
});
export {
  ir as run
};
