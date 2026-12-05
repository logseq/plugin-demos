const J = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class w extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const le = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function i(e) {
  throw new w(e);
}
function m(e) {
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
    const u = m(a);
    return r += u, (u > 32768 || r > 65536) && i("Resource_limit"), a;
  }
  function o(a, u) {
    if ((++t > 4096 || u > 16 || (r += 16) > 65536) && i("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return s(a);
    if (typeof a == "number")
      return Number.isFinite(a) || i("Invalid_request"), a;
    (typeof a != "object" || n.has(a)) && i("Invalid_request");
    const f = Array.isArray(a), d = Object.getPrototypeOf(a);
    (f ? d !== Array.prototype : d !== Object.prototype && d !== null) && i("Invalid_request"), n.add(a);
    try {
      const p = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(p).some((O) => typeof O != "string") && i("Invalid_request"), f)
        return a.length > 4096 && i("Resource_limit"), Object.keys(p).length !== a.length + 1 && i("Invalid_request"), Array.from({ length: a.length }, (O, R) => {
          const D = p[String(R)];
          return (!D || !("value" in D)) && i("Invalid_request"), o(D.value, u + 1);
        });
      const v = /* @__PURE__ */ Object.create(null);
      for (const O of Object.keys(p)) {
        const R = p[O];
        "value" in R || i("Invalid_request"), v[s(O)] = o(R.value, u + 1);
      }
      return v;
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
    return l(e), e.length || i("Invalid_request"), e;
  const t = l(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && i("Invalid_request"), { uuid: t.uuid };
}
function X(e) {
  if (e === void 0) return !1;
  const t = l(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && i("Invalid_request"), t.includeChildren === !0;
}
function fe(e) {
  typeof e != "string" && i("Invalid_request"), l(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || i("Invalid_request"), t;
}
function k(e) {
  return new Proxy(Object.freeze(e), {
    get(t, r, n) {
      if (r !== "then")
        return typeof r == "string" && !Object.prototype.hasOwnProperty.call(t, r) && i("Unsupported"), Reflect.get(t, r, n);
    }
  });
}
function ce(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function N(e) {
  const t = l(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema", "autoOrderedList"].includes(r) && i("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && i("Invalid_request") : (!["before", "sibling", "start", "end"].includes(r) || typeof n != "boolean") && i("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && i("Invalid_request"), t;
}
function B(e, t = !1) {
  const r = l(e);
  (!r || typeof r != "object" || Array.isArray(r)) && i("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && i("Resource_limit");
  for (const [s, o] of n)
    x(s), o === null ? t || i("Invalid_request") : typeof o != "string" && typeof o != "number" && typeof o != "boolean" && i("Unsupported");
  return Object.fromEntries(n);
}
function de(e) {
  const t = l(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && i("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && i("Invalid_request"), r === "keepUUID" && n && i("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function ye(e) {
  const t = l(e);
  let r = 0, n = 0;
  const s = (o) => {
    ++r > 32 && i("Resource_limit"), (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
    for (const u of Object.keys(o))
      (u === "uuid" || u === "customUUID") && i("Unsupported"), ["content", "properties", "children"].includes(u) || i("Invalid_request");
    typeof o.content != "string" && i("Invalid_request");
    const a = B(
      "properties" in o ? o.properties : {}
    );
    return n += Object.keys(a).length, n > 32 && i("Resource_limit"), "children" in o && !Array.isArray(o.children) && i("Invalid_request"), {
      content: I(o.content),
      properties: a,
      children: Array.isArray(o.children) ? o.children.map(s) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(s);
}
function Y(e) {
  const t = l(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && i("Invalid_request"), B("properties" in t ? t.properties : {});
}
function x(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && i("Invalid_request"), m(e) > 64 && i("Resource_limit"), e;
}
function I(e) {
  return typeof e != "string" && i("Invalid_request"), l(e);
}
function ge(e, t, r = !1) {
  if (e === void 0) return;
  const n = l(e);
  (!n || typeof n != "object" || Array.isArray(n)) && i("Invalid_request");
  for (const [s, o] of Object.entries(n))
    t.includes(s) || i("Invalid_request"), r && typeof o != "boolean" && i("Invalid_request"), (!r || o !== !1) && i("Unsupported");
}
function pe(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || i("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > J.length || t.some((r) => !J.includes(r)) || new Set(t).size !== t.length) && i("Invalid_request"), k({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let C = null, E = null, Z = !1, q = !1;
const A = /* @__PURE__ */ new Set(), L = [], z = [];
let F = 0;
function K(e) {
  return A.add(e), Promise.prototype.then.call(
    e,
    () => A.delete(e),
    () => A.delete(e)
  ), e;
}
class he extends Promise {
  then(t, r) {
    return K(super.then(t, r));
  }
}
function c(e) {
  if (!C) return Promise.reject(new w("Invalid_request"));
  const t = e(C).catch((r) => {
    throw typeof r == "string" && le.has(r) ? new w(r) : r;
  });
  return K(t);
}
function be(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new w("Unsupported")) : Z ? e === void 0 ? Promise.resolve() : Promise.reject(new w("Unsupported")) : new he(
    (t, r) => L.push({ callback: e, resolve: t, reject: r })
  );
}
function j(e, t) {
  const r = t.map((n) => {
    if (n instanceof Error) {
      const s = Object.getOwnPropertyDescriptor(n, "message");
      return s ? ((!("value" in s) || typeof s.value != "string") && i("Invalid_request"), s.value) : "Error";
    }
    return typeof n == "string" ? n : JSON.stringify(l(n));
  }).join(" ");
  F += m(r), (F > 8192 || z.length >= 32) && i("Resource_limit"), z.push({ level: e, text: r });
}
function ee(e, ...t) {
  (typeof e != "string" || !e.length) && i("Invalid_request");
  const r = l({ query: e, inputs: t });
  return c(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
const ue = /* @__PURE__ */ new Map(), te = /* @__PURE__ */ new Map();
function me(e) {
  return c(
    (t) => t.allocateCallback(
      (r, n) => U(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && i("Invalid_request"), t.slot));
}
function ve(e, t, r) {
  r.set(e, t);
  let n = te.get(e);
  return n || (n = me((s) => {
    const o = ue.get(e);
    if (o) return o(s);
  }), te.set(e, n)), n;
}
function G(e) {
  for (const [t, r] of e) ue.set(t, r);
}
async function P(e, t, r, n) {
  if (t > 64 && i("Resource_limit"), e !== null && typeof e == "object" && Q.has(e))
    return P(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await ve(r.join("/"), e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return m(e) > 65536 && i("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || i("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && i("Resource_limit");
    const s = [];
    for (let o = 0; o < e.length; o++)
      s.push(await P(e[o], t + 1, [...r, String(o)], n));
    return s;
  }
  if (typeof e == "object") {
    const s = Object.getPrototypeOf(e);
    s !== Object.prototype && s !== null && i("Invalid_request");
    const o = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e))
      m(a) > 128 && i("Resource_limit"), o[a] = await P(
        e[a],
        t + 1,
        [...r, a],
        n
      );
    return o;
  }
  i("Invalid_request");
}
const V = /* @__PURE__ */ new Map();
let H = !1;
function ke() {
  if (H || V.size === 0) return;
  H = !0;
  const e = Promise.resolve().then(async () => {
    H = !1;
    for (const [t, r] of V)
      try {
        const n = /* @__PURE__ */ new Map(), s = await P(await r(), 0, [t], n);
        await c((o) => o.setUiTree(t, s)), G(n);
      } catch (n) {
        if (n instanceof w && n.code === "Invalid_request")
          return;
        j("error", [
          n instanceof Error ? n : String(n)
        ]);
      }
  });
  K(e);
}
const Q = /* @__PURE__ */ new WeakSet();
function _e(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, ke());
    }
  };
  return Q.add(r), r;
}
function $(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request"), m(e) > 64 && i("Resource_limit"), e;
}
function h(e, t, r) {
  for (const n of Object.keys(e))
    t.includes(n) || i("Invalid_request");
  typeof r != "string" && i("Invalid_request");
}
function y(e, t) {
  return Object.freeze({ type: e, ...t });
}
const _ = k({
  text(e) {
    return typeof e == "string" ? y("text", { content: e }) : (h(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"], "text"), y("text", e));
  },
  button(e) {
    return h(e, ["label", "onPress", "variant", "icon", "children"], "button"), typeof e.onPress != "function" && i("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && i("Invalid_request"), y("button", e);
  },
  input(e) {
    return h(e, ["value", "placeholder", "onChange", "onSubmit"], "input"), typeof e.onChange != "function" && i("Invalid_request"), y("text-input", e);
  },
  checkbox(e) {
    return h(e, ["checked", "label", "onToggle"], "checkbox"), typeof e.onToggle != "function" && i("Invalid_request"), y("checkbox", e);
  },
  link(e) {
    return h(e, ["label", "url"], "link"), y("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? y("column", { children: e }) : (h(e, ["gap", "padding", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "children"], "column"), y("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? y("row", { children: e }) : (h(e, ["gap", "padding", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "children"], "row"), y("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return y("grid", { columns: 1, children: e });
    h(e, ["columns", "gap", "padding", "children"], "grid");
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && Q.has(r)) && i("Invalid_request"), y("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return h(e, ["diameter", "fill", "stroke", "strokeWidth"], "circle"), y("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return h(e, ["value", "label", "onChange"], "slider"), typeof e.onChange != "function" && i("Invalid_request"), y("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? y("overlay", { children: e }) : (h(e, ["alignment", "children"], "overlay"), y("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return h(e, ["alignment", "child"], "align"), y("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return h(e, ["child", "opacity", "onHover"], "hoverable"), typeof e.onHover != "function" && i("Invalid_request"), y("hoverable", e);
  },
  scroll(e) {
    return y("scroll", { child: e });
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
    return Array.isArray(e) ? y("canvas", { children: e }) : (h(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "onPointer", "onWheel", "onViewport", "onMeasure"], "canvas"), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean") && i("Invalid_request"), y("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return h(e, ["key", "x", "y", "measure", "child"], "positioned"), e.measure !== void 0 && typeof e.measure != "boolean" && i("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return h(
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
    return h(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"], "image"), y("image", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return h(e, ["tex", "display", "color", "fontSize"], "math"), y("math", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return h(e, ["uuid", "editable"], "block"), y("block", e);
  }
});
function M(e, t, r) {
  if (!q) return Promise.reject(new w("Unsupported"));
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
      (a) => U(a, async () => (await r(), []))
    )
  );
}
function re(e) {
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
const ne = {
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: []
}, ie = {
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1
};
function S(e, t) {
  return typeof t != "function" && i("Invalid_request"), ne[e].push(t), ie[e] ? Promise.resolve() : c(
    (r) => r.subscribeEvent(
      e,
      (n, s) => U(n, async () => {
        const o = l(s);
        for (const a of ne[e]) await a(o);
        return [];
      })
    )
  ).then(() => {
    ie[e] = !0;
  });
}
const we = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], Ie = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function qe(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return e;
  const t = Object.create(Object.getPrototypeOf(e));
  for (const r of Reflect.ownKeys(e)) {
    const n = Object.getOwnPropertyDescriptor(e, r);
    n && (typeof r == "string" && (r === "method" || r === "headers" || r === "body") && "value" in n && n.value === void 0 || Object.defineProperty(t, r, n));
  }
  return t;
}
function oe(e) {
  const t = l(qe(e));
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  for (const u of Object.keys(r))
    ["url", "method", "headers", "body"].includes(u) || i("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && i("Invalid_request"), m(r.url) > 2048 && i("Resource_limit");
  const s = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  we.includes(s) || i("Invalid_request");
  const o = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && i("Invalid_request");
    const u = Object.entries(r.headers);
    u.length > 32 && i("Resource_limit");
    const f = /* @__PURE__ */ new Set();
    for (const [d, p] of u) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(d) || m(d) > 64 || typeof p != "string" || /[\u0000-\u001f\u007f]/.test(p)) && i("Invalid_request"), m(p) > 2048 && i("Resource_limit");
      const v = d.toLowerCase();
      (Ie.has(v) || f.has(v)) && i("Invalid_request"), f.add(v), o[d] = p;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && i("Invalid_request"), m(r.body) > 24 * 1024 && i("Resource_limit"));
  const a = { url: r.url, method: s, headers: o };
  return typeof r.body == "string" && (a.body = r.body), l(a);
}
function Ae(e) {
  const t = l(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && i("Invalid_request"), k({
    status: r.status,
    headers: ce(r.headers),
    body: r.body
  });
}
const T = /* @__PURE__ */ new Map();
let W = null;
function je(e) {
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
async function Pe(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = T.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: ce(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (T.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (T.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function Oe() {
  return W || (W = S(
    "network",
    (e) => Pe(e)
  )), W;
}
async function se(e, t, r) {
  typeof r != "function" && i("Invalid_request");
  const n = l(t), s = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((d) => !s.includes(d)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && i("Invalid_request"), (m(n.key) > 64 || m(n.title) > 128) && i("Resource_limit");
  const o = n.key, a = { key: o, title: n.title, kind: e };
  typeof n.width == "number" && (a.width = n.width), typeof n.height == "number" && (a.height = n.height), typeof n.chrome == "string" && (a.chrome = n.chrome), await c((d) => d.registerSurface(a)), V.set(o, r);
  const u = /* @__PURE__ */ new Map(), f = await P(await r(), 0, [o], u);
  await c((d) => d.setUiTree(o, f)), G(u);
}
const b = k({
  ready: be,
  get baseInfo() {
    return E || i("Invalid_request"), E;
  },
  Editor: k({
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
      const n = g(e), s = ye(t), o = de(r);
      return c((a) => a.insertBatchBlock(n, s, o));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = g(e), s = I(t), o = Y(r);
      return c(
        (a) => a.insertPageBlock(n, s, "prepend", o)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = g(e), s = I(t), o = Y(r);
      return c(
        (a) => a.insertPageBlock(n, s, "append", o)
      );
    },
    patchBlockProperties(e, t) {
      const r = g(e), n = B(t, !0);
      return c((s) => s.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = g(e), n = B(t);
      return c((s) => s.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = g(e), s = I(t), o = l(r);
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      const { properties: a = {}, ...u } = o, f = B(a), d = N(u);
      return c(
        (p) => p.createBlockWithProperties(n, s, d, f)
      );
    },
    getCurrentPageBlocksTree() {
      return c((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return c((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = g(e), n = fe(t);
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
      const n = g(e), s = g(t), o = l(r);
      return (!o || typeof o != "object" || Array.isArray(o) || Object.entries(o).some(
        ([a, u]) => !["before", "children"].includes(a) || typeof u != "boolean"
      ) || o.before && o.children) && i("Invalid_request"), c((a) => a.moveBlock(n, s, o));
    },
    createPage(e, t, r = {}) {
      const n = I(e), s = l(r);
      if (n.trim() || i("Invalid_request"), t !== void 0) {
        const o = l(t);
        (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request"), Object.keys(o).length && i("Unsupported");
      }
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      for (const [o, a] of Object.entries(s))
        o === "customUUID" ? (typeof a != "string" && i("Invalid_request"), N({ customUUID: a })) : o === "redirect" ? a !== !1 && i("Unsupported") : ["journal", "class", "schema"].includes(o) ? i("Unsupported") : i("Invalid_request");
      return c((o) => o.createPage(n, s));
    },
    renamePage(e, t) {
      const r = g(e), n = I(t);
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
      const r = X(t), n = g(e);
      return c(
        (s) => r ? s.getBlockTree(n) : s.getBlock(n)
      );
    },
    getPage(e, t) {
      X(t) && i("Unsupported");
      const r = g(e);
      return c((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = g(e);
      return c((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = g(e), s = I(t), o = N(r);
      return c((a) => a.insertBlock(n, s, o));
    },
    updateBlock(e, t, r = {}) {
      const n = g(e), s = I(t), o = l(r);
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      for (const u of Object.keys(o))
        u === "schema" && i("Unsupported"), u !== "properties" && i("Invalid_request");
      const a = "properties" in o ? o.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request"), Object.keys(a).length > 32 && i("Resource_limit");
      for (const [u, f] of Object.entries(a))
        x(u), f !== null && !["string", "number", "boolean"].includes(typeof f) && i("Unsupported");
      return c(
        (u) => u.updateBlock(
          n,
          s,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const s = g(e), o = x(t), a = l(r);
      return a === null && i("Invalid_request"), typeof a != "string" && typeof a != "number" && typeof a != "boolean" && i("Unsupported"), ge(n, ["reset", "entityId"], !0), c((u) => u.upsertBlockProperty(s, o, a));
    },
    removeBlockProperty(e, t) {
      const r = g(e), n = x(t);
      return c((s) => s.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = g(e);
      return c((r) => r.getPageLinkedReferences(t));
    }
  }),
  DB: k({
    q: ee,
    datascriptQuery: ee
  }),
  state: _e,
  ui: _,
  useSettingsSchema(e) {
    if (!q) return Promise.reject(new w("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && i("Invalid_request");
    const t = e.map((r) => {
      const n = l(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && i("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && i("Invalid_request"), n;
    });
    return c((r) => r.useSettingsSchema(t));
  },
  Settings: k({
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
  Network: k({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = oe(e);
      return Ae(await c((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = oe(e), n = je(t);
      await Oe();
      const s = l(await c((a) => a.networkFetchStream(r)));
      (!s || typeof s != "object" || Array.isArray(s) || typeof s.streamId != "number" || !Number.isInteger(
        s.streamId
      )) && i("Invalid_request");
      const o = s.streamId;
      return T.set(o, n), k({ streamId: o });
    }
  }),
  UI: k({
    registerPanel(e) {
      if (!q) return Promise.reject(new w("Unsupported"));
      const t = l(e);
      (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 2 || typeof t.key != "string" || typeof t.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t.key) || !t.title.length) && i("Invalid_request"), (m(t.key) > 64 || m(t.title) > 128) && i("Resource_limit");
      const r = { key: t.key, title: t.title };
      return c((n) => n.registerSurface(r));
    },
    async setTree(e, t) {
      const r = $(e), n = /* @__PURE__ */ new Map(), s = await P(t, 0, [r], n);
      await c((o) => o.setUiTree(r, s)), G(n);
    },
    async panel(e, t) {
      return se("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return se("popup", e, t);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(e, t) {
      (typeof e != "string" || typeof t != "boolean") && i("Invalid_request"), await c((r) => r.setSurfaceVisible(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const r = $(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await c((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = $(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await c((n) => n.exportSurfaceSvg(r, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return S("key", e);
    }
  }),
  App: k({
    navigate(e) {
      return c((t) => t.navigate(re(e)));
    },
    openInSidebar(e) {
      return c((t) => t.openInSidebar(re(e)));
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
      return M("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return M("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return M("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return S("settings", e);
    },
    onThemeModeChanged(e) {
      return S("theme", e);
    },
    onGraphChanged(e) {
      return S("graph", e);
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
  Commands: k({
    registerEditorCommand(e, t) {
      if (!q) return Promise.reject(new w("Unsupported"));
      typeof t != "function" && i("Invalid_request");
      const r = l(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((s) => {
        const o = s.codePointAt(0);
        return o < 32 || o >= 127 && o <= 159;
      })) && i("Invalid_request"), (m(r.key) > 64 || m(r.label) > 128) && i("Resource_limit");
      const n = { key: r.key, label: r.label };
      return c(
        (s) => s.registerEditorCommand(
          n,
          (o) => U(o, async () => {
            const a = await t();
            return l(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: b });
Object.defineProperty(globalThis, "console", {
  value: k({
    log: (...e) => j("info", e),
    info: (...e) => j("info", e),
    warn: (...e) => j("warn", e),
    error: (...e) => j("error", e),
    debug: (...e) => j("debug", e)
  })
});
async function U(e, t) {
  C && i("Invalid_request"), C = e;
  try {
    const r = await t();
    for (; A.size; ) await Promise.all([...A]);
    return r;
  } finally {
    try {
      for (; z.length; ) {
        const r = z.shift();
        await c((n) => n.log(r.level, r.text));
      }
      F = 0;
    } finally {
      C = null;
    }
  }
}
async function Se(e) {
  if (q && i("Invalid_request"), Z) return [];
  q = !0;
  try {
    return await U(e, async () => {
      E = pe(await c((r) => r.getPluginInfo())), Z = !0;
      const t = [];
      for (const r of L.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const n = r.callback?.(E);
            return r.resolve(), n;
          }).then(
            () => r.resolve(),
            (n) => {
              throw r.reject(n), n;
            }
          )
        );
      for (await Promise.all(t); A.size; ) await Promise.all([...A]);
      return [];
    });
  } catch (t) {
    for (const r of L.splice(0))
      r.reject(t);
    throw t;
  } finally {
    q = !1;
  }
}
const ae = [
  { value: "name-asc", label: "A→Z" },
  { value: "name-desc", label: "Z→A" },
  { value: "count-desc", label: "Most used" },
  { value: "count-asc", label: "Least used" }
];
b.ready(async () => {
  await b.useSettingsSchema([
    {
      key: "sortType",
      type: "enum",
      title: "Sort order",
      default: "name-asc",
      choices: ["name-asc", "name-desc", "count-asc", "count-desc"]
    }
  ]);
  const e = b.state([]), t = b.state(""), r = b.state("name-asc"), n = b.state("");
  async function s() {
    const u = await b.Settings.all(), f = String(u.sortType ?? "name-asc");
    r.value = ae.some((d) => d.value === f) ? f : "name-asc";
  }
  async function o() {
    try {
      const u = await b.DB.q(
        `[:find ?t (count-distinct ?b)
          :where
          [?b :block/tags ?tag]
          [?tag :block/title ?t]]`
      ), f = [];
      if (Array.isArray(u))
        for (const d of u)
          Array.isArray(d) && typeof d[0] == "string" && typeof d[1] == "number" && f.push({ name: d[0], count: d[1] });
      e.value = f, n.value = "";
    } catch {
      n.value = "query failed";
    }
  }
  function a() {
    const u = t.value.toLowerCase(), d = [...e.value.filter((p) => p.name.toLowerCase().includes(u))];
    switch (r.value) {
      case "name-asc":
        d.sort((p, v) => p.name.localeCompare(v.name));
        break;
      case "name-desc":
        d.sort((p, v) => v.name.localeCompare(p.name));
        break;
      case "count-desc":
        d.sort((p, v) => v.count - p.count);
        break;
      case "count-asc":
        d.sort((p, v) => p.count - v.count);
        break;
    }
    return d;
  }
  await b.App.registerToolbarItem({ key: "tags", label: "Tags", text: "#" }, () => {
    o();
  }), await b.UI.popup({ key: "main", title: "Tags" }, () => {
    if (n.value) return _.text({ content: n.value, size: 12 });
    const u = a();
    return _.column({ gap: 6 }, [
      _.input({
        value: t,
        placeholder: "Search tags",
        onChange: (f) => {
          t.value = String(f.value ?? "");
        }
      }),
      _.row(
        { gap: 4 },
        ae.map(
          (f) => _.button({
            label: f.label,
            variant: r.value === f.value ? "primary" : "default",
            onPress: () => {
              r.value = f.value, b.Settings.set("sortType", f.value);
            }
          })
        )
      ),
      u.length === 0 ? _.text({ content: t.value ? "No matching tags" : "No tags found", size: 12 }) : _.scroll(
        _.column(
          { gap: 2 },
          u.slice(0, 200).map(
            (f) => _.button({
              label: `#${f.name}  ${f.count}`,
              onPress: () => {
                b.App.navigate({ kind: "page", title: f.name });
              }
            })
          )
        )
      )
    ]);
  }), await s(), await o(), await b.App.onGraphChanged(() => {
    o();
  }), await b.App.onSettingsChanged(() => {
    s();
  }), await b.Commands.registerEditorCommand(
    { key: "tags-refresh", label: "Tags: refresh" },
    () => (o(), [])
  );
});
export {
  Se as run
};
