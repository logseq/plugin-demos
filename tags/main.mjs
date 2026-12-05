const Y = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class j extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const de = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function i(e) {
  throw new j(e);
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
    const I = Array.isArray(a), v = Object.getPrototypeOf(a);
    (I ? v !== Array.prototype : v !== Object.prototype && v !== null) && i("Invalid_request"), n.add(a);
    try {
      const w = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(w).some((b) => typeof b != "string") && i("Invalid_request"), I)
        return a.length > 4096 && i("Resource_limit"), Object.keys(w).length !== a.length + 1 && i("Invalid_request"), Array.from({ length: a.length }, (b, f) => {
          const g = w[String(f)];
          return (!g || !("value" in g)) && i("Invalid_request"), o(g.value, l + 1);
        });
      const P = /* @__PURE__ */ Object.create(null);
      for (const b of Object.keys(w)) {
        const f = w[b];
        "value" in f || i("Invalid_request"), P[s(b)] = o(f.value, l + 1);
      }
      return P;
    } finally {
      n.delete(a);
    }
  }
  return o(e, 0);
}
function p(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && i("Invalid_request"), e;
  if (typeof e == "string")
    return u(e), e.length || i("Invalid_request"), e;
  const t = u(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && i("Invalid_request"), { uuid: t.uuid };
}
function ee(e) {
  if (e === void 0) return !1;
  const t = u(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && i("Invalid_request"), t.includeChildren === !0;
}
function ye(e) {
  typeof e != "string" && i("Invalid_request"), u(e);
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
function le(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function H(e) {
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
    E(s), o === null ? t || i("Invalid_request") : typeof o != "string" && typeof o != "number" && typeof o != "boolean" && i("Unsupported");
  return Object.fromEntries(n);
}
function ge(e) {
  const t = u(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && i("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && i("Invalid_request"), r === "keepUUID" && n && i("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function pe(e) {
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
function te(e) {
  const t = u(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && i("Invalid_request"), R("properties" in t ? t.properties : {});
}
function E(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && i("Invalid_request"), _(e) > 64 && i("Resource_limit"), e;
}
function O(e) {
  return typeof e != "string" && i("Invalid_request"), u(e);
}
function he(e, t, r = !1) {
  if (e === void 0) return;
  const n = u(e);
  (!n || typeof n != "object" || Array.isArray(n)) && i("Invalid_request");
  for (const [s, o] of Object.entries(n))
    t.includes(s) || i("Invalid_request"), r && typeof o != "boolean" && i("Invalid_request"), (!r || o !== !1) && i("Unsupported");
}
function be(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || i("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > Y.length || t.some((r) => !Y.includes(r)) || new Set(t).size !== t.length) && i("Invalid_request"), q({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let z = null, N = null, F = !1, S = !1;
const B = /* @__PURE__ */ new Set(), V = [], $ = [];
let K = 0;
function Q(e) {
  return B.add(e), Promise.prototype.then.call(
    e,
    () => B.delete(e),
    () => B.delete(e)
  ), e;
}
class me extends Promise {
  then(t, r) {
    return Q(super.then(t, r));
  }
}
function c(e) {
  if (!z) return Promise.reject(new j("Invalid_request"));
  const t = e(z).catch((r) => {
    throw typeof r == "string" && de.has(r) ? new j(r) : r;
  });
  return Q(t);
}
function ve(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new j("Unsupported")) : F ? e === void 0 ? Promise.resolve() : Promise.reject(new j("Unsupported")) : new me(
    (t, r) => V.push({ callback: e, resolve: t, reject: r })
  );
}
function x(e, t) {
  const r = t.map((n) => {
    if (n instanceof Error) {
      const s = Object.getOwnPropertyDescriptor(n, "message");
      return s ? ((!("value" in s) || typeof s.value != "string") && i("Invalid_request"), s.value) : "Error";
    }
    return typeof n == "string" ? n : JSON.stringify(u(n));
  }).join(" ");
  K += _(r), (K > 8192 || $.length >= 32) && i("Resource_limit"), $.push({ level: e, text: r });
}
function re(e, ...t) {
  (typeof e != "string" || !e.length) && i("Invalid_request");
  const r = u({ query: e, inputs: t });
  return c(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
const fe = /* @__PURE__ */ new Map(), ne = /* @__PURE__ */ new Map();
function ke(e) {
  return c(
    (t) => t.allocateCallback(
      (r, n) => T(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && i("Invalid_request"), t.slot));
}
function we(e, t, r) {
  r.set(e, t);
  let n = ne.get(e);
  return n || (n = ke((s) => {
    const o = fe.get(e);
    if (o) return o(s);
  }), ne.set(e, n)), n;
}
function J(e) {
  for (const [t, r] of e) fe.set(t, r);
}
async function C(e, t, r, n) {
  if (t > 64 && i("Resource_limit"), e !== null && typeof e == "object" && X.has(e))
    return C(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await we(r.join("/"), e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return _(e) > 65536 && i("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || i("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && i("Resource_limit");
    const s = [];
    for (let o = 0; o < e.length; o++)
      s.push(await C(e[o], t + 1, [...r, String(o)], n));
    return s;
  }
  if (typeof e == "object") {
    const s = Object.getPrototypeOf(e);
    s !== Object.prototype && s !== null && i("Invalid_request");
    const o = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e))
      _(a) > 128 && i("Resource_limit"), o[a] = await C(
        e[a],
        t + 1,
        [...r, a],
        n
      );
    return o;
  }
  i("Invalid_request");
}
const G = /* @__PURE__ */ new Map();
let M = !1;
function _e() {
  if (M || G.size === 0) return;
  M = !0;
  const e = Promise.resolve().then(async () => {
    M = !1;
    for (const [t, r] of G)
      try {
        const n = /* @__PURE__ */ new Map(), s = await C(await r(), 0, [t], n);
        await c((o) => o.setUiTree(t, s)), J(n);
      } catch (n) {
        if (n instanceof j && n.code === "Invalid_request")
          return;
        x("error", [
          n instanceof Error ? n : String(n)
        ]);
      }
  });
  Q(e);
}
const X = /* @__PURE__ */ new WeakSet();
function Ie(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, _e());
    }
  };
  return X.add(r), r;
}
function W(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request"), _(e) > 64 && i("Resource_limit"), e;
}
function k(e, t, r) {
  for (const n of Object.keys(e))
    t.includes(n) || i("Invalid_request");
  typeof r != "string" && i("Invalid_request");
}
function y(e, t) {
  return Object.freeze({ type: e, ...t });
}
const h = q({
  text(e) {
    return typeof e == "string" ? y("text", { content: e }) : (k(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"], "text"), y("text", e));
  },
  button(e) {
    return k(e, ["label", "onPress", "variant", "icon", "children"], "button"), typeof e.onPress != "function" && i("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && i("Invalid_request"), y("button", e);
  },
  input(e) {
    return k(e, ["value", "placeholder", "onChange", "onSubmit"], "input"), typeof e.onChange != "function" && i("Invalid_request"), y("text-input", e);
  },
  checkbox(e) {
    return k(e, ["checked", "label", "onToggle"], "checkbox"), typeof e.onToggle != "function" && i("Invalid_request"), y("checkbox", e);
  },
  link(e) {
    return k(e, ["label", "url"], "link"), y("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? y("column", { children: e }) : (k(e, ["gap", "padding", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "children"], "column"), y("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? y("row", { children: e }) : (k(e, ["gap", "padding", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "children"], "row"), y("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return y("grid", { columns: 1, children: e });
    k(e, ["columns", "gap", "padding", "children"], "grid");
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && X.has(r)) && i("Invalid_request"), y("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return k(e, ["diameter", "fill", "stroke", "strokeWidth"], "circle"), y("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return k(e, ["value", "label", "onChange"], "slider"), typeof e.onChange != "function" && i("Invalid_request"), y("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? y("overlay", { children: e }) : (k(e, ["alignment", "children"], "overlay"), y("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return k(e, ["alignment", "child"], "align"), y("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return k(e, ["child", "opacity", "onHover"], "hoverable"), typeof e.onHover != "function" && i("Invalid_request"), y("hoverable", e);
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
    return Array.isArray(e) ? y("canvas", { children: e }) : (k(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "onPointer", "onWheel", "onViewport", "onMeasure"], "canvas"), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean") && i("Invalid_request"), y("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return k(e, ["key", "x", "y", "measure", "child"], "positioned"), e.measure !== void 0 && typeof e.measure != "boolean" && i("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return k(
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
    return k(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"], "image"), y("image", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return k(e, ["tex", "display", "color", "fontSize"], "math"), y("math", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return k(e, ["uuid", "editable"], "block"), y("block", e);
  }
});
function Z(e, t, r) {
  if (!S) return Promise.reject(new j("Unsupported"));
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
      (a) => T(a, async () => (await r(), []))
    )
  );
}
function ie(e) {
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
const oe = {
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: []
}, se = {
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1
};
function U(e, t) {
  return typeof t != "function" && i("Invalid_request"), oe[e].push(t), se[e] ? Promise.resolve() : c(
    (r) => r.subscribeEvent(
      e,
      (n, s) => T(n, async () => {
        const o = u(s);
        for (const a of oe[e]) await a(o);
        return [];
      })
    )
  ).then(() => {
    se[e] = !0;
  });
}
const Ae = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], qe = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function je(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return e;
  const t = Object.create(Object.getPrototypeOf(e));
  for (const r of Reflect.ownKeys(e)) {
    const n = Object.getOwnPropertyDescriptor(e, r);
    n && (typeof r == "string" && (r === "method" || r === "headers" || r === "body") && "value" in n && n.value === void 0 || Object.defineProperty(t, r, n));
  }
  return t;
}
function ae(e) {
  const t = u(je(e));
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  for (const l of Object.keys(r))
    ["url", "method", "headers", "body"].includes(l) || i("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && i("Invalid_request"), _(r.url) > 2048 && i("Resource_limit");
  const s = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  Ae.includes(s) || i("Invalid_request");
  const o = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && i("Invalid_request");
    const l = Object.entries(r.headers);
    l.length > 32 && i("Resource_limit");
    const I = /* @__PURE__ */ new Set();
    for (const [v, w] of l) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(v) || _(v) > 64 || typeof w != "string" || /[\u0000-\u001f\u007f]/.test(w)) && i("Invalid_request"), _(w) > 2048 && i("Resource_limit");
      const P = v.toLowerCase();
      (qe.has(P) || I.has(P)) && i("Invalid_request"), I.add(P), o[v] = w;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && i("Invalid_request"), _(r.body) > 24 * 1024 && i("Resource_limit"));
  const a = { url: r.url, method: s, headers: o };
  return typeof r.body == "string" && (a.body = r.body), u(a);
}
function Pe(e) {
  const t = u(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && i("Invalid_request"), q({
    status: r.status,
    headers: le(r.headers),
    body: r.body
  });
}
const D = /* @__PURE__ */ new Map();
let L = null;
function Oe(e) {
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
async function Se(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = D.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: le(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (D.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (D.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function Be() {
  return L || (L = U(
    "network",
    (e) => Se(e)
  )), L;
}
async function ce(e, t, r) {
  typeof r != "function" && i("Invalid_request");
  const n = u(t), s = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((v) => !s.includes(v)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && i("Invalid_request"), (_(n.key) > 64 || _(n.title) > 128) && i("Resource_limit");
  const o = n.key, a = { key: o, title: n.title, kind: e };
  typeof n.width == "number" && (a.width = n.width), typeof n.height == "number" && (a.height = n.height), typeof n.chrome == "string" && (a.chrome = n.chrome), await c((v) => v.registerSurface(a)), G.set(o, r);
  const l = /* @__PURE__ */ new Map(), I = await C(await r(), 0, [o], l);
  await c((v) => v.setUiTree(o, I)), J(l);
}
const m = q({
  ready: ve,
  get baseInfo() {
    return N || i("Invalid_request"), N;
  },
  Editor: q({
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
      const n = p(e), s = pe(t), o = ge(r);
      return c((a) => a.insertBatchBlock(n, s, o));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = p(e), s = O(t), o = te(r);
      return c(
        (a) => a.insertPageBlock(n, s, "prepend", o)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = p(e), s = O(t), o = te(r);
      return c(
        (a) => a.insertPageBlock(n, s, "append", o)
      );
    },
    patchBlockProperties(e, t) {
      const r = p(e), n = R(t, !0);
      return c((s) => s.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = p(e), n = R(t);
      return c((s) => s.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = p(e), s = O(t), o = u(r);
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      const { properties: a = {}, ...l } = o, I = R(a), v = H(l);
      return c(
        (w) => w.createBlockWithProperties(n, s, v, I)
      );
    },
    getCurrentPageBlocksTree() {
      return c((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return c((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = p(e), n = ye(t);
      return c((s) => s.getBlockProperty(r, n));
    },
    getPageProperties(e) {
      const t = p(e);
      return c((r) => r.getPageProperties(t));
    },
    getTodayPage() {
      return c((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && i("Unsupported"), c((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = p(e);
      return c((r) => r.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = p(e);
      return c((r) => r.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = p(e);
      return c((r) => r.removeBlock(t));
    },
    moveBlock(e, t, r = {}) {
      const n = p(e), s = p(t), o = u(r);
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
        o === "customUUID" ? (typeof a != "string" && i("Invalid_request"), H({ customUUID: a })) : o === "redirect" ? a !== !1 && i("Unsupported") : ["journal", "class", "schema"].includes(o) ? i("Unsupported") : i("Invalid_request");
      return c((o) => o.createPage(n, s));
    },
    renamePage(e, t) {
      const r = p(e), n = O(t);
      return n.trim() || i("Invalid_request"), c((s) => s.renamePage(r, n));
    },
    deletePage(e) {
      const t = p(e);
      return c((r) => r.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = p(e);
      return c((r) => r.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = p(e);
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
      const r = ee(t), n = p(e);
      return c(
        (s) => r ? s.getBlockTree(n) : s.getBlock(n)
      );
    },
    getPage(e, t) {
      ee(t) && i("Unsupported");
      const r = p(e);
      return c((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = p(e);
      return c((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = p(e), s = O(t), o = H(r);
      return c((a) => a.insertBlock(n, s, o));
    },
    updateBlock(e, t, r = {}) {
      const n = p(e), s = O(t), o = u(r);
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      for (const l of Object.keys(o))
        l === "schema" && i("Unsupported"), l !== "properties" && i("Invalid_request");
      const a = "properties" in o ? o.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request"), Object.keys(a).length > 32 && i("Resource_limit");
      for (const [l, I] of Object.entries(a))
        E(l), I !== null && !["string", "number", "boolean"].includes(typeof I) && i("Unsupported");
      return c(
        (l) => l.updateBlock(
          n,
          s,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const s = p(e), o = E(t), a = u(r);
      return a === null && i("Invalid_request"), typeof a != "string" && typeof a != "number" && typeof a != "boolean" && i("Unsupported"), he(n, ["reset", "entityId"], !0), c((l) => l.upsertBlockProperty(s, o, a));
    },
    removeBlockProperty(e, t) {
      const r = p(e), n = E(t);
      return c((s) => s.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = p(e);
      return c((r) => r.getPageLinkedReferences(t));
    }
  }),
  DB: q({
    q: re,
    datascriptQuery: re
  }),
  state: Ie,
  ui: h,
  useSettingsSchema(e) {
    if (!S) return Promise.reject(new j("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && i("Invalid_request");
    const t = e.map((r) => {
      const n = u(r);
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
      const r = u(t);
      return typeof r != "boolean" && typeof r != "number" && typeof r != "string" && i("Unsupported"), c((n) => n.updateSetting(e, r));
    }
  }),
  Network: q({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = ae(e);
      return Pe(await c((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = ae(e), n = Oe(t);
      await Be();
      const s = u(await c((a) => a.networkFetchStream(r)));
      (!s || typeof s != "object" || Array.isArray(s) || typeof s.streamId != "number" || !Number.isInteger(
        s.streamId
      )) && i("Invalid_request");
      const o = s.streamId;
      return D.set(o, n), q({ streamId: o });
    }
  }),
  UI: q({
    registerPanel(e) {
      if (!S) return Promise.reject(new j("Unsupported"));
      const t = u(e);
      (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 2 || typeof t.key != "string" || typeof t.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t.key) || !t.title.length) && i("Invalid_request"), (_(t.key) > 64 || _(t.title) > 128) && i("Resource_limit");
      const r = { key: t.key, title: t.title };
      return c((n) => n.registerSurface(r));
    },
    async setTree(e, t) {
      const r = W(e), n = /* @__PURE__ */ new Map(), s = await C(t, 0, [r], n);
      await c((o) => o.setUiTree(r, s)), J(n);
    },
    async panel(e, t) {
      return ce("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return ce("popup", e, t);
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
      const r = W(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await c((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = W(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await c((n) => n.exportSurfaceSvg(r, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return U("key", e);
    }
  }),
  App: q({
    navigate(e) {
      return c((t) => t.navigate(ie(e)));
    },
    openInSidebar(e) {
      return c((t) => t.openInSidebar(ie(e)));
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
      return Z("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return Z("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return Z("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return U("settings", e);
    },
    onThemeModeChanged(e) {
      return U("theme", e);
    },
    onGraphChanged(e) {
      return U("graph", e);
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
  Commands: q({
    registerEditorCommand(e, t) {
      if (!S) return Promise.reject(new j("Unsupported"));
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
          (o) => T(o, async () => {
            const a = await t();
            return u(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: m });
Object.defineProperty(globalThis, "console", {
  value: q({
    log: (...e) => x("info", e),
    info: (...e) => x("info", e),
    warn: (...e) => x("warn", e),
    error: (...e) => x("error", e),
    debug: (...e) => x("debug", e)
  })
});
async function T(e, t) {
  z && i("Invalid_request"), z = e;
  try {
    const r = await t();
    for (; B.size; ) await Promise.all([...B]);
    return r;
  } finally {
    try {
      for (; $.length; ) {
        const r = $.shift();
        await c((n) => n.log(r.level, r.text));
      }
      K = 0;
    } finally {
      z = null;
    }
  }
}
async function xe(e) {
  if (S && i("Invalid_request"), F) return [];
  S = !0;
  try {
    return await T(e, async () => {
      N = be(await c((r) => r.getPluginInfo())), F = !0;
      const t = [];
      for (const r of V.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const n = r.callback?.(N);
            return r.resolve(), n;
          }).then(
            () => r.resolve(),
            (n) => {
              throw r.reject(n), n;
            }
          )
        );
      for (await Promise.all(t); B.size; ) await Promise.all([...B]);
      return [];
    });
  } catch (t) {
    for (const r of V.splice(0))
      r.reject(t);
    throw t;
  } finally {
    S = !1;
  }
}
const ue = [
  { value: "name-asc", label: "A→Z" },
  { value: "name-desc", label: "Z→A" },
  { value: "count-desc", label: "Most used" },
  { value: "count-asc", label: "Least used" }
];
m.ready(async () => {
  await m.useSettingsSchema([
    {
      key: "sortType",
      type: "enum",
      title: "Sort order",
      default: "name-asc",
      choices: ["name-asc", "name-desc", "count-asc", "count-desc"]
    }
  ]);
  const e = m.state([]), t = m.state(""), r = m.state("name-asc"), n = m.state(""), s = m.state(""), o = m.state([]), a = m.state("");
  async function l(b) {
    try {
      const f = await m.DB.q(
        `[:find ?bt ?pt ?buuid ?tuuid
          :in $ ?tname
          :where
          [?tag :block/title ?tname]
          [?tag :block/uuid ?tuuid]
          [?b :block/tags ?tag]
          [?b :block/title ?bt]
          [?b :block/page ?p]
          [?p :block/title ?pt]
          [?b :block/uuid ?buuid]]`,
        b
      ), g = [];
      if (Array.isArray(f)) {
        for (const d of f)
          if (Array.isArray(d) && typeof d[0] == "string") {
            let A = d[0];
            typeof d[3] == "string" && (A = A.split(`#[[${d[3]}]]`).join(`#${b}`)), g.push({
              text: A,
              page: typeof d[1] == "string" ? d[1] : "",
              uuid: typeof d[2] == "string" ? d[2] : ""
            });
          }
      }
      o.value = g, a.value = b;
    } catch {
      o.value = [], a.value = b;
    }
  }
  function I(b) {
    s.value === b ? s.value = "" : (s.value = b, l(b));
  }
  async function v() {
    const b = await m.Settings.all(), f = String(b.sortType ?? "name-asc");
    r.value = ue.some((g) => g.value === f) ? f : "name-asc";
  }
  async function w() {
    try {
      const b = await m.DB.q(
        `[:find ?t (count-distinct ?b)
          :where
          [?b :block/tags ?tag]
          [?tag :block/title ?t]]`
      ), f = [];
      if (Array.isArray(b))
        for (const g of b)
          Array.isArray(g) && typeof g[0] == "string" && typeof g[1] == "number" && f.push({ name: g[0], count: g[1] });
      e.value = f, n.value = "";
    } catch {
      n.value = "query failed";
    }
  }
  function P() {
    const b = t.value.toLowerCase(), g = [...e.value.filter((d) => d.name.toLowerCase().includes(b))];
    switch (r.value) {
      case "name-asc":
        g.sort((d, A) => d.name.localeCompare(A.name));
        break;
      case "name-desc":
        g.sort((d, A) => A.name.localeCompare(d.name));
        break;
      case "count-desc":
        g.sort((d, A) => A.count - d.count);
        break;
      case "count-asc":
        g.sort((d, A) => d.count - A.count);
        break;
    }
    return g;
  }
  await m.App.registerToolbarItem({ key: "tags", label: "Tags", text: "#" }, () => {
    w();
  }), await m.UI.popup({ key: "main", title: "Tags" }, () => {
    if (n.value) return h.text({ content: n.value, size: 12 });
    const b = P();
    return h.column({ gap: 6 }, [
      h.input({
        value: t,
        placeholder: "Search tags",
        onChange: (f) => {
          t.value = String(f.value ?? "");
        }
      }),
      h.row(
        { gap: 4 },
        ue.map(
          (f) => h.button({
            label: f.label,
            variant: r.value === f.value ? "primary" : "ghost",
            onPress: () => {
              r.value = f.value, m.Settings.set("sortType", f.value);
            }
          })
        )
      ),
      b.length === 0 ? h.text({ content: t.value ? "No matching tags" : "No tags found", size: 12 }) : h.scroll(
        h.column(
          { gap: 2 },
          b.slice(0, 200).map((f) => {
            const g = [
              h.button({
                label: `#${f.name}`,
                variant: "ghost",
                onPress: () => I(f.name),
                children: [
                  h.row({ cross: "center", gap: 6 }, [
                    h.text({
                      content: s.value === f.name ? "▾" : "▸",
                      size: 12,
                      color: "#868e96"
                    }),
                    h.text({ content: `#${f.name}`, size: 14 }),
                    h.spacer({ fraction: 1 }),
                    /* count badge: 12px on the original's elevation2
                       chip; the portable approximation is muted small
                       text aligned to the row's trailing edge */
                    h.text({ content: String(f.count), size: 12, color: "#868e96" })
                  ])
                ]
              })
            ];
            if (s.value === f.name)
              if (a.value === f.name && o.value.length > 0)
                for (const d of o.value.slice(0, 100)) {
                  const A = d.text.length > 120 ? d.text.slice(0, 120) + "…" : d.text;
                  g.push(
                    h.button({
                      label: d.text.slice(0, 60),
                      variant: "ghost",
                      onPress: () => {
                        d.uuid && m.App.navigate({ kind: "block", uuid: d.uuid });
                      },
                      children: [
                        h.row({ cross: "center", gap: 6 }, [
                          /* block usage badge: orange family like the
                             original's orange3/orange9 'B' chip */
                          h.text({ content: "B", size: 12, weight: 700, color: "#d9480f" }),
                          h.column({ gap: 0 }, [
                            h.text({ content: A, size: 12 }),
                            d.page ? h.text({ content: d.page, size: 12, color: "#868e96" }) : h.text({ content: "", size: 12 })
                          ])
                        ])
                      ]
                    })
                  );
                }
              else a.value === f.name ? g.push(h.text({ content: "No usage entries", size: 12, color: "#868e96" })) : g.push(h.text({ content: "Loading…", size: 12, color: "#868e96" }));
            return h.column({ gap: 2 }, g);
          })
        )
      )
    ]);
  }), await v(), await w(), await m.App.onGraphChanged(() => {
    w();
  }), await m.App.onSettingsChanged(() => {
    v();
  }), await m.Commands.registerEditorCommand(
    { key: "tags-refresh", label: "Tags: refresh" },
    () => (w(), [])
  );
});
export {
  xe as run
};
