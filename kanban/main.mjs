const be = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class x extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const We = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function a(e) {
  throw new x(e);
}
function w(e) {
  let t = 0;
  for (const r of e) {
    const n = r.codePointAt(0);
    n >= 55296 && n <= 57343 && a("Invalid_request"), t += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return t;
}
function y(e) {
  let t = 0, r = 0;
  const n = /* @__PURE__ */ new Set();
  function i(s) {
    const d = w(s);
    return r += d, (d > 32768 || r > 65536) && a("Resource_limit"), s;
  }
  function o(s, d) {
    if ((++t > 4096 || d > 16 || (r += 16) > 65536) && a("Resource_limit"), s === null) return null;
    if (typeof s == "boolean") return s;
    if (typeof s == "string") return i(s);
    if (typeof s == "number")
      return Number.isFinite(s) || a("Invalid_request"), s;
    (typeof s != "object" || n.has(s)) && a("Invalid_request");
    const l = Array.isArray(s), c = Object.getPrototypeOf(s);
    (l ? c !== Array.prototype : c !== Object.prototype && c !== null) && a("Invalid_request"), n.add(s);
    try {
      const f = Object.getOwnPropertyDescriptors(s);
      if (Reflect.ownKeys(f).some((b) => typeof b != "string") && a("Invalid_request"), l)
        return s.length > 4096 && a("Resource_limit"), Object.keys(f).length !== s.length + 1 && a("Invalid_request"), Array.from({ length: s.length }, (b, v) => {
          const A = f[String(v)];
          return (!A || !("value" in A)) && a("Invalid_request"), o(A.value, d + 1);
        });
      const h = /* @__PURE__ */ Object.create(null);
      for (const b of Object.keys(f)) {
        const v = f[b];
        "value" in v || a("Invalid_request"), h[i(b)] = o(v.value, d + 1);
      }
      return h;
    } finally {
      n.delete(s);
    }
  }
  return o(e, 0);
}
function p(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && a("Invalid_request"), e;
  if (typeof e == "string")
    return y(e), e.length || a("Invalid_request"), e;
  const t = y(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && a("Invalid_request"), { uuid: t.uuid };
}
function me(e) {
  if (e === void 0) return !1;
  const t = y(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && a("Invalid_request"), t.includeChildren === !0;
}
function ze(e) {
  typeof e != "string" && a("Invalid_request"), y(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || a("Invalid_request"), t;
}
function I(e) {
  return new Proxy(Object.freeze(e), {
    get(t, r, n) {
      if (r !== "then")
        return typeof r == "string" && !Object.prototype.hasOwnProperty.call(t, r) && a("Unsupported"), Reflect.get(t, r, n);
    }
  });
}
function J(e) {
  const t = y(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && a("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema", "autoOrderedList"].includes(r) && a("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && a("Invalid_request") : (!["before", "sibling", "start", "end"].includes(r) || typeof n != "boolean") && a("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && a("Invalid_request"), t;
}
function N(e, t = !1) {
  const r = y(e);
  (!r || typeof r != "object" || Array.isArray(r)) && a("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && a("Resource_limit");
  for (const [i, o] of n)
    G(i), o === null ? t || a("Invalid_request") : typeof o != "string" && typeof o != "number" && typeof o != "boolean" && a("Unsupported");
  return Object.fromEntries(n);
}
function Le(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && a("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && a("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && a("Invalid_request"), r === "keepUUID" && n && a("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function He(e) {
  const t = y(e);
  let r = 0, n = 0;
  const i = (o) => {
    ++r > 32 && a("Resource_limit"), (!o || typeof o != "object" || Array.isArray(o)) && a("Invalid_request");
    for (const d of Object.keys(o))
      (d === "uuid" || d === "customUUID") && a("Unsupported"), ["content", "properties", "children"].includes(d) || a("Invalid_request");
    typeof o.content != "string" && a("Invalid_request");
    const s = N(
      "properties" in o ? o.properties : {}
    );
    return n += Object.keys(s).length, n > 32 && a("Resource_limit"), "children" in o && !Array.isArray(o.children) && a("Invalid_request"), {
      content: O(o.content),
      properties: s,
      children: Array.isArray(o.children) ? o.children.map(i) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(i);
}
function ke(e) {
  const t = y(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && a("Invalid_request"), N("properties" in t ? t.properties : {});
}
function G(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && a("Invalid_request"), w(e) > 64 && a("Resource_limit"), e;
}
function O(e) {
  return typeof e != "string" && a("Invalid_request"), y(e);
}
function Fe(e, t, r = !1) {
  if (e === void 0) return;
  const n = y(e);
  (!n || typeof n != "object" || Array.isArray(n)) && a("Invalid_request");
  for (const [i, o] of Object.entries(n))
    t.includes(i) || a("Invalid_request"), r && typeof o != "boolean" && a("Invalid_request"), (!r || o !== !1) && a("Unsupported");
}
function Ge(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || a("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > be.length || t.some((r) => !be.includes(r)) || new Set(t).size !== t.length) && a("Invalid_request"), I({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let M = null, Q = null, oe = !1, E = !1;
const R = /* @__PURE__ */ new Set(), ae = [], V = [];
let se = 0;
function le(e) {
  return R.add(e), Promise.prototype.then.call(
    e,
    () => R.delete(e),
    () => R.delete(e)
  ), e;
}
class Ke extends Promise {
  then(t, r) {
    return le(super.then(t, r));
  }
}
function u(e) {
  if (!M) return Promise.reject(new x("Invalid_request"));
  const t = e(M).catch((r) => {
    throw typeof r == "string" && We.has(r) ? new x(r) : r;
  });
  return le(t);
}
function Ze(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new x("Unsupported")) : oe ? e === void 0 ? Promise.resolve() : Promise.reject(new x("Unsupported")) : new Ke(
    (t, r) => ae.push({ callback: e, resolve: t, reject: r })
  );
}
function S(e, t) {
  const r = t.map((n) => {
    if (n instanceof Error) {
      const i = Object.getOwnPropertyDescriptor(n, "message");
      return i ? ((!("value" in i) || typeof i.value != "string") && a("Invalid_request"), i.value) : "Error";
    }
    return typeof n == "string" ? n : JSON.stringify(y(n));
  }).join(" ");
  se += w(r), (se > 8192 || V.length >= 32) && a("Resource_limit"), V.push({ level: e, text: r });
}
function we(e, ...t) {
  (typeof e != "string" || !e.length) && a("Invalid_request");
  const r = y({ query: e, inputs: t });
  return u(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
const je = /* @__PURE__ */ new Map(), ve = /* @__PURE__ */ new Map();
function Qe(e) {
  return u(
    (t) => t.allocateCallback(
      (r, n) => H(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && a("Invalid_request"), t.slot));
}
function Ve(e, t, r) {
  r.set(e, t);
  let n = ve.get(e);
  return n || (n = Qe((i) => {
    const o = je.get(e);
    if (o) return o(i);
  }), ve.set(e, n)), n;
}
function fe(e) {
  for (const [t, r] of e) je.set(t, r);
}
async function T(e, t, r, n) {
  if (t > 64 && a("Resource_limit"), e !== null && typeof e == "object" && ye.has(e))
    return T(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await Ve(r.join("/"), e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return w(e) > 65536 && a("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || a("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && a("Resource_limit");
    const i = [];
    for (let o = 0; o < e.length; o++)
      i.push(await T(e[o], t + 1, [...r, String(o)], n));
    return i;
  }
  if (typeof e == "object") {
    const i = Object.getPrototypeOf(e);
    i !== Object.prototype && i !== null && a("Invalid_request");
    const o = /* @__PURE__ */ Object.create(null);
    for (const s of Object.keys(e))
      w(s) > 128 && a("Resource_limit"), o[s] = await T(
        e[s],
        t + 1,
        [...r, s],
        n
      );
    return o;
  }
  a("Invalid_request");
}
const ce = /* @__PURE__ */ new Map();
let ee = !1;
function Ye() {
  if (ee || ce.size === 0) return;
  ee = !0;
  const e = Promise.resolve().then(async () => {
    ee = !1;
    for (const [t, r] of ce)
      try {
        const n = /* @__PURE__ */ new Map(), i = await T(await r(), 0, [t], n);
        await u((o) => o.setUiTree(t, i)), fe(n);
      } catch (n) {
        if (n instanceof x && n.code === "Invalid_request")
          return;
        S("error", [
          n instanceof Error ? n : String(n)
        ]);
      }
  });
  le(e);
}
const ye = /* @__PURE__ */ new WeakSet();
function Xe(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, Ye());
    }
  };
  return ye.add(r), r;
}
function te(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && a("Invalid_request"), w(e) > 64 && a("Resource_limit"), e;
}
function m(e, t, r) {
  for (const n of Object.keys(e))
    t.includes(n) || a("Invalid_request");
  typeof r != "string" && a("Invalid_request");
}
function g(e, t) {
  return Object.freeze({ type: e, ...t });
}
const Je = I({
  text(e) {
    return typeof e == "string" ? g("text", { content: e }) : (m(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"], "text"), g("text", e));
  },
  button(e) {
    return m(e, ["label", "onPress", "variant", "icon", "children"], "button"), typeof e.onPress != "function" && a("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && a("Invalid_request"), g("button", e);
  },
  input(e) {
    return m(e, ["value", "placeholder", "onChange", "onSubmit"], "input"), typeof e.onChange != "function" && a("Invalid_request"), g("text-input", e);
  },
  checkbox(e) {
    return m(e, ["checked", "label", "onToggle"], "checkbox"), typeof e.onToggle != "function" && a("Invalid_request"), g("checkbox", e);
  },
  link(e) {
    return m(e, ["label", "url"], "link"), g("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? g("column", { children: e }) : (m(e, ["gap", "padding", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "grow", "width", "height", "children"], "column"), g("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? g("row", { children: e }) : (m(e, ["gap", "padding", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "grow", "width", "height", "children"], "row"), g("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return g("grid", { columns: 1, children: e });
    m(e, ["columns", "gap", "padding", "children"], "grid");
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && ye.has(r)) && a("Invalid_request"), g("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return m(e, ["diameter", "fill", "stroke", "strokeWidth"], "circle"), g("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return m(e, ["value", "label", "onChange"], "slider"), typeof e.onChange != "function" && a("Invalid_request"), g("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? g("overlay", { children: e }) : (m(e, ["alignment", "children"], "overlay"), g("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return m(e, ["alignment", "child"], "align"), g("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return m(e, ["child", "opacity", "onHover"], "hoverable"), typeof e.onHover != "function" && a("Invalid_request"), g("hoverable", e);
  },
  scroll(e, t) {
    return t === void 0 ? g("scroll", { child: e }) : ((!t || typeof t != "object" || Array.isArray(t)) && a("Invalid_request"), m(t, ["grow"], "scroll"), g("scroll", { child: e, ...t }));
  },
  divider() {
    return g("divider", {});
  },
  spacer(e) {
    return g("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return g("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? g("canvas", { children: e }) : (m(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "onPointer", "onWheel", "onViewport", "onMeasure"], "canvas"), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean") && a("Invalid_request"), g("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return m(e, ["key", "x", "y", "measure", "child"], "positioned"), e.measure !== void 0 && typeof e.measure != "boolean" && a("Invalid_request"), Object.freeze({ type: "node", ...e });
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
    return m(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"], "image"), g("image", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return m(e, ["tex", "display", "color", "fontSize"], "math"), g("math", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return m(e, ["uuid", "editable"], "block"), g("block", e);
  }
});
function re(e, t, r) {
  if (!E) return Promise.reject(new x("Unsupported"));
  typeof r != "function" && a("Invalid_request");
  const n = y(t);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && a("Invalid_request"), e === "shortcut" && typeof n.binding != "string" && a("Invalid_request");
  const i = {
    kind: e,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (i.icon = n.icon), typeof n.binding == "string" && (i.binding = n.binding), u(
    (o) => o.registerChrome(
      y(i),
      (s) => H(s, async () => (await r(), []))
    )
  );
}
function Ie(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && a("Invalid_request");
  const r = t.kind, n = Object.keys(t);
  if (r === "page") {
    const i = t.title, o = t.uuid;
    if (typeof i == "string" && i.length > 0 && n.length === 2)
      return { kind: r, title: i };
    if (typeof o == "string" && n.length === 2) return { kind: r, uuid: o };
    a("Invalid_request");
  }
  if (r === "block") {
    const i = t.uuid;
    if (typeof i == "string" && n.length === 2) return { kind: r, uuid: i };
    a("Invalid_request");
  }
  if (r === "journal") {
    const i = t.date;
    if (typeof i == "string" && n.length === 2 && /^\d{4}-\d{2}-\d{2}$/.test(i))
      return { kind: r, date: i };
    a("Invalid_request");
  }
  a("Invalid_request");
}
const _e = {
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, xe = {
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function j(e, t) {
  return typeof t != "function" && a("Invalid_request"), _e[e].push(t), xe[e] ? Promise.resolve() : u(
    (r) => r.subscribeEvent(
      e,
      (n, i) => H(n, async () => {
        const o = y(i);
        for (const s of _e[e]) await s(o);
        return [];
      })
    )
  ).then(() => {
    xe[e] = !0;
  });
}
const et = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], tt = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function Ae(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && a("Invalid_request");
  const r = t;
  for (const d of Object.keys(r))
    ["url", "method", "headers", "body"].includes(d) || a("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && a("Invalid_request"), w(r.url) > 2048 && a("Resource_limit");
  const i = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  et.includes(i) || a("Invalid_request");
  const o = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && a("Invalid_request");
    const d = Object.entries(r.headers);
    d.length > 32 && a("Resource_limit");
    const l = /* @__PURE__ */ new Set();
    for (const [c, f] of d) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(c) || w(c) > 64 || typeof f != "string" || /[\u0000-\u001f\u007f]/.test(f)) && a("Invalid_request"), w(f) > 2048 && a("Resource_limit");
      const h = c.toLowerCase();
      (tt.has(h) || l.has(h)) && a("Invalid_request"), l.add(h), o[c] = f;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && a("Invalid_request"), w(r.body) > 24 * 1024 && a("Resource_limit"));
  const s = { url: r.url, method: i, headers: o };
  return typeof r.body == "string" && (s.body = r.body), y(s);
}
function rt(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && a("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && a("Invalid_request"), I({
    status: r.status,
    headers: I({ ...r.headers }),
    body: r.body
  });
}
const W = /* @__PURE__ */ new Map();
let ne = null;
function nt(e) {
  if (e === void 0) return {};
  (!e || typeof e != "object" || Array.isArray(e)) && a("Invalid_request");
  const t = e, r = {};
  for (const n of Object.keys(t)) {
    ["onResponse", "onChunk", "onDone", "onError"].includes(n) || a("Invalid_request");
    const i = t[n];
    typeof i != "function" && a("Invalid_request"), n === "onResponse" ? r.onResponse = i : n === "onChunk" ? r.onChunk = i : n === "onDone" ? r.onDone = i : r.onError = i;
  }
  return r;
}
async function it(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = W.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: I({
      ...e.headers || {}
    })
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (W.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (W.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function ot() {
  return ne || (ne = j(
    "network",
    (e) => it(e)
  )), ne;
}
async function qe(e, t, r) {
  typeof r != "function" && a("Invalid_request");
  const n = y(t), i = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((c) => !i.includes(c)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && a("Invalid_request"), (w(n.key) > 64 || w(n.title) > 128) && a("Resource_limit");
  const o = n.key, s = { key: o, title: n.title, kind: e };
  typeof n.width == "number" && (s.width = n.width), typeof n.height == "number" && (s.height = n.height), typeof n.chrome == "string" && (s.chrome = n.chrome), await u((c) => c.registerSurface(s)), ce.set(o, r);
  const d = /* @__PURE__ */ new Map(), l = await T(await r(), 0, [o], d);
  await u((c) => c.setUiTree(o, l)), fe(d);
}
const k = I({
  ready: Ze,
  get baseInfo() {
    return Q || a("Invalid_request"), Q;
  },
  Editor: I({
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return j("macro-render", e);
    },
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(e) {
      (e === null || typeof e != "object") && a("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await u((r) => r.setBulletThreading(t));
    },
    insertBatchBlock(e, t, r = {}) {
      const n = p(e), i = He(t), o = Le(r);
      return u((s) => s.insertBatchBlock(n, i, o));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = p(e), i = O(t), o = ke(r);
      return u(
        (s) => s.insertPageBlock(n, i, "prepend", o)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = p(e), i = O(t), o = ke(r);
      return u(
        (s) => s.insertPageBlock(n, i, "append", o)
      );
    },
    patchBlockProperties(e, t) {
      const r = p(e), n = N(t, !0);
      return u((i) => i.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = p(e), n = N(t);
      return u((i) => i.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = p(e), i = O(t), o = y(r);
      (!o || typeof o != "object" || Array.isArray(o)) && a("Invalid_request");
      const { properties: s = {}, ...d } = o, l = N(s), c = J(d);
      return u(
        (f) => f.createBlockWithProperties(n, i, c, l)
      );
    },
    getCurrentPageBlocksTree() {
      return u((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return u((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = p(e), n = ze(t);
      return u((i) => i.getBlockProperty(r, n));
    },
    getPageProperties(e) {
      const t = p(e);
      return u((r) => r.getPageProperties(t));
    },
    getTodayPage() {
      return u((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && a("Unsupported"), u((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = p(e);
      return u((r) => r.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = p(e);
      return u((r) => r.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = p(e);
      return u((r) => r.removeBlock(t));
    },
    moveBlock(e, t, r = {}) {
      const n = p(e), i = p(t), o = y(r);
      return (!o || typeof o != "object" || Array.isArray(o) || Object.entries(o).some(
        ([s, d]) => !["before", "children"].includes(s) || typeof d != "boolean"
      ) || o.before && o.children) && a("Invalid_request"), u((s) => s.moveBlock(n, i, o));
    },
    createPage(e, t, r = {}) {
      const n = O(e), i = y(r);
      if (n.trim() || a("Invalid_request"), t !== void 0) {
        const o = y(t);
        (!o || typeof o != "object" || Array.isArray(o)) && a("Invalid_request"), Object.keys(o).length && a("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && a("Invalid_request");
      for (const [o, s] of Object.entries(i))
        o === "customUUID" ? (typeof s != "string" && a("Invalid_request"), J({ customUUID: s })) : o === "redirect" ? s !== !1 && a("Unsupported") : ["journal", "class", "schema"].includes(o) ? a("Unsupported") : a("Invalid_request");
      return u((o) => o.createPage(n, i));
    },
    renamePage(e, t) {
      const r = p(e), n = O(t);
      return n.trim() || a("Invalid_request"), u((i) => i.renamePage(r, n));
    },
    deletePage(e) {
      const t = p(e);
      return u((r) => r.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = p(e);
      return u((r) => r.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = p(e);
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
      const r = me(t), n = p(e);
      return u(
        (i) => r ? i.getBlockTree(n) : i.getBlock(n)
      );
    },
    getPage(e, t) {
      me(t) && a("Unsupported");
      const r = p(e);
      return u((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = p(e);
      return u((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = p(e), i = O(t), o = J(r);
      return u((s) => s.insertBlock(n, i, o));
    },
    updateBlock(e, t, r = {}) {
      const n = p(e), i = O(t), o = y(r);
      (!o || typeof o != "object" || Array.isArray(o)) && a("Invalid_request");
      for (const d of Object.keys(o))
        d === "schema" && a("Unsupported"), d !== "properties" && a("Invalid_request");
      const s = "properties" in o ? o.properties : {};
      (!s || typeof s != "object" || Array.isArray(s)) && a("Invalid_request"), Object.keys(s).length > 32 && a("Resource_limit");
      for (const [d, l] of Object.entries(s))
        G(d), l !== null && !["string", "number", "boolean"].includes(typeof l) && a("Unsupported");
      return u(
        (d) => d.updateBlock(
          n,
          i,
          s
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const i = p(e), o = G(t), s = y(r);
      return s === null && a("Invalid_request"), typeof s != "string" && typeof s != "number" && typeof s != "boolean" && a("Unsupported"), Fe(n, ["reset", "entityId"], !0), u((d) => d.upsertBlockProperty(i, o, s));
    },
    removeBlockProperty(e, t) {
      const r = p(e), n = G(t);
      return u((i) => i.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = p(e);
      return u((r) => r.getPageLinkedReferences(t));
    }
  }),
  DB: I({
    q: we,
    datascriptQuery: we
  }),
  state: Xe,
  ui: Je,
  useSettingsSchema(e) {
    if (!E) return Promise.reject(new x("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && a("Invalid_request");
    const t = e.map((r) => {
      const n = y(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && a("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && a("Invalid_request"), n;
    });
    return u((r) => r.useSettingsSchema(t));
  },
  Settings: I({
    async all() {
      const e = await u((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && a("Invalid_request"), e;
    },
    async get(e) {
      const t = await u((n) => n.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && a("Invalid_request");
      const r = t;
      return Object.prototype.hasOwnProperty.call(r, e) ? r[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && a("Invalid_request");
      const r = y(t);
      return typeof r != "boolean" && typeof r != "number" && typeof r != "string" && a("Unsupported"), u((n) => n.updateSetting(e, r));
    }
  }),
  Network: I({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = Ae(e);
      return rt(await u((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = Ae(e), n = nt(t);
      await ot();
      const i = y(await u((s) => s.networkFetchStream(r)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && a("Invalid_request");
      const o = i.streamId;
      return W.set(o, n), I({
        streamId: o,
        async cancel() {
          W.delete(o), await u((s) => s.networkCancelStream(o));
        }
      });
    }
  }),
  UI: I({
    registerPanel(e) {
      if (!E) return Promise.reject(new x("Unsupported"));
      const t = y(e);
      (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 2 || typeof t.key != "string" || typeof t.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t.key) || !t.title.length) && a("Invalid_request"), (w(t.key) > 64 || w(t.title) > 128) && a("Resource_limit");
      const r = { key: t.key, title: t.title };
      return u((n) => n.registerSurface(r));
    },
    async setTree(e, t) {
      const r = te(e), n = /* @__PURE__ */ new Map(), i = await T(t, 0, [r], n);
      await u((o) => o.setUiTree(r, i)), fe(n);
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
      (typeof e != "string" || typeof t != "boolean") && a("Invalid_request"), await u((r) => r.setSurfaceVisible(e, t));
    },
    /* Anchor a popup surface to a viewport rect. Passing null clears the
       explicit anchor and restores the surface's normal toolbar/cover
       placement. The rect is input geometry, not a layout channel. */
    async setPopupAnchor(e, t) {
      if (typeof e != "string" && a("Invalid_request"), t !== null) {
        (!t || typeof t != "object" || Array.isArray(t)) && a("Invalid_request");
        for (const r of ["x", "y", "width", "height"])
          (typeof t[r] != "number" || !Number.isFinite(t[r])) && a("Invalid_request");
        (t.width < 0 || t.height < 0) && a("Invalid_request");
      }
      await u((r) => r.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const r = te(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && a("Invalid_request"), await u((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = te(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && a("Invalid_request"), await u((n) => n.exportSurfaceSvg(r, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return j("key", e);
    }
  }),
  App: I({
    navigate(e) {
      return u((t) => t.navigate(Ie(e)));
    },
    openInSidebar(e) {
      return u((t) => t.openInSidebar(Ie(e)));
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
       arbitrary assets; shortcut bindings follow the modifiers+key
       grammar and lose to host-reserved bindings. */
    registerToolbarItem(e, t) {
      return re("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return re("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return re("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return j("settings", e);
    },
    onThemeModeChanged(e) {
      return j("theme", e);
    },
    onGraphChanged(e) {
      return j("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return j("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = y(await u((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && a("Invalid_request"), e;
    }
  }),
  Commands: I({
    registerEditorCommand(e, t) {
      if (!E) return Promise.reject(new x("Unsupported"));
      typeof t != "function" && a("Invalid_request");
      const r = y(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((i) => {
        const o = i.codePointAt(0);
        return o < 32 || o >= 127 && o <= 159;
      })) && a("Invalid_request"), (w(r.key) > 64 || w(r.label) > 128) && a("Resource_limit");
      const n = { key: r.key, label: r.label };
      return u(
        (i) => i.registerEditorCommand(
          n,
          (o) => H(o, async () => {
            const s = await t();
            return y(s), s;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: k });
Object.defineProperty(globalThis, "console", {
  value: I({
    log: (...e) => S("info", e),
    info: (...e) => S("info", e),
    warn: (...e) => S("warn", e),
    error: (...e) => S("error", e),
    debug: (...e) => S("debug", e)
  })
});
async function Ee() {
  for (; ; ) {
    for (; R.size; ) await Promise.allSettled([...R]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), R.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function H(e, t) {
  M && a("Invalid_request"), M = e;
  try {
    const r = await t();
    return await Ee(), r;
  } finally {
    try {
      for (; V.length; ) {
        const r = V.shift();
        await u((n) => n.log(r.level, r.text));
      }
      se = 0;
    } finally {
      M = null;
    }
  }
}
async function Kt(e) {
  if (E && a("Invalid_request"), oe) return [];
  E = !0;
  try {
    return await H(e, async () => {
      Q = Ge(await u((r) => r.getPluginInfo())), oe = !0;
      const t = [];
      for (const r of ae.splice(0))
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
      return await Promise.all(t), await Ee(), [];
    });
  } catch (t) {
    for (const r of ae.splice(0))
      r.reject(t);
    throw t;
  } finally {
    E = !1;
  }
}
const Be = "Enter some parameters, data or access the README for more instructions.";
function L(e, t) {
  try {
    const r = e[t];
    return typeof r == "function" ? r.bind(e) : void 0;
  } catch {
    return;
  }
}
async function Se(e, t) {
  const r = L(k.DB, "querySimple");
  if (!r) return null;
  try {
    const n = await r({ text: e, sourceBlockUuid: t });
    return Array.isArray(n) ? n : null;
  } catch (n) {
    return console.warn("kanban simple query failed", n instanceof Error ? n.message : String(n)), null;
  }
}
async function ge(e, t = !1) {
  return t ? k.Editor.getBlock(e, { includeChildren: !0 }) : k.Editor.getBlock(e);
}
async function at(e) {
  const t = L(k.Editor, "registerBlockContextMenuItem");
  if (!t) return !1;
  try {
    return await t({ key: "copy-kanban-html", label: "Copy Kanban HTML" }, e), !0;
  } catch (r) {
    return console.warn("kanban block context registration failed", r instanceof Error ? r.message : String(r)), !1;
  }
}
async function st(e) {
  const t = L(k.UI, "writeClipboardText"), r = L(k.App, "writeClipboardText"), n = t ?? r;
  if (!n) return !1;
  try {
    return await n(e), !0;
  } catch {
    return !1;
  }
}
async function ct() {
  const e = L(k.UI, "showMsg");
  if (e)
    try {
      await e("Kanban HTML copied to clipboard", "warning");
    } catch {
    }
}
function ut(e) {
  return { type: "kanban-rich-text", runs: e };
}
function Re(e) {
  return ut(e);
}
const dt = {
  boardPadding: 5,
  horizontalOverflow: "scroll",
  columnMargin: 5,
  columnPadding: 15,
  columnRadius: 2,
  columnBackground: "#eeeeee",
  columnHoverLift: 8,
  columnHoverTransitionMs: 100,
  headerPaddingBottom: 10,
  headerWeight: 700,
  cardRadius: 3,
  cardBackground: "#ffffff",
  cardPadding: 10,
  cardGap: 7,
  queryButton: {
    color: "#000000",
    borderColor: "#000000",
    borderWidth: 1,
    marginTop: 2,
    marginBottom: 2,
    marginLeft: 10,
    paddingX: 10,
    paddingY: 1,
    radius: 8,
    background: "#eeeeee"
  }
}, lt = {
  boardGap: 8,
  horizontalOverflow: "auto",
  boardMaxHeightViewportPercent: 100,
  columnWidth: 250,
  columnMinWidth: 250,
  columnPadding: 10,
  columnRadius: 3,
  columnBackground: "#ebecf0",
  columnMaxHeightViewportMinus: 48,
  columnVerticalOverflow: "auto",
  titleSize: 14,
  titleWeight: 600,
  titleColor: "#172b4d",
  titlePaddingX: 8,
  titlePaddingY: 10,
  contentPaddingX: 4,
  contentPaddingBottom: 8,
  cardRadius: 3,
  cardBackground: "#ffffff",
  cardHoverBackground: "#f4f5f7",
  cardShadow: "0 1px 0 rgba(9, 30, 66, 0.25)",
  cardMarginBottom: 8,
  cardPaddingX: 8,
  cardPaddingY: 6,
  cardTextSize: 14,
  cardTextColor: "#172b4d",
  overlayOpacity: 0.9,
  overlayRotationDegrees: 2,
  overlayShadow: "0 5px 10px rgba(9, 30, 66, 0.15)",
  activationDelayMs: 100,
  activationTolerancePx: 5,
  tag: {
    background: "#4CAF50",
    color: "#FFFFFF",
    radius: 4,
    paddingX: 10,
    fontScale: 0.8,
    hashPrefix: !0
  }
};
function ft(e, t) {
  const r = e.columns.map((i) => ({
    key: i.key,
    uuid: i.uuid,
    title: i.title,
    cards: i.cards.map((o) => ({
      key: o.key,
      uuid: o.uuid,
      body: Re(o.runs),
      rawContent: o.rawContent
    }))
  })), n = {
    type: "kanban-standard-board",
    occurrenceId: e.occurrenceId,
    sourceBlockUuid: e.sourceBlockUuid,
    revision: e.revision,
    mode: e.mode,
    columns: r,
    cardWidth: e.cardWidth,
    layout: dt,
    emptyText: Be,
    refreshLabel: "Re-render Query Data"
  };
  return e.boardMaxWidth !== void 0 && (n.boardMaxWidth = e.boardMaxWidth), e.showRefresh && (n.onRefresh = t), n;
}
function yt(e, t, r) {
  return {
    type: "kanban-dnd-board",
    occurrenceId: e.occurrenceId,
    sourceBlockUuid: e.sourceBlockUuid,
    revision: e.revision,
    columns: e.columns.map((n) => ({
      key: n.key,
      uuid: n.uuid,
      title: n.title,
      cards: n.cards.map((i) => ({
        key: i.key,
        uuid: i.uuid,
        body: Re(i.runs),
        previewLabel: i.rawContent
      }))
    })),
    layout: lt,
    activeCardUuid: t.activeCardUuid ?? null,
    dropTarget: t.dropTarget ?? null,
    onDragStart: r.onDragStart,
    onDragOver: r.onDragOver,
    onDrop: r.onDrop,
    onDragCancel: r.onDragCancel
  };
}
const gt = [
  "NOW",
  "LATER",
  "DOING",
  "DONE",
  "CANCELLED",
  "CANCELED",
  "IN-PROGRESS",
  "TODO",
  "WAITING",
  "WAIT"
];
function Te(e) {
  return e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function pt(e) {
  let t = e;
  for (const r of gt) {
    const n = new RegExp(`(^|[^\\p{L}\\p{N}_])${Te(r)}(?=$|[^\\p{L}\\p{N}_])`, "u");
    t = t.replace(n, "$1");
  }
  return t;
}
function ht(e) {
  let t = pt(e);
  const r = t.indexOf(":LOGBOOK:");
  return r >= 0 && (t = t.substring(0, r)), (t.includes("SCHEDULED:") || t.includes("DEADLINE:")) && (t = t.replace(/(SCHEDULED|DEADLINE): <\d{4}-\d{2}-\d{2} [A-Za-z]{3} \d{2}:\d{2}>/g, "")), t;
}
const bt = "[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}";
function P(e, t, r, n, i, o) {
  r.lastIndex = 0;
  for (let s = r.exec(t); s; s = r.exec(t)) {
    if (s[0].length === 0) {
      r.lastIndex += 1;
      continue;
    }
    const d = o?.(s) ?? { start: s.index, end: s.index + s[0].length };
    !d || d.end <= d.start || e.push({
      start: d.start,
      end: d.end,
      kind: n,
      priority: i,
      raw: t.slice(d.start, d.end),
      groups: s.slice(1)
    });
  }
}
function mt(e) {
  let t = e[0];
  if (t = t.replace(/[.,;:!?]+$/g, ""), !!t)
    return { start: e.index, end: e.index + t.length };
}
function kt(e) {
  const t = [];
  P(
    t,
    e,
    /!\[([^\]\n]*)\]\((\.\.\/assets\/[^)\s]+)\)(\{[^}\n]*\})?/g,
    "image",
    0
  ), P(t, e, new RegExp(`\\(\\((${bt})\\)\\)`, "g"), "block-ref", 1), P(t, e, /#(?:\[\[(\w+(?:[ \t]+\w+)*)\]\]|(\w+))/g, "tag", 2), P(t, e, /\[\[([^\]\n]+)\]\]/g, "page", 3), P(t, e, /\[([^\]\n]+)\]\((https:\/\/[^\s)]+)\)/gi, "markdown-link", 4), P(t, e, /https:\/\/[^\s<>"']+/gi, "url", 5, mt), P(t, e, /\*\*([^\n]+?)\*\*/g, "bold", 6), P(
    t,
    e,
    /(^|[^*])\*([^*\n]+?)\*(?!\*)/g,
    "italic",
    7,
    (i) => ({
      start: i.index + (i[1]?.length ?? 0),
      end: i.index + i[0].length
    })
  ), t.sort((i, o) => i.start - o.start || i.priority - o.priority || o.end - i.end);
  const r = [];
  let n = -1;
  for (const i of t)
    i.start < n || (r.push(i), n = i.end);
  return r;
}
function Ce(e, t) {
  if (!t) return;
  const r = Te(e), n = new RegExp(`${r}(.*?)(\\d+)`).exec(t);
  if (!n) return;
  const i = Number(n[2]);
  return Number.isFinite(i) && i > 0 ? i : void 0;
}
function wt(e) {
  if (!e || !e.startsWith("../assets/")) return;
  const t = e.slice(10);
  if (!(!t || t.includes("\\") || t.split("/").some((r) => r === "..")))
    return t;
}
function ie(e, t = !1, r = !1) {
  if (!e) return [];
  const n = { kind: "text", text: e };
  return t && (n.bold = !0), r && (n.italic = !0), [n];
}
async function vt(e) {
  try {
    const t = await ge(e);
    if (!t) return null;
    const r = String(t.content ?? t.title ?? ""), n = r.indexOf("id:: ");
    return n >= 0 ? r.substring(0, n) : "";
  } catch {
    return null;
  }
}
async function It(e) {
  if (!e) return [];
  const t = ht(e), r = kt(t), n = /* @__PURE__ */ new Map(), i = r.filter((l) => l.kind === "block-ref").map((l) => l.groups[0]);
  await Promise.all(
    [...new Set(i)].map(async (l) => {
      n.set(l, await vt(l));
    })
  );
  const o = [];
  let s = 0;
  const d = (l) => {
    o.push(...ie(l));
  };
  for (const l of r)
    if (d(t.slice(s, l.start)), s = l.end, l.kind === "bold")
      o.push(...ie(l.groups[0] ?? "", !0));
    else if (l.kind === "italic")
      o.push(...ie(l.groups[1] ?? "", !1, !0));
    else if (l.kind === "page") {
      const c = l.groups[0] ?? "";
      o.push({ kind: "link", text: c, target: { kind: "page", name: c } });
    } else if (l.kind === "tag") {
      const c = l.groups[0] ?? l.groups[1] ?? "", f = c !== "A" && c !== "B" && c !== "C";
      o.push({ kind: "link", text: c, target: { kind: "page", name: c }, badge: f });
    } else if (l.kind === "markdown-link") {
      const c = l.groups[0] ?? "", f = l.groups[1] ?? "";
      o.push({ kind: "link", text: c, target: { kind: "external", url: f } });
    } else if (l.kind === "url") {
      const c = l.raw;
      o.push({ kind: "link", text: c, target: { kind: "external", url: c } });
    } else if (l.kind === "image") {
      const c = wt(l.groups[1]);
      if (!c) {
        d(l.raw);
        continue;
      }
      const f = l.groups[2], h = Ce(":height", f), b = Ce(":width", f), v = {
        kind: "image",
        url: `asset:${c}`,
        alt: l.groups[0] ?? ""
      };
      b !== void 0 && (v.width = b), h !== void 0 && (v.height = h), o.push(v);
    } else if (l.kind === "block-ref") {
      const c = l.groups[0] ?? "", f = n.get(c);
      f == null ? d(l.raw) : o.push({ kind: "link", text: f, target: { kind: "block", uuid: c } });
    }
  return d(t.slice(s)), o;
}
function U(e) {
  const t = e;
  return String(t.content ?? t.title ?? t.fullTitle ?? t.originalName ?? "");
}
function _t(e) {
  return !!e && typeof e == "object" && !Array.isArray(e) && typeof e.uuid == "string";
}
function $(e) {
  if (!e || !Object.prototype.hasOwnProperty.call(e, "children")) return;
  const t = e.children;
  if (Array.isArray(t))
    return t.filter(_t);
}
function q(e) {
  if (typeof e == "string" && e.trim()) return e.trim();
  if (Array.isArray(e)) {
    for (const t of e) {
      const r = q(t);
      if (r) return r;
    }
    return;
  }
  if (e && typeof e == "object") {
    const t = e;
    return q(t.ident) ?? q(t.name) ?? q(t.title) ?? q(t.label) ?? q(t.value);
  }
}
const xt = /* @__PURE__ */ new Set(["TODO", "NOW", "WAIT", "DOING", "LATER", "WAITING", "IN-PROGRESS", "CANCELLED", "CANCELED", "DONE"]);
function Y(e) {
  const t = e;
  let r = q(t.marker) ?? q(t.status);
  if (!r && t.properties && typeof t.properties == "object")
    for (const [s, d] of Object.entries(t.properties)) {
      const l = s.toLowerCase();
      if ((l === "status" || l.endsWith("/status") || l.endsWith(".status")) && (r = q(d), r))
        break;
    }
  if (!r) return;
  let n = r.trim();
  n.startsWith(":") && (n = n.slice(1));
  const i = Math.max(n.lastIndexOf("/"), n.lastIndexOf("."));
  i >= 0 && i + 1 < n.length && (n = n.slice(i + 1));
  const o = n.replace(/[\s_]+/g, "-").toUpperCase();
  return xt.has(o) ? o : n;
}
function At(e) {
  const t = e;
  if ("priority" in t) return t.priority;
  if (t.properties && typeof t.properties == "object")
    for (const [r, n] of Object.entries(t.properties)) {
      const i = r.toLowerCase();
      if (i === "priority" || i.endsWith("/priority") || i.endsWith(".priority")) return n;
    }
}
function qt(e) {
  if (typeof e == "number") return Number.isFinite(e) ? e : NaN;
  if (typeof e == "string" && e.trim() !== "") return Number(e);
  if (e && typeof e == "object") {
    const t = e;
    if (typeof t.sortKey == "number") return t.sortKey;
    if (typeof t.value == "number") return t.value;
  }
  return NaN;
}
async function F(e, t, r) {
  return { key: r, uuid: t, rawContent: e, runs: await It(e) };
}
async function Ct(e) {
  const t = [];
  for (const r of e) {
    const n = {
      key: r.uuid,
      uuid: r.uuid,
      title: U(r),
      cards: []
    }, i = $(r);
    if (i) {
      for (let o = 0; o < i.length; o++) {
        const s = i[o];
        n.cards.push(await F(U(s), s.uuid, `${n.uuid}:${o}:${s.uuid}`));
      }
      t.push(n);
    }
  }
  return t;
}
const Ut = /\{\{query (.*?)\}\}/;
function $e(e) {
  return Ut.exec(e)?.[1];
}
async function Pt(e, t) {
  const r = [];
  for (const n of e) {
    const i = {
      key: n.uuid,
      uuid: n.uuid,
      title: U(n),
      cards: []
    }, o = $(n);
    if (o) {
      for (let s = 0; s < o.length; s++) {
        const d = o[s], l = $e(U(d));
        if (!l) return r;
        const c = await Se(l, t);
        if (!c) return r;
        for (let f = 0; f < c.length; f++) {
          const h = c[f], b = String(h.uuid ?? `anonymous-${s}-${f}`), v = String(h.content ?? h.originalName ?? h.title ?? "");
          i.cards.push(await F(v, b, `${n.uuid}:${s}:${f}:${b}`));
        }
      }
      r.push(i);
    }
  }
  return r;
}
async function Ue(e, t, r) {
  const n = [
    { key: "kanban-lane-1", uuid: e, title: e, cards: [] },
    { key: "kanban-lane-2", uuid: t, title: t, cards: [] },
    { key: "kanban-lane-done", uuid: "DONE", title: "DONE", cards: [] }
  ];
  for (let i = 0; i < r.length; i++) {
    const o = r[i], s = Y(o), d = s === e ? n[0] : s === t ? n[1] : n[2];
    d.cards.push(await F(U(o), o.uuid, `${d.key}:${i}:${o.uuid}`));
  }
  return n;
}
const B = {
  NOW: 2,
  LATER: 5,
  DOING: 4,
  DONE: 111,
  CANCELLED: 8,
  CANCELED: 9,
  "IN-PROGRESS": 7,
  TODO: 1,
  WAITING: 6,
  WAIT: 3,
  default: 999
};
function Ot(e) {
  return [...e].sort((t, r) => {
    const n = t !== void 0 ? B[t] ?? B.default : B.default, i = r !== void 0 ? B[r] ?? B.default : B.default, o = n - i;
    return o || (t > r ? 1 : 0) || (t < r ? -1 : 0);
  });
}
async function jt(e, t) {
  const r = $e(e);
  if (!r) return [];
  const n = await Se(r, t);
  if (!n) return [];
  const i = /* @__PURE__ */ new Set(), o = [];
  for (const c of n) {
    const f = Y(c);
    i.has(f) || (i.add(f), o.push(f));
  }
  const s = Ot(o), d = /* @__PURE__ */ new Map();
  for (const c of s) {
    const f = c ?? "";
    d.set(c, { key: `query-marker:${f}`, uuid: f, title: f, cards: [] });
  }
  const l = n.map((c, f) => ({ row: c, index: f, priority: qt(At(c)) })).sort((c, f) => {
    const h = c.priority, b = f.priority;
    return Number.isNaN(h) || Number.isNaN(b) ? 0 : h - b;
  });
  for (const { row: c, index: f } of l) {
    const h = Y(c), b = d.get(h);
    if (!b) continue;
    const v = String(c.uuid ?? `anonymous-${f}`);
    b.cards.push(await F(String(c.content ?? c.title ?? c.originalName ?? ""), v, `${b.key}:${f}:${v}`));
  }
  return [...d.values()];
}
async function Et(e) {
  const t = [];
  for (const r of e) {
    const n = {
      key: r.uuid,
      uuid: r.uuid,
      title: U(r),
      cards: []
    };
    for (const [i, o] of ($(r) ?? []).entries())
      n.cards.push(await F(U(o), o.uuid, `${r.uuid}:${i}:${o.uuid}`));
    t.push(n);
  }
  return t;
}
function _(e) {
  return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function Bt(e) {
  return e.target.kind === "external" ? e.target.url : e.target.kind === "block" ? `logseq://block/${encodeURIComponent(e.target.uuid)}` : `logseq://page/${encodeURIComponent(e.target.name)}`;
}
function St(e) {
  if (e.kind === "text") {
    let o = _(e.text);
    return e.italic && (o = `<i>${o}</i>`), e.bold && (o = `<b>${o}</b>`), o;
  }
  if (e.kind === "image") {
    const o = `${e.height ? ` height="${e.height}"` : ""}${e.width ? ` width="${e.width}"` : ""}`;
    return `<img src="${_(e.url)}" alt="${_(e.alt)}"${o} />`;
  }
  const t = _(e.text), r = _(Bt(e)), n = e.target.kind === "external" ? ' class="external-link" target="_blank"' : "", i = `<a href="${r}"${e.badge ? ' class="kanban-tag"' : n}>${t}</a>`;
  return e.badge ? `<div>${i}</div>` : i;
}
function De(e) {
  return e.map(St).join("");
}
const Rt = `
.query-btn{color:#000;border:1px solid black;margin-top:2px;margin-bottom:2px;margin-left:10px;padding:1px 10px;border-radius:8px;background-color:#eee}
.kanban-standard-wrapper{color:#000;overflow-x:scroll;white-space:nowrap}
.react-kanban-board{padding:5px;display:flex;flex-direction:row;align-items:flex-start}
.react-kanban-card{border-radius:3px;background-color:#fff;padding:10px;margin-bottom:7px;box-sizing:border-box;white-space:normal}
.react-kanban-card__description{padding-top:0}
.react-kanban-column{padding:15px;border-radius:2px;background-color:#eee;margin:5px;vertical-align:top}
.react-kanban-column:hover{transform:translateY(-8px);transition:all .1s}
.react-kanban-column-header{padding-bottom:10px;font-weight:bold}
.kanban-board{display:flex;gap:8px;overflow-x:auto;align-items:flex-start;overflow-y:auto;height:100%;max-height:100vh}
.kanban-tag{display:inline-block;padding:0 10px;background-color:#4CAF50;color:#FFF;border-radius:4px;font-size:.8rem}
.kanban-tag::before{content:"#";margin-right:2px}
.kanban-board .column{background-color:#ebecf0;border-radius:3px;width:250px;padding:10px;min-width:250px;display:flex;flex-direction:column;max-height:calc(100vh - 48px);overflow-y:auto;box-sizing:content-box}
.kanban-board .column h2{font-size:14px;font-weight:600;padding:10px 8px;margin:0;color:#172b4d}
.kanban-board .column-content{padding:0 4px 8px;flex-grow:1}
.kanban-board .task{background-color:#fff;border-radius:3px;box-shadow:0 1px 0 rgba(9,30,66,.25);cursor:pointer;margin-bottom:8px;padding:6px 8px;font-size:14px;color:#172b4d;word-wrap:break-word}
.kanban-board .task:hover{background-color:#f4f5f7}
.kanban-board .task.dragging{opacity:.9;transform:rotate(2deg);box-shadow:0 5px 10px rgba(9,30,66,.15)}
`;
function Tt(e) {
  if (e.columns.length === 0) return `<div class="wrapper">${_(Be)}</div>`;
  const t = e.boardMaxWidth ? ` style="max-width:${e.boardMaxWidth}px"` : "", r = e.columns.map((i) => {
    const o = i.cards.map((s) => `<div class="react-kanban-card" data-block-uuid="${_(s.uuid)}" style="min-width:${e.cardWidth}px;max-width:${e.cardWidth}px"><div class="react-kanban-card__description">${De(s.runs)}</div></div>`).join("");
    return `<div class="react-kanban-column" data-column-uuid="${_(i.uuid)}"><div class="react-kanban-column-header">${_(i.title)}</div><div class="react-kanban-column-body">${o}</div></div>`;
  }).join(""), n = e.showRefresh ? '<button class="query-btn" type="button">Re-render Query Data</button>' : "";
  return `<div class="wrapper kanban-standard-wrapper"${t}><div class="react-kanban-board">${r}</div>${n}</div>`;
}
function $t(e) {
  const t = e.columns.map((r) => {
    const n = r.cards.map((i) => `<div class="task" data-block-uuid="${_(i.uuid)}">${De(i.runs)}</div>`).join("");
    return `<div class="column" data-column-id="${_(r.uuid)}"><h2>${_(r.title)}</h2><div class="column-content">${n}</div></div>`;
  }).join("");
  return `<div class="app"><div class="kanban-board" id="kanbandnd_${_(e.sourceBlockUuid)}_${_(e.occurrenceId)}">${t}</div></div>`;
}
function Dt(e) {
  const t = e.mode === "dnd" ? $t(e) : Tt(e);
  return `<html><head><meta charset="utf-8" /><style>${Rt}</style></head><body>${t}</body></html>`.replace(/\s+/g, " ").trim();
}
function Nt(e) {
  const t = {
    card_w: /card-(.*?)(\d+)/,
    board_w: /board-(.*?)(\d+)/,
    data_type: /(query-tasks|query|tasks)/i
  }, r = {
    card_w: "",
    board_w: "",
    data_type: ""
  };
  for (const n of Object.keys(t)) {
    const i = t[n].exec(e);
    i && i[2] ? r[n] = i[2] : i && i[0] ? r[n] = i[0] : delete r[n];
  }
  return r;
}
function Pe(e) {
  if (!e) return;
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
const D = /* @__PURE__ */ new Map();
function C(e) {
  return typeof e == "string" ? e : "";
}
function Mt(e) {
  return typeof e == "number" && Number.isFinite(e) ? e : -1;
}
function Ne(e, t, r) {
  let n = D.get(e);
  return n ? (n.sourceBlockUuid = t, n.mode = r, n.activeCardUuid = void 0, n.dropTarget = void 0) : (n = { slot: e, sourceBlockUuid: t, mode: r, revision: 0 }, D.set(e, n)), n;
}
async function z(e, t) {
  try {
    await k.UI.setTree(e.slot, t), e.lastTree = t;
  } catch (r) {
    throw r instanceof Error && /stale|invalid|unsupported/i.test(r.message) && D.delete(e.slot), r;
  }
}
async function pe(e, t) {
  const r = Ne(e, t, "standard"), n = await ge(t, !0);
  if (!n) return;
  const i = $(n);
  if (!i || i.length === 0) return;
  const o = i[0];
  if (!o) return;
  const s = $(o);
  if (!s || s.length === 0) return;
  const d = Nt(U(o)), l = d.data_type ?? "";
  let c, f = "data";
  if (l === "tasks") {
    f = "tasks";
    const A = s.map((Me) => Y(Me));
    A.includes("TODO") || A.includes("DOING") ? c = await Ue("TODO", "DOING", s) : c = await Ue("NOW", "LATER", s);
  } else if (l === "query-tasks") {
    f = "query-tasks";
    const A = s[0] ? U(s[0]) : "";
    if (!A) return;
    c = await jt(A, t);
  } else l === "query" ? (f = "query", c = await Pt(s, t)) : c = await Ct(s);
  r.revision += 1;
  const h = Pe(d.board_w), b = {
    occurrenceId: e,
    sourceBlockUuid: t,
    mode: f,
    revision: r.revision,
    columns: c,
    cardWidth: Pe(d.card_w) ?? 250,
    ...h === void 0 ? {} : { boardMaxWidth: h },
    /* Preserve the visible query affordance, but bind it directly to this
       board. The release registered provideModel only in query-tasks, leaving
       query boards dependent on global state and writing a temporary blank
       block; both quirks are deliberately corrected. */
    showRefresh: f === "query" && c.length > 0
  };
  r.lastModel = b;
  const v = ft(b, async () => {
    await pe(e, t);
  });
  await z(r, v);
}
async function he(e, t) {
  const r = Ne(e, t, "dnd"), n = await ge(t, !0);
  if (!n) return;
  const i = $(n);
  if (!i) return;
  const o = await Et(i);
  r.revision += 1;
  const s = {
    occurrenceId: e,
    sourceBlockUuid: t,
    mode: "dnd",
    revision: r.revision,
    columns: o,
    cardWidth: 250,
    showRefresh: !1
  };
  r.lastModel = s, r.activeCardUuid = void 0, r.dropTarget = void 0, await z(r, Z(r, s));
}
function ue(e) {
  const t = e ?? {};
  return {
    occurrenceId: C(t.occurrenceId),
    cardUuid: C(t.cardUuid),
    fromColumnUuid: C(t.fromColumnUuid) || void 0,
    revision: Mt(t.revision)
  };
}
function Oe(e) {
  const t = ue(e), r = e ?? {}, n = r.placement === "first" || r.placement === "before" ? r.placement : "after";
  return {
    ...t,
    toColumnUuid: C(r.toColumnUuid),
    placement: n,
    anchorUuid: C(r.anchorUuid) || void 0
  };
}
function K(e, t) {
  const r = e.lastModel;
  if (!(!r || r.mode !== "dnd") && !(!t.occurrenceId || t.occurrenceId !== e.slot) && !(t.revision !== r.revision || t.revision !== e.revision))
    return r;
}
function Z(e, t) {
  return yt(
    t,
    { activeCardUuid: e.activeCardUuid, dropTarget: e.dropTarget },
    {
      onDragStart: async (r) => {
        const n = ue(r);
        K(e, n) && (e.activeCardUuid = n.cardUuid, e.dropTarget = void 0, await z(e, Z(e, t)));
      },
      onDragOver: async (r) => {
        const n = Oe(r);
        !K(e, n) || !n.toColumnUuid || (e.dropTarget = {
          columnUuid: n.toColumnUuid,
          placement: n.placement,
          ...n.anchorUuid ? { anchorUuid: n.anchorUuid } : {}
        }, await z(e, Z(e, t)));
      },
      onDragCancel: async (r) => {
        const n = ue(r);
        K(e, n) && (e.activeCardUuid = void 0, e.dropTarget = void 0, await z(e, Z(e, t)));
      },
      onDrop: async (r) => {
        await zt(e, t, Oe(r));
      }
    }
  );
}
function de(e, t) {
  return e.columns.find((r) => r.uuid === t);
}
function X(e, t, r) {
  return de(e, t)?.cards.findIndex((n) => n.uuid === r) ?? -1;
}
function Wt(e, t) {
  if (t.fromColumnUuid !== t.toColumnUuid) return !1;
  const r = X(e, t.fromColumnUuid, t.cardUuid);
  if (r < 0) return !0;
  if (t.placement === "first") return r === 0;
  const n = t.anchorUuid ? X(e, t.toColumnUuid, t.anchorUuid) : -1;
  return n < 0 ? !0 : t.placement === "before" ? r === n - 1 : r === n + 1;
}
async function zt(e, t, r) {
  if (e.activeCardUuid = void 0, e.dropTarget = void 0, !K(e, r) || !r.cardUuid || !r.fromColumnUuid || !r.toColumnUuid || !r.placement) return;
  const n = de(t, r.fromColumnUuid), i = de(t, r.toColumnUuid), o = X(t, r.fromColumnUuid, r.cardUuid);
  if (!(!n || !i || o < 0) && r.anchorUuid !== r.cardUuid && !(r.anchorUuid && X(t, r.toColumnUuid, r.anchorUuid) < 0) && !Wt(t, r))
    try {
      if (r.placement === "first")
        await k.Editor.moveBlock(r.cardUuid, r.toColumnUuid, { children: !0 });
      else if (r.placement === "before" && r.anchorUuid)
        await k.Editor.moveBlock(r.cardUuid, r.anchorUuid, { before: !0 });
      else if (r.placement === "after" && r.anchorUuid)
        await k.Editor.moveBlock(r.cardUuid, r.anchorUuid, { before: !1, children: !1 });
      else
        return;
    } catch (s) {
      console.error("Error moving block:", s instanceof Error ? s.message : String(s));
    } finally {
      await he(e.slot, e.sourceBlockUuid).catch(() => {
      });
    }
}
async function Lt(e) {
  const t = C(e.slot), r = C(e.name), i = (Array.isArray(e.arguments) ? e.arguments.map(String) : [])[0] ?? "";
  if (!t || r && r !== "renderer" || !i) return;
  if (e.phase === "unmount" || e.unmounted === !0) {
    D.delete(t);
    return;
  }
  const o = C(e.blockUuid) || C(e.uuid);
  if (o)
    try {
      i.startsWith(":kanbandnd_") ? await he(t, o) : i.startsWith(":kanban_") && await pe(t, o);
    } catch (s) {
      console.error("kanban render failed", s instanceof Error ? s.message : String(s));
    }
}
async function Ht() {
  for (const e of [...D.values()])
    try {
      e.mode === "dnd" ? await he(e.slot, e.sourceBlockUuid) : await pe(e.slot, e.sourceBlockUuid);
    } catch {
    }
}
function Ft(e, t) {
  const r = [...D.values()].filter((n) => n.sourceBlockUuid === e && n.lastModel);
  return r.sort((n, i) => n.slot === t ? -1 : i.slot === t ? 1 : n.mode !== i.mode ? n.mode === "dnd" ? -1 : 1 : 0), r;
}
async function Gt(e) {
  const t = e.blockUuid ?? e.uuid ?? "";
  if (!t) return;
  const r = Ft(t, e.occurrenceId)[0];
  if (!r?.lastModel) return;
  const n = Dt(r.lastModel);
  await st(n) && await ct();
}
k.ready(async () => {
  await k.Editor.onMacroRenderer(Lt), await k.App.onGraphChanged(() => Ht()), await k.Commands.registerEditorCommand({ key: "kanban", label: "Kanban" }, async () => {
    const t = await k.Editor.checkEditing();
    return t ? [{ kind: "insertText", text: `{{renderer :kanban_${t}}}` }] : [];
  }), await k.Commands.registerEditorCommand({ key: "kanban-dnd", label: "Kanban (DND)" }, async () => {
    const t = await k.Editor.checkEditing();
    return t ? [{ kind: "insertText", text: `{{renderer :kanbandnd_${t}}}` }] : [];
  }), await at((t) => Gt(t)) || console.warn("Copy Kanban HTML is unavailable until the host block-context contribution lands");
});
export {
  Kt as run
};
