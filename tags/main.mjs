const te = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class P extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const he = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function i(e) {
  throw new P(e);
}
function _(e) {
  let t = 0;
  for (const r of e) {
    const n = r.codePointAt(0);
    n >= 55296 && n <= 57343 && i("Invalid_request"), t += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return t;
}
function u(e) {
  let t = 0, r = 0;
  const n = /* @__PURE__ */ new Set();
  function s(a) {
    const l = _(a);
    return r += l, (l > 32768 || r > 65536) && i("Resource_limit"), a;
  }
  function o(a, l) {
    if ((++t > 4096 || l > 16 || (r += 16) > 65536) && i("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return s(a);
    if (typeof a == "number")
      return Number.isFinite(a) || i("Invalid_request"), a;
    (typeof a != "object" || n.has(a)) && i("Invalid_request");
    const q = Array.isArray(a), k = Object.getPrototypeOf(a);
    (q ? k !== Array.prototype : k !== Object.prototype && k !== null) && i("Invalid_request"), n.add(a);
    try {
      const I = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(I).some((S) => typeof S != "string") && i("Invalid_request"), q)
        return a.length > 4096 && i("Resource_limit"), Object.keys(I).length !== a.length + 1 && i("Invalid_request"), Array.from({ length: a.length }, (S, p) => {
          const f = I[String(p)];
          return (!f || !("value" in f)) && i("Invalid_request"), o(f.value, l + 1);
        });
      const j = /* @__PURE__ */ Object.create(null);
      for (const S of Object.keys(I)) {
        const p = I[S];
        "value" in p || i("Invalid_request"), j[s(S)] = o(p.value, l + 1);
      }
      return j;
    } finally {
      n.delete(a);
    }
  }
  return o(e, 0);
}
function g(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && i("Invalid_request"), e;
  if (typeof e == "string")
    return u(e), e.length || i("Invalid_request"), e;
  const t = u(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && i("Invalid_request"), { uuid: t.uuid };
}
function re(e) {
  if (e === void 0) return !1;
  const t = u(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && i("Invalid_request"), t.includeChildren === !0;
}
function be(e) {
  typeof e != "string" && i("Invalid_request"), u(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || i("Invalid_request"), t;
}
function A(e) {
  return new Proxy(Object.freeze(e), {
    get(t, r, n) {
      if (r !== "then")
        return typeof r == "string" && !Object.prototype.hasOwnProperty.call(t, r) && i("Unsupported"), Reflect.get(t, r, n);
    }
  });
}
function de(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function L(e) {
  const t = u(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema", "autoOrderedList"].includes(r) && i("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && i("Invalid_request") : (!["before", "sibling", "start", "end"].includes(r) || typeof n != "boolean") && i("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && i("Invalid_request"), t;
}
function R(e, t = !1) {
  const r = u(e);
  (!r || typeof r != "object" || Array.isArray(r)) && i("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && i("Resource_limit");
  for (const [s, o] of n)
    H(s), o === null ? t || i("Invalid_request") : typeof o != "string" && typeof o != "number" && typeof o != "boolean" && i("Unsupported");
  return Object.fromEntries(n);
}
function ve(e) {
  const t = u(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && i("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && i("Invalid_request"), r === "keepUUID" && n && i("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function me(e) {
  const t = u(e);
  let r = 0, n = 0;
  const s = (o) => {
    ++r > 32 && i("Resource_limit"), (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
    for (const l of Object.keys(o))
      (l === "uuid" || l === "customUUID") && i("Unsupported"), ["content", "properties", "children"].includes(l) || i("Invalid_request");
    typeof o.content != "string" && i("Invalid_request");
    const a = R(
      "properties" in o ? o.properties : {}
    );
    return n += Object.keys(a).length, n > 32 && i("Resource_limit"), "children" in o && !Array.isArray(o.children) && i("Invalid_request"), {
      content: O(o.content),
      properties: a,
      children: Array.isArray(o.children) ? o.children.map(s) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(s);
}
function ne(e) {
  const t = u(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && i("Invalid_request"), R("properties" in t ? t.properties : {});
}
function H(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && i("Invalid_request"), _(e) > 64 && i("Resource_limit"), e;
}
function O(e) {
  return typeof e != "string" && i("Invalid_request"), u(e);
}
function ke(e, t, r = !1) {
  if (e === void 0) return;
  const n = u(e);
  (!n || typeof n != "object" || Array.isArray(n)) && i("Invalid_request");
  for (const [s, o] of Object.entries(n))
    t.includes(s) || i("Invalid_request"), r && typeof o != "boolean" && i("Invalid_request"), (!r || o !== !1) && i("Unsupported");
}
function we(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || i("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > te.length || t.some((r) => !te.includes(r)) || new Set(t).size !== t.length) && i("Invalid_request"), A({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let z = null, M = null, K = !1, B = !1;
const U = /* @__PURE__ */ new Set(), G = [], W = [];
let Q = 0;
function X(e) {
  return U.add(e), Promise.prototype.then.call(
    e,
    () => U.delete(e),
    () => U.delete(e)
  ), e;
}
class _e extends Promise {
  then(t, r) {
    return X(super.then(t, r));
  }
}
function c(e) {
  if (!z) return Promise.reject(new P("Invalid_request"));
  const t = e(z).catch((r) => {
    throw typeof r == "string" && he.has(r) ? new P(r) : r;
  });
  return X(t);
}
function Ie(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new P("Unsupported")) : K ? e === void 0 ? Promise.resolve() : Promise.reject(new P("Unsupported")) : new _e(
    (t, r) => G.push({ callback: e, resolve: t, reject: r })
  );
}
function C(e, t) {
  const r = t.map((n) => {
    if (n instanceof Error) {
      const s = Object.getOwnPropertyDescriptor(n, "message");
      return s ? ((!("value" in s) || typeof s.value != "string") && i("Invalid_request"), s.value) : "Error";
    }
    return typeof n == "string" ? n : JSON.stringify(u(n));
  }).join(" ");
  Q += _(r), (Q > 8192 || W.length >= 32) && i("Resource_limit"), W.push({ level: e, text: r });
}
function ie(e, ...t) {
  (typeof e != "string" || !e.length) && i("Invalid_request");
  const r = u({ query: e, inputs: t });
  return c(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function qe(e) {
  const t = u(e);
  return (!t || typeof t.text != "string" || !t.text.length) && i("Invalid_request"), c((r) => r.querySimple(t));
}
const ye = /* @__PURE__ */ new Map(), oe = /* @__PURE__ */ new Map();
function Ae(e) {
  return c(
    (t) => t.allocateCallback(
      (r, n) => D(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && i("Invalid_request"), t.slot));
}
function je(e, t, r) {
  r.set(e, t);
  let n = oe.get(e);
  return n || (n = Ae((s) => {
    const o = ye.get(e);
    if (o) return o(s);
  }), oe.set(e, n)), n;
}
function Y(e) {
  for (const [t, r] of e) ye.set(t, r);
}
async function T(e, t, r, n) {
  if (t > 64 && i("Resource_limit"), e !== null && typeof e == "object" && ee.has(e))
    return T(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await je(r.join("/"), e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return _(e) > 65536 && i("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || i("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && i("Resource_limit");
    const s = [];
    for (let o = 0; o < e.length; o++)
      s.push(await T(e[o], t + 1, [...r, String(o)], n));
    return s;
  }
  if (typeof e == "object") {
    const s = Object.getPrototypeOf(e);
    s !== Object.prototype && s !== null && i("Invalid_request");
    const o = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e))
      _(a) > 128 && i("Resource_limit"), o[a] = await T(
        e[a],
        t + 1,
        [...r, a],
        n
      );
    return o;
  }
  i("Invalid_request");
}
const J = /* @__PURE__ */ new Map();
let Z = !1;
function Pe() {
  if (Z || J.size === 0) return;
  Z = !0;
  const e = Promise.resolve().then(async () => {
    Z = !1;
    for (const [t, r] of J)
      try {
        const n = /* @__PURE__ */ new Map(), s = await T(await r(), 0, [t], n);
        await c((o) => o.setUiTree(t, s)), Y(n);
      } catch (n) {
        if (n instanceof P && n.code === "Invalid_request")
          return;
        C("error", [
          n instanceof Error ? n : String(n)
        ]);
      }
  });
  X(e);
}
const ee = /* @__PURE__ */ new WeakSet();
function Oe(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, Pe());
    }
  };
  return ee.add(r), r;
}
function F(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request"), _(e) > 64 && i("Resource_limit"), e;
}
function m(e, t, r) {
  for (const n of Object.keys(e))
    t.includes(n) || i("Invalid_request");
  typeof r != "string" && i("Invalid_request");
}
function y(e, t) {
  return Object.freeze({ type: e, ...t });
}
const b = A({
  text(e) {
    return typeof e == "string" ? y("text", { content: e }) : (m(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"], "text"), y("text", e));
  },
  button(e) {
    return m(e, ["label", "onPress", "variant", "icon", "children"], "button"), typeof e.onPress != "function" && i("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && i("Invalid_request"), y("button", e);
  },
  input(e) {
    return m(e, ["value", "placeholder", "onChange", "onSubmit"], "input"), typeof e.onChange != "function" && i("Invalid_request"), y("text-input", e);
  },
  checkbox(e) {
    return m(e, ["checked", "label", "onToggle"], "checkbox"), typeof e.onToggle != "function" && i("Invalid_request"), y("checkbox", e);
  },
  link(e) {
    return m(e, ["label", "url"], "link"), y("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? y("column", { children: e }) : (m(e, ["gap", "padding", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "shrink", "children"], "column"), y("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? y("row", { children: e }) : (m(e, ["gap", "padding", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "shrink", "children"], "row"), y("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return y("grid", { columns: 1, children: e });
    m(e, ["columns", "gap", "padding", "children"], "grid");
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && ee.has(r)) && i("Invalid_request"), y("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return m(e, ["diameter", "fill", "stroke", "strokeWidth"], "circle"), y("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return m(e, ["value", "label", "onChange"], "slider"), typeof e.onChange != "function" && i("Invalid_request"), y("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? y("overlay", { children: e }) : (m(e, ["alignment", "children"], "overlay"), y("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return m(e, ["alignment", "child"], "align"), y("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return m(e, ["child", "opacity", "onHover"], "hoverable"), typeof e.onHover != "function" && i("Invalid_request"), y("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && i("Invalid_request"), y("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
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
    return Array.isArray(e) ? y("canvas", { children: e }) : (m(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "onPointer", "onWheel", "onViewport", "onMeasure"], "canvas"), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean") && i("Invalid_request"), y("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return m(e, ["key", "x", "y", "measure", "child"], "positioned"), e.measure !== void 0 && typeof e.measure != "boolean" && i("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return m(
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
    return m(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"], "image"), y("image", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return m(e, ["tex", "display", "color", "fontSize"], "math"), y("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? y("rich-text", { runs: e }) : (m(e, ["runs"], "rich-text"), y("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return m(e, ["key", "group", "child"], "drop-target"), y("drop-target", e);
  },
  dragSource(e) {
    m(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"],
      "drag-source"
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && i("Invalid_request");
    return y("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return m(e, ["uuid", "editable"], "block"), y("block", e);
  }
});
function N(e, t, r) {
  if (!B) return Promise.reject(new P("Unsupported"));
  typeof r != "function" && i("Invalid_request");
  const n = u(t);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && i("Invalid_request"), e === "shortcut" && typeof n.binding != "string" && i("Invalid_request");
  const s = {
    kind: e,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (s.icon = n.icon), typeof n.text == "string" && n.text.length > 0 && n.text.length <= 8 && (s.text = n.text), n.flip === !0 && (s.flip = !0), typeof n.binding == "string" && (s.binding = n.binding), c(
    (o) => o.registerChrome(
      u(s),
      (a, l) => D(a, async () => (await r(l), []))
    )
  );
}
function se(e) {
  const t = u(e);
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
const ae = {
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, ce = {
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function x(e, t) {
  return typeof t != "function" && i("Invalid_request"), ae[e].push(t), ce[e] ? Promise.resolve() : c(
    (r) => r.subscribeEvent(
      e,
      (n, s) => D(n, async () => {
        const o = u(s);
        for (const a of ae[e]) await a(o);
        return [];
      })
    )
  ).then(() => {
    ce[e] = !0;
  });
}
const Se = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], xe = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function Be(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return e;
  const t = Object.create(Object.getPrototypeOf(e));
  for (const r of Reflect.ownKeys(e)) {
    const n = Object.getOwnPropertyDescriptor(e, r);
    n && (typeof r == "string" && (r === "method" || r === "headers" || r === "body") && "value" in n && n.value === void 0 || Object.defineProperty(t, r, n));
  }
  return t;
}
function ue(e) {
  const t = u(Be(e));
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  for (const l of Object.keys(r))
    ["url", "method", "headers", "body"].includes(l) || i("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && i("Invalid_request"), _(r.url) > 2048 && i("Resource_limit");
  const s = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  Se.includes(s) || i("Invalid_request");
  const o = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && i("Invalid_request");
    const l = Object.entries(r.headers);
    l.length > 32 && i("Resource_limit");
    const q = /* @__PURE__ */ new Set();
    for (const [k, I] of l) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(k) || _(k) > 64 || typeof I != "string" || /[\u0000-\u001f\u007f]/.test(I)) && i("Invalid_request"), _(I) > 2048 && i("Resource_limit");
      const j = k.toLowerCase();
      (xe.has(j) || q.has(j)) && i("Invalid_request"), q.add(j), o[k] = I;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && i("Invalid_request"), _(r.body) > 24 * 1024 && i("Resource_limit"));
  const a = { url: r.url, method: s, headers: o };
  return typeof r.body == "string" && (a.body = r.body), u(a);
}
function Ce(e) {
  const t = u(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && i("Invalid_request"), A({
    status: r.status,
    headers: de(r.headers),
    body: r.body
  });
}
const E = /* @__PURE__ */ new Map();
let V = null;
function Ue(e) {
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
async function Te(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = E.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: de(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (E.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (E.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function Re() {
  return V || (V = x(
    "network",
    (e) => Te(e)
  )), V;
}
async function le(e, t, r) {
  typeof r != "function" && i("Invalid_request");
  const n = u(t), s = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((k) => !s.includes(k)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && i("Invalid_request"), (_(n.key) > 64 || _(n.title) > 128) && i("Resource_limit");
  const o = n.key, a = { key: o, title: n.title, kind: e };
  typeof n.width == "number" && (a.width = n.width), typeof n.height == "number" && (a.height = n.height), typeof n.chrome == "string" && (a.chrome = n.chrome), await c((k) => k.registerSurface(a)), J.set(o, r);
  const l = /* @__PURE__ */ new Map(), q = await T(await r(), 0, [o], l);
  await c((k) => k.setUiTree(o, q)), Y(l);
}
const w = A({
  ready: Ie,
  get baseInfo() {
    return M || i("Invalid_request"), M;
  },
  Editor: A({
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return x("macro-render", e);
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
      const n = g(e), s = me(t), o = ve(r);
      return c((a) => a.insertBatchBlock(n, s, o));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = g(e), s = O(t), o = ne(r);
      return c(
        (a) => a.insertPageBlock(n, s, "prepend", o)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = g(e), s = O(t), o = ne(r);
      return c(
        (a) => a.insertPageBlock(n, s, "append", o)
      );
    },
    patchBlockProperties(e, t) {
      const r = g(e), n = R(t, !0);
      return c((s) => s.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = g(e), n = R(t);
      return c((s) => s.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = g(e), s = O(t), o = u(r);
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      const { properties: a = {}, ...l } = o, q = R(a), k = L(l);
      return c(
        (I) => I.createBlockWithProperties(n, s, k, q)
      );
    },
    getCurrentPageBlocksTree() {
      return c((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return c((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = g(e), n = be(t);
      return c((s) => s.getBlockProperty(r, n));
    },
    getPageProperties(e) {
      const t = g(e);
      return c((r) => r.getPageProperties(t));
    },
    getTodayPage() {
      return c((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && i("Unsupported"), c((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = g(e);
      return c((r) => r.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = g(e);
      return c((r) => r.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = g(e);
      return c((r) => r.removeBlock(t));
    },
    moveBlock(e, t, r = {}) {
      const n = g(e), s = g(t), o = u(r);
      return (!o || typeof o != "object" || Array.isArray(o) || Object.entries(o).some(
        ([a, l]) => !["before", "children"].includes(a) || typeof l != "boolean"
      ) || o.before && o.children) && i("Invalid_request"), c((a) => a.moveBlock(n, s, o));
    },
    createPage(e, t, r = {}) {
      const n = O(e), s = u(r);
      if (n.trim() || i("Invalid_request"), t !== void 0) {
        const o = u(t);
        (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request"), Object.keys(o).length && i("Unsupported");
      }
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      for (const [o, a] of Object.entries(s))
        o === "customUUID" ? (typeof a != "string" && i("Invalid_request"), L({ customUUID: a })) : o === "redirect" ? a !== !1 && i("Unsupported") : ["journal", "class", "schema"].includes(o) ? i("Unsupported") : i("Invalid_request");
      return c((o) => o.createPage(n, s));
    },
    renamePage(e, t) {
      const r = g(e), n = O(t);
      return n.trim() || i("Invalid_request"), c((s) => s.renamePage(r, n));
    },
    deletePage(e) {
      const t = g(e);
      return c((r) => r.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = g(e);
      return c((r) => r.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = g(e);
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
      const r = re(t), n = g(e);
      return c(
        (s) => r ? s.getBlockTree(n) : s.getBlock(n)
      );
    },
    getPage(e, t) {
      re(t) && i("Unsupported");
      const r = g(e);
      return c((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = g(e);
      return c((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = g(e), s = O(t), o = L(r);
      return c((a) => a.insertBlock(n, s, o));
    },
    updateBlock(e, t, r = {}) {
      const n = g(e), s = O(t), o = u(r);
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      for (const l of Object.keys(o))
        l === "schema" && i("Unsupported"), l !== "properties" && i("Invalid_request");
      const a = "properties" in o ? o.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request"), Object.keys(a).length > 32 && i("Resource_limit");
      for (const [l, q] of Object.entries(a))
        H(l), q !== null && !["string", "number", "boolean"].includes(typeof q) && i("Unsupported");
      return c(
        (l) => l.updateBlock(
          n,
          s,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const s = g(e), o = H(t), a = u(r);
      return a === null && i("Invalid_request"), typeof a != "string" && typeof a != "number" && typeof a != "boolean" && i("Unsupported"), ke(n, ["reset", "entityId"], !0), c((l) => l.upsertBlockProperty(s, o, a));
    },
    removeBlockProperty(e, t) {
      const r = g(e), n = H(t);
      return c((s) => s.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = g(e);
      return c((r) => r.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return N("block-context-menu", e, t);
    }
  }),
  DB: A({
    q: ie,
    datascriptQuery: ie,
    querySimple: qe
  }),
  state: Oe,
  ui: b,
  useSettingsSchema(e) {
    if (!B) return Promise.reject(new P("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && i("Invalid_request");
    const t = e.map((r) => {
      const n = u(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && i("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && i("Invalid_request"), n;
    });
    return c((r) => r.useSettingsSchema(t));
  },
  Settings: A({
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
      const r = u(t);
      return typeof r != "boolean" && typeof r != "number" && typeof r != "string" && i("Unsupported"), c((n) => n.updateSetting(e, r));
    }
  }),
  Network: A({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = ue(e);
      return Ce(await c((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = ue(e), n = Ue(t);
      await Re();
      const s = u(await c((a) => a.networkFetchStream(r)));
      (!s || typeof s != "object" || Array.isArray(s) || typeof s.streamId != "number" || !Number.isInteger(
        s.streamId
      )) && i("Invalid_request");
      const o = s.streamId;
      return E.set(o, n), A({
        streamId: o,
        async cancel() {
          E.delete(o), await c((a) => a.networkCancelStream(o));
        }
      });
    }
  }),
  UI: A({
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
      const s = await c((a) => a.showToast(e, n)), o = u(s);
      return typeof o.key == "string" ? o.key : "";
    },
    registerPanel(e) {
      if (!B) return Promise.reject(new P("Unsupported"));
      const t = u(e);
      (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 2 || typeof t.key != "string" || typeof t.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t.key) || !t.title.length) && i("Invalid_request"), (_(t.key) > 64 || _(t.title) > 128) && i("Resource_limit");
      const r = { key: t.key, title: t.title };
      return c((n) => n.registerSurface(r));
    },
    async setTree(e, t) {
      const r = F(e), n = /* @__PURE__ */ new Map(), s = await T(t, 0, [r], n);
      await c((o) => o.setUiTree(r, s)), Y(n);
    },
    async panel(e, t) {
      return le("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return le("popup", e, t);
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
      const r = F(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await c((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = F(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await c((n) => n.exportSurfaceSvg(r, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return x("key", e);
    }
  }),
  App: A({
    navigate(e) {
      return c((t) => t.navigate(se(e)));
    },
    openInSidebar(e) {
      return c((t) => t.openInSidebar(se(e)));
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
      return N("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return N("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return N("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return x("settings", e);
    },
    onThemeModeChanged(e) {
      return x("theme", e);
    },
    onGraphChanged(e) {
      return x("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return x("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = u(await c((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request"), e;
    }
  }),
  Commands: A({
    registerEditorCommand(e, t) {
      if (!B) return Promise.reject(new P("Unsupported"));
      typeof t != "function" && i("Invalid_request");
      const r = u(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((s) => {
        const o = s.codePointAt(0);
        return o < 32 || o >= 127 && o <= 159;
      })) && i("Invalid_request"), (_(r.key) > 64 || _(r.label) > 128) && i("Resource_limit");
      const n = { key: r.key, label: r.label };
      return c(
        (s) => s.registerEditorCommand(
          n,
          (o) => D(o, async () => {
            const a = await t();
            return u(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: w });
Object.defineProperty(globalThis, "console", {
  value: A({
    log: (...e) => C("info", e),
    info: (...e) => C("info", e),
    warn: (...e) => C("warn", e),
    error: (...e) => C("error", e),
    debug: (...e) => C("debug", e)
  })
});
async function ge() {
  for (; ; ) {
    for (; U.size; ) await Promise.allSettled([...U]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), U.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function D(e, t) {
  z && i("Invalid_request"), z = e;
  try {
    const r = await t();
    return await ge(), r;
  } finally {
    try {
      for (; W.length; ) {
        const r = W.shift();
        await c((n) => n.log(r.level, r.text));
      }
      Q = 0;
    } finally {
      z = null;
    }
  }
}
async function ze(e) {
  if (B && i("Invalid_request"), K) return [];
  B = !0;
  try {
    return await D(e, async () => {
      M = we(await c((r) => r.getPluginInfo())), K = !0;
      const t = [];
      for (const r of G.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const n = r.callback?.(M);
            return r.resolve(), n;
          }).then(
            () => r.resolve(),
            (n) => {
              throw r.reject(n), n;
            }
          )
        );
      return await Promise.all(t), await ge(), [];
    });
  } catch (t) {
    for (const r of G.splice(0))
      r.reject(t);
    throw t;
  } finally {
    B = !1;
  }
}
const fe = [
  { value: "name-asc", label: "A→Z" },
  { value: "name-desc", label: "Z→A" },
  { value: "count-desc", label: "Most used" },
  { value: "count-asc", label: "Least used" }
];
w.ready(async () => {
  await w.useSettingsSchema([
    {
      key: "sortType",
      type: "enum",
      title: "Sort order",
      default: "name-asc",
      choices: ["name-asc", "name-desc", "count-asc", "count-desc"]
    }
  ]);
  const e = w.state([]), t = w.state(""), r = w.state("name-asc"), n = w.state(""), s = w.state(""), o = w.state({});
  function a(p) {
    return p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }
  function l(p, f, d) {
    const h = a(f);
    return new RegExp(`#${h}|#\\[\\[${h}\\]\\]`, "i").test(p) ? !0 : d !== "" && p.toLowerCase().includes(`#[[${d.toLowerCase()}]]`);
  }
  function q(p, f, d) {
    let h = p;
    return d && (h = h.split(`#[[${d}]]`).join(`#${f}`)), h;
  }
  function k(p) {
    s.value = s.value === p ? "" : p;
  }
  async function I() {
    const p = await w.Settings.all(), f = String(p.sortType ?? "name-asc");
    r.value = fe.some((d) => d.value === f) ? f : "name-asc";
  }
  async function j() {
    try {
      const p = await w.DB.q(
        `[:find ?content ?t ?tuuid ?buuid ?pt
          :where
          [?b :block/refs ?tagent]
          [?b :block/title ?content]
          [?tagent :block/title ?t]
          [?tagent :block/uuid ?tuuid]
          [?b :block/uuid ?buuid]
          [?b :block/page ?p]
          [?p :block/title ?pt]]`
      ), f = {};
      if (Array.isArray(p)) {
        for (const d of p)
          if (Array.isArray(d) && typeof d[0] == "string" && typeof d[1] == "string" && typeof d[2] == "string" && typeof d[3] == "string") {
            const h = d[0], v = d[1], $ = d[2];
            if (!l(h, v, $)) continue;
            const pe = {
              text: q(h, v, $),
              page: typeof d[4] == "string" ? d[4] : "",
              uuid: d[3]
            };
            (f[v] ?? (f[v] = [])).push(pe);
          }
      }
      o.value = f, e.value = Object.entries(f).map(([d, h]) => ({
        name: d,
        count: h.length
      })), n.value = "";
    } catch {
      n.value = "query failed";
    }
  }
  function S() {
    const p = t.value.toLowerCase(), d = [...e.value.filter((h) => h.name.toLowerCase().includes(p))];
    switch (r.value) {
      case "name-asc":
        d.sort((h, v) => h.name.localeCompare(v.name));
        break;
      case "name-desc":
        d.sort((h, v) => v.name.localeCompare(h.name));
        break;
      case "count-desc":
        d.sort((h, v) => v.count - h.count);
        break;
      case "count-asc":
        d.sort((h, v) => h.count - v.count);
        break;
    }
    return d;
  }
  await w.App.registerToolbarItem({ key: "tags", label: "Tags", text: "#" }, () => {
    j();
  }), await w.UI.popup({ key: "main", title: "Tags" }, () => {
    if (n.value) return b.text({ content: n.value, size: 12 });
    const p = S();
    return b.column({ gap: 6 }, [
      b.input({
        value: t,
        placeholder: "Search tags",
        onChange: (f) => {
          t.value = String(f.value ?? "");
        }
      }),
      b.row(
        { gap: 4 },
        fe.map(
          (f) => b.button({
            label: f.label,
            variant: r.value === f.value ? "primary" : "ghost",
            onPress: () => {
              r.value = f.value, w.Settings.set("sortType", f.value);
            }
          })
        )
      ),
      p.length === 0 ? b.text({ content: t.value ? "No matching tags" : "No tags found", size: 12 }) : b.scroll(
        b.column(
          { gap: 2 },
          p.slice(0, 200).map((f) => {
            const d = [
              b.button({
                label: `#${f.name}`,
                variant: "ghost",
                onPress: () => k(f.name),
                children: [
                  b.row({ cross: "center", gap: 6 }, [
                    b.text({
                      content: s.value === f.name ? "▾" : "▸",
                      size: 12,
                      color: "#868e96"
                    }),
                    b.text({ content: `#${f.name}`, size: 14 }),
                    b.spacer({ fraction: 1 }),
                    /* count badge: 12px on the original's elevation2
                       chip; the portable approximation is muted small
                       text aligned to the row's trailing edge */
                    b.text({ content: String(f.count), size: 12, color: "#868e96" })
                  ])
                ]
              })
            ];
            if (s.value === f.name) {
              const h = o.value[f.name] ?? [];
              if (h.length > 0)
                for (const v of h.slice(0, 100)) {
                  const $ = v.text.length > 120 ? v.text.slice(0, 120) + "…" : v.text;
                  d.push(
                    b.button({
                      label: v.text.slice(0, 60),
                      variant: "ghost",
                      onPress: () => {
                        v.uuid && w.App.navigate({ kind: "block", uuid: v.uuid });
                      },
                      children: [
                        b.row({ cross: "center", gap: 6 }, [
                          /* block usage badge: orange family like the
                             original's orange3/orange9 'B' chip */
                          b.text({ content: "B", size: 12, weight: 700, color: "#d9480f" }),
                          b.column({ gap: 0 }, [
                            b.text({ content: $, size: 12 }),
                            v.page ? b.text({ content: v.page, size: 12, color: "#868e96" }) : b.text({ content: "", size: 12 })
                          ])
                        ])
                      ]
                    })
                  );
                }
              else
                d.push(b.text({ content: "No usage entries", size: 12, color: "#868e96" }));
            }
            return b.column({ gap: 2 }, d);
          })
        )
      )
    ]);
  }), await I(), await j(), await w.App.onGraphChanged(() => {
    j();
  }), await w.App.onSettingsChanged(() => {
    I();
  }), await w.Commands.registerEditorCommand(
    { key: "tags-refresh", label: "Tags: refresh" },
    () => (j(), [])
  );
});
export {
  ze as run
};
