const pe = [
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
const Ue = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function i(e) {
  throw new S(e);
}
function k(e) {
  let t = 0;
  for (const r of e) {
    const n = r.codePointAt(0);
    n >= 55296 && n <= 57343 && i("Invalid_request"), t += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return t;
}
function l(e) {
  let t = 0, r = 0;
  const n = /* @__PURE__ */ new Set();
  function s(a) {
    const u = k(a);
    return r += u, (u > 32768 || r > 65536) && i("Resource_limit"), a;
  }
  function o(a, u) {
    if ((++t > 4096 || u > 16 || (r += 16) > 65536) && i("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return s(a);
    if (typeof a == "number")
      return Number.isFinite(a) || i("Invalid_request"), a;
    (typeof a != "object" || n.has(a)) && i("Invalid_request");
    const v = Array.isArray(a), m = Object.getPrototypeOf(a);
    (v ? m !== Array.prototype : m !== Object.prototype && m !== null) && i("Invalid_request"), n.add(a);
    try {
      const I = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(I).some((x) => typeof x != "string") && i("Invalid_request"), v)
        return a.length > 4096 && i("Resource_limit"), Object.keys(I).length !== a.length + 1 && i("Invalid_request"), Array.from({ length: a.length }, (x, $) => {
          const N = I[String($)];
          return (!N || !("value" in N)) && i("Invalid_request"), o(N.value, u + 1);
        });
      const D = /* @__PURE__ */ Object.create(null);
      for (const x of Object.keys(I)) {
        const $ = I[x];
        "value" in $ || i("Invalid_request"), D[s(x)] = o($.value, u + 1);
      }
      return D;
    } finally {
      n.delete(a);
    }
  }
  return o(e, 0);
}
function h(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && i("Invalid_request"), e;
  if (typeof e == "string")
    return l(e), e.length || i("Invalid_request"), e;
  const t = l(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && i("Invalid_request"), { uuid: t.uuid };
}
function be(e) {
  if (e === void 0) return !1;
  const t = l(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && i("Invalid_request"), t.includeChildren === !0;
}
function $e(e) {
  typeof e != "string" && i("Invalid_request"), l(e);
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
function je(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function X(e) {
  const t = l(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema"].includes(r) && i("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && i("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(r) || typeof n != "boolean") && i("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && i("Invalid_request"), t;
}
function H(e, t = !1) {
  const r = l(e);
  (!r || typeof r != "object" || Array.isArray(r)) && i("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && i("Resource_limit");
  for (const [s, o] of n)
    V(s), o === null ? t || i("Invalid_request") : typeof o != "string" && typeof o != "number" && typeof o != "boolean" && i("Unsupported");
  return Object.fromEntries(n);
}
function Re(e) {
  const t = l(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && i("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && i("Invalid_request"), r === "keepUUID" && n && i("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function Me(e) {
  const t = l(e);
  let r = 0, n = 0;
  const s = (o) => {
    ++r > 32 && i("Resource_limit"), (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
    for (const u of Object.keys(o))
      (u === "uuid" || u === "customUUID") && i("Unsupported"), ["content", "properties", "children"].includes(u) || i("Invalid_request");
    typeof o.content != "string" && i("Invalid_request");
    const a = H(
      "properties" in o ? o.properties : {}
    );
    return n += Object.keys(a).length, n > 32 && i("Resource_limit"), "children" in o && !Array.isArray(o.children) && i("Invalid_request"), {
      content: C(o.content),
      properties: a,
      children: Array.isArray(o.children) ? o.children.map(s) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(s);
}
function ve(e) {
  const t = l(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && i("Invalid_request"), H("properties" in t ? t.properties : {});
}
function V(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && i("Invalid_request"), k(e) > 64 && i("Resource_limit"), e;
}
function C(e) {
  return typeof e != "string" && i("Invalid_request"), l(e);
}
function Ee(e, t, r = !1) {
  if (e === void 0) return;
  const n = l(e);
  (!n || typeof n != "object" || Array.isArray(n)) && i("Invalid_request");
  for (const [s, o] of Object.entries(n))
    t.includes(s) || i("Invalid_request"), r && typeof o != "boolean" && i("Invalid_request"), (!r || o !== !1) && i("Unsupported");
}
function ze(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || i("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > pe.length || t.some((r) => !pe.includes(r)) || new Set(t).size !== t.length) && i("Invalid_request"), q({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let F = null, J = null, ne = !1, U = !1;
const E = /* @__PURE__ */ new Set(), ie = [], K = [];
let oe = 0;
function ae(e) {
  return E.add(e), Promise.prototype.then.call(
    e,
    () => E.delete(e),
    () => E.delete(e)
  ), e;
}
class Ne extends Promise {
  then(t, r) {
    return ae(super.then(t, r));
  }
}
function c(e) {
  if (!F) return Promise.reject(new S("Invalid_request"));
  const t = e(F).catch((r) => {
    throw typeof r == "string" && Ue.has(r) ? new S(r) : r;
  });
  return ae(t);
}
function We(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new S("Unsupported")) : ne ? e === void 0 ? Promise.resolve() : Promise.reject(new S("Unsupported")) : new Ne(
    (t, r) => ie.push({ callback: e, resolve: t, reject: r })
  );
}
function M(e, t) {
  const r = t.map((n) => {
    if (n instanceof Error) {
      const s = Object.getOwnPropertyDescriptor(n, "message");
      return s ? ((!("value" in s) || typeof s.value != "string") && i("Invalid_request"), s.value) : "Error";
    }
    return typeof n == "string" ? n : JSON.stringify(l(n));
  }).join(" ");
  oe += k(r), (oe > 8192 || K.length >= 32) && i("Resource_limit"), K.push({ level: e, text: r });
}
function me(e, ...t) {
  (typeof e != "string" || !e.length) && i("Invalid_request");
  const r = l({ query: e, inputs: t });
  return c(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function He(e) {
  const t = l(e);
  return (!t || typeof t.text != "string" || !t.text.length) && i("Invalid_request"), c((r) => r.querySimple(t));
}
const Pe = /* @__PURE__ */ new Map(), ke = /* @__PURE__ */ new Map();
function Fe(e) {
  return c(
    (t) => t.allocateCallback(
      (r, n) => Z(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && i("Invalid_request"), t.slot));
}
function Ye(e, t, r) {
  r.set(e, t);
  let n = ke.get(e);
  return n || (n = Fe((s) => {
    const o = Pe.get(e);
    if (o) return o(s);
  }), ke.set(e, n)), n;
}
function ce(e) {
  for (const [t, r] of e) Pe.set(t, r);
}
async function z(e, t, r, n) {
  if (t > 64 && i("Resource_limit"), e !== null && typeof e == "object" && ue.has(e))
    return await z(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await Ye(r.join("/"), e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return k(e) > 65536 && i("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || i("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && i("Resource_limit");
    const s = [];
    for (let o = 0; o < e.length; o++)
      s.push(await z(e[o], t + 1, [...r, String(o)], n));
    return s;
  }
  if (typeof e == "object") {
    const s = Object.getPrototypeOf(e);
    s !== Object.prototype && s !== null && i("Invalid_request");
    const o = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e))
      k(a) > 128 && i("Resource_limit"), o[a] = await z(
        e[a],
        t + 1,
        [...r, a],
        n
      );
    return o;
  }
  i("Invalid_request");
}
const se = /* @__PURE__ */ new Map();
let ee = !1;
function Ze() {
  if (ee || se.size === 0) return;
  ee = !0;
  const e = Promise.resolve().then(async () => {
    ee = !1;
    for (const [t, r] of se)
      try {
        const n = /* @__PURE__ */ new Map(), s = await z(await r(), 0, [t], n);
        await c((o) => o.setUiTree(t, s)), ce(n);
      } catch (n) {
        if (n instanceof S && n.code === "Invalid_request")
          return;
        M("error", [
          n instanceof Error ? n : String(n)
        ]);
      }
  });
  ae(e);
}
const ue = /* @__PURE__ */ new WeakSet();
function Le(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, Ze());
    }
  };
  return ue.add(r), r;
}
function te(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request"), k(e) > 64 && i("Resource_limit"), e;
}
function p(e, t, r) {
  for (const n of Object.keys(e))
    t.includes(n) || i("Invalid_request");
  typeof r != "string" && i("Invalid_request");
}
function d(e, t) {
  return Object.freeze({ type: e, ...t });
}
const b = q({
  text(e) {
    return typeof e == "string" ? d("text", { content: e }) : (p(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"], "text"), d("text", e));
  },
  button(e) {
    return p(e, ["label", "onPress", "variant", "icon", "children"], "button"), typeof e.onPress != "function" && i("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && i("Invalid_request"), d("button", e);
  },
  input(e) {
    return p(e, ["value", "placeholder", "onChange", "onSubmit"], "input"), typeof e.onChange != "function" && i("Invalid_request"), d("text-input", e);
  },
  checkbox(e) {
    return p(e, ["checked", "label", "onToggle"], "checkbox"), typeof e.onToggle != "function" && i("Invalid_request"), d("checkbox", e);
  },
  link(e) {
    return p(e, ["label", "url"], "link"), d("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? d("column", { children: e }) : (p(e, ["gap", "padding", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "shrink", "children"], "column"), d("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? d("row", { children: e }) : (p(e, ["gap", "padding", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "shrink", "children"], "row"), d("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return d("grid", { columns: 1, children: e });
    p(e, ["columns", "gap", "padding", "children"], "grid");
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && ue.has(r)) && i("Invalid_request"), d("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return p(e, ["diameter", "fill", "stroke", "strokeWidth"], "circle"), d("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return p(e, ["value", "label", "onChange"], "slider"), typeof e.onChange != "function" && i("Invalid_request"), d("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? d("overlay", { children: e }) : (p(e, ["alignment", "children"], "overlay"), d("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return p(e, ["alignment", "child"], "align"), d("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return p(e, ["child", "opacity", "onHover"], "hoverable"), typeof e.onHover != "function" && i("Invalid_request"), d("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && i("Invalid_request"), d("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
  },
  divider() {
    return d("divider", {});
  },
  spacer(e) {
    return d("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return d("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? d("canvas", { children: e }) : (p(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "onPointer", "onWheel", "onViewport", "onMeasure"], "canvas"), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean") && i("Invalid_request"), d("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return p(e, ["key", "x", "y", "measure", "child"], "positioned"), e.measure !== void 0 && typeof e.measure != "boolean" && i("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return p(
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
    return p(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"], "image"), d("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return p(e, ["kind", "url", "width", "height"], "media"), e.kind !== "audio" && e.kind !== "video" && i("Invalid_request"), d("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return p(e, ["tex", "display", "color", "fontSize"], "math"), d("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? d("rich-text", { runs: e }) : (p(e, ["runs"], "rich-text"), d("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return p(e, ["key", "group", "child"], "drop-target"), d("drop-target", e);
  },
  dragSource(e) {
    p(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"],
      "drag-source"
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && i("Invalid_request");
    return d("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return p(e, ["uuid", "editable"], "block"), d("block", e);
  }
});
function L(e, t, r) {
  if (!U) return Promise.reject(new S("Unsupported"));
  typeof r != "function" && i("Invalid_request");
  const n = l(t);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && i("Invalid_request"), e === "shortcut" && typeof n.binding != "string" && i("Invalid_request");
  const s = {
    kind: e,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (s.icon = n.icon), typeof n.text == "string" && n.text.length > 0 && n.text.length <= 8 && (s.text = n.text), n.flip === !0 && (s.flip = !0), typeof n.binding == "string" && (s.binding = n.binding), c(
    (o) => o.registerChrome(
      l(s),
      (a, u) => Z(a, async () => (await r(u), []))
    )
  );
}
function we(e) {
  const t = l(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t.kind, n = Object.keys(t);
  if (r === "page") {
    const s = t.title, o = t.uuid;
    if (typeof s == "string" && s.length > 0 && n.length === 2)
      return { kind: r, title: s };
    if (typeof o == "string" && n.length === 2) return { kind: r, uuid: o };
    i("Invalid_request");
  }
  if (r === "block") {
    const s = t.uuid;
    if (typeof s == "string" && n.length === 2) return { kind: r, uuid: s };
    i("Invalid_request");
  }
  if (r === "journal") {
    const s = t.date;
    if (typeof s == "string" && n.length === 2 && /^\d{4}-\d{2}-\d{2}$/.test(s))
      return { kind: r, date: s };
    i("Invalid_request");
  }
  i("Invalid_request");
}
const Ie = {
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, _e = {
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function T(e, t) {
  return typeof t != "function" && i("Invalid_request"), Ie[e].push(t), _e[e] ? Promise.resolve() : c(
    (r) => r.subscribeEvent(
      e,
      (n, s) => Z(n, async () => {
        const o = l(s);
        for (const a of Ie[e]) await a(o);
        return [];
      })
    )
  ).then(() => {
    _e[e] = !0;
  });
}
const Ve = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], Je = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function Ke(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return e;
  const t = Object.create(Object.getPrototypeOf(e));
  for (const r of Reflect.ownKeys(e)) {
    const n = Object.getOwnPropertyDescriptor(e, r);
    n && (typeof r == "string" && (r === "method" || r === "headers" || r === "body") && "value" in n && n.value === void 0 || Object.defineProperty(t, r, n));
  }
  return t;
}
function Ae(e) {
  const t = l(Ke(e));
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  for (const u of Object.keys(r))
    ["url", "method", "headers", "body"].includes(u) || i("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && i("Invalid_request"), k(r.url) > 2048 && i("Resource_limit");
  const s = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  Ve.includes(s) || i("Invalid_request");
  const o = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && i("Invalid_request");
    const u = Object.entries(r.headers);
    u.length > 32 && i("Resource_limit");
    const v = /* @__PURE__ */ new Set();
    for (const [m, I] of u) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(m) || k(m) > 64 || typeof I != "string" || /[\u0000-\u001f\u007f]/.test(I)) && i("Invalid_request"), k(I) > 2048 && i("Resource_limit");
      const D = m.toLowerCase();
      (Je.has(D) || v.has(D)) && i("Invalid_request"), v.add(D), o[m] = I;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && i("Invalid_request"), k(r.body) > 24 * 1024 && i("Resource_limit"));
  const a = { url: r.url, method: s, headers: o };
  return typeof r.body == "string" && (a.body = r.body), l(a);
}
function Ge(e) {
  const t = l(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && i("Invalid_request"), q({
    status: r.status,
    headers: je(r.headers),
    body: r.body
  });
}
const Y = /* @__PURE__ */ new Map();
let re = null;
function Qe(e) {
  if (e === void 0) return {};
  (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request");
  const t = e, r = {};
  for (const n of Object.keys(t)) {
    ["onResponse", "onChunk", "onDone", "onError"].includes(n) || i("Invalid_request");
    const s = t[n];
    typeof s != "function" && i("Invalid_request"), n === "onResponse" ? r.onResponse = s : n === "onChunk" ? r.onChunk = s : n === "onDone" ? r.onDone = s : r.onError = s;
  }
  return r;
}
async function Xe(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = Y.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: je(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (Y.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (Y.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function et() {
  return re || (re = T(
    "network",
    (e) => Xe(e)
  )), re;
}
async function qe(e, t, r) {
  typeof r != "function" && i("Invalid_request");
  const n = l(t), s = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((m) => !s.includes(m)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && i("Invalid_request"), (k(n.key) > 64 || k(n.title) > 128) && i("Resource_limit");
  const o = n.key, a = { key: o, title: n.title, kind: e };
  typeof n.width == "number" && (a.width = n.width), typeof n.height == "number" && (a.height = n.height), typeof n.chrome == "string" && (a.chrome = n.chrome), await c((m) => m.registerSurface(a)), se.set(o, r);
  const u = /* @__PURE__ */ new Map(), v = await z(await r(), 0, [o], u);
  await c((m) => m.setUiTree(o, v)), ce(u);
}
const y = q({
  ready: We,
  get baseInfo() {
    return J || i("Invalid_request"), J;
  },
  Editor: q({
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return T("macro-render", e);
    },
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(e) {
      (e === null || typeof e != "object") && i("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await c((r) => r.setBulletThreading(t));
    },
    insertBatchBlock(e, t, r = {}) {
      const n = h(e), s = Me(t), o = Re(r);
      return c((a) => a.insertBatchBlock(n, s, o));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = h(e), s = C(t), o = ve(r);
      return c(
        (a) => a.insertPageBlock(n, s, "prepend", o)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = h(e), s = C(t), o = ve(r);
      return c(
        (a) => a.insertPageBlock(n, s, "append", o)
      );
    },
    patchBlockProperties(e, t) {
      const r = h(e), n = H(t, !0);
      return c((s) => s.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = h(e), n = H(t);
      return c((s) => s.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = h(e), s = C(t), o = l(r);
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      const { properties: a = {}, ...u } = o, v = H(a), m = X(u);
      return c(
        (I) => I.createBlockWithProperties(n, s, m, v)
      );
    },
    getCurrentPageBlocksTree() {
      return c((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return c((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = h(e), n = $e(t);
      return c((s) => s.getBlockProperty(r, n));
    },
    getPageProperties(e) {
      const t = h(e);
      return c((r) => r.getPageProperties(t));
    },
    getTodayPage() {
      return c((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && i("Unsupported"), c((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = h(e);
      return c((r) => r.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = h(e);
      return c((r) => r.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = h(e);
      return c((r) => r.removeBlock(t));
    },
    moveBlock(e, t, r = {}) {
      const n = h(e), s = h(t), o = l(r);
      return (!o || typeof o != "object" || Array.isArray(o) || Object.entries(o).some(
        ([a, u]) => !["before", "children"].includes(a) || typeof u != "boolean"
      ) || o.before && o.children) && i("Invalid_request"), c((a) => a.moveBlock(n, s, o));
    },
    createPage(e, t, r = {}) {
      const n = C(e), s = l(r);
      if (n.trim() || i("Invalid_request"), t !== void 0) {
        const o = l(t);
        (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request"), Object.keys(o).length && i("Unsupported");
      }
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      for (const [o, a] of Object.entries(s))
        o === "customUUID" ? (typeof a != "string" && i("Invalid_request"), X({ customUUID: a })) : o === "redirect" ? a !== !1 && i("Unsupported") : ["journal", "class", "schema"].includes(o) ? i("Unsupported") : i("Invalid_request");
      return c((o) => o.createPage(n, s));
    },
    renamePage(e, t) {
      const r = h(e), n = C(t);
      return n.trim() || i("Invalid_request"), c((s) => s.renamePage(r, n));
    },
    deletePage(e) {
      const t = h(e);
      return c((r) => r.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = h(e);
      return c((r) => r.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = h(e);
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
      const r = be(t), n = h(e);
      return c(
        (s) => r ? s.getBlockTree(n) : s.getBlock(n)
      );
    },
    getPage(e, t) {
      be(t) && i("Unsupported");
      const r = h(e);
      return c((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = h(e);
      return c((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = h(e), s = C(t), o = X(r);
      return c((a) => a.insertBlock(n, s, o));
    },
    updateBlock(e, t, r = {}) {
      const n = h(e), s = C(t), o = l(r);
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      for (const u of Object.keys(o))
        u === "schema" && i("Unsupported"), u !== "properties" && i("Invalid_request");
      const a = "properties" in o ? o.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request"), Object.keys(a).length > 32 && i("Resource_limit");
      for (const [u, v] of Object.entries(a))
        V(u), v !== null && !["string", "number", "boolean"].includes(typeof v) && i("Unsupported");
      return c(
        (u) => u.updateBlock(
          n,
          s,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const s = h(e), o = V(t), a = l(r);
      return a === null && i("Invalid_request"), typeof a != "string" && typeof a != "number" && typeof a != "boolean" && i("Unsupported"), Ee(n, ["reset", "entityId"], !0), c((u) => u.upsertBlockProperty(s, o, a));
    },
    removeBlockProperty(e, t) {
      const r = h(e), n = V(t);
      return c((s) => s.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = h(e);
      return c((r) => r.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return L("block-context-menu", e, t);
    }
  }),
  DB: q({
    q: me,
    datascriptQuery: me,
    querySimple: He
  }),
  state: Le,
  ui: b,
  useSettingsSchema(e) {
    if (!U) return Promise.reject(new S("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && i("Invalid_request");
    const t = e.map((r) => {
      const n = l(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && i("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && i("Invalid_request"), n;
    });
    return c((r) => r.useSettingsSchema(t));
  },
  Settings: q({
    async all() {
      const e = await c((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request"), e;
    },
    async get(e) {
      const t = await c((n) => n.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
      const r = t;
      return Object.prototype.hasOwnProperty.call(r, e) ? r[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request");
      const r = l(t);
      return typeof r != "boolean" && typeof r != "number" && typeof r != "string" && i("Unsupported"), c((n) => n.updateSetting(e, r));
    }
  }),
  Network: q({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = Ae(e);
      return Ge(await c((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = Ae(e), n = Qe(t);
      await et();
      const s = l(await c((a) => a.networkFetchStream(r)));
      (!s || typeof s != "object" || Array.isArray(s) || typeof s.streamId != "number" || !Number.isInteger(
        s.streamId
      )) && i("Invalid_request");
      const o = s.streamId;
      return Y.set(o, n), q({
        streamId: o,
        async cancel() {
          Y.delete(o), await c((a) => a.networkCancelStream(o));
        }
      });
    }
  }),
  UI: q({
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(e) {
      typeof e != "string" && i("Invalid_request"), await c((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, r) {
      const n = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(n)) && i("Invalid_request");
      const s = await c((a) => a.showToast(e, n)), o = l(s);
      return typeof o.key == "string" ? o.key : "";
    },
    registerPanel(e) {
      if (!U) return Promise.reject(new S("Unsupported"));
      const t = l(e);
      (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 2 || typeof t.key != "string" || typeof t.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t.key) || !t.title.length) && i("Invalid_request"), (k(t.key) > 64 || k(t.title) > 128) && i("Resource_limit");
      const r = { key: t.key, title: t.title };
      return c((n) => n.registerSurface(r));
    },
    async setTree(e, t) {
      const r = te(e), n = /* @__PURE__ */ new Map(), s = await z(t, 0, [r], n);
      await c((o) => o.setUiTree(r, s)), ce(n);
    },
    async panel(e, t) {
      return qe("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return qe("popup", e, t);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(e, t) {
      (typeof e != "string" || typeof t != "boolean") && i("Invalid_request"), await c((r) => r.setSurfaceVisible(e, t));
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
      await c((r) => r.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const r = te(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await c((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = te(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await c((n) => n.exportSurfaceSvg(r, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return T("key", e);
    }
  }),
  App: q({
    navigate(e) {
      return c((t) => t.navigate(we(e)));
    },
    openInSidebar(e) {
      return c((t) => t.openInSidebar(we(e)));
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
      return L("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return L("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return L("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return T("settings", e);
    },
    onThemeModeChanged(e) {
      return T("theme", e);
    },
    onGraphChanged(e) {
      return T("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return T("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = l(await c((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request"), e;
    }
  }),
  Commands: q({
    registerEditorCommand(e, t) {
      if (!U) return Promise.reject(new S("Unsupported"));
      typeof t != "function" && i("Invalid_request");
      const r = l(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((s) => {
        const o = s.codePointAt(0);
        return o < 32 || o >= 127 && o <= 159;
      })) && i("Invalid_request"), (k(r.key) > 64 || k(r.label) > 128) && i("Resource_limit");
      const n = { key: r.key, label: r.label };
      return c(
        (s) => s.registerEditorCommand(
          n,
          (o) => Z(o, async () => {
            const a = await t();
            return l(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: y });
Object.defineProperty(globalThis, "console", {
  value: q({
    log: (...e) => M("info", e),
    info: (...e) => M("info", e),
    warn: (...e) => M("warn", e),
    error: (...e) => M("error", e),
    debug: (...e) => M("debug", e)
  })
});
async function Se() {
  for (; ; ) {
    for (; E.size; ) await Promise.allSettled([...E]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), E.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function Z(e, t) {
  F && i("Invalid_request"), F = e;
  try {
    const r = await t();
    return await Se(), r;
  } finally {
    try {
      for (; K.length; ) {
        const r = K.shift();
        await c((n) => n.log(r.level, r.text));
      }
      oe = 0;
    } finally {
      F = null;
    }
  }
}
async function ot(e) {
  if (U && i("Invalid_request"), ne) return [];
  U = !0;
  try {
    return await Z(e, async () => {
      J = ze(await c((r) => r.getPluginInfo())), ne = !0;
      const t = [];
      for (const r of ie.splice(0))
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
      return await Promise.all(t), await Se(), [];
    });
  } catch (t) {
    for (const r of ie.splice(0))
      r.reject(t);
    throw t;
  } finally {
    U = !1;
  }
}
const tt = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
function rt(e) {
  const t = new Date(e.getFullYear(), 0, 1);
  return Math.floor((e.getTime() - t.getTime()) / 864e5 / 7) + 1;
}
function nt(e) {
  const t = new Date(Date.UTC(e.getFullYear(), e.getMonth(), e.getDate())), r = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - r);
  const n = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t.getTime() - n.getTime()) / 864e5 + 1) / 7);
}
y.ready(async () => {
  await y.useSettingsSchema([
    {
      key: "firstDayOfWeek",
      type: "enum",
      title: "The first day of week",
      description: "Day number for the first day of the week (1 = Sunday, 7 = Saturday)",
      default: "1",
      choices: ["1", "2", "3", "4", "5", "6", "7"]
    },
    {
      key: "showWeekNumbers",
      type: "boolean",
      title: "",
      description: "Show week numbers in calendar",
      default: !1
    },
    {
      key: "showIsoWeeknumbers",
      type: "boolean",
      title: "",
      description: "Show week number in ISO format",
      default: !1
    },
    {
      key: "hotkeyPrevDay",
      type: "string",
      title: "Hotkey to go to previous day journal",
      description: "Navigate to the previous journal day (e.g. mod+shift+left); reload needed",
      default: "mod+shift+left"
    },
    {
      key: "hotkeyNextDay",
      type: "string",
      title: "Hotkey to go to next day journal",
      description: "Navigate to the next journal day (e.g. mod+shift+right); reload needed",
      default: "mod+shift+right"
    },
    {
      key: "keepOpenOnSelect",
      type: "boolean",
      title: "",
      description: "Keep the calendar open after selecting a date",
      default: !1
    },
    {
      key: "showTodayBtn",
      type: "boolean",
      title: "Show today button",
      description: "Toolbar button jumping to today’s journal",
      default: !0
    }
  ]);
  const e = /* @__PURE__ */ new Date(), t = y.state(e.getFullYear()), r = y.state(e.getMonth() + 1), n = y.state({}), s = y.state(!1), o = y.state({}), a = y.state(!1);
  async function u() {
    o.value = await y.Settings.all();
  }
  async function v() {
    s.value = !0;
    const g = t.value * 100 + r.value;
    try {
      const f = await y.DB.q(
        `[:find ?d :where [?p :block/journal-day ?d] [(>= ?d ${g}01)] [(<= ?d ${g}31)]]`
      ), _ = {};
      if (Array.isArray(f))
        for (const j of f) {
          const A = Array.isArray(j) ? j[0] : j;
          typeof A == "number" && (_[String(A)] = !0);
        }
      n.value = _;
    } catch {
      n.value = {};
    }
    s.value = !1;
  }
  function m(g) {
    let f = r.value + g, _ = t.value;
    f < 1 ? (f = 12, _ -= 1) : f > 12 && (f = 1, _ += 1), r.value = f, t.value = _, v();
  }
  function I(g) {
    const f = r.value < 10 ? `0${r.value}` : `${r.value}`, _ = g < 10 ? `0${g}` : `${g}`;
    y.App.navigate({
      kind: "journal",
      date: `${t.value}-${f}-${_}`
    }), o.value.keepOpenOnSelect !== !0 && y.UI.setPopupVisible("main", !1);
  }
  const D = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December"
  ], x = "#ff7f2a";
  await y.UI.popup({ key: "main", title: "Calendar" }, () => {
    const g = (parseInt(String(o.value.firstDayOfWeek ?? "1"), 10) - 1) % 7, f = o.value.showWeekNumbers === !0 || o.value.showIsoWeeknumbers === !0, _ = o.value.showIsoWeeknumbers === !0, j = [];
    for (let w = 0; w < 7; w++) j.push(tt[(g + w) % 7]);
    const A = new Date(t.value, r.value, 0).getDate(), G = (new Date(t.value, r.value - 1, 1).getDay() - g + 7) % 7, B = /* @__PURE__ */ new Date(), W = B.getFullYear() === t.value && B.getMonth() + 1 === r.value, Oe = f ? 8 : 7, R = [];
    f && R.push(b.text({ content: "", size: 10 }));
    for (const w of j)
      R.push(b.text({ content: w[0], size: 10, color: "#9ca3af", align: "center" }));
    const Q = [];
    let O = [];
    for (let w = 0; w < G; w++) O.push(0);
    for (let w = 1; w <= A; w++)
      O.push(w), O.length === 7 && (Q.push(O), O = []);
    if (O.length > 0) {
      for (; O.length < 7; ) O.push(0);
      Q.push(O);
    }
    for (const w of Q) {
      const De = w.find((P) => P > 0) ?? 1, he = new Date(t.value, r.value - 1, Math.max(De, 1));
      f && R.push(
        b.text({ content: String(_ ? nt(he) : rt(he)), size: 10, color: "#9ca3af", align: "center" })
      );
      for (const P of w) {
        if (P === 0) {
          R.push(b.spacer(28));
          continue;
        }
        const xe = `${t.value}${r.value < 10 ? "0" : ""}${r.value}${P < 10 ? "0" : ""}${P}`, Ce = n.value[xe] === !0, Be = W && B.getDate() === P, Te = P;
        R.push(
          b.button({
            label: `day ${P}`,
            variant: "ghost",
            onPress: () => I(Te),
            children: [
              b.column({ cross: "center", gap: 0, width: 28, height: 28 }, [
                /* v-calendar day content is a 28×28px, line-height 28,
                   fully rounded hit target. The declarative vocabulary has
                   no min-height, so the inner content supplies the exact
                   28px metrics and the button contributes the surrounding
                   cell slack. */
                Be ? b.row({ width: 28, height: 28, cornerRadius: 14, background: x }, [
                  b.text({ content: String(P), size: 14, lineHeight: 28, color: "#ffffff", weight: 500, align: "center" })
                ]) : b.text({ content: String(P), size: 14, lineHeight: 28, weight: 500, align: "center" }),
                Ce ? b.text({ content: "•", size: 12, color: x, align: "center" }) : b.text({ content: "", size: 12 })
              ])
            ]
          })
        );
      }
    }
    return b.column({ gap: 4, padding: 6, width: 250 }, [
      /* v-calendar's header is height 30 with margin-top 10. There is no
         margin property, so the spacer contributes the top separation. */
      b.spacer(10),
      b.row({ cross: "center", gap: 4, height: 30 }, [
        b.button({
          label: "previous month",
          icon: "chevron-left",
          variant: "ghost",
          onPress: () => m(-1)
        }),
        b.spacer({ fraction: 1 }),
        b.text({ content: `${D[r.value - 1]} ${t.value}`, weight: 600, align: "center" }),
        b.spacer({ fraction: 1 }),
        b.button({
          label: "next month",
          icon: "chevron-right",
          variant: "ghost",
          onPress: () => m(1)
        })
      ]),
      b.grid({ columns: Oe, gap: 2 }, R)
    ]);
  }), await u(), await v(), await y.App.onGraphChanged(() => {
    v();
  }), await y.App.onSettingsChanged(() => {
    u();
  }), await y.App.onThemeModeChanged((g) => {
    a.value = g.mode === "dark";
  });
  try {
    const g = await y.App.getHostInfo();
    a.value = g.themeMode === "dark";
  } catch {
  }
  function $(g) {
    const f = /* @__PURE__ */ new Date();
    f.setDate(f.getDate() + g);
    const _ = f.getMonth() + 1 < 10 ? `0${f.getMonth() + 1}` : `${f.getMonth() + 1}`, j = f.getDate() < 10 ? `0${f.getDate()}` : `${f.getDate()}`;
    return `${f.getFullYear()}-${_}-${j}`;
  }
  function N() {
    const g = /* @__PURE__ */ new Date();
    t.value = g.getFullYear(), r.value = g.getMonth() + 1, v(), y.App.navigate({ kind: "journal", date: $(0) });
  }
  await y.App.registerToolbarItem(
    { key: "open-calendar", label: "Open calendar", icon: "calendar-event" },
    () => {
      const g = /* @__PURE__ */ new Date();
      t.value = g.getFullYear(), r.value = g.getMonth() + 1, v();
    }
  ), (await y.Settings.all()).showTodayBtn !== !1 && await y.App.registerToolbarItem(
    { key: "goto-today", label: "Today's journal", icon: "edit-circle" },
    () => {
      N();
    }
  );
  async function le(g) {
    let f = /* @__PURE__ */ new Date();
    try {
      const B = await y.Editor.getCurrentPage();
      if (B && typeof B.journalDay == "number") {
        const W = String(B.journalDay);
        f = new Date(
          parseInt(W.slice(0, 4), 10),
          parseInt(W.slice(4, 6), 10) - 1,
          parseInt(W.slice(6, 8), 10)
        );
      }
    } catch {
    }
    const _ = f.getMonth() + 1 < 10 ? `0${f.getMonth() + 1}` : `${f.getMonth() + 1}`, j = f.getDate() < 10 ? `0${f.getDate()}` : `${f.getDate()}`, A = /* @__PURE__ */ new Date(`${f.getFullYear()}-${_}-${j}T00:00:00`);
    A.setDate(A.getDate() + g);
    const ge = A.getMonth() + 1 < 10 ? `0${A.getMonth() + 1}` : `${A.getMonth() + 1}`, G = A.getDate() < 10 ? `0${A.getDate()}` : `${A.getDate()}`;
    y.App.navigate({ kind: "journal", date: `${A.getFullYear()}-${ge}-${G}` });
  }
  const fe = await y.Settings.all(), de = String(fe.hotkeyPrevDay ?? "mod+shift+left"), ye = String(fe.hotkeyNextDay ?? "mod+shift+right");
  de && await y.App.registerShortcut(
    { key: "prev-journal", label: "Go to previous day journal", binding: de },
    () => {
      le(-1);
    }
  ), ye && await y.App.registerShortcut(
    { key: "next-journal", label: "Go to next day journal", binding: ye },
    () => {
      le(1);
    }
  ), await y.Commands.registerEditorCommand(
    { key: "calendar-refresh", label: "Calendar: refresh" },
    () => (v(), [])
  );
});
export {
  ot as run
};
