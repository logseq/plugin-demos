const Ut = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class oe extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const Wn = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function c(e) {
  throw new oe(e);
}
function V(e) {
  let t = 0;
  for (const n of e) {
    const i = n.codePointAt(0);
    i >= 55296 && i <= 57343 && c("Invalid_request"), t += i < 128 ? 1 : i < 2048 ? 2 : i < 65536 ? 3 : 4;
  }
  return t;
}
function E(e) {
  let t = 0, n = 0;
  const i = /* @__PURE__ */ new Set();
  function r(a) {
    const u = V(a);
    return n += u, (u > 32768 || n > 65536) && c("Resource_limit"), a;
  }
  function s(a, u) {
    if ((++t > 4096 || u > 16 || (n += 16) > 65536) && c("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return r(a);
    if (typeof a == "number")
      return Number.isFinite(a) || c("Invalid_request"), a;
    (typeof a != "object" || i.has(a)) && c("Invalid_request");
    const f = Array.isArray(a), d = Object.getPrototypeOf(a);
    (f ? d !== Array.prototype : d !== Object.prototype && d !== null) && c("Invalid_request"), i.add(a);
    try {
      const p = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(p).some((w) => typeof w != "string") && c("Invalid_request"), f)
        return a.length > 4096 && c("Resource_limit"), Object.keys(p).length !== a.length + 1 && c("Invalid_request"), Array.from({ length: a.length }, (w, P) => {
          const T = p[String(P)];
          return (!T || !("value" in T)) && c("Invalid_request"), s(T.value, u + 1);
        });
      const g = /* @__PURE__ */ Object.create(null);
      for (const w of Object.keys(p)) {
        const P = p[w];
        "value" in P || c("Invalid_request"), g[r(w)] = s(P.value, u + 1);
      }
      return g;
    } finally {
      i.delete(a);
    }
  }
  return s(e, 0);
}
function M(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && c("Invalid_request"), e;
  if (typeof e == "string")
    return E(e), e.length || c("Invalid_request"), e;
  const t = E(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && c("Invalid_request"), { uuid: t.uuid };
}
function Xt(e) {
  if (e === void 0) return !1;
  const t = E(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && c("Invalid_request"), t.includeChildren === !0;
}
function Fn(e) {
  typeof e != "string" && c("Invalid_request"), E(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || c("Invalid_request"), t;
}
function ee(e) {
  return new Proxy(Object.freeze(e), {
    get(t, n, i) {
      if (n !== "then")
        return typeof n == "string" && !Object.prototype.hasOwnProperty.call(t, n) && c("Unsupported"), Reflect.get(t, n, i);
    }
  });
}
function sn(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function it(e) {
  const t = E(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && c("Invalid_request");
  for (const [n, i] of Object.entries(t))
    ["properties", "schema", "autoOrderedList"].includes(n) && c("Unsupported"), n === "customUUID" ? (typeof i != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      i
    )) && c("Invalid_request") : (!["before", "sibling", "start", "end"].includes(n) || typeof i != "boolean") && c("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && c("Invalid_request"), t;
}
function Me(e, t = !1) {
  const n = E(e);
  (!n || typeof n != "object" || Array.isArray(n)) && c("Invalid_request");
  const i = Object.entries(n);
  i.length > 32 && c("Resource_limit");
  for (const [r, s] of i)
    We(r), s === null ? t || c("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && c("Unsupported");
  return Object.fromEntries(i);
}
function Gn(e) {
  const t = E(e);
  (!t || typeof t != "object" || Array.isArray(t)) && c("Invalid_request");
  for (const [n, i] of Object.entries(t))
    (n === "uuid" || n === "customUUID") && c("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof i != "boolean") && c("Invalid_request"), n === "keepUUID" && i && c("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function Kn(e) {
  const t = E(e);
  let n = 0, i = 0;
  const r = (s) => {
    ++n > 32 && c("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && c("Invalid_request");
    for (const u of Object.keys(s))
      (u === "uuid" || u === "customUUID") && c("Unsupported"), ["content", "properties", "children"].includes(u) || c("Invalid_request");
    typeof s.content != "string" && c("Invalid_request");
    const a = Me(
      "properties" in s ? s.properties : {}
    );
    return i += Object.keys(a).length, i > 32 && c("Resource_limit"), "children" in s && !Array.isArray(s.children) && c("Invalid_request"), {
      content: le(s.content),
      properties: a,
      children: Array.isArray(s.children) ? s.children.map(r) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(r);
}
function Dt(e) {
  const t = E(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "properties")) && c("Invalid_request"), Me("properties" in t ? t.properties : {});
}
function We(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && c("Invalid_request"), V(e) > 64 && c("Resource_limit"), e;
}
function le(e) {
  return typeof e != "string" && c("Invalid_request"), E(e);
}
function Vn(e, t, n = !1) {
  if (e === void 0) return;
  const i = E(e);
  (!i || typeof i != "object" || Array.isArray(i)) && c("Invalid_request");
  for (const [r, s] of Object.entries(i))
    t.includes(r) || c("Invalid_request"), n && typeof s != "boolean" && c("Invalid_request"), (!n || s !== !1) && c("Unsupported");
}
function Yn(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || c("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > Ut.length || t.some((n) => !Ut.includes(n)) || new Set(t).size !== t.length) && c("Invalid_request"), ee({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let Ce = null, Ge = null, ut = !1, pe = !1;
const _e = /* @__PURE__ */ new Set(), ht = [], Ke = [];
let ft = 0;
function yt(e) {
  return _e.add(e), Promise.prototype.then.call(
    e,
    () => _e.delete(e),
    () => _e.delete(e)
  ), e;
}
class Zn extends Promise {
  then(t, n) {
    return yt(super.then(t, n));
  }
}
function m(e) {
  if (!Ce) return Promise.reject(new oe("Invalid_request"));
  const t = e(Ce).catch((n) => {
    throw typeof n == "string" && Wn.has(n) ? new oe(n) : n;
  });
  return yt(t);
}
function Qn(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new oe("Unsupported")) : ut ? e === void 0 ? Promise.resolve() : Promise.reject(new oe("Unsupported")) : new Zn(
    (t, n) => ht.push({ callback: e, resolve: t, reject: n })
  );
}
function ve(e, t) {
  const n = t.map((i) => {
    if (i instanceof Error) {
      const r = Object.getOwnPropertyDescriptor(i, "message");
      return r ? ((!("value" in r) || typeof r.value != "string") && c("Invalid_request"), r.value) : "Error";
    }
    return typeof i == "string" ? i : JSON.stringify(E(i));
  }).join(" ");
  ft += V(n), (ft > 8192 || Ke.length >= 32) && c("Resource_limit"), Ke.push({ level: e, text: n });
}
function Lt(e, ...t) {
  (typeof e != "string" || !e.length) && c("Invalid_request");
  const n = E({ query: e, inputs: t });
  return m(
    (i) => i.datascriptQuery(n.query, n.inputs)
  );
}
const on = /* @__PURE__ */ new Map(), Ht = /* @__PURE__ */ new Map();
function Jn(e) {
  return m(
    (t) => t.allocateCallback(
      (n, i) => Te(n, async () => (await e(i ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && c("Invalid_request"), t.slot));
}
function ei(e, t, n) {
  n.set(e, t);
  let i = Ht.get(e);
  return i || (i = Jn((r) => {
    const s = on.get(e);
    if (s) return s(r);
  }), Ht.set(e, i)), i;
}
function mt(e) {
  for (const [t, n] of e) on.set(t, n);
}
async function xe(e, t, n, i) {
  if (t > 64 && c("Resource_limit"), e !== null && typeof e == "object" && bt.has(e))
    return xe(e.value, t, n, i);
  if (typeof e == "function")
    return { slot: await ei(n.join("/"), e, i) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return V(e) > 65536 && c("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || c("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && c("Resource_limit");
    const r = [];
    for (let s = 0; s < e.length; s++)
      r.push(await xe(e[s], t + 1, [...n, String(s)], i));
    return r;
  }
  if (typeof e == "object") {
    const r = Object.getPrototypeOf(e);
    r !== Object.prototype && r !== null && c("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e))
      V(a) > 128 && c("Resource_limit"), s[a] = await xe(
        e[a],
        t + 1,
        [...n, a],
        i
      );
    return s;
  }
  c("Invalid_request");
}
const dt = /* @__PURE__ */ new Map();
let rt = !1;
function ti() {
  if (rt || dt.size === 0) return;
  rt = !0;
  const e = Promise.resolve().then(async () => {
    rt = !1;
    for (const [t, n] of dt)
      try {
        const i = /* @__PURE__ */ new Map(), r = await xe(await n(), 0, [t], i);
        await m((s) => s.setUiTree(t, r)), mt(i);
      } catch (i) {
        if (i instanceof oe && i.code === "Invalid_request")
          return;
        ve("error", [
          i instanceof Error ? i : String(i)
        ]);
      }
  });
  yt(e);
}
const bt = /* @__PURE__ */ new WeakSet();
function ni(e) {
  let t = e;
  const n = {
    get value() {
      return t;
    },
    set value(i) {
      Object.is(i, t) || (t = i, ti());
    }
  };
  return bt.add(n), n;
}
function st(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && c("Invalid_request"), V(e) > 64 && c("Resource_limit"), e;
}
function U(e, t, n) {
  for (const i of Object.keys(e))
    t.includes(i) || c("Invalid_request");
  typeof n != "string" && c("Invalid_request");
}
function q(e, t) {
  return Object.freeze({ type: e, ...t });
}
const v = ee({
  text(e) {
    return typeof e == "string" ? q("text", { content: e }) : (U(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"], "text"), q("text", e));
  },
  button(e) {
    return U(e, ["label", "onPress", "variant", "icon", "children"], "button"), typeof e.onPress != "function" && c("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && c("Invalid_request"), q("button", e);
  },
  input(e) {
    return U(e, ["value", "placeholder", "onChange", "onSubmit"], "input"), typeof e.onChange != "function" && c("Invalid_request"), q("text-input", e);
  },
  checkbox(e) {
    return U(e, ["checked", "label", "onToggle"], "checkbox"), typeof e.onToggle != "function" && c("Invalid_request"), q("checkbox", e);
  },
  link(e) {
    return U(e, ["label", "url"], "link"), q("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? q("column", { children: e }) : (U(e, ["gap", "padding", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "children"], "column"), q("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? q("row", { children: e }) : (U(e, ["gap", "padding", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "children"], "row"), q("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return q("grid", { columns: 1, children: e });
    U(e, ["columns", "gap", "padding", "children"], "grid");
    const n = e.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && bt.has(n)) && c("Invalid_request"), q("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return U(e, ["diameter", "fill", "stroke", "strokeWidth"], "circle"), q("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return U(e, ["value", "label", "onChange"], "slider"), typeof e.onChange != "function" && c("Invalid_request"), q("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? q("overlay", { children: e }) : (U(e, ["alignment", "children"], "overlay"), q("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return U(e, ["alignment", "child"], "align"), q("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return U(e, ["child", "opacity", "onHover"], "hoverable"), typeof e.onHover != "function" && c("Invalid_request"), q("hoverable", e);
  },
  scroll(e) {
    return q("scroll", { child: e });
  },
  divider() {
    return q("divider", {});
  },
  spacer(e) {
    return q("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return q("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? q("canvas", { children: e }) : (U(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "onPointer", "onWheel", "onViewport", "onMeasure"], "canvas"), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean") && c("Invalid_request"), q("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return U(e, ["key", "x", "y", "measure", "child"], "positioned"), e.measure !== void 0 && typeof e.measure != "boolean" && c("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return U(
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
    return U(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"], "image"), q("image", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return U(e, ["tex", "display", "color", "fontSize"], "math"), q("math", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return U(e, ["uuid", "editable"], "block"), q("block", e);
  }
});
function ot(e, t, n) {
  if (!pe) return Promise.reject(new oe("Unsupported"));
  typeof n != "function" && c("Invalid_request");
  const i = E(t);
  (!i || typeof i.key != "string" || typeof i.label != "string" || !i.key.length || !i.label.length || i.key.length > 64 || i.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(i.key)) && c("Invalid_request"), e === "shortcut" && typeof i.binding != "string" && c("Invalid_request");
  const r = {
    kind: e,
    key: i.key,
    label: i.label
  };
  return typeof i.icon == "string" && (r.icon = i.icon), typeof i.text == "string" && i.text.length > 0 && i.text.length <= 8 && (r.text = i.text), i.flip === !0 && (r.flip = !0), typeof i.binding == "string" && (r.binding = i.binding), m(
    (s) => s.registerChrome(
      E(r),
      (a) => Te(a, async () => (await n(), []))
    )
  );
}
function Wt(e) {
  const t = E(e);
  (!t || typeof t != "object" || Array.isArray(t)) && c("Invalid_request");
  const n = t.kind, i = Object.keys(t);
  if (n === "page") {
    const r = t.title, s = t.uuid;
    if (typeof r == "string" && r.length > 0 && i.length === 2)
      return { kind: n, title: r };
    if (typeof s == "string" && i.length === 2) return { kind: n, uuid: s };
    c("Invalid_request");
  }
  if (n === "block") {
    const r = t.uuid;
    if (typeof r == "string" && i.length === 2) return { kind: n, uuid: r };
    c("Invalid_request");
  }
  if (n === "journal") {
    const r = t.date;
    if (typeof r == "string" && i.length === 2 && /^\d{4}-\d{2}-\d{2}$/.test(r))
      return { kind: n, date: r };
    c("Invalid_request");
  }
  c("Invalid_request");
}
const Ft = {
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: []
}, Gt = {
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1
};
function $e(e, t) {
  return typeof t != "function" && c("Invalid_request"), Ft[e].push(t), Gt[e] ? Promise.resolve() : m(
    (n) => n.subscribeEvent(
      e,
      (i, r) => Te(i, async () => {
        const s = E(r);
        for (const a of Ft[e]) await a(s);
        return [];
      })
    )
  ).then(() => {
    Gt[e] = !0;
  });
}
const ii = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], ri = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function si(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return e;
  const t = Object.create(Object.getPrototypeOf(e));
  for (const n of Reflect.ownKeys(e)) {
    const i = Object.getOwnPropertyDescriptor(e, n);
    i && (typeof n == "string" && (n === "method" || n === "headers" || n === "body") && "value" in i && i.value === void 0 || Object.defineProperty(t, n, i));
  }
  return t;
}
function Kt(e) {
  const t = E(si(e));
  (!t || typeof t != "object" || Array.isArray(t)) && c("Invalid_request");
  const n = t;
  for (const u of Object.keys(n))
    ["url", "method", "headers", "body"].includes(u) || c("Invalid_request");
  const i = typeof n.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(n.url)?.[1] : void 0;
  (typeof n.url != "string" || i === void 0 || i.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(i)) && c("Invalid_request"), V(n.url) > 2048 && c("Resource_limit");
  const r = n.method === void 0 ? "GET" : String(n.method).toUpperCase();
  ii.includes(r) || c("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (n.headers !== void 0) {
    (!n.headers || typeof n.headers != "object" || Array.isArray(n.headers)) && c("Invalid_request");
    const u = Object.entries(n.headers);
    u.length > 32 && c("Resource_limit");
    const f = /* @__PURE__ */ new Set();
    for (const [d, p] of u) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(d) || V(d) > 64 || typeof p != "string" || /[\u0000-\u001f\u007f]/.test(p)) && c("Invalid_request"), V(p) > 2048 && c("Resource_limit");
      const g = d.toLowerCase();
      (ri.has(g) || f.has(g)) && c("Invalid_request"), f.add(g), s[d] = p;
    }
  }
  n.body !== void 0 && (typeof n.body != "string" && c("Invalid_request"), V(n.body) > 24 * 1024 && c("Resource_limit"));
  const a = { url: n.url, method: r, headers: s };
  return typeof n.body == "string" && (a.body = n.body), E(a);
}
function oi(e) {
  const t = E(e);
  (!t || typeof t != "object" || Array.isArray(t)) && c("Invalid_request");
  const n = t;
  return (typeof n.status != "number" || !Number.isInteger(n.status) || !n.headers || typeof n.headers != "object" || Array.isArray(n.headers) || typeof n.body != "string") && c("Invalid_request"), ee({
    status: n.status,
    headers: sn(n.headers),
    body: n.body
  });
}
const Fe = /* @__PURE__ */ new Map();
let at = null;
function ai(e) {
  if (e === void 0) return {};
  (!e || typeof e != "object" || Array.isArray(e)) && c("Invalid_request");
  const t = e, n = {};
  for (const i of Object.keys(t)) {
    ["onResponse", "onChunk", "onDone", "onError"].includes(i) || c("Invalid_request");
    const r = t[i];
    typeof r != "function" && c("Invalid_request"), i === "onResponse" ? n.onResponse = r : i === "onChunk" ? n.onChunk = r : i === "onDone" ? n.onDone = r : n.onError = r;
  }
  return n;
}
async function li(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const n = Fe.get(t);
  if (!n) return;
  const i = e.type;
  i === "response" && n.onResponse ? await n.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: sn(
      e.headers || {}
    )
  }) : i === "chunk" && n.onChunk ? await n.onChunk(typeof e.chunk == "string" ? e.chunk : "") : i === "done" ? (Fe.delete(t), n.onDone && await n.onDone({ truncated: e.truncated === !0 })) : i === "error" && (Fe.delete(t), n.onError && await n.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function ci() {
  return at || (at = $e(
    "network",
    (e) => li(e)
  )), at;
}
async function Vt(e, t, n) {
  typeof n != "function" && c("Invalid_request");
  const i = E(t), r = ["key", "title", "width", "height", "chrome"];
  (!i || typeof i != "object" || Array.isArray(i) || Object.keys(i).some((d) => !r.includes(d)) || typeof i.key != "string" || typeof i.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(i.key) || !i.title.length || i.width !== void 0 && (typeof i.width != "number" || i.width <= 0 || i.width > 1) || i.height !== void 0 && (typeof i.height != "number" || i.height <= 0 || i.height > 1) || i.chrome !== void 0 && i.chrome !== "framed" && i.chrome !== "frameless") && c("Invalid_request"), (V(i.key) > 64 || V(i.title) > 128) && c("Resource_limit");
  const s = i.key, a = { key: s, title: i.title, kind: e };
  typeof i.width == "number" && (a.width = i.width), typeof i.height == "number" && (a.height = i.height), typeof i.chrome == "string" && (a.chrome = i.chrome), await m((d) => d.registerSurface(a)), dt.set(s, n);
  const u = /* @__PURE__ */ new Map(), f = await xe(await n(), 0, [s], u);
  await m((d) => d.setUiTree(s, f)), mt(u);
}
const k = ee({
  ready: Qn,
  get baseInfo() {
    return Ge || c("Invalid_request"), Ge;
  },
  Editor: ee({
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(e) {
      (e === null || typeof e != "object") && c("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await m((n) => n.setBulletThreading(t));
    },
    insertBatchBlock(e, t, n = {}) {
      const i = M(e), r = Kn(t), s = Gn(n);
      return m((a) => a.insertBatchBlock(i, r, s));
    },
    prependBlockInPage(e, t, n = {}) {
      const i = M(e), r = le(t), s = Dt(n);
      return m(
        (a) => a.insertPageBlock(i, r, "prepend", s)
      );
    },
    appendBlockInPage(e, t, n = {}) {
      const i = M(e), r = le(t), s = Dt(n);
      return m(
        (a) => a.insertPageBlock(i, r, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const n = M(e), i = Me(t, !0);
      return m((r) => r.patchBlockProperties(n, i)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const n = M(e), i = Me(t);
      return m((r) => r.patchBlockProperties(n, i)).then(
        () => {
        }
      );
    },
    createBlock(e, t, n = {}) {
      const i = M(e), r = le(t), s = E(n);
      (!s || typeof s != "object" || Array.isArray(s)) && c("Invalid_request");
      const { properties: a = {}, ...u } = s, f = Me(a), d = it(u);
      return m(
        (p) => p.createBlockWithProperties(i, r, d, f)
      );
    },
    getCurrentPageBlocksTree() {
      return m((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return m((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const n = M(e), i = Fn(t);
      return m((r) => r.getBlockProperty(n, i));
    },
    getPageProperties(e) {
      const t = M(e);
      return m((n) => n.getPageProperties(t));
    },
    getTodayPage() {
      return m((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && c("Unsupported"), m((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = M(e);
      return m((n) => n.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = M(e);
      return m((n) => n.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = M(e);
      return m((n) => n.removeBlock(t));
    },
    moveBlock(e, t, n = {}) {
      const i = M(e), r = M(t), s = E(n);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([a, u]) => !["before", "children"].includes(a) || typeof u != "boolean"
      ) || s.before && s.children) && c("Invalid_request"), m((a) => a.moveBlock(i, r, s));
    },
    createPage(e, t, n = {}) {
      const i = le(e), r = E(n);
      if (i.trim() || c("Invalid_request"), t !== void 0) {
        const s = E(t);
        (!s || typeof s != "object" || Array.isArray(s)) && c("Invalid_request"), Object.keys(s).length && c("Unsupported");
      }
      (!r || typeof r != "object" || Array.isArray(r)) && c("Invalid_request");
      for (const [s, a] of Object.entries(r))
        s === "customUUID" ? (typeof a != "string" && c("Invalid_request"), it({ customUUID: a })) : s === "redirect" ? a !== !1 && c("Unsupported") : ["journal", "class", "schema"].includes(s) ? c("Unsupported") : c("Invalid_request");
      return m((s) => s.createPage(i, r));
    },
    renamePage(e, t) {
      const n = M(e), i = le(t);
      return i.trim() || c("Invalid_request"), m((r) => r.renamePage(n, i));
    },
    deletePage(e) {
      const t = M(e);
      return m((n) => n.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = M(e);
      return m((n) => n.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = M(e);
      return m((n) => n.getSiblingBlock("next", t));
    },
    async checkEditing() {
      return (await m((e) => e.getEditingState()))?.blockUuid ?? !1;
    },
    async getEditingBlockContent() {
      return (await m((e) => e.getEditingState()))?.text ?? null;
    },
    getCurrentBlock: () => m((e) => e.getCurrentBlock()),
    getCurrentPage: () => m((e) => e.getCurrentPage()),
    getBlock(e, t) {
      const n = Xt(t), i = M(e);
      return m(
        (r) => n ? r.getBlockTree(i) : r.getBlock(i)
      );
    },
    getPage(e, t) {
      Xt(t) && c("Unsupported");
      const n = M(e);
      return m((i) => i.getPage(n));
    },
    getBlockProperties(e) {
      const t = M(e);
      return m((n) => n.getBlockProperties(t));
    },
    insertBlock(e, t, n) {
      const i = M(e), r = le(t), s = it(n);
      return m((a) => a.insertBlock(i, r, s));
    },
    updateBlock(e, t, n = {}) {
      const i = M(e), r = le(t), s = E(n);
      (!s || typeof s != "object" || Array.isArray(s)) && c("Invalid_request");
      for (const u of Object.keys(s))
        u === "schema" && c("Unsupported"), u !== "properties" && c("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && c("Invalid_request"), Object.keys(a).length > 32 && c("Resource_limit");
      for (const [u, f] of Object.entries(a))
        We(u), f !== null && !["string", "number", "boolean"].includes(typeof f) && c("Unsupported");
      return m(
        (u) => u.updateBlock(
          i,
          r,
          a
        )
      );
    },
    upsertBlockProperty(e, t, n, i) {
      const r = M(e), s = We(t), a = E(n);
      return a === null && c("Invalid_request"), typeof a != "string" && typeof a != "number" && typeof a != "boolean" && c("Unsupported"), Vn(i, ["reset", "entityId"], !0), m((u) => u.upsertBlockProperty(r, s, a));
    },
    removeBlockProperty(e, t) {
      const n = M(e), i = We(t);
      return m((r) => r.removeBlockProperty(n, i));
    },
    getPageLinkedReferences(e) {
      const t = M(e);
      return m((n) => n.getPageLinkedReferences(t));
    }
  }),
  DB: ee({
    q: Lt,
    datascriptQuery: Lt
  }),
  state: ni,
  ui: v,
  useSettingsSchema(e) {
    if (!pe) return Promise.reject(new oe("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && c("Invalid_request");
    const t = e.map((n) => {
      const i = E(n);
      return (!i || typeof i != "object" || Array.isArray(i) || typeof i.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(i.key) || !["boolean", "number", "string", "enum"].includes(String(i.type))) && c("Invalid_request"), i.type === "enum" && !Array.isArray(i.choices) && c("Invalid_request"), i;
    });
    return m((n) => n.useSettingsSchema(t));
  },
  Settings: ee({
    async all() {
      const e = await m((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && c("Invalid_request"), e;
    },
    async get(e) {
      const t = await m((i) => i.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && c("Invalid_request");
      const n = t;
      return Object.prototype.hasOwnProperty.call(n, e) ? n[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && c("Invalid_request");
      const n = E(t);
      return typeof n != "boolean" && typeof n != "number" && typeof n != "string" && c("Unsupported"), m((i) => i.updateSetting(e, n));
    }
  }),
  Network: ee({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = Kt(e);
      return oi(await m((n) => n.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const n = Kt(e), i = ai(t);
      await ci();
      const r = E(await m((a) => a.networkFetchStream(n)));
      (!r || typeof r != "object" || Array.isArray(r) || typeof r.streamId != "number" || !Number.isInteger(
        r.streamId
      )) && c("Invalid_request");
      const s = r.streamId;
      return Fe.set(s, i), ee({ streamId: s });
    }
  }),
  UI: ee({
    registerPanel(e) {
      if (!pe) return Promise.reject(new oe("Unsupported"));
      const t = E(e);
      (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 2 || typeof t.key != "string" || typeof t.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t.key) || !t.title.length) && c("Invalid_request"), (V(t.key) > 64 || V(t.title) > 128) && c("Resource_limit");
      const n = { key: t.key, title: t.title };
      return m((i) => i.registerSurface(n));
    },
    async setTree(e, t) {
      const n = st(e), i = /* @__PURE__ */ new Map(), r = await xe(t, 0, [n], i);
      await m((s) => s.setUiTree(n, r)), mt(i);
    },
    async panel(e, t) {
      return Vt("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return Vt("popup", e, t);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(e, t) {
      (typeof e != "string" || typeof t != "boolean") && c("Invalid_request"), await m((n) => n.setSurfaceVisible(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const n = st(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && c("Invalid_request"), await m((i) => i.exportSurfacePng(n, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const n = st(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && c("Invalid_request"), await m((i) => i.exportSurfaceSvg(n, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return $e("key", e);
    }
  }),
  App: ee({
    navigate(e) {
      return m((t) => t.navigate(Wt(e)));
    },
    openInSidebar(e) {
      return m((t) => t.openInSidebar(Wt(e)));
    },
    /* Browser-style navigation history. These are the portable equivalent
       of Logseq's go/backward and go/forward command invocations. */
    navigateBack() {
      return m((e) => e.navigateBack());
    },
    navigateForward() {
      return m((e) => e.navigateForward());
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
      return ot("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return ot("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return ot("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return $e("settings", e);
    },
    onThemeModeChanged(e) {
      return $e("theme", e);
    },
    onGraphChanged(e) {
      return $e("graph", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = E(await m((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && c("Invalid_request"), e;
    }
  }),
  Commands: ee({
    registerEditorCommand(e, t) {
      if (!pe) return Promise.reject(new oe("Unsupported"));
      typeof t != "function" && c("Invalid_request");
      const n = E(e);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((r) => {
        const s = r.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && c("Invalid_request"), (V(n.key) > 64 || V(n.label) > 128) && c("Resource_limit");
      const i = { key: n.key, label: n.label };
      return m(
        (r) => r.registerEditorCommand(
          i,
          (s) => Te(s, async () => {
            const a = await t();
            return E(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: k });
Object.defineProperty(globalThis, "console", {
  value: ee({
    log: (...e) => ve("info", e),
    info: (...e) => ve("info", e),
    warn: (...e) => ve("warn", e),
    error: (...e) => ve("error", e),
    debug: (...e) => ve("debug", e)
  })
});
async function Te(e, t) {
  Ce && c("Invalid_request"), Ce = e;
  try {
    const n = await t();
    for (; _e.size; ) await Promise.all([..._e]);
    return n;
  } finally {
    try {
      for (; Ke.length; ) {
        const n = Ke.shift();
        await m((i) => i.log(n.level, n.text));
      }
      ft = 0;
    } finally {
      Ce = null;
    }
  }
}
async function dr(e) {
  if (pe && c("Invalid_request"), ut) return [];
  pe = !0;
  try {
    return await Te(e, async () => {
      Ge = Yn(await m((n) => n.getPluginInfo())), ut = !0;
      const t = [];
      for (const n of ht.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const i = n.callback?.(Ge);
            return n.resolve(), i;
          }).then(
            () => n.resolve(),
            (i) => {
              throw n.reject(i), i;
            }
          )
        );
      for (await Promise.all(t); _e.size; ) await Promise.all([..._e]);
      return [];
    });
  } catch (t) {
    for (const n of ht.splice(0))
      n.reject(t);
    throw t;
  } finally {
    pe = !1;
  }
}
function ui(e) {
  var t = 0, n = e.children, i = n && n.length;
  if (!i) t = 1;
  else for (; --i >= 0; ) t += n[i].value;
  e.value = t;
}
function hi() {
  return this.eachAfter(ui);
}
function fi(e) {
  var t = this, n, i = [t], r, s, a;
  do
    for (n = i.reverse(), i = []; t = n.pop(); )
      if (e(t), r = t.children, r) for (s = 0, a = r.length; s < a; ++s)
        i.push(r[s]);
  while (i.length);
  return this;
}
function di(e) {
  for (var t = this, n = [t], i, r; t = n.pop(); )
    if (e(t), i = t.children, i) for (r = i.length - 1; r >= 0; --r)
      n.push(i[r]);
  return this;
}
function pi(e) {
  for (var t = this, n = [t], i = [], r, s, a; t = n.pop(); )
    if (i.push(t), r = t.children, r) for (s = 0, a = r.length; s < a; ++s)
      n.push(r[s]);
  for (; t = i.pop(); )
    e(t);
  return this;
}
function _i(e) {
  return this.eachAfter(function(t) {
    for (var n = +e(t.data) || 0, i = t.children, r = i && i.length; --r >= 0; ) n += i[r].value;
    t.value = n;
  });
}
function gi(e) {
  return this.eachBefore(function(t) {
    t.children && t.children.sort(e);
  });
}
function yi(e) {
  for (var t = this, n = mi(t, e), i = [t]; t !== n; )
    t = t.parent, i.push(t);
  for (var r = i.length; e !== n; )
    i.splice(r, 0, e), e = e.parent;
  return i;
}
function mi(e, t) {
  if (e === t) return e;
  var n = e.ancestors(), i = t.ancestors(), r = null;
  for (e = n.pop(), t = i.pop(); e === t; )
    r = e, e = n.pop(), t = i.pop();
  return r;
}
function bi() {
  for (var e = this, t = [e]; e = e.parent; )
    t.push(e);
  return t;
}
function vi() {
  var e = [];
  return this.each(function(t) {
    e.push(t);
  }), e;
}
function xi() {
  var e = [];
  return this.eachBefore(function(t) {
    t.children || e.push(t);
  }), e;
}
function ki() {
  var e = this, t = [];
  return e.each(function(n) {
    n !== e && t.push({ source: n.parent, target: n });
  }), t;
}
function vt(e, t) {
  var n = new Ve(e), i = +e.value && (n.value = e.value), r, s = [n], a, u, f, d;
  for (t == null && (t = Ii); r = s.pop(); )
    if (i && (r.value = +r.data.value), (u = t(r.data)) && (d = u.length))
      for (r.children = new Array(d), f = d - 1; f >= 0; --f)
        s.push(a = r.children[f] = new Ve(u[f])), a.parent = r, a.depth = r.depth + 1;
  return n.eachBefore(Ai);
}
function wi() {
  return vt(this).eachBefore(Si);
}
function Ii(e) {
  return e.children;
}
function Si(e) {
  e.data = e.data.data;
}
function Ai(e) {
  var t = 0;
  do
    e.height = t;
  while ((e = e.parent) && e.height < ++t);
}
function Ve(e) {
  this.data = e, this.depth = this.height = 0, this.parent = null;
}
Ve.prototype = vt.prototype = {
  constructor: Ve,
  count: hi,
  each: fi,
  eachAfter: pi,
  eachBefore: di,
  sum: _i,
  sort: gi,
  path: yi,
  ancestors: bi,
  descendants: vi,
  leaves: xi,
  links: ki,
  copy: wi
};
const Ei = "2.1.2", Pi = {
  version: Ei
}, { version: $i } = Pi, qi = Object.freeze({
  children: (e) => e.children,
  nodeSize: (e) => e.data.size,
  spacing: 0
});
function ln(e) {
  const t = Object.assign({}, qi, e);
  function n(u) {
    const f = t[u];
    return typeof f == "function" ? f : () => f;
  }
  function i(u) {
    const f = a(s(), u, (d) => d.children);
    return f.update(), f.data;
  }
  function r() {
    const u = n("nodeSize"), f = n("spacing");
    return class an extends vt.prototype.constructor {
      constructor(p) {
        super(p);
      }
      copy() {
        const p = a(this.constructor, this, (g) => g.children);
        return p.each((g) => g.data = g.data.data), p;
      }
      get size() {
        return u(this);
      }
      spacing(p) {
        return f(this, p);
      }
      get nodes() {
        return this.descendants();
      }
      get xSize() {
        return this.size[0];
      }
      get ySize() {
        return this.size[1];
      }
      get top() {
        return this.y;
      }
      get bottom() {
        return this.y + this.ySize;
      }
      get left() {
        return this.x - this.xSize / 2;
      }
      get right() {
        return this.x + this.xSize / 2;
      }
      get root() {
        const p = this.ancestors();
        return p[p.length - 1];
      }
      get numChildren() {
        return this.hasChildren ? this.children.length : 0;
      }
      get hasChildren() {
        return !this.noChildren;
      }
      get noChildren() {
        return this.children === null;
      }
      get firstChild() {
        return this.hasChildren ? this.children[0] : null;
      }
      get lastChild() {
        return this.hasChildren ? this.children[this.numChildren - 1] : null;
      }
      get extents() {
        return (this.children || []).reduce(
          (p, g) => an.maxExtents(p, g.extents),
          this.nodeExtents
        );
      }
      get nodeExtents() {
        return {
          top: this.top,
          bottom: this.bottom,
          left: this.left,
          right: this.right
        };
      }
      static maxExtents(p, g) {
        return {
          top: Math.min(p.top, g.top),
          bottom: Math.max(p.bottom, g.bottom),
          left: Math.min(p.left, g.left),
          right: Math.max(p.right, g.right)
        };
      }
    };
  }
  function s() {
    const u = r(), f = n("nodeSize"), d = n("spacing");
    return class extends u {
      constructor(p) {
        super(p), Object.assign(this, {
          x: 0,
          y: 0,
          relX: 0,
          prelim: 0,
          shift: 0,
          change: 0,
          lExt: this,
          lExtRelX: 0,
          lThr: null,
          rExt: this,
          rExtRelX: 0,
          rThr: null
        });
      }
      get size() {
        return f(this.data);
      }
      spacing(p) {
        return d(this.data, p.data);
      }
      get x() {
        return this.data.x;
      }
      set x(p) {
        this.data.x = p;
      }
      get y() {
        return this.data.y;
      }
      set y(p) {
        this.data.y = p;
      }
      update() {
        return cn(this), un(this), this;
      }
    };
  }
  function a(u, f, d) {
    const p = (g, w) => {
      const P = new u(g);
      Object.assign(P, {
        parent: w,
        depth: w === null ? 0 : w.depth + 1,
        height: 0,
        length: 1
      });
      const T = d(g) || [];
      return P.children = T.length === 0 ? null : T.map((D) => p(D, P)), P.children && Object.assign(P, P.children.reduce(
        (D, Y) => ({
          height: Math.max(D.height, Y.height + 1),
          length: D.length + Y.length
        }),
        P
      )), P;
    };
    return p(f, null);
  }
  return Object.assign(i, {
    nodeSize(u) {
      return arguments.length ? (t.nodeSize = u, i) : t.nodeSize;
    },
    spacing(u) {
      return arguments.length ? (t.spacing = u, i) : t.spacing;
    },
    children(u) {
      return arguments.length ? (t.children = u, i) : t.children;
    },
    hierarchy(u, f) {
      const d = typeof f > "u" ? t.children : f;
      return a(r(), u, d);
    },
    dump(u) {
      const f = n("nodeSize"), d = (p) => (g) => {
        const w = p + "  ", P = p + "    ", { x: T, y: D } = g, Y = f(g), j = g.children || [], L = j.length === 0 ? " " : `,${w}children: [${P}${j.map(d(P)).join(P)}${w}],${p}`;
        return `{ size: [${Y.join(", ")}],${w}x: ${T}, y: ${D}${L}},`;
      };
      return d(`
`)(u);
    }
  }), i;
}
ln.version = $i;
const cn = (e, t = 0) => (e.y = t, (e.children || []).reduce((n, i) => {
  const [r, s] = n;
  cn(i, e.y + e.ySize);
  const a = (r === 0 ? i.lExt : i.rExt).bottom;
  r !== 0 && Ci(e, r, s);
  const u = Ui(a, r, s);
  return [r + 1, u];
}, [0, null]), Mi(e), zi(e), e), un = (e, t, n) => {
  typeof t > "u" && (t = -e.relX - e.prelim, n = 0);
  const i = t + e.relX;
  return e.relX = i + e.prelim - n, e.prelim = 0, e.x = n + e.relX, (e.children || []).forEach((r) => un(r, i, e.x)), e;
}, Mi = (e) => {
  (e.children || []).reduce((t, n) => {
    const [i, r] = t, s = i + n.shift, a = r + s + n.change;
    return n.relX += a, [s, a];
  }, [0, 0]);
}, Ci = (e, t, n) => {
  const i = e.children[t - 1], r = e.children[t];
  let s = i, a = i.relX, u = r, f = r.relX, d = !0;
  for (; s && u; ) {
    s.bottom > n.lowY && (n = n.next);
    const p = a + s.prelim - (f + u.prelim) + s.xSize / 2 + u.xSize / 2 + s.spacing(u);
    (p > 0 || p < 0 && d) && (f += p, Ti(r, p), Oi(e, t, n.index, p)), d = !1;
    const g = s.bottom, w = u.bottom;
    g <= w && (s = Ni(s), s && (a += s.relX)), g >= w && (u = ji(u), u && (f += u.relX));
  }
  !s && u ? Bi(e, t, u, f) : s && !u && Ri(e, t, s, a);
}, Ti = (e, t) => {
  e.relX += t, e.lExtRelX += t, e.rExtRelX += t;
}, Oi = (e, t, n, i) => {
  const r = e.children[t], s = t - n;
  if (s > 1) {
    const a = i / s;
    e.children[n + 1].shift += a, r.shift -= a, r.change -= i - a;
  }
}, ji = (e) => e.hasChildren ? e.firstChild : e.lThr, Ni = (e) => e.hasChildren ? e.lastChild : e.rThr, Bi = (e, t, n, i) => {
  const r = e.firstChild, s = r.lExt, a = e.children[t];
  s.lThr = n;
  const u = i - n.relX - r.lExtRelX;
  s.relX += u, s.prelim -= u, r.lExt = a.lExt, r.lExtRelX = a.lExtRelX;
}, Ri = (e, t, n, i) => {
  const r = e.children[t], s = r.rExt, a = e.children[t - 1];
  s.rThr = n;
  const u = i - n.relX - r.rExtRelX;
  s.relX += u, s.prelim -= u, r.rExt = a.rExt, r.rExtRelX = a.rExtRelX;
}, zi = (e) => {
  if (e.hasChildren) {
    const t = e.firstChild, n = e.lastChild, i = (t.prelim + t.relX - t.xSize / 2 + n.relX + n.prelim + n.xSize / 2) / 2;
    Object.assign(e, {
      prelim: i,
      lExt: t.lExt,
      lExtRelX: t.lExtRelX,
      rExt: n.rExt,
      rExtRelX: n.rExtRelX
    });
  }
}, Ui = (e, t, n) => {
  for (; n !== null && e >= n.lowY; )
    n = n.next;
  return {
    lowY: e,
    index: t,
    next: n
  };
}, qe = Math.PI, pt = 2 * qe, de = 1e-6, Xi = pt - de;
function hn(e) {
  this._ += e[0];
  for (let t = 1, n = e.length; t < n; ++t)
    this._ += arguments[t] + e[t];
}
function Di(e) {
  let t = Math.floor(e);
  if (!(t >= 0)) throw new Error(`invalid digits: ${e}`);
  if (t > 15) return hn;
  const n = 10 ** t;
  return function(i) {
    this._ += i[0];
    for (let r = 1, s = i.length; r < s; ++r)
      this._ += Math.round(arguments[r] * n) / n + i[r];
  };
}
function fn(e, t, n, i) {
  return e === n && t === i;
}
function Li(e) {
  const t = Math.floor(e);
  if (!(t <= 15)) return fn;
  const n = 10 ** t, i = function(r) {
    return Math.round(r * n);
  };
  return function(r, s, a, u) {
    return i(r) === i(a) && i(s) === i(u);
  };
}
class Hi {
  constructor(t) {
    this._x0 = this._y0 = // start of current subpath
    this._x1 = this._y1 = null, this._ = "", this._append = t == null ? hn : Di(t), this._equal = t == null ? fn : Li(t);
  }
  moveTo(t, n) {
    this._append`M${this._x0 = this._x1 = +t},${this._y0 = this._y1 = +n}`;
  }
  closePath() {
    this._x1 !== null && (this._x1 = this._x0, this._y1 = this._y0, this._append`Z`);
  }
  lineTo(t, n) {
    this._append`L${this._x1 = +t},${this._y1 = +n}`;
  }
  quadraticCurveTo(t, n, i, r) {
    this._append`Q${+t},${+n},${this._x1 = +i},${this._y1 = +r}`;
  }
  bezierCurveTo(t, n, i, r, s, a) {
    this._append`C${+t},${+n},${+i},${+r},${this._x1 = +s},${this._y1 = +a}`;
  }
  arcTo(t, n, i, r, s) {
    if (t = +t, n = +n, i = +i, r = +r, s = +s, s < 0) throw new Error(`negative radius: ${s}`);
    let a = this._x1, u = this._y1, f = i - t, d = r - n, p = a - t, g = u - n, w = p * p + g * g;
    if (this._x1 === null)
      this._append`M${this._x1 = t},${this._y1 = n}`;
    else if (w > de) if (!(Math.abs(g * f - d * p) > de) || !s)
      this._append`L${this._x1 = t},${this._y1 = n}`;
    else {
      let P = i - a, T = r - u, D = f * f + d * d, Y = P * P + T * T, j = Math.sqrt(D), L = Math.sqrt(w), ge = s * Math.tan((qe - Math.acos((D + w - Y) / (2 * j * L))) / 2), te = ge / L, ke = ge / j;
      Math.abs(te - 1) > de && this._append`L${t + te * p},${n + te * g}`, this._append`A${s},${s},0,0,${+(g * P > p * T)},${this._x1 = t + ke * f},${this._y1 = n + ke * d}`;
    }
  }
  arc(t, n, i, r, s, a) {
    if (t = +t, n = +n, i = +i, a = !!a, i < 0) throw new Error(`negative radius: ${i}`);
    let u = i * Math.cos(r), f = i * Math.sin(r), d = t + u, p = n + f, g = 1 ^ a, w = a ? r - s : s - r;
    if (this._x1 === null ? this._append`M${d},${p}` : (Math.abs(this._x1 - d) > de || Math.abs(this._y1 - p) > de) && this._append`L${d},${p}`, !!i) {
      if (w < 0 && (w = w % pt + pt), w > Xi)
        this._append`A${i},${i},0,1,${g},${t - u},${n - f}A${i},${i},0,1,${g},${this._x1 = d},${this._y1 = p}`;
      else if (w > de) {
        const P = t + i * Math.cos(s), T = n + i * Math.sin(s);
        if (w >= qe && this._equal(d, p, P, T)) {
          w /= 2;
          let D = r + w;
          this._append`A${i},${i},0,${+(w >= qe)},${g},${t + i * Math.cos(D)},${n + i * Math.sin(D)}`;
        }
        this._append`A${i},${i},0,${+(w >= qe)},${g},${this._x1 = P},${this._y1 = T}`;
      }
    }
  }
  rect(t, n, i, r) {
    this._append`M${this._x0 = this._x1 = +t},${this._y0 = this._y1 = +n}h${i = +i}v${+r}h${-i}Z`;
  }
  toString() {
    return this._;
  }
}
function Yt(e) {
  return function() {
    return e;
  };
}
const Zt = 1e-12;
function Wi(e) {
  let t = 3;
  return e.digits = function(n) {
    if (!arguments.length) return t;
    if (n == null)
      t = null;
    else {
      const i = Math.floor(n);
      if (!(i >= 0)) throw new RangeError(`invalid digits: ${n}`);
      t = i;
    }
    return e;
  }, () => new Hi(t);
}
var Fi = Array.prototype.slice;
function Gi(e) {
  return e[0];
}
function Ki(e) {
  return e[1];
}
class Vi {
  constructor(t, n) {
    this._context = t, this._x = n;
  }
  areaStart() {
    this._line = 0;
  }
  areaEnd() {
    this._line = NaN;
  }
  lineStart() {
    this._point = 0;
  }
  lineEnd() {
    (this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line = 1 - this._line;
  }
  point(t, n) {
    switch (t = +t, n = +n, this._point) {
      case 0: {
        this._point = 1, this._line ? this._context.lineTo(t, n) : this._context.moveTo(t, n);
        break;
      }
      case 1:
        this._point = 2;
      // falls through
      default: {
        this._x ? this._context.bezierCurveTo(this._x0 = (this._x0 + t) / 2, this._y0, this._x0, n, t, n) : this._context.bezierCurveTo(this._x0, this._y0 = (this._y0 + n) / 2, t, this._y0, t, n);
        break;
      }
    }
    this._x0 = t, this._y0 = n;
  }
}
function Yi(e) {
  return new Vi(e, !0);
}
function Zi(e) {
  return e.source;
}
function Qi(e) {
  return e.target;
}
function Ji(e) {
  let t = Zi, n = Qi, i = Gi, r = Ki, s = null, a = null, u = Wi(f);
  function f() {
    let d;
    const p = Fi.call(arguments), g = t.apply(this, p), w = n.apply(this, p);
    if (s == null && (a = e(d = u())), a.lineStart(), p[0] = g, a.point(+i.apply(this, p), +r.apply(this, p)), p[0] = w, a.point(+i.apply(this, p), +r.apply(this, p)), a.lineEnd(), d) return a = null, d + "" || null;
  }
  return f.source = function(d) {
    return arguments.length ? (t = d, f) : t;
  }, f.target = function(d) {
    return arguments.length ? (n = d, f) : n;
  }, f.x = function(d) {
    return arguments.length ? (i = typeof d == "function" ? d : Yt(+d), f) : i;
  }, f.y = function(d) {
    return arguments.length ? (r = typeof d == "function" ? d : Yt(+d), f) : r;
  }, f.context = function(d) {
    return arguments.length ? (d == null ? s = a = null : a = e(s = d), f) : s;
  }, f;
}
function er() {
  return Ji(Yi);
}
function Ye() {
}
function Qt(e, t, n) {
  e._context.bezierCurveTo(
    (2 * e._x0 + e._x1) / 3,
    (2 * e._y0 + e._y1) / 3,
    (e._x0 + 2 * e._x1) / 3,
    (e._y0 + 2 * e._y1) / 3,
    (e._x0 + 4 * e._x1 + t) / 6,
    (e._y0 + 4 * e._y1 + n) / 6
  );
}
function xt(e) {
  this._context = e;
}
xt.prototype = {
  areaStart: function() {
    this._line = 0;
  },
  areaEnd: function() {
    this._line = NaN;
  },
  lineStart: function() {
    this._x0 = this._x1 = this._y0 = this._y1 = NaN, this._point = 0;
  },
  lineEnd: function() {
    switch (this._point) {
      case 3:
        Qt(this, this._x1, this._y1);
      // falls through
      case 2:
        this._context.lineTo(this._x1, this._y1);
        break;
    }
    (this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line = 1 - this._line;
  },
  point: function(e, t) {
    switch (e = +e, t = +t, this._point) {
      case 0:
        this._point = 1, this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t);
        break;
      case 1:
        this._point = 2;
        break;
      case 2:
        this._point = 3, this._context.lineTo((5 * this._x0 + this._x1) / 6, (5 * this._y0 + this._y1) / 6);
      // falls through
      default:
        Qt(this, e, t);
        break;
    }
    this._x0 = this._x1, this._x1 = e, this._y0 = this._y1, this._y1 = t;
  }
};
function dn(e, t) {
  this._basis = new xt(e), this._beta = t;
}
dn.prototype = {
  lineStart: function() {
    this._x = [], this._y = [], this._basis.lineStart();
  },
  lineEnd: function() {
    var e = this._x, t = this._y, n = e.length - 1;
    if (n > 0)
      for (var i = e[0], r = t[0], s = e[n] - i, a = t[n] - r, u = -1, f; ++u <= n; )
        f = u / n, this._basis.point(
          this._beta * e[u] + (1 - this._beta) * (i + f * s),
          this._beta * t[u] + (1 - this._beta) * (r + f * a)
        );
    this._x = this._y = null, this._basis.lineEnd();
  },
  point: function(e, t) {
    this._x.push(+e), this._y.push(+t);
  }
};
(function e(t) {
  function n(i) {
    return t === 1 ? new xt(i) : new dn(i, t);
  }
  return n.beta = function(i) {
    return e(+i);
  }, n;
})(0.85);
function Ze(e, t, n) {
  e._context.bezierCurveTo(
    e._x1 + e._k * (e._x2 - e._x0),
    e._y1 + e._k * (e._y2 - e._y0),
    e._x2 + e._k * (e._x1 - t),
    e._y2 + e._k * (e._y1 - n),
    e._x2,
    e._y2
  );
}
function kt(e, t) {
  this._context = e, this._k = (1 - t) / 6;
}
kt.prototype = {
  areaStart: function() {
    this._line = 0;
  },
  areaEnd: function() {
    this._line = NaN;
  },
  lineStart: function() {
    this._x0 = this._x1 = this._x2 = this._y0 = this._y1 = this._y2 = NaN, this._point = 0;
  },
  lineEnd: function() {
    switch (this._point) {
      case 2:
        this._context.lineTo(this._x2, this._y2);
        break;
      case 3:
        Ze(this, this._x1, this._y1);
        break;
    }
    (this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line = 1 - this._line;
  },
  point: function(e, t) {
    switch (e = +e, t = +t, this._point) {
      case 0:
        this._point = 1, this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t);
        break;
      case 1:
        this._point = 2, this._x1 = e, this._y1 = t;
        break;
      case 2:
        this._point = 3;
      // falls through
      default:
        Ze(this, e, t);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
(function e(t) {
  function n(i) {
    return new kt(i, t);
  }
  return n.tension = function(i) {
    return e(+i);
  }, n;
})(0);
function wt(e, t) {
  this._context = e, this._k = (1 - t) / 6;
}
wt.prototype = {
  areaStart: Ye,
  areaEnd: Ye,
  lineStart: function() {
    this._x0 = this._x1 = this._x2 = this._x3 = this._x4 = this._x5 = this._y0 = this._y1 = this._y2 = this._y3 = this._y4 = this._y5 = NaN, this._point = 0;
  },
  lineEnd: function() {
    switch (this._point) {
      case 1: {
        this._context.moveTo(this._x3, this._y3), this._context.closePath();
        break;
      }
      case 2: {
        this._context.lineTo(this._x3, this._y3), this._context.closePath();
        break;
      }
      case 3: {
        this.point(this._x3, this._y3), this.point(this._x4, this._y4), this.point(this._x5, this._y5);
        break;
      }
    }
  },
  point: function(e, t) {
    switch (e = +e, t = +t, this._point) {
      case 0:
        this._point = 1, this._x3 = e, this._y3 = t;
        break;
      case 1:
        this._point = 2, this._context.moveTo(this._x4 = e, this._y4 = t);
        break;
      case 2:
        this._point = 3, this._x5 = e, this._y5 = t;
        break;
      default:
        Ze(this, e, t);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
(function e(t) {
  function n(i) {
    return new wt(i, t);
  }
  return n.tension = function(i) {
    return e(+i);
  }, n;
})(0);
function It(e, t) {
  this._context = e, this._k = (1 - t) / 6;
}
It.prototype = {
  areaStart: function() {
    this._line = 0;
  },
  areaEnd: function() {
    this._line = NaN;
  },
  lineStart: function() {
    this._x0 = this._x1 = this._x2 = this._y0 = this._y1 = this._y2 = NaN, this._point = 0;
  },
  lineEnd: function() {
    (this._line || this._line !== 0 && this._point === 3) && this._context.closePath(), this._line = 1 - this._line;
  },
  point: function(e, t) {
    switch (e = +e, t = +t, this._point) {
      case 0:
        this._point = 1;
        break;
      case 1:
        this._point = 2;
        break;
      case 2:
        this._point = 3, this._line ? this._context.lineTo(this._x2, this._y2) : this._context.moveTo(this._x2, this._y2);
        break;
      case 3:
        this._point = 4;
      // falls through
      default:
        Ze(this, e, t);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
(function e(t) {
  function n(i) {
    return new It(i, t);
  }
  return n.tension = function(i) {
    return e(+i);
  }, n;
})(0);
function St(e, t, n) {
  var i = e._x1, r = e._y1, s = e._x2, a = e._y2;
  if (e._l01_a > Zt) {
    var u = 2 * e._l01_2a + 3 * e._l01_a * e._l12_a + e._l12_2a, f = 3 * e._l01_a * (e._l01_a + e._l12_a);
    i = (i * u - e._x0 * e._l12_2a + e._x2 * e._l01_2a) / f, r = (r * u - e._y0 * e._l12_2a + e._y2 * e._l01_2a) / f;
  }
  if (e._l23_a > Zt) {
    var d = 2 * e._l23_2a + 3 * e._l23_a * e._l12_a + e._l12_2a, p = 3 * e._l23_a * (e._l23_a + e._l12_a);
    s = (s * d + e._x1 * e._l23_2a - t * e._l12_2a) / p, a = (a * d + e._y1 * e._l23_2a - n * e._l12_2a) / p;
  }
  e._context.bezierCurveTo(i, r, s, a, e._x2, e._y2);
}
function pn(e, t) {
  this._context = e, this._alpha = t;
}
pn.prototype = {
  areaStart: function() {
    this._line = 0;
  },
  areaEnd: function() {
    this._line = NaN;
  },
  lineStart: function() {
    this._x0 = this._x1 = this._x2 = this._y0 = this._y1 = this._y2 = NaN, this._l01_a = this._l12_a = this._l23_a = this._l01_2a = this._l12_2a = this._l23_2a = this._point = 0;
  },
  lineEnd: function() {
    switch (this._point) {
      case 2:
        this._context.lineTo(this._x2, this._y2);
        break;
      case 3:
        this.point(this._x2, this._y2);
        break;
    }
    (this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line = 1 - this._line;
  },
  point: function(e, t) {
    if (e = +e, t = +t, this._point) {
      var n = this._x2 - e, i = this._y2 - t;
      this._l23_a = Math.sqrt(this._l23_2a = Math.pow(n * n + i * i, this._alpha));
    }
    switch (this._point) {
      case 0:
        this._point = 1, this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t);
        break;
      case 1:
        this._point = 2;
        break;
      case 2:
        this._point = 3;
      // falls through
      default:
        St(this, e, t);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
(function e(t) {
  function n(i) {
    return t ? new pn(i, t) : new kt(i, 0);
  }
  return n.alpha = function(i) {
    return e(+i);
  }, n;
})(0.5);
function _n(e, t) {
  this._context = e, this._alpha = t;
}
_n.prototype = {
  areaStart: Ye,
  areaEnd: Ye,
  lineStart: function() {
    this._x0 = this._x1 = this._x2 = this._x3 = this._x4 = this._x5 = this._y0 = this._y1 = this._y2 = this._y3 = this._y4 = this._y5 = NaN, this._l01_a = this._l12_a = this._l23_a = this._l01_2a = this._l12_2a = this._l23_2a = this._point = 0;
  },
  lineEnd: function() {
    switch (this._point) {
      case 1: {
        this._context.moveTo(this._x3, this._y3), this._context.closePath();
        break;
      }
      case 2: {
        this._context.lineTo(this._x3, this._y3), this._context.closePath();
        break;
      }
      case 3: {
        this.point(this._x3, this._y3), this.point(this._x4, this._y4), this.point(this._x5, this._y5);
        break;
      }
    }
  },
  point: function(e, t) {
    if (e = +e, t = +t, this._point) {
      var n = this._x2 - e, i = this._y2 - t;
      this._l23_a = Math.sqrt(this._l23_2a = Math.pow(n * n + i * i, this._alpha));
    }
    switch (this._point) {
      case 0:
        this._point = 1, this._x3 = e, this._y3 = t;
        break;
      case 1:
        this._point = 2, this._context.moveTo(this._x4 = e, this._y4 = t);
        break;
      case 2:
        this._point = 3, this._x5 = e, this._y5 = t;
        break;
      default:
        St(this, e, t);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
(function e(t) {
  function n(i) {
    return t ? new _n(i, t) : new wt(i, 0);
  }
  return n.alpha = function(i) {
    return e(+i);
  }, n;
})(0.5);
function gn(e, t) {
  this._context = e, this._alpha = t;
}
gn.prototype = {
  areaStart: function() {
    this._line = 0;
  },
  areaEnd: function() {
    this._line = NaN;
  },
  lineStart: function() {
    this._x0 = this._x1 = this._x2 = this._y0 = this._y1 = this._y2 = NaN, this._l01_a = this._l12_a = this._l23_a = this._l01_2a = this._l12_2a = this._l23_2a = this._point = 0;
  },
  lineEnd: function() {
    (this._line || this._line !== 0 && this._point === 3) && this._context.closePath(), this._line = 1 - this._line;
  },
  point: function(e, t) {
    if (e = +e, t = +t, this._point) {
      var n = this._x2 - e, i = this._y2 - t;
      this._l23_a = Math.sqrt(this._l23_2a = Math.pow(n * n + i * i, this._alpha));
    }
    switch (this._point) {
      case 0:
        this._point = 1;
        break;
      case 1:
        this._point = 2;
        break;
      case 2:
        this._point = 3, this._line ? this._context.lineTo(this._x2, this._y2) : this._context.moveTo(this._x2, this._y2);
        break;
      case 3:
        this._point = 4;
      // falls through
      default:
        St(this, e, t);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
(function e(t) {
  function n(i) {
    return t ? new gn(i, t) : new It(i, 0);
  }
  return n.alpha = function(i) {
    return e(+i);
  }, n;
})(0.5);
function Jt(e) {
  return e < 0 ? -1 : 1;
}
function en(e, t, n) {
  var i = e._x1 - e._x0, r = t - e._x1, s = (e._y1 - e._y0) / (i || r < 0 && -0), a = (n - e._y1) / (r || i < 0 && -0), u = (s * r + a * i) / (i + r);
  return (Jt(s) + Jt(a)) * Math.min(Math.abs(s), Math.abs(a), 0.5 * Math.abs(u)) || 0;
}
function tn(e, t) {
  var n = e._x1 - e._x0;
  return n ? (3 * (e._y1 - e._y0) / n - t) / 2 : t;
}
function lt(e, t, n) {
  var i = e._x0, r = e._y0, s = e._x1, a = e._y1, u = (s - i) / 3;
  e._context.bezierCurveTo(i + u, r + u * t, s - u, a - u * n, s, a);
}
function _t(e) {
  this._context = e;
}
_t.prototype = {
  areaStart: function() {
    this._line = 0;
  },
  areaEnd: function() {
    this._line = NaN;
  },
  lineStart: function() {
    this._x0 = this._x1 = this._y0 = this._y1 = this._t0 = NaN, this._point = 0;
  },
  lineEnd: function() {
    switch (this._point) {
      case 2:
        this._context.lineTo(this._x1, this._y1);
        break;
      case 3:
        lt(this, this._t0, tn(this, this._t0));
        break;
    }
    (this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line = 1 - this._line;
  },
  point: function(e, t) {
    var n = NaN;
    if (e = +e, t = +t, !(e === this._x1 && t === this._y1)) {
      switch (this._point) {
        case 0:
          this._point = 1, this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t);
          break;
        case 1:
          this._point = 2;
          break;
        case 2:
          this._point = 3, lt(this, tn(this, n = en(this, e, t)), n);
          break;
        default:
          lt(this, this._t0, n = en(this, e, t));
          break;
      }
      this._x0 = this._x1, this._x1 = e, this._y0 = this._y1, this._y1 = t, this._t0 = n;
    }
  }
};
Object.create(_t.prototype).point = function(e, t) {
  _t.prototype.point.call(this, t, e);
};
const yn = /!\[([^\]]*)\]\(([^)\s]+)[^)]*\)/, mn = /\$\$([^$]+?)\$\$/, bn = /(?<![$\\])\$([^$\n]+?)\$(?!\$)/, vn = /\\begin\{equation\}([\s\S]*?)\\end\{equation\}/m;
function tr(e) {
  const t = yn.exec(e);
  if (!t) return { url: null, stripped: e };
  let n = t[2];
  const i = n.toLowerCase();
  if (!/\.(png|jpe?g|webp)(\?.*)?$/.test(i)) return { url: null, stripped: e };
  if (n.indexOf("../assets/") === 0) n = "asset:" + n.substring(10);
  else if (n.indexOf("assets/") === 0) n = "asset:" + n.substring(7);
  else if (n.indexOf("https://") !== 0 && n.indexOf("http://") !== 0) return { url: null, stripped: e };
  return { url: n, stripped: e.replace(t[0], "") };
}
function nr(e) {
  const t = vn.exec(e);
  if (t)
    return { tex: t[1].trim(), stripped: e.replace(t[0], ""), display: !0 };
  const n = mn.exec(e);
  if (n)
    return { tex: n[1].trim(), stripped: e.replace(n[0], ""), display: !0 };
  const i = bn.exec(e);
  return i ? { tex: i[1].trim(), stripped: e.replace(i[0], ""), display: !1 } : { tex: null, stripped: e, display: !1 };
}
function ir(e) {
  const t = e, n = t[":logseq.property.node/display-type"] ?? t.displayType;
  return typeof n == "string" ? n : null;
}
const nn = [
  "#1f77b4",
  "#ff7f0e",
  "#2ca02c",
  "#d62728",
  "#9467bd",
  "#8c564b",
  "#e377c2",
  "#7f7f7f",
  "#bcbd22",
  "#17becf"
], rr = [
  ["space", "Fit window in center"],
  ["shift+space", "Fit window at the left or top edge"],
  ["shift+g", "Fit window at the right or bottom edge"],
  ["0", "Hide all except the central one"],
  ["9", "Show all"],
  ["1-5", "Expand to level 1-5"],
  ["=", "Zoom in"],
  ["-", "Zoom out"],
  ["h", "Level up"],
  ["l", "Level down"],
  ["j", "Expand step by step"],
  ["k", "Collapse step by step"],
  ["arrows / shift+hjkl", "Move mindmap"],
  [".", "Focus into child level"],
  ["b", "Focus out to parent level"],
  [",", "Reset to original tree"],
  ["n", "Focus to next sibling"],
  ["p", "Focus to previous sibling"],
  ["`", "Random change theme"],
  ["mod+b", "Reset theme according to Logseq theme"],
  ["esc / q", "Close the mindmap"],
  ["mod+[ / mod+]", "Go backward / forward"],
  ["?", "Toggle this modal"],
  ["mod+p", "Open pen mode toolbar"],
  ["mod+z / mod+shift+z", "Undo / redo pen stroke"],
  ["mod+1-8", "Select pen color"],
  ["c", "Clear pen strokes"],
  ["s / d / f / t / r / a / e", "Stylus / draw / line / ellipse / rectangle / arrow / eraser"],
  ["alt+= / alt+-", "Increase / decrease pen width"],
  ["ctrl+alt+1/2/3", "Solid / dashed / dotted pen line"],
  ["mod+9 / mod+0", "White / black pen background"]
], be = [
  { key: "light-gray", bg: "#f3f4f6", fg: "#111827", dot: "#e5e7eb" },
  { key: "light-red", bg: "#fee2e2", fg: "#7f1d1d", dot: "#fecaca" },
  { key: "light-blue", bg: "#dbeafe", fg: "#1e3a8a", dot: "#bfdbfe" },
  { key: "light-green", bg: "#dcfce7", fg: "#14532d", dot: "#bbf7d0" },
  { key: "light-yellow", bg: "#fef9c3", fg: "#713f12", dot: "#fef08a" },
  { key: "light-purple", bg: "#f3e8ff", fg: "#581c87", dot: "#fbcfe8" },
  { key: "light-pink", bg: "#fce7f3", fg: "#831843", dot: "#e9d5ff" },
  { key: "light-indigo", bg: "#e0e7ff", fg: "#312e81", dot: "#c7d2fe" },
  { key: "dark-indigo", bg: "#312e81", fg: "#e0e7ff", dot: "#4338ca" },
  { key: "dark-pink", bg: "#831843", fg: "#fce7f3", dot: "#7e22ce" },
  { key: "dark-purple", bg: "#581c87", fg: "#f3e8ff", dot: "#be185d" },
  { key: "dark-yellow", bg: "#713f12", fg: "#fef9c3", dot: "#a16207" },
  { key: "dark-green", bg: "#14532d", fg: "#dcfce7", dot: "#15803d" },
  { key: "dark-blue", bg: "#1e3a8a", fg: "#dbeafe", dot: "#1d4ed8" },
  { key: "dark-red", bg: "#7f1d1d", fg: "#fee2e2", dot: "#b91c1c" },
  { key: "dark-gray", bg: "#111827", fg: "#f3f4f6", dot: "#374151" }
], sr = /\(\(([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})\)\)/g;
async function or(e) {
  const t = [...e.matchAll(sr)];
  if (t.length === 0) return e;
  let n = e;
  for (const i of t)
    try {
      const r = await k.Editor.getBlock(i[1]), s = r?.content ? At(r.content) : "[MISSING BLOCK]";
      n = n.split(i[0]).join(s);
    } catch {
      n = n.split(i[0]).join("[MISSING BLOCK]");
    }
  return n;
}
function At(e) {
  let t = e.split(`
`).filter((i) => i.indexOf(":: ") === -1).join(`
`);
  t = t.replace(/:LOGBOOK:[\s\S]*?:END:/m, "");
  const n = [
    [/#\+BEGIN_WARNING([\s\S]*?)#\+END_WARNING/im, "⚠️ "],
    [/#\+BEGIN_NOTE([\s\S]*?)#\+END_NOTE/im, "ℹ️ "],
    [/#\+BEGIN_TIP([\s\S]*?)#\+END_TIP/im, "💡 "],
    [/#\+BEGIN_CAUTION([\s\S]*?)#\+END_CAUTION/im, "☢️ "],
    [/#\+BEGIN_PINNED([\s\S]*?)#\+END_PINNED/im, "📌 "],
    [/#\+BEGIN_IMPORTANT([\s\S]*?)#\+END_IMPORTANT/im, "🔥 "],
    [/#\+BEGIN_QUOTE([\s\S]*?)#\+END_QUOTE/im, "💬 "],
    [/#\+BEGIN_CENTER([\s\S]*?)#\+END_CENTER/im, ""],
    [/#\+BEGIN_QUERY([\s\S]*?)#\+END_QUERY/im, "🔍 LOGSEQ QUERY"]
  ];
  for (const [i, r] of n)
    t = t.replace(i, (s, a) => r + String(a).trim());
  return t.startsWith("> ") && (t = t.replace(/^> /, "💬 ")), t = t.replace(/(?<!`)\{\{renderer.*?\}\}(?!`)/g, "✨ Renderer"), t = t.replace(/(?<!`)\{\{cloze\s+(.*?)\s*\}\}(?!`)/g, "$1"), t = t.replace(/\\begin\{equation\}/gm, "$$$$"), t = t.replace(/\\end\{equation\}/gm, "$$$$"), t = t.replace(/\[#[ABC]\]\s*/g, ""), t = t.replace(/^\s*[-*+]\s+/gm, ""), t = t.replace(/\[\[([^\]|]*)\|([^\]]*)\]\]/g, "$2"), t = t.replace(/\[\[([^\]]*)\]\]/g, "$1"), t = t.replace(/\(\(([^)]*)\)\)/g, "$1"), t = t.replace(/\[([^\]]*)\]\(\(\([^)]*\)\)\)/g, "$1"), t = t.replace(/\[([^\]]*)\]\(\[\[[^]]*\]\]\)/g, "$1"), t = t.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1"), t = t.replace(/(\*\*|__)(.*?)\1/g, "$2"), t = t.replace(/(\*|_)(.*?)\1/g, "$2"), t = t.replace(/~~(.*?)~~/g, "$1"), t = t.replace(/==(.*?)==/g, "$1"), t = t.replace(/`([^`]*)`/g, "$1"), t.trim();
}
function ar(e) {
  const t = e.content ?? "", n = e.properties;
  if (n) {
    for (const s of Object.keys(n))
      if (s.toLowerCase().indexOf("markmapdisplay") !== -1 && n[s] === "hidden")
        return !1;
  }
  if (t.startsWith(`---
`) || /---+/.test(t.trim())) return !1;
  const i = At(t).replace(/^[#\s]+/, "").trim(), r = Array.isArray(e.children) && e.children.length > 0;
  return i.length > 0 || r || yn.test(t) || mn.test(t) || bn.test(t) || vn.test(t);
}
async function gt(e, t = "r") {
  if (!ar(e)) return null;
  const n = await or(e.content ?? ""), i = tr(n), r = nr(i.stripped), s = ir(e) === "math" && i.stripped.trim() ? { tex: i.stripped.trim(), stripped: "", display: !0 } : r, a = At(s.stripped).replace(/^[#\s]+/, "").trim(), u = e.collapsed === !0, f = [];
  if (!u && Array.isArray(e.children))
    for (let d = 0; d < e.children.length; d++) {
      const p = await gt(e.children[d], `${t}.${d}`);
      p && f.push(p);
    }
  return !a && !i.url && !s.tex && f.length === 0 ? null : {
    title: a || " ",
    imageUrl: i.url,
    mathTex: s.tex,
    mathDisplay: s.display,
    uuid: e.uuid ?? null,
    /* uuid keys are stable across relayout; anonymous nodes fall back to
       their tree path, stable as long as the structure is */
    key: e.uuid ?? `anon-${t}`,
    children: f
  };
}
function lr(e, t, n) {
  return { width: Math.min(320, Math.max(40, e.length * 8 + 18, t ? 116 : 0, n ? 90 : 0)), height: 32 + (t ? 108 : 0) + (n ? 34 : 0) };
}
function cr(e, t) {
  const n = t[e.key];
  return n ? { width: n.width, height: n.height } : lr(e.title, e.imageUrl, e.mathTex);
}
function xn(e, t, n, i) {
  const { width: r, height: s } = cr(e, i);
  return {
    title: e.title,
    imageUrl: e.imageUrl,
    mathTex: e.mathTex,
    mathDisplay: e.mathDisplay,
    uuid: e.uuid,
    key: e.key,
    width: r,
    height: s,
    depth: t,
    branch: n,
    children: e.children.map(
      (a, u) => xn(a, t + 1, t === 0 ? u : n, i)
    )
  };
}
const ct = 12, rn = 60;
function ur(e) {
  const t = ln({
    /* main-axis size carries the depth spacing so children sit one
       HORIZONTAL_SPACING past the parent's right edge — otherwise the
       connector endpoints coincide and linkHorizontal degenerates */
    nodeSize: (u) => [u.data.height + ct, u.data.width + rn],
    spacing: (u, f) => u.parent === f.parent ? 0 : rn / 2
  }), n = t.hierarchy(e);
  t(n);
  const i = [];
  let r = 1 / 0, s = -1 / 0, a = -1 / 0;
  return n.each((u) => {
    const f = u.y, d = u.x;
    i.push({ node: u.data, cx: f, cy: d }), r = Math.min(r, d - (u.data.height + ct) / 2), s = Math.max(s, d + (u.data.height + ct) / 2), a = Math.max(a, f + u.data.width);
  }), { nodes: i, width: a, height: s - r };
}
const hr = er().x((e) => e[0]).y((e) => e[1]);
function fr(e, t, n, i) {
  const r = String(hr({ source: [e, t], target: [n, i] })), s = /^M([-\d.e]+),([-\d.e]+)C([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+)$/.exec(
    r
  );
  if (!s) return [];
  const a = s.slice(1).map(Number);
  return [
    { type: "move", x: a[0] - e, y: a[1] - t },
    { type: "cubic", x1: a[2] - e, y1: a[3] - t, x2: a[4] - e, y2: a[5] - t, x: a[6] - e, y: a[7] - t }
  ];
}
k.ready(async () => {
  const e = k.state(null), t = k.state(!1), n = k.state({});
  await k.useSettingsSchema([
    {
      key: "markmapTheme",
      type: "string",
      default: "auto",
      title: "Mindmap background theme",
      description: "One of the 16 markmap background themes, or auto to follow Logseq"
    }
  ]);
  const i = k.state("light-gray"), r = k.state(!1), s = async () => {
    try {
      return (await k.App.getHostInfo()).preferences?.themeMode === "dark" ? "dark-gray" : "light-gray";
    } catch {
      return "light-gray";
    }
  }, a = async () => {
    r.value = !1, i.value = await s(), k.Settings.set("markmapTheme", "auto");
  }, u = (l) => {
    r.value = !0, i.value = l, k.Settings.set("markmapTheme", l);
  }, f = () => {
    u(be[Math.floor(Math.random() * be.length)].key);
  };
  k.Settings.get("markmapTheme").then(async (l) => {
    typeof l == "string" && be.some((o) => o.key === l) ? (r.value = !0, i.value = l) : i.value = await s();
  }), k.App.onThemeModeChanged(() => {
    r.value || s().then((l) => {
      r.value || (i.value = l);
    });
  });
  const d = {}, p = k.state(0), g = { offsetX: 0, offsetY: 0, scale: 1 }, w = k.state(0), P = k.state(null);
  let T = [], D = [], Y = 0, j = 0, L = 0, ge = 0;
  const te = k.state(!1), ke = k.state(!1), Oe = k.state(!1), we = k.state("auto"), Qe = ["#000000", "#ed153d", "#ed9a26", "#ede215", "#30bd20", "#2656bf", "#c24aed", "#bf6b26"], H = k.state(!1);
  let Et = !0;
  try {
    v.canvas({ panEnabled: !0, children: [] });
  } catch {
    Et = !1;
  }
  const je = k.state("stylus"), Ie = k.state(3), ne = k.state(5), ae = k.state("solid"), ce = k.state(null), W = k.state([]), ye = [], Se = [];
  let me = [], F = null, Je = 0;
  const kn = (l) => {
    F && (Je += 1, !(Je < 6) && (Je = 0, W.value = [...W.value]));
  }, Pt = (l, o = 0) => {
    let _ = o;
    for (const y of l.children)
      _ = Math.max(_, Pt(y, o + 1));
    return _;
  }, wn = () => {
    P.value = null, T = [], D = [], Y = 0;
    const l = e.value;
    ge = l ? Pt(l) : 0, L = ge, j = L;
  }, ue = (l) => {
    e.value = l, wn();
  }, Ae = (l, o, _ = []) => ({
    title: l,
    imageUrl: null,
    mathTex: null,
    mathDisplay: !1,
    uuid: null,
    key: o,
    children: _
  }), In = async () => {
    let l = await k.Editor.getCurrentPage();
    const o = l?.page;
    return l && o?.id != null && (l = await k.Editor.getPage(o.id)), l;
  }, Sn = (l) => String(l?.originalName ?? l?.name ?? "page");
  async function et() {
    t.value = !0;
    try {
      if (we.value === "auto") {
        const _ = await k.Editor.getCurrentBlock();
        if (_?.uuid) {
          const y = await k.Editor.getBlockTree(_.uuid);
          ue(y ? await gt(y) : null), t.value = !1;
          return;
        }
      }
      const l = await In(), o = Sn(l);
      if (we.value === "namespace") {
        const _ = o.split("/")[0], y = await k.Editor.getAllPages(), x = [], S = (I, A) => {
          let $ = x, N = _;
          for (const R of I) {
            N = `${N}/${R}`;
            let C = $.find((B) => B.title === R);
            if (C || (C = Ae(R, `ns-${N}`), $.push(C)), N === A) {
              const B = (y ?? []).find((G) => String(G.originalName ?? G.name ?? "") === A);
              B?.uuid && (C.uuid = String(B.uuid));
            }
            $ = C.children;
          }
        };
        for (const I of y ?? []) {
          const A = String(I.originalName ?? I.name ?? "");
          A.indexOf(`${_}/`) === 0 && S(A.substring(_.length + 1).split("/"), A);
        }
        ue(Ae(_, `ns-${_}`, x));
      } else if (we.value === "reference") {
        const _ = String(l?.uuid ?? l?.name ?? o), x = (await k.Editor.getPageLinkedReferences(_) ?? []).map(([S], I) => ({ ...Ae(String(S.originalName ?? S.name ?? "reference"), `ref-${String(S.uuid ?? I)}`), uuid: S.uuid ? String(S.uuid) : null }));
        ue(Ae(o, `ref-root-${o}`, x));
      } else {
        const _ = we.value === "page" && l?.name ? await k.Editor.getPageBlocksTree(String(l.name)) : await k.Editor.getCurrentPageBlocksTree(), y = [];
        for (const x of _ ?? []) {
          const S = await gt(x);
          S && y.push(S);
        }
        y.length === 0 ? ue(null) : y.length === 1 ? ue(y[0]) : ue({ ...Ae(o, "virtual-root"), children: y });
      }
    } catch {
      ue(null);
    }
    t.value = !1;
  }
  const tt = (l) => {
    we.value = l, et().then(() => Xe());
  }, Ne = async () => {
    await et(), Xe();
  };
  await k.App.registerToolbarItem(
    { key: "mark-map", label: "Open mindmap mode", icon: "tournament", flip: !0 },
    Ne
  ), await k.App.registerShortcut(
    { key: "mark-map-open", label: "Open Markmap", binding: "ctrl+alt+m" },
    Ne
  ), await k.App.registerCommandPalette(
    { key: "mark-map-palette", label: "Markmap: open mindmap mode" },
    Ne
  ), await k.Commands.registerEditorCommand(
    { key: "markmap", label: "Markmap: open mindmap mode" },
    () => (Ne(), [])
  ), k.App.onGraphChanged(() => et());
  const Ee = (l, o) => {
    if (l.key === o) return l;
    for (const _ of l.children) {
      const y = Ee(_, o);
      if (y) return y;
    }
    return null;
  }, Pe = () => {
    const l = e.value;
    if (!l) return null;
    const o = P.value;
    return o ? Ee(l, o) : l;
  }, $t = (l, o) => {
    o(l);
    for (const _ of l.children) $t(_, o);
  }, qt = (l, o) => {
    $t(l, (_) => {
      delete o[_.key];
    });
  }, Be = (l) => {
    const o = { ...n.value };
    qt(l, o), n.value = o;
  }, Re = (l) => {
    g.scale = Math.min(4, Math.max(0.2, g.scale * l)), w.value += 1;
  }, ze = 720, Ue = 480;
  let ie = { width: 400, height: 200 };
  const Mt = () => Math.min(
    2,
    Math.max(0.2, Math.min(ze / ie.width, Ue / ie.height))
  ), Xe = () => {
    const l = Mt();
    g.scale = l, g.offsetX = Math.max(8, (ze - ie.width * l) / 2), g.offsetY = Math.max(8, (Ue - ie.height * l) / 2), w.value += 1;
  }, Ct = (l) => {
    const o = Mt(), _ = ie.width >= ie.height;
    g.scale = o, _ ? (g.offsetX = l === "start" ? 8 : Math.max(8, ze - ie.width * o - 8), g.offsetY = Math.max(8, (Ue - ie.height * o) / 2)) : (g.offsetX = Math.max(8, (ze - ie.width * o) / 2), g.offsetY = l === "start" ? 8 : Math.max(8, Ue - ie.height * o - 8)), w.value += 1;
  }, De = (l) => {
    const o = Pe();
    if (!o) return;
    const _ = { ...n.value };
    qt(o, _);
    const y = (x, S) => {
      S >= l && x.children.length > 0 && (_[x.key] = !0);
      for (const I of x.children) y(I, S + 1);
    };
    y(o, 0), n.value = _;
  }, An = (l) => {
    j = Math.max(0, l), De(j);
  }, En = () => {
    const l = Pe();
    if (!l) return;
    const o = { ...n.value }, _ = (y) => {
      if (o[y.key] === !0 && y.children.length > 0)
        return delete o[y.key], !0;
      for (const x of y.children)
        if (_(x)) return !0;
      return !1;
    };
    _(l) && (n.value = o);
  }, Pn = () => {
    const l = Pe();
    if (!l) return;
    const o = { ...n.value }, _ = (y) => {
      for (let x = y.children.length - 1; x >= 0; x--)
        if (_(y.children[x])) return !0;
      return y.children.length > 0 && o[y.key] !== !0 ? (o[y.key] = !0, !0) : !1;
    };
    _(l) && (n.value = o);
  }, $n = () => {
    const l = Pe();
    if (!l || l.children.length === 0) return;
    T.push(l.key), D.push(Y), Y = 0;
    const o = l.children[Y];
    P.value = o.key, Be(o), L = Math.max(0, L - 1), j = L;
  }, qn = () => {
    if (T.length === 0 || !e.value) return;
    const l = T.pop();
    Y = D.pop() ?? 0;
    const o = Ee(e.value, l);
    o && (P.value = o.key, Be(o), L += 1, j = L);
  }, Tt = (l) => {
    const o = e.value, _ = T[T.length - 1];
    if (!o || !_) return;
    const y = Ee(o, _), x = y?.children[Y + l];
    !y || !x || (Y += l, P.value = x.key);
  }, Mn = () => {
    const l = e.value;
    l && (P.value = null, T = [], D = [], Y = 0, Be(l), L = ge, j = L);
  }, Ot = (l) => {
    const o = l.points;
    if (o.length < 2) return [];
    const [_, y] = o[0], [x, S] = o[o.length - 1], I = (z, Q) => [z - _, Q - y];
    if (l.mode === "draw" || l.mode === "stylus") return o.map(([z, Q]) => I(z, Q));
    const [A, $] = I(x, S);
    if (l.mode === "line" || l.mode === "arrow") return [[0, 0], [A, $]];
    if (l.mode === "rectangle") return [[0, 0], [A, 0], [A, $], [0, $], [0, 0]];
    const N = [], R = A / 2, C = $ / 2, B = Math.abs(A) / 2, G = Math.abs($) / 2, Z = 32;
    for (let z = 0; z <= Z; z++) {
      const Q = z / Z * Math.PI * 2;
      N.push([R + B * Math.cos(Q), C + G * Math.sin(Q)]);
    }
    return N;
  }, Cn = (l, o) => {
    if (l.length < 2) return [];
    if (o === "solid") {
      const S = [{ type: "move", x: l[0][0], y: l[0][1] }];
      for (let I = 1; I < l.length; I++) S.push({ type: "line", x: l[I][0], y: l[I][1] });
      return S;
    }
    const _ = o === "dashed" ? 4 : 1, y = o === "dashed" ? 4 : 7, x = [];
    for (let S = 1; S < l.length; S++) {
      const [I, A] = l[S - 1], [$, N] = l[S], R = Math.hypot($ - I, N - A);
      if (R < 1e-3) continue;
      let C = 0, B = !0;
      for (; C < R; ) {
        const G = Math.min(R - C, B ? _ : y), Z = C / R, z = (C + G) / R;
        B && (x.push({
          type: "move",
          x: I + ($ - I) * Z,
          y: A + (N - A) * Z
        }), x.push({
          type: "line",
          x: I + ($ - I) * z,
          y: A + (N - A) * z
        })), C += G, B = !B;
      }
    }
    return x;
  }, Tn = (l) => {
    if (l.points.length < 2 || l.mode === "eraser") return [];
    const _ = Ot(l), y = Cn(_, l.lineStyle);
    if (l.mode === "arrow" && _.length >= 2) {
      const [x, S] = _[_.length - 1], I = Math.hypot(x, S) || 1, A = x / I, $ = S / I, N = Math.min(14, I / 2) + l.width;
      for (const R of [1, -1]) {
        const C = 30 * Math.PI / 180 * R, B = A * Math.cos(C) - $ * Math.sin(C), G = A * Math.sin(C) + $ * Math.cos(C);
        y.push({ type: "move", x, y: S }), y.push({ type: "line", x: x - B * N, y: S - G * N });
      }
    }
    return y;
  }, On = (l, o, _, y, x, S, I, A) => {
    const $ = (G, Z, z, Q, Le, He) => (z - G) * (He - Z) - (Q - Z) * (Le - G), N = $(l, o, _, y, x, S), R = $(l, o, _, y, I, A), C = $(x, S, I, A, l, o), B = $(x, S, I, A, _, y);
    return N * R < 0 && C * B < 0;
  }, jn = (l, o, _, y, x) => {
    if (l.points.length < 2) return !1;
    const [S, I] = l.points[0], A = Ot(l);
    for (let $ = 1; $ < A.length; $++) {
      const N = S + A[$ - 1][0], R = I + A[$ - 1][1], C = S + A[$][0], B = I + A[$][1];
      if (On(o, _, y, x, N, R, C, B)) return !0;
    }
    return !1;
  }, jt = () => {
    const l = ye.pop();
    if (l) {
      if (l.kind === "add") {
        const o = [...W.value], _ = o.lastIndexOf(l.stroke);
        _ >= 0 && (o.splice(_, 1), W.value = o);
      } else {
        const o = [...W.value];
        for (const _ of [...l.entries].sort((y, x) => y.index - x.index))
          o.splice(Math.min(_.index, o.length), 0, _.stroke);
        W.value = o;
      }
      Se.push(l);
    }
  }, Nt = () => {
    const l = Se.pop();
    if (l) {
      if (l.kind === "add")
        W.value = [...W.value, l.stroke];
      else {
        const o = [...W.value];
        for (const _ of l.entries) {
          const y = o.indexOf(_.stroke);
          y >= 0 && o.splice(y, 1);
        }
        W.value = o;
      }
      ye.push(l);
    }
  }, Bt = () => {
    W.value = [], ye.length = 0, Se.length = 0, me = [];
  }, Nn = (l) => {
    if (!H.value) return;
    const o = l;
    if (!(!o || typeof o.x != "number" || typeof o.y != "number"))
      if (o.type === "down")
        F = {
          mode: je.value,
          color: Qe[Ie.value % Qe.length],
          width: ne.value,
          lineStyle: ae.value,
          points: [[o.x, o.y]]
        }, me = [], Se.length = 0;
      else if (o.type === "move" && F)
        if (F.mode === "eraser") {
          const [_, y] = F.points[F.points.length - 1], x = [...W.value];
          let S = !1;
          for (let I = x.length - 1; I >= 0; I--) {
            const A = x[I];
            jn(A, _, y, o.x, o.y) && (me.push({ index: I, stroke: A }), x.splice(I, 1), S = !0);
          }
          S && (W.value = x), F.points.push([o.x, o.y]);
        } else
          F.points.push([o.x, o.y]), kn();
      else (o.type === "up" || o.type === "cancel") && F && (F.mode === "eraser" ? me.length > 0 && (ye.push({ kind: "erase", entries: me }), me = []) : (F.points.push([o.x, o.y]), W.value = [...W.value, F], ye.push({ kind: "add", stroke: F })), F = null);
  };
  k.UI.onKey((l) => {
    const o = l.key, _ = l.ctrl || l.meta;
    if (_ && o === "p") {
      H.value = !H.value;
      return;
    }
    if (H.value && _ && !l.alt && o >= "1" && o <= "8" && o.length === 1) {
      Ie.value = Number(o) - 1;
      return;
    }
    if (H.value && _ && o === "z") {
      l.shift ? Nt() : jt();
      return;
    }
    if (H.value && _ && l.alt && o >= "1" && o <= "3") {
      ae.value = o === "1" ? "solid" : o === "2" ? "dashed" : "dotted";
      return;
    }
    if (H.value && _ && !l.alt && o === "9") {
      ce.value = "white";
      return;
    }
    if (H.value && _ && !l.alt && o === "0") {
      ce.value = "black";
      return;
    }
    const y = o === "?" || l.shift && o === "/";
    if (_ && o === "b") {
      a();
      return;
    }
    if (_ && (o === "[" || l.code === "BracketLeft")) {
      k.App.navigateBack();
      return;
    }
    if (_ && (o === "]" || l.code === "BracketRight")) {
      k.App.navigateForward();
      return;
    }
    if (H.value && l.alt && !_ && (o === "=" || o === "+")) {
      ne.value = Math.min(10, ne.value + 0.5);
      return;
    }
    if (H.value && l.alt && !_ && o === "-") {
      ne.value = Math.max(1, ne.value - 0.5);
      return;
    }
    if (!(_ || l.alt) && !(te.value && !y && o !== "q" && o !== "Escape" && o !== "." && o !== ",")) {
      if (H.value) {
        const x = {
          s: "stylus",
          d: "draw",
          f: "line",
          t: "ellipse",
          r: "rectangle",
          a: "arrow",
          e: "eraser"
        };
        if (o === "c") {
          Bt();
          return;
        }
        if (x[o]) {
          je.value = x[o];
          return;
        }
      }
      if (y)
        te.value = !te.value;
      else if (o === "q")
        k.UI.setPopupVisible("main", !1);
      else if (o !== "Escape") if (o === "`")
        f();
      else if (o === "-")
        Re(0.8);
      else if (o === "=")
        Re(1.25);
      else if (o === " ")
        l.shift ? Ct("start") : Xe();
      else if (o === "G" && l.shift)
        Ct("end");
      else if (o === "0")
        j = 0, De(0);
      else if (o >= "1" && o <= "5" && o.length === 1)
        An(Number(o));
      else if (o === "9") {
        const x = Pe();
        x && Be(x), j = L;
      } else o === "h" && !l.shift ? (j > 0 && (j -= 1), De(j)) : o === "l" && !l.shift ? (j < L && (j += 1), De(j)) : o === "j" && !l.shift ? En() : o === "k" && !l.shift ? Pn() : o === "p" ? Tt(-1) : o === "n" ? Tt(1) : o === "b" ? qn() : o === "." ? $n() : o === "," ? Mn() : o === "ArrowLeft" || o === "H" && l.shift ? (g.offsetX += 100, w.value += 1) : o === "ArrowRight" || o === "L" && l.shift ? (g.offsetX -= 100, w.value += 1) : o === "ArrowUp" || o === "K" && l.shift ? (g.offsetY += 100, w.value += 1) : (o === "ArrowDown" || o === "J" && l.shift) && (g.offsetY -= 100, w.value += 1);
    }
  }), await k.UI.popup({ key: "main", title: "Markmap", width: 1, height: 1, chrome: "frameless" }, () => {
    const l = e.value;
    if (!l)
      return v.column({ gap: 8, padding: 12 }, [
        v.text({ content: t.value ? "Loading…" : "No blocks on this page yet.", size: 13 })
      ]);
    w.value;
    const o = be.find((h) => h.key === i.value) ?? be[0], _ = n.value, y = P.value ? Ee(l, P.value) ?? l : l, x = /* @__PURE__ */ new Map(), S = (h) => {
      x.set(h.key, h.children.length);
      for (const b of h.children) S(b);
    };
    S(y);
    const I = (h) => ({
      ...h,
      children: _[h.key] ? [] : h.children.map(I)
    });
    p.value;
    const A = xn(I(y), 0, 0, d), { nodes: $, width: N, height: R } = ur(A);
    ie = { width: Math.max(80, N), height: Math.max(60, R) };
    const C = /* @__PURE__ */ new Map(), B = /* @__PURE__ */ new Map();
    for (const h of $) {
      C.set(h.node, h);
      for (const b of h.node.children)
        $.find((J) => J.node === b) && B.set(b, h);
    }
    let G = 1 / 0;
    for (const h of $) G = Math.min(G, h.cy - h.node.height / 2);
    const Z = -G + 8, z = 8, Q = [];
    for (const h of $) {
      const b = nn[h.node.branch % nn.length];
      h.cx + z, h.cy + Z;
      const O = B.get(h.node);
      if (O) {
        const K = O.cx + z + O.node.width, re = O.cy + Z, fe = h.cx + z, nt = h.cy + Z, zt = fr(K, re, fe, nt);
        zt.length > 0 && Q.push(
          v.path({
            key: `edge-${h.cx}-${h.cy}`,
            x: K,
            y: re,
            commands: zt,
            stroke: b,
            strokeWidth: 1.5
          })
        );
      }
      if (Q.push(
        v.path({
          key: `underline-${h.node.key}`,
          x: h.cx + z - 1,
          y: h.cy + Z + h.node.height / 2 - 2,
          commands: [
            { type: "move", x: 0, y: 0 },
            { type: "line", x: h.node.width + 3, y: 0 }
          ],
          stroke: b,
          strokeWidth: 1.5
        })
      ), Q.push(
        v.positioned({
          key: `node-${h.node.key}`,
          x: h.cx + z,
          y: h.cy + Z - h.node.height / 2,
          measure: !0,
          child: v.button({
            label: h.node.title,
            variant: "ghost",
            children: [v.column({
              gap: 4,
              padding: 0,
              children: [
                v.text({
                  content: h.node.title,
                  color: o.fg,
                  size: 16,
                  weight: 300,
                  lineHeight: 20
                }),
                ...h.node.imageUrl ? [v.image({
                  url: h.node.imageUrl,
                  alt: h.node.title,
                  maxWidth: 100,
                  maxHeight: 100,
                  minWidth: 50,
                  minHeight: 50
                })] : [],
                ...h.node.mathTex ? [v.math({ tex: h.node.mathTex, display: h.node.mathDisplay, color: o.fg, fontSize: 16 })] : []
              ]
            })],
            onPress: () => {
              h.node.uuid && k.App.navigate({ kind: "block", uuid: h.node.uuid });
            }
          })
        })
      ), (x.get(h.node.key) || 0) > 0) {
        const K = h.node.key, re = _[K] === !0;
        Q.push(
          v.positioned({
            key: `toggle-${K}`,
            x: h.cx + z + h.node.width + 2,
            y: h.cy + Z - 9,
            child: v.button({
              label: "",
              variant: "ghost",
              children: [v.circle({
                diameter: 12,
                fill: re ? b : "#ffffff",
                stroke: b,
                strokeWidth: 1.5
              })],
              onPress: () => {
                n.value = { ...n.value, [K]: !re };
              }
            })
          })
        );
      }
    }
    const Le = W.value, He = F ? [...Le, F] : Le;
    for (let h = 0; h < He.length; h++) {
      const b = He[h], O = Tn(b);
      O.length === 0 || b.points.length === 0 || Q.push(
        v.path({
          key: `pen-${h}-${b.points.length}`,
          x: b.points[0][0],
          y: b.points[0][1],
          commands: O,
          stroke: b.color,
          strokeWidth: b.width
        })
      );
    }
    const X = (h, b, O = o.fg, J = 14) => v.button({
      label: "",
      variant: "ghost",
      children: [v.text({ content: h, color: O, size: J })],
      onPress: b
    }), Bn = v.column({ gap: 2, padding: 8 }, [
      X("+", () => Re(1.25), o.fg, 18),
      X("−", () => Re(1 / 1.25), o.fg, 18),
      X("⤢", () => Xe(), o.fg, 16)
    ]), Rn = v.hoverable({
      opacity: ke.value ? 1 : 0,
      child: v.column({ gap: 8, padding: 8 }, [
        X("⟳", () => f(), o.fg, 14),
        ...be.map(
          (h) => v.button({
            label: "",
            variant: "ghost",
            children: [v.circle({ diameter: 16, fill: h.dot, stroke: h.fg, strokeWidth: 0.5 })],
            onPress: () => u(h.key)
          })
        ),
        X("⊗", () => void a(), o.fg, 14)
      ]),
      onHover: (h) => {
        const b = h;
        ke.value = b.hovered === !0;
      }
    }), zn = (h) => () => {
      Oe.value = !1, h();
    }, Un = (h) => v.row({
      gap: 0,
      padding: 2,
      background: o.dot,
      borderColor: o.dot,
      borderWidth: 1,
      cornerRadius: 4
    }, [v.text({ content: h, color: o.fg, size: 10, weight: 700, lineHeight: 12 })]), se = (h, b, O) => v.button({
      label: "",
      variant: "ghost",
      children: [v.row({ gap: 8, padding: 0, cross: "center" }, [
        v.text({ content: h, color: o.fg, size: 13, lineHeight: 18 }),
        ...O ? [Un(O)] : []
      ])],
      onPress: zn(b)
    }), Xn = v.column({
      gap: 1,
      padding: 8,
      background: o.bg,
      borderColor: o.fg,
      borderWidth: 1,
      cornerRadius: 6,
      shadow: !0
    }, [
      v.text({ content: "Control Panel", color: o.fg, size: 13, weight: 600, lineHeight: 18 }),
      v.divider(),
      se("Prev Page", () => void k.App.navigateBack(), "mod+["),
      se("Next Page", () => void k.App.navigateForward(), "mod+]"),
      v.divider(),
      se("Page View", () => tt("page"), "!"),
      se("Namespace View", () => tt("namespace"), "@"),
      se("Reference View", () => tt("reference"), "#"),
      v.divider(),
      se("Pen", () => {
        H.value = !H.value;
      }, "mod+p"),
      v.divider(),
      se("Save as PNG", () => {
        const h = (e.value?.title || "markmap").replace(/[\\/]/g, "-").substring(0, 80) || "markmap";
        k.UI.exportSurfacePng("main", `${h}.png`).catch((b) => {
          console.error("PNG export failed", b);
        });
      }),
      se("Save as SVG", () => {
        const h = (e.value?.title || "markmap").replace(/[\\/]/g, "-").substring(0, 80) || "markmap";
        k.UI.exportSurfaceSvg("main", `${h}.svg`).catch((b) => {
          console.error("SVG export failed", b);
        });
      }),
      v.divider(),
      se("Help", () => {
        te.value = !te.value;
      }, "?"),
      v.divider(),
      se("Quit", () => void k.UI.setPopupVisible("main", !1), "q")
    ]), Dn = v.column({ gap: 4, padding: 8 }, [
      ...Oe.value ? [Xn] : [],
      X("☰", () => {
        Oe.value = !Oe.value;
      }, o.fg, 16)
    ]), he = (h, b) => X(h, () => {
      je.value = b;
    }, je.value === b ? "#ed153d" : o.fg, 18), Ln = v.row({ gap: 3, padding: 8, background: "#1f293755" }, [
      X("↩", jt, ye.length > 0 ? o.fg : "#777777", 18),
      X("↪", Nt, Se.length > 0 ? o.fg : "#777777", 18),
      X("⌫", Bt, o.fg, 18),
      he("↗", "arrow"),
      he("✍", "stylus"),
      he("✏", "draw"),
      he("╱", "line"),
      he("▭", "rectangle"),
      he("◯", "ellipse"),
      he("✘", "eraser"),
      ...Qe.map(
        (h, b) => v.button({
          label: "",
          variant: "ghost",
          children: [v.circle({
            diameter: b === Ie.value ? 14 : 11,
            fill: h,
            stroke: b === Ie.value ? o.fg : h,
            strokeWidth: 1
          })],
          onPress: () => {
            Ie.value = b;
          }
        })
      ),
      X("W", () => {
        ce.value = "white";
      }, ce.value === "white" ? "#ed153d" : o.fg, 12),
      X("B", () => {
        ce.value = "black";
      }, ce.value === "black" ? "#ed153d" : o.fg, 12),
      X("−", () => {
        ne.value = Math.max(1, ne.value - 0.5);
      }, "#2656bf", 18),
      v.slider({
        value: (ne.value - 1) / 9,
        label: "width",
        onChange: (h) => {
          const b = h;
          typeof b.value == "number" && (ne.value = Math.max(1, Math.min(10, Math.round((1 + b.value * 9) * 2) / 2)));
        }
      }),
      X("+", () => {
        ne.value = Math.min(10, ne.value + 0.5);
      }, "#2656bf", 18),
      X("—", () => {
        ae.value = "solid";
      }, ae.value === "solid" ? "#ed153d" : o.fg, 14),
      X("╌", () => {
        ae.value = "dashed";
      }, ae.value === "dashed" ? "#ed153d" : o.fg, 14),
      X("…", () => {
        ae.value = "dotted";
      }, ae.value === "dotted" ? "#ed153d" : o.fg, 14),
      X("×", () => {
        H.value = !1;
      }, o.fg, 16)
    ]), Rt = {
      children: Q,
      background: ce.value ?? o.bg,
      offsetX: g.offsetX,
      offsetY: g.offsetY,
      scale: g.scale,
      onPointer: Nn,
      onWheel: (h) => {
        const b = h;
        if (!b || typeof b.deltaY != "number") return;
        const O = g.scale, J = Math.min(4, Math.max(0.2, O * Math.exp(b.deltaY * 15e-4)));
        if (Math.abs(J - O) < 1e-4) return;
        const K = typeof b.x == "number" ? b.x : 0, re = typeof b.y == "number" ? b.y : 0, fe = g.offsetX + K * O, nt = g.offsetY + re * O;
        g.scale = J, g.offsetX = fe - K * J, g.offsetY = nt - re * J, w.value += 1;
      },
      onMeasure: (h) => {
        const b = h;
        if (!b || typeof b != "object" || !b.measurements) return;
        let O = !1;
        for (const J of Object.keys(b.measurements)) {
          const K = b.measurements[J];
          if (!K || typeof K.width != "number") continue;
          const re = J.startsWith("node-") ? J.slice(5) : J, fe = d[re];
          (!fe || Math.abs(fe.width - K.width) > 0.5 || Math.abs(fe.height - K.height) > 0.5) && (d[re] = { width: K.width, height: K.height }, O = !0);
        }
        O && (p.value += 1);
      },
      onViewport: (h) => {
        const b = h;
        b && typeof b.offsetX == "number" && (g.offsetX = b.offsetX, g.offsetY = b.offsetY ?? g.offsetY, g.scale = b.scale ?? g.scale);
      }
    };
    Et && (Rt.panEnabled = !H.value);
    const Hn = v.scroll(
      v.column({ gap: 6, padding: 12, background: o.bg }, [
        v.row({ gap: 8 }, [
          v.text({ content: "Key bindings", color: o.fg, size: 18 }),
          v.button({
            label: "Close help",
            variant: "ghost",
            children: [v.text({ content: "×", color: o.fg, size: 16 })],
            onPress: () => {
              te.value = !1;
            }
          })
        ]),
        v.text({
          content: "Using shortcuts, you can fine-grained control the mindmap.",
          color: o.fg,
          size: 12
        }),
        ...rr.map(
          ([h, b]) => v.row({ gap: 12 }, [
            v.text({ content: h, color: o.fg, size: 12 }),
            v.text({ content: b, color: o.fg, size: 12 })
          ])
        )
      ])
    );
    return te.value ? Hn : v.overlay([
      v.scroll(v.canvas(Rt)),
      v.align({ alignment: "bottom-trailing", child: Bn }),
      v.align({ alignment: "leading", child: Rn }),
      v.align({ alignment: "bottom-leading", child: Dn }),
      ...H.value ? [v.align({ alignment: "bottom", child: Ln })] : []
    ]);
  });
});
export {
  dr as run
};
