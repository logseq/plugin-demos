const ve = [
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
const Ve = /* @__PURE__ */ new Set([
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
function I(e) {
  let t = 0;
  for (const r of e) {
    const n = r.codePointAt(0);
    n >= 55296 && n <= 57343 && o("Invalid_request"), t += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return t;
}
function h(e) {
  let t = 0, r = 0;
  const n = /* @__PURE__ */ new Set();
  function s(a) {
    const c = I(a);
    return r += c, (c > 32768 || r > 65536) && o("Resource_limit"), a;
  }
  function i(a, c) {
    if ((++t > 4096 || c > 16 || (r += 16) > 65536) && o("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return s(a);
    if (typeof a == "number")
      return Number.isFinite(a) || o("Invalid_request"), a;
    (typeof a != "object" || n.has(a)) && o("Invalid_request");
    const d = Array.isArray(a), g = Object.getPrototypeOf(a);
    (d ? g !== Array.prototype : g !== Object.prototype && g !== null) && o("Invalid_request"), n.add(a);
    try {
      const p = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(p).some((x) => typeof x != "string") && o("Invalid_request"), d)
        return a.length > 4096 && o("Resource_limit"), Object.keys(p).length !== a.length + 1 && o("Invalid_request"), Array.from({ length: a.length }, (x, A) => {
          const f = p[String(A)];
          return (!f || !("value" in f)) && o("Invalid_request"), i(f.value, c + 1);
        });
      const l = /* @__PURE__ */ Object.create(null);
      for (const x of Object.keys(p)) {
        const A = p[x];
        "value" in A || o("Invalid_request"), l[s(x)] = i(A.value, c + 1);
      }
      return l;
    } finally {
      n.delete(a);
    }
  }
  return i(e, 0);
}
function m(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && o("Invalid_request"), e;
  if (typeof e == "string")
    return h(e), e.length || o("Invalid_request"), e;
  const t = h(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && o("Invalid_request"), { uuid: t.uuid };
}
function Ie(e) {
  if (e === void 0) return !1;
  const t = h(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function Fe(e) {
  typeof e != "string" && o("Invalid_request"), h(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || o("Invalid_request"), t;
}
function q(e) {
  return new Proxy(Object.freeze(e), {
    get(t, r, n) {
      if (r !== "then")
        return typeof r == "string" && !Object.prototype.hasOwnProperty.call(t, r) && o("Unsupported"), Reflect.get(t, r, n);
    }
  });
}
function Ee(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function oe(e) {
  const t = h(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema"].includes(r) && o("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && o("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(r) || typeof n != "boolean") && o("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && o("Invalid_request"), t;
}
function $(e, t = !1) {
  const r = h(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && o("Resource_limit");
  for (const [s, i] of n)
    X(s), i === null ? t || o("Invalid_request") : typeof i != "string" && typeof i != "number" && typeof i != "boolean" && o("Unsupported");
  return Object.fromEntries(n);
}
function Ge(e) {
  const t = h(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && o("Invalid_request"), r === "keepUUID" && n && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function Ze(e) {
  const t = h(e);
  let r = 0, n = 0;
  const s = (i) => {
    ++r > 32 && o("Resource_limit"), (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
    for (const c of Object.keys(i))
      (c === "uuid" || c === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(c) || o("Invalid_request");
    typeof i.content != "string" && o("Invalid_request");
    const a = $(
      "properties" in i ? i.properties : {}
    );
    return n += Object.keys(a).length, n > 32 && o("Resource_limit"), "children" in i && !Array.isArray(i.children) && o("Invalid_request"), {
      content: C(i.content),
      properties: a,
      children: Array.isArray(i.children) ? i.children.map(s) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(s);
}
function _e(e) {
  const t = h(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && o("Invalid_request"), $("properties" in t ? t.properties : {});
}
function X(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && o("Invalid_request"), I(e) > 64 && o("Resource_limit"), e;
}
function C(e) {
  return typeof e != "string" && o("Invalid_request"), h(e);
}
function Ke(e, t, r = !1) {
  if (e === void 0) return;
  const n = h(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  for (const [s, i] of Object.entries(n))
    t.includes(s) || o("Invalid_request"), r && typeof i != "boolean" && o("Invalid_request"), (!r || i !== !1) && o("Unsupported");
}
function Je(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > ve.length || t.some((r) => !ve.includes(r)) || new Set(t).size !== t.length) && o("Invalid_request"), q({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let V = null, Y = null, de = !1, D = !1;
const L = /* @__PURE__ */ new Set(), he = [], ee = [];
let ge = 0;
function be(e) {
  return L.add(e), Promise.prototype.then.call(
    e,
    () => L.delete(e),
    () => L.delete(e)
  ), e;
}
class Qe extends Promise {
  then(t, r) {
    return be(super.then(t, r));
  }
}
function u(e) {
  if (!V) return Promise.reject(new B("Invalid_request"));
  const t = e(V).catch((r) => {
    throw typeof r == "string" && Ve.has(r) ? new B(r) : r;
  });
  return be(t);
}
function Xe(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new B("Unsupported")) : de ? e === void 0 ? Promise.resolve() : Promise.reject(new B("Unsupported")) : new Qe(
    (t, r) => he.push({ callback: e, resolve: t, reject: r })
  );
}
function T(e, t) {
  const r = t.map((n) => {
    if (n instanceof Error) {
      const s = Object.getOwnPropertyDescriptor(n, "message");
      return s ? ((!("value" in s) || typeof s.value != "string") && o("Invalid_request"), s.value) : "Error";
    }
    return typeof n == "string" ? n : JSON.stringify(h(n));
  }).join(" ");
  ge += I(r), (ge > 8192 || ee.length >= 32) && o("Resource_limit"), ee.push({ level: e, text: r });
}
function xe(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const r = h({ query: e, inputs: t });
  return u(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function Ye(e) {
  const t = h(e);
  return (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request"), u((r) => r.querySimple(t));
}
const Re = /* @__PURE__ */ new Map(), Ae = /* @__PURE__ */ new Map();
function et(e) {
  return u(
    (t) => t.allocateCallback(
      (r, n) => Z(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function tt(e, t, r) {
  r.set(e, t);
  let n = Ae.get(e);
  return n || (n = et((s) => {
    const i = Re.get(e);
    if (i) return i(s);
  }), Ae.set(e, n)), n;
}
function me(e) {
  for (const [t, r] of e) Re.set(t, r);
}
async function z(e, t, r, n) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && te.has(e))
    return await z(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await tt(r.join("/"), e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return I(e) > 65536 && o("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || o("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && o("Resource_limit");
    const s = [];
    for (let i = 0; i < e.length; i++)
      s.push(await z(e[i], t + 1, [...r, String(i)], n));
    return s;
  }
  if (typeof e == "object") {
    const s = Object.getPrototypeOf(e);
    s !== Object.prototype && s !== null && o("Invalid_request");
    const i = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e))
      I(a) > 128 && o("Resource_limit"), i[a] = await z(
        e[a],
        t + 1,
        [...r, a],
        n
      );
    return i;
  }
  o("Invalid_request");
}
const ye = /* @__PURE__ */ new Map();
let se = !1;
function rt() {
  if (se || ye.size === 0) return;
  se = !0;
  const e = Promise.resolve().then(async () => {
    se = !1;
    for (const [t, r] of ye)
      try {
        const n = /* @__PURE__ */ new Map(), s = await z(await r(), 0, [t], n);
        await u((i) => i.setUiTree(t, s)), me(n);
      } catch (n) {
        if (n instanceof B && n.code === "Invalid_request")
          return;
        T("error", [
          n instanceof Error ? n : String(n)
        ]);
      }
  });
  be(e);
}
const te = /* @__PURE__ */ new WeakSet();
function nt(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, rt());
    }
  };
  return te.add(r), r;
}
function ae(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), I(e) > 64 && o("Resource_limit"), e;
}
function w(e, t, r) {
  for (const n of Object.keys(e))
    t.includes(n) || o("Invalid_request");
  typeof r != "string" && o("Invalid_request");
}
function y(e, t) {
  return Object.freeze({ type: e, ...t });
}
const E = q({
  text(e) {
    return typeof e == "string" ? y("text", { content: e }) : (w(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"], "text"), y("text", e));
  },
  button(e) {
    return w(e, ["label", "onPress", "variant", "icon", "children"], "button"), typeof e.onPress != "function" && o("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && o("Invalid_request"), y("button", e);
  },
  input(e) {
    return w(e, ["value", "placeholder", "onChange", "onSubmit"], "input"), typeof e.onChange != "function" && o("Invalid_request"), y("text-input", e);
  },
  checkbox(e) {
    return w(e, ["checked", "label", "onToggle"], "checkbox"), typeof e.onToggle != "function" && o("Invalid_request"), y("checkbox", e);
  },
  link(e) {
    return w(e, ["label", "url"], "link"), y("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? y("column", { children: e }) : (w(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"], "column"), y("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? y("row", { children: e }) : (w(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"], "row"), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !te.has(e.flexWrap) && o("Invalid_request"), y("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return y("grid", { columns: 1, children: e });
    w(e, ["columns", "gap", "padding", "children"], "grid");
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && te.has(r)) && o("Invalid_request"), y("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return w(e, ["diameter", "fill", "stroke", "strokeWidth"], "circle"), y("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return w(e, ["value", "label", "onChange"], "slider"), typeof e.onChange != "function" && o("Invalid_request"), y("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? y("overlay", { children: e }) : (w(e, ["alignment", "children"], "overlay"), y("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return w(e, ["alignment", "child"], "align"), y("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return w(e, ["child", "opacity", "onHover"], "hoverable"), typeof e.onHover != "function" && o("Invalid_request"), y("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && o("Invalid_request"), y("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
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
    return Array.isArray(e) ? y("canvas", { children: e }) : (w(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"], "canvas"), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && o("Invalid_request"), y("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return w(e, ["key", "x", "y", "measure", "child"], "positioned"), e.measure !== void 0 && typeof e.measure != "boolean" && o("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return w(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"],
      "path"
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return w(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"], "image"), y("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return w(e, ["kind", "url", "width", "height"], "media"), e.kind !== "audio" && e.kind !== "video" && o("Invalid_request"), y("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return w(e, ["tex", "display", "color", "fontSize"], "math"), y("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? y("rich-text", { runs: e }) : (w(e, ["runs"], "rich-text"), y("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return w(e, ["key", "group", "child"], "drop-target"), y("drop-target", e);
  },
  dragSource(e) {
    w(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"],
      "drag-source"
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && o("Invalid_request");
    return y("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return w(e, ["uuid", "editable"], "block"), y("block", e);
  }
});
function Q(e, t, r) {
  if (!D) return Promise.reject(new B("Unsupported"));
  typeof r != "function" && o("Invalid_request");
  const n = h(t);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && o("Invalid_request"), e === "shortcut" && typeof n.binding != "string" && o("Invalid_request");
  const s = {
    kind: e,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (s.icon = n.icon), typeof n.text == "string" && n.text.length > 0 && n.text.length <= 8 && (s.text = n.text), n.flip === !0 && (s.flip = !0), typeof n.binding == "string" && (s.binding = n.binding), u(
    (i) => i.registerChrome(
      h(s),
      (a, c) => Z(a, async () => (await r(c), []))
    )
  );
}
function qe(e) {
  const t = h(e);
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
const je = {
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, Pe = {
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function R(e, t) {
  return typeof t != "function" && o("Invalid_request"), je[e].push(t), Pe[e] ? Promise.resolve() : u(
    (r) => r.subscribeEvent(
      e,
      (n, s) => Z(n, async () => {
        const i = h(s);
        for (const a of je[e]) await a(i);
        return [];
      })
    )
  ).then(() => {
    Pe[e] = !0;
  });
}
const it = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], ot = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function st(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return e;
  const t = Object.create(Object.getPrototypeOf(e));
  for (const r of Reflect.ownKeys(e)) {
    const n = Object.getOwnPropertyDescriptor(e, r);
    n && (typeof r == "string" && (r === "method" || r === "headers" || r === "body") && "value" in n && n.value === void 0 || Object.defineProperty(t, r, n));
  }
  return t;
}
function Be(e) {
  const t = h(st(e));
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t;
  for (const c of Object.keys(r))
    ["url", "method", "headers", "body"].includes(c) || o("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && o("Invalid_request"), I(r.url) > 2048 && o("Resource_limit");
  const s = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  it.includes(s) || o("Invalid_request");
  const i = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && o("Invalid_request");
    const c = Object.entries(r.headers);
    c.length > 32 && o("Resource_limit");
    const d = /* @__PURE__ */ new Set();
    for (const [g, p] of c) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(g) || I(g) > 64 || typeof p != "string" || /[\u0000-\u001f\u007f]/.test(p)) && o("Invalid_request"), I(p) > 2048 && o("Resource_limit");
      const l = g.toLowerCase();
      (ot.has(l) || d.has(l)) && o("Invalid_request"), d.add(l), i[g] = p;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && o("Invalid_request"), I(r.body) > 24 * 1024 && o("Resource_limit"));
  const a = { url: r.url, method: s, headers: i };
  return typeof r.body == "string" && (a.body = r.body), h(a);
}
function at(e) {
  const t = h(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && o("Invalid_request"), q({
    status: r.status,
    headers: Ee(r.headers),
    body: r.body
  });
}
const F = /* @__PURE__ */ new Map();
let ce = null;
function ct(e) {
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
async function ut(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = F.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Ee(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (F.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (F.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function lt() {
  return ce || (ce = R(
    "network",
    (e) => ut(e)
  )), ce;
}
async function Oe(e, t, r) {
  typeof r != "function" && o("Invalid_request");
  const n = h(t), s = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((g) => !s.includes(g)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && o("Invalid_request"), (I(n.key) > 64 || I(n.title) > 128) && o("Resource_limit");
  const i = n.key, a = { key: i, title: n.title, kind: e };
  typeof n.width == "number" && (a.width = n.width), typeof n.height == "number" && (a.height = n.height), typeof n.chrome == "string" && (a.chrome = n.chrome), await u((g) => g.registerSurface(a)), ye.set(i, r);
  const c = /* @__PURE__ */ new Map(), d = await z(await r(), 0, [i], c);
  await u((g) => g.setUiTree(i, d)), me(c);
}
const b = q({
  ready: Xe,
  get baseInfo() {
    return Y || o("Invalid_request"), Y;
  },
  Editor: q({
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return R("macro-render", e);
    },
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(e) {
      (e === null || typeof e != "object") && o("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await u((r) => r.setBulletThreading(t));
    },
    insertBatchBlock(e, t, r = {}) {
      const n = m(e), s = Ze(t), i = Ge(r);
      return u((a) => a.insertBatchBlock(n, s, i));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = m(e), s = C(t), i = _e(r);
      return u(
        (a) => a.insertPageBlock(n, s, "prepend", i)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = m(e), s = C(t), i = _e(r);
      return u(
        (a) => a.insertPageBlock(n, s, "append", i)
      );
    },
    patchBlockProperties(e, t) {
      const r = m(e), n = $(t, !0);
      return u((s) => s.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = m(e), n = $(t);
      return u((s) => s.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = m(e), s = C(t), i = h(r);
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      const { properties: a = {}, ...c } = i, d = $(a), g = oe(c);
      return u(
        (p) => p.createBlockWithProperties(n, s, g, d)
      );
    },
    getCurrentPageBlocksTree() {
      return u((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return u((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = m(e), n = Fe(t);
      return u((s) => s.getBlockProperty(r, n));
    },
    getPageProperties(e) {
      const t = m(e);
      return u((r) => r.getPageProperties(t));
    },
    getTodayPage() {
      return u((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && o("Unsupported"), u((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = m(e);
      return u((r) => r.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = m(e);
      return u((r) => r.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = m(e);
      return u((r) => r.removeBlock(t));
    },
    moveBlock(e, t, r = {}) {
      const n = m(e), s = m(t), i = h(r);
      return (!i || typeof i != "object" || Array.isArray(i) || Object.entries(i).some(
        ([a, c]) => !["before", "children"].includes(a) || typeof c != "boolean"
      ) || i.before && i.children) && o("Invalid_request"), u((a) => a.moveBlock(n, s, i));
    },
    createPage(e, t, r = {}) {
      const n = C(e), s = h(r);
      if (n.trim() || o("Invalid_request"), t !== void 0) {
        const i = h(t);
        (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request"), Object.keys(i).length && o("Unsupported");
      }
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      for (const [i, a] of Object.entries(s))
        i === "customUUID" ? (typeof a != "string" && o("Invalid_request"), oe({ customUUID: a })) : i === "redirect" ? a !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(i) ? o("Unsupported") : o("Invalid_request");
      return u((i) => i.createPage(n, s));
    },
    renamePage(e, t) {
      const r = m(e), n = C(t);
      return n.trim() || o("Invalid_request"), u((s) => s.renamePage(r, n));
    },
    deletePage(e) {
      const t = m(e);
      return u((r) => r.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = m(e);
      return u((r) => r.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = m(e);
      return u((r) => r.getSiblingBlock("next", t));
    },
    async checkEditing() {
      return (await u((e) => e.getEditingState()))?.blockUuid ?? !1;
    },
    async getEditingBlockContent() {
      return (await u((e) => e.getEditingState()))?.text ?? null;
    },
    getCurrentBlock: () => u((e) => e.getCurrentBlock()),
    getCurrentPage: () => u((e) => e.getCurrentPage()),
    getBlock(e, t) {
      const r = Ie(t), n = m(e);
      return u(
        (s) => r ? s.getBlockTree(n) : s.getBlock(n)
      );
    },
    getPage(e, t) {
      Ie(t) && o("Unsupported");
      const r = m(e);
      return u((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = m(e);
      return u((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = m(e), s = C(t), i = oe(r);
      return u((a) => a.insertBlock(n, s, i));
    },
    updateBlock(e, t, r = {}) {
      const n = m(e), s = C(t), i = h(r);
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const c of Object.keys(i))
        c === "schema" && o("Unsupported"), c !== "properties" && o("Invalid_request");
      const a = "properties" in i ? i.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && o("Invalid_request"), Object.keys(a).length > 32 && o("Resource_limit");
      for (const [c, d] of Object.entries(a))
        X(c), d !== null && !["string", "number", "boolean"].includes(typeof d) && o("Unsupported");
      return u(
        (c) => c.updateBlock(
          n,
          s,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const s = m(e), i = X(t), a = h(r);
      return a === null && o("Invalid_request"), typeof a != "string" && typeof a != "number" && typeof a != "boolean" && o("Unsupported"), Ke(n, ["reset", "entityId"], !0), u((c) => c.upsertBlockProperty(s, i, a));
    },
    removeBlockProperty(e, t) {
      const r = m(e), n = X(t);
      return u((s) => s.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = m(e);
      return u((r) => r.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return Q("block-context-menu", e, t);
    }
  }),
  DB: q({
    q: xe,
    datascriptQuery: xe,
    querySimple: Ye
  }),
  state: nt,
  ui: E,
  useSettingsSchema(e) {
    if (!D) return Promise.reject(new B("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((r) => {
      const n = h(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && o("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && o("Invalid_request"), n;
    });
    return u((r) => r.useSettingsSchema(t));
  },
  Settings: q({
    async all() {
      const e = await u((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    },
    async get(e) {
      const t = await u((n) => n.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
      const r = t;
      return Object.prototype.hasOwnProperty.call(r, e) ? r[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request");
      const r = h(t);
      return typeof r != "boolean" && typeof r != "number" && typeof r != "string" && o("Unsupported"), u((n) => n.updateSetting(e, r));
    }
  }),
  Network: q({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = Be(e);
      return at(await u((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = Be(e), n = ct(t);
      await lt();
      const s = h(await u((a) => a.networkFetchStream(r)));
      (!s || typeof s != "object" || Array.isArray(s) || typeof s.streamId != "number" || !Number.isInteger(
        s.streamId
      )) && o("Invalid_request");
      const i = s.streamId;
      return F.set(i, n), q({
        streamId: i,
        async cancel() {
          F.delete(i), await u((a) => a.networkCancelStream(i));
        }
      });
    }
  }),
  UI: q({
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(e) {
      typeof e != "string" && o("Invalid_request"), await u((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, r) {
      const n = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(n)) && o("Invalid_request");
      const s = await u((a) => a.showToast(e, n)), i = h(s);
      return typeof i.key == "string" ? i.key : "";
    },
    registerPanel(e) {
      if (!D) return Promise.reject(new B("Unsupported"));
      const t = h(e);
      (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 2 || typeof t.key != "string" || typeof t.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t.key) || !t.title.length) && o("Invalid_request"), (I(t.key) > 64 || I(t.title) > 128) && o("Resource_limit");
      const r = { key: t.key, title: t.title };
      return u((n) => n.registerSurface(r));
    },
    async setTree(e, t) {
      const r = ae(e), n = /* @__PURE__ */ new Map(), s = await z(t, 0, [r], n);
      await u((i) => i.setUiTree(r, s)), me(n);
    },
    async panel(e, t) {
      return Oe("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return Oe("popup", e, t);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(e, t) {
      (typeof e != "string" || typeof t != "boolean") && o("Invalid_request"), await u((r) => r.setSurfaceVisible(e, t));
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
      await u((r) => r.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const r = ae(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await u((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = ae(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await u((n) => n.exportSurfaceSvg(r, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return R("key", e);
    }
  }),
  App: q({
    navigate(e) {
      return u((t) => t.navigate(qe(e)));
    },
    openInSidebar(e) {
      return u((t) => t.openInSidebar(qe(e)));
    },
    /* Browser-style navigation history. These are the portable equivalent
       of Logseq's go/backward and go/forward command invocations. */
    navigateBack() {
      return u((e) => e.navigateBack());
    },
    navigateForward() {
      return u((e) => e.navigateForward());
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
      return Q("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return Q("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return Q("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return R("settings", e);
    },
    onThemeModeChanged(e) {
      return R("theme", e);
    },
    onGraphChanged(e) {
      return R("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return R("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = h(await u((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    }
  }),
  Commands: q({
    registerEditorCommand(e, t) {
      if (!D) return Promise.reject(new B("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const r = h(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((s) => {
        const i = s.codePointAt(0);
        return i < 32 || i >= 127 && i <= 159;
      })) && o("Invalid_request"), (I(r.key) > 64 || I(r.label) > 128) && o("Resource_limit");
      const n = { key: r.key, label: r.label };
      return u(
        (s) => s.registerEditorCommand(
          n,
          (i) => Z(i, async () => {
            const a = await t();
            return h(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: b });
Object.defineProperty(globalThis, "console", {
  value: q({
    log: (...e) => T("info", e),
    info: (...e) => T("info", e),
    warn: (...e) => T("warn", e),
    error: (...e) => T("error", e),
    debug: (...e) => T("debug", e)
  })
});
async function De() {
  for (; ; ) {
    for (; L.size; ) await Promise.allSettled([...L]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), L.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function Z(e, t) {
  V && o("Invalid_request"), V = e;
  try {
    const r = await t();
    return await De(), r;
  } finally {
    try {
      for (; ee.length; ) {
        const r = ee.shift();
        await u((n) => n.log(r.level, r.text));
      }
      ge = 0;
    } finally {
      V = null;
    }
  }
}
async function jt(e) {
  if (D && o("Invalid_request"), de) return [];
  D = !0;
  try {
    return await Z(e, async () => {
      Y = Je(await u((r) => r.getPluginInfo())), de = !0;
      const t = [];
      for (const r of he.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const n = r.callback?.(Y);
            return r.resolve(), n;
          }).then(
            () => r.resolve(),
            (n) => {
              throw r.reject(n), n;
            }
          )
        );
      return await Promise.all(t), await De(), [];
    });
  } catch (t) {
    for (const r of he.splice(0))
      r.reject(t);
    throw t;
  } finally {
    D = !1;
  }
}
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function ft(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array";
}
function Se(e) {
  if (!Number.isSafeInteger(e) || e < 0)
    throw new Error("positive integer expected, got " + e);
}
function K(e, ...t) {
  if (!ft(e))
    throw new Error("Uint8Array expected");
  if (t.length > 0 && !t.includes(e.length))
    throw new Error("Uint8Array expected of length " + t + ", got length=" + e.length);
}
function dt(e) {
  if (typeof e != "function" || typeof e.create != "function")
    throw new Error("Hash should be wrapped by utils.createHasher");
  Se(e.outputLen), Se(e.blockLen);
}
function re(e, t = !0) {
  if (e.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (t && e.finished)
    throw new Error("Hash#digest() has already been called");
}
function ht(e, t) {
  K(e);
  const r = t.outputLen;
  if (e.length < r)
    throw new Error("digestInto() expects output buffer of length at least " + r);
}
function ne(...e) {
  for (let t = 0; t < e.length; t++)
    e[t].fill(0);
}
function ue(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function P(e, t) {
  return e << 32 - t | e >>> t;
}
const Te = /* @ts-ignore */ typeof Uint8Array.from([]).toHex == "function" && typeof Uint8Array.fromHex == "function", gt = /* @__PURE__ */ Array.from({ length: 256 }, (e, t) => t.toString(16).padStart(2, "0"));
function Le(e) {
  if (K(e), Te)
    return e.toHex();
  let t = "";
  for (let r = 0; r < e.length; r++)
    t += gt[e[r]];
  return t;
}
const S = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function Ue(e) {
  if (e >= S._0 && e <= S._9)
    return e - S._0;
  if (e >= S.A && e <= S.F)
    return e - (S.A - 10);
  if (e >= S.a && e <= S.f)
    return e - (S.a - 10);
}
function yt(e) {
  if (typeof e != "string")
    throw new Error("hex string expected, got " + typeof e);
  if (Te)
    return Uint8Array.fromHex(e);
  const t = e.length, r = t / 2;
  if (t % 2)
    throw new Error("hex string expected, got unpadded hex of length " + t);
  const n = new Uint8Array(r);
  for (let s = 0, i = 0; s < r; s++, i += 2) {
    const a = Ue(e.charCodeAt(i)), c = Ue(e.charCodeAt(i + 1));
    if (a === void 0 || c === void 0) {
      const d = e[i] + e[i + 1];
      throw new Error('hex string expected, got non-hex character "' + d + '" at index ' + i);
    }
    n[s] = a * 16 + c;
  }
  return n;
}
function pt(e) {
  if (typeof e != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(e));
}
function we(e) {
  return typeof e == "string" && (e = pt(e)), K(e), e;
}
class ze {
}
function bt(e) {
  const t = (n) => e().update(we(n)).digest(), r = e();
  return t.outputLen = r.outputLen, t.blockLen = r.blockLen, t.create = () => e(), t;
}
class Me extends ze {
  constructor(t, r) {
    super(), this.finished = !1, this.destroyed = !1, dt(t);
    const n = we(r);
    if (this.iHash = t.create(), typeof this.iHash.update != "function")
      throw new Error("Expected instance of class which extends utils.Hash");
    this.blockLen = this.iHash.blockLen, this.outputLen = this.iHash.outputLen;
    const s = this.blockLen, i = new Uint8Array(s);
    i.set(n.length > s ? t.create().update(n).digest() : n);
    for (let a = 0; a < i.length; a++)
      i[a] ^= 54;
    this.iHash.update(i), this.oHash = t.create();
    for (let a = 0; a < i.length; a++)
      i[a] ^= 106;
    this.oHash.update(i), ne(i);
  }
  update(t) {
    return re(this), this.iHash.update(t), this;
  }
  digestInto(t) {
    re(this), K(t, this.outputLen), this.finished = !0, this.iHash.digestInto(t), this.oHash.update(t), this.oHash.digestInto(t), this.destroy();
  }
  digest() {
    const t = new Uint8Array(this.oHash.outputLen);
    return this.digestInto(t), t;
  }
  _cloneInto(t) {
    t || (t = Object.create(Object.getPrototypeOf(this), {}));
    const { oHash: r, iHash: n, finished: s, destroyed: i, blockLen: a, outputLen: c } = this;
    return t = t, t.finished = s, t.destroyed = i, t.blockLen = a, t.outputLen = c, t.oHash = r._cloneInto(t.oHash), t.iHash = n._cloneInto(t.iHash), t;
  }
  clone() {
    return this._cloneInto();
  }
  destroy() {
    this.destroyed = !0, this.oHash.destroy(), this.iHash.destroy();
  }
}
const Ne = (e, t, r) => new Me(e, t).update(r).digest();
Ne.create = (e, t) => new Me(e, t);
function mt(e, t, r, n) {
  if (typeof e.setBigUint64 == "function")
    return e.setBigUint64(t, r, n);
  const s = BigInt(32), i = BigInt(4294967295), a = Number(r >> s & i), c = Number(r & i), d = n ? 4 : 0, g = n ? 0 : 4;
  e.setUint32(t + d, a, n), e.setUint32(t + g, c, n);
}
function wt(e, t, r) {
  return e & t ^ ~e & r;
}
function kt(e, t, r) {
  return e & t ^ e & r ^ t & r;
}
class vt extends ze {
  constructor(t, r, n, s) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = t, this.outputLen = r, this.padOffset = n, this.isLE = s, this.buffer = new Uint8Array(t), this.view = ue(this.buffer);
  }
  update(t) {
    re(this), t = we(t), K(t);
    const { view: r, buffer: n, blockLen: s } = this, i = t.length;
    for (let a = 0; a < i; ) {
      const c = Math.min(s - this.pos, i - a);
      if (c === s) {
        const d = ue(t);
        for (; s <= i - a; a += s)
          this.process(d, a);
        continue;
      }
      n.set(t.subarray(a, a + c), this.pos), this.pos += c, a += c, this.pos === s && (this.process(r, 0), this.pos = 0);
    }
    return this.length += t.length, this.roundClean(), this;
  }
  digestInto(t) {
    re(this), ht(t, this), this.finished = !0;
    const { buffer: r, view: n, blockLen: s, isLE: i } = this;
    let { pos: a } = this;
    r[a++] = 128, ne(this.buffer.subarray(a)), this.padOffset > s - a && (this.process(n, 0), a = 0);
    for (let l = a; l < s; l++)
      r[l] = 0;
    mt(n, s - 8, BigInt(this.length * 8), i), this.process(n, 0);
    const c = ue(t), d = this.outputLen;
    if (d % 4)
      throw new Error("_sha2: outputLen should be aligned to 32bit");
    const g = d / 4, p = this.get();
    if (g > p.length)
      throw new Error("_sha2: outputLen bigger than state");
    for (let l = 0; l < g; l++)
      c.setUint32(4 * l, p[l], i);
  }
  digest() {
    const { buffer: t, outputLen: r } = this;
    this.digestInto(t);
    const n = t.slice(0, r);
    return this.destroy(), n;
  }
  _cloneInto(t) {
    t || (t = new this.constructor()), t.set(...this.get());
    const { blockLen: r, buffer: n, length: s, finished: i, destroyed: a, pos: c } = this;
    return t.destroyed = a, t.finished = i, t.length = s, t.pos = c, s % r && t.buffer.set(n), t;
  }
  clone() {
    return this._cloneInto();
  }
}
const U = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), It = /* @__PURE__ */ Uint32Array.from([
  1116352408,
  1899447441,
  3049323471,
  3921009573,
  961987163,
  1508970993,
  2453635748,
  2870763221,
  3624381080,
  310598401,
  607225278,
  1426881987,
  1925078388,
  2162078206,
  2614888103,
  3248222580,
  3835390401,
  4022224774,
  264347078,
  604807628,
  770255983,
  1249150122,
  1555081692,
  1996064986,
  2554220882,
  2821834349,
  2952996808,
  3210313671,
  3336571891,
  3584528711,
  113926993,
  338241895,
  666307205,
  773529912,
  1294757372,
  1396182291,
  1695183700,
  1986661051,
  2177026350,
  2456956037,
  2730485921,
  2820302411,
  3259730800,
  3345764771,
  3516065817,
  3600352804,
  4094571909,
  275423344,
  430227734,
  506948616,
  659060556,
  883997877,
  958139571,
  1322822218,
  1537002063,
  1747873779,
  1955562222,
  2024104815,
  2227730452,
  2361852424,
  2428436474,
  2756734187,
  3204031479,
  3329325298
]), H = /* @__PURE__ */ new Uint32Array(64);
class _t extends vt {
  constructor(t = 32) {
    super(64, t, 8, !1), this.A = U[0] | 0, this.B = U[1] | 0, this.C = U[2] | 0, this.D = U[3] | 0, this.E = U[4] | 0, this.F = U[5] | 0, this.G = U[6] | 0, this.H = U[7] | 0;
  }
  get() {
    const { A: t, B: r, C: n, D: s, E: i, F: a, G: c, H: d } = this;
    return [t, r, n, s, i, a, c, d];
  }
  // prettier-ignore
  set(t, r, n, s, i, a, c, d) {
    this.A = t | 0, this.B = r | 0, this.C = n | 0, this.D = s | 0, this.E = i | 0, this.F = a | 0, this.G = c | 0, this.H = d | 0;
  }
  process(t, r) {
    for (let l = 0; l < 16; l++, r += 4)
      H[l] = t.getUint32(r, !1);
    for (let l = 16; l < 64; l++) {
      const x = H[l - 15], A = H[l - 2], f = P(x, 7) ^ P(x, 18) ^ x >>> 3, v = P(A, 17) ^ P(A, 19) ^ A >>> 10;
      H[l] = v + H[l - 7] + f + H[l - 16] | 0;
    }
    let { A: n, B: s, C: i, D: a, E: c, F: d, G: g, H: p } = this;
    for (let l = 0; l < 64; l++) {
      const x = P(c, 6) ^ P(c, 11) ^ P(c, 25), A = p + x + wt(c, d, g) + It[l] + H[l] | 0, v = (P(n, 2) ^ P(n, 13) ^ P(n, 22)) + kt(n, s, i) | 0;
      p = g, g = d, d = c, c = a + A | 0, a = i, i = s, s = n, n = A + v | 0;
    }
    n = n + this.A | 0, s = s + this.B | 0, i = i + this.C | 0, a = a + this.D | 0, c = c + this.E | 0, d = d + this.F | 0, g = g + this.G | 0, p = p + this.H | 0, this.set(n, s, i, a, c, d, g, p);
  }
  roundClean() {
    ne(H);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), ne(this.buffer);
  }
}
const xt = /* @__PURE__ */ bt(() => new _t()), We = xt, He = "Herdr Agents", G = b.state(""), ie = b.state("");
let j;
function ke(e) {
  const t = encodeURIComponent(e).replace(
    /%([0-9A-F]{2})/g,
    (r, n) => String.fromCharCode(parseInt(n, 16))
  );
  return Uint8Array.from(t, (r) => r.charCodeAt(0));
}
function le(e, t) {
  return Le(Ne(We, e, ke(t)));
}
function At(e, t) {
  const r = Le(
    We(ke(e + ":" + t.address + ":" + t.created))
  );
  return "68657264-" + r.slice(0, 4) + "-8" + r.slice(4, 7) + "-a" + r.slice(7, 10) + "-" + r.slice(10, 22);
}
async function pe() {
  const { graph: e } = await b.App.getHostInfo();
  return e.name;
}
function $e(e) {
  return e.replace(/#/g, "＃").replace(/\[\[/g, "［［").replace(/\{\{/g, "｛｛");
}
function fe(e) {
  const t = e.lead ? "Lead" : e.role;
  return $e(
    e.name + (t ? " (" + t + ")" : "") + " · " + e.address + " · " + e.status
  );
}
class qt {
  constructor(t, r) {
    this.key = t, this.graph = r, this.seen = /* @__PURE__ */ new Map(), this.pending = /* @__PURE__ */ new Map(), this.queue = [], this.started = Date.now(), this.page = "", this.pageId = 0, this.tags = [], this.generation = 0, this.lastPoll = 0;
  }
  async sync(t, r) {
    if (await pe() !== this.graph) throw Error("Graph changed");
    if (!this.page) {
      const f = await b.Editor.getPage(He) || await b.Editor.createPage(He);
      return this.page = f.uuid, this.pageId = f.id, b.App.navigate({ kind: "page", uuid: this.page });
    }
    const n = await b.DB.q(
      `[:find ?uuid ?title ?parent
      :in $ ?page
      :where [?b :block/page ?page]
        [?b :block/uuid ?uuid] [(str ?uuid) ?key]
        [(clojure.string/starts-with? ?key "68657264-")] [?b :block/title ?title]
        [?b :block/parent ?parentId] [?parentId :block/uuid ?parent]
        [(missing? $ ?b :logseq.property/deleted-at)]]`,
      this.pageId
    ), s = new Set(
      await b.DB.q(
        `[:find [?u ...]
      :in $ ?page :where [?b :block/page ?page]
      [?b :block/tags ?t] [?t :block/title "Agent"] [?b :block/uuid ?u]]`,
        this.pageId
      )
    ), i = new Map(n.map((f) => [f[0], f])), a = new Map(t.map((f) => [f.address, f])), c = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Map(), g = await b.Editor.checkEditing(), p = /* @__PURE__ */ new Set();
    let l = 12;
    this.tags = [];
    const x = async (f) => {
      if (c.has(f.address) || !l) return;
      if (p.has(f.address)) throw Error("Invalid parent cycle");
      p.add(f.address);
      const v = f.parent && a.get(f.parent);
      if (v && await x(v), !l) return;
      const _ = v ? c.get(v.address) : this.page, k = At(this.page, f), O = i.get(k);
      O ? g !== k && (O[2] !== _ && (await b.Editor.moveBlock(k, _, { children: !0 }), l--), l && O[1] !== fe(f) && (await b.Editor.updateBlock(k, fe(f)), l--)) : (await b.Editor.createBlock(_, fe(f), {
        end: !0,
        customUUID: k
      }), l--), this.tags.length < 12 && !s.has(k) && this.tags.push(k), i.delete(k), c.set(f.address, k), f.lead && !f.parent && d.set(k, f);
    };
    for (const f of t) await x(f);
    for (const [f, v] of i.values()) {
      if (!l) break;
      f === g || v.endsWith(" · offline") || !v.includes(" · ") || (await b.Editor.updateBlock(
        f,
        v.slice(0, v.lastIndexOf(" · ")) + " · offline"
      ), l--);
    }
    const A = await this.comments();
    for (const [f, v, _, k, O] of A.sort(
      (M, J) => M[3] - J[3]
    )) {
      const M = d.get(f), J = this.seen.get(_);
      if (!M || k < this.started || J === "queued" || J === O)
        continue;
      let N = "";
      try {
        const W = await b.Editor.getBlock(_);
        if (!W?.title.trim()) continue;
        N = W.title.replace(/\r\n?/g, `
`).replace(/\t/g, "    ");
      } catch (W) {
        if (W?.code !== "Resource_limit") throw W;
      }
      if (!N || /[\x00-\x09\x0b-\x1f\x7f]/.test(N) || ke(JSON.stringify(N)).length > 20 * 1024) {
        this.seen.set(_, O), await b.UI.showMsg(
          "Lead comment kept locally. Remove control characters or shorten the message.",
          "warning"
        );
        continue;
      }
      this.seen.set(_, "queued"), this.pending.set(_, { root: f, area: v }), this.queue.push({
        id: _,
        address: M.address,
        created: M.created,
        message: N
      });
      break;
    }
    if (r) {
      const [f, v] = r, _ = this.pending.get(f);
      if (_ && A.some(
        (k) => k[0] === _.root && k[1] === _.area && k[2] === f
      )) {
        const k = le(this.key, "reply:" + f), O = [
          k.slice(0, 8),
          k.slice(8, 12),
          "4" + k.slice(13, 16),
          "a" + k.slice(17, 20),
          k.slice(20, 32)
        ].join("-");
        await b.Editor.getBlock(O) || await b.Editor.insertBlock(
          _.area,
          "Lead · " + $e(v),
          {
            end: !0,
            customUUID: O
          }
        );
      }
      this.pending.delete(f), this.ack = f;
    }
  }
  // Partition only oversized results. Entity IDs also distinguish comments
  // with identical timestamps and stay stable when a comment is edited.
  async comments(t = 1, r = 0) {
    try {
      return await b.DB.q(
        `[:find ?root ?area ?id ?time ?updated
      :in $ ?since ?page ?parts ?part
      :where [?agent :block/page ?page]
        [?agent :block/uuid ?root] [?thread :block/parent ?agent]
        [?thread :block/tags :logseq.class/Comments] [?thread :block/uuid ?area]
        [?comment :block/parent ?thread] [?comment :block/tags :logseq.class/Comment]
        [(mod ?comment ?parts) ?bucket] [(= ?bucket ?part)]
        [?comment :block/uuid ?id]
        [?comment :block/created-at ?time] [(>= ?time ?since)]
        [(get-else $ ?comment :block/updated-at 0) ?updated]
        [(missing? $ ?thread :logseq.property/deleted-at)]
        [(missing? $ ?comment :logseq.property/deleted-at)]]`,
        this.started,
        this.pageId,
        t,
        r
      );
    } catch (n) {
      if (n?.code !== "Resource_limit" || t >= 64)
        throw n;
      return (await this.comments(t * 2, r)).concat(await this.comments(t * 2, r + t));
    }
  }
  stop(t) {
    if (j === this && (j = void 0, ie.value = t, this.stream?.cancel().catch(() => {
    }), t))
      return b.UI.showMsg(t, "error");
  }
  async poll() {
    if (j !== this) return;
    if (await pe() !== this.graph) {
      this.stop("Graph changed. Reconnect Herdr to the intended graph.");
      return;
    }
    const t = ++this.generation;
    this.lastPoll = Date.now();
    const r = JSON.stringify({
      time: Date.now(),
      message: this.queue[0],
      ack: this.ack,
      graph: this.graph,
      tags: this.tags
    }), n = le(this.key, r);
    let s = "", i = 0;
    const a = () => t === this.generation && this.stop(
      i === 503 ? "Herdr tagging failed. Check the Logseq CLI and graph directory." : "Herdr disconnected. Check the bridge and reconnect."
    );
    try {
      this.stream = await b.Network.fetchStream(
        {
          url: "http://127.0.0.1:17371/sync",
          method: "POST",
          body: r,
          headers: { "x-herdr-signature": n }
        },
        {
          onResponse(c) {
            i = c.status;
          },
          // A page refresh can invalidate a network callback midway through
          // a graph write. The later end event gets a fresh host context.
          onChunk: async (c) => {
            if (!(j !== this || this.generation !== t) && (s += c, !!s.endsWith(`
`)))
              try {
                const { payload: d, proof: g } = JSON.parse(s);
                if (le(this.key, n + d) !== g) return a();
                this.queue.shift(), this.ack = void 0, this.tags = [];
                const { rows: p, reply: l } = JSON.parse(d);
                await this.sync(p, l);
              } catch (d) {
                if (d?.code !== "Stale_context")
                  return this.stop("Herdr sync failed: " + String(d));
              }
          },
          onError: a,
          onDone: async ({ truncated: c }) => {
            if (!(j !== this || this.generation !== t)) {
              if (this.stream = void 0, c || i && i !== 200) return a();
              await this.poll();
            }
          }
        }
      );
    } catch {
      await a();
    }
  }
}
async function Ce() {
  const e = await pe();
  if (!e || !/^[0-9a-f]{64}$/.test(G.value.trim())) {
    ie.value = "Open a graph and paste the 64-character bridge key.";
    return;
  }
  j = new qt(yt(G.value.trim()), e), G.value = "", ie.value = "Connected to " + e, await b.UI.setPopupVisible("connect", !1), await j.poll();
}
b.ready(async () => {
  await b.App.onGraphChanged(async () => {
    j && Date.now() - j.lastPoll > 1500 && await j.poll();
  }), await b.App.registerToolbarItem(
    { key: "connect", label: "Herdr Agents", text: "H" },
    () => {
    }
  ), await b.UI.popup(
    { key: "connect", title: "Herdr Agents" },
    () => E.column({ gap: 8 }, [
      E.text(ie.value),
      ...j ? [E.button({ label: "Disconnect", onPress: () => j?.stop("") })] : [
        E.text(
          "Use a private graph. New Lead comments will be sent to Herdr."
        ),
        E.input({
          value: G,
          placeholder: "Bridge key",
          onChange(e) {
            G.value = String(e.value);
          },
          onSubmit: Ce
        }),
        E.button({ label: "Connect this graph", onPress: Ce })
      ]
    ])
  );
});
export {
  jt as run
};
