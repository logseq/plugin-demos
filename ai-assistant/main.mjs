const ve = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class O extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const De = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function i(e) {
  throw new O(e);
}
function A(e) {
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
  function o(a) {
    const l = A(a);
    return r += l, (l > 32768 || r > 65536) && i("Resource_limit"), a;
  }
  function s(a, l) {
    if ((++t > 4096 || l > 16 || (r += 16) > 65536) && i("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return o(a);
    if (typeof a == "number")
      return Number.isFinite(a) || i("Invalid_request"), a;
    (typeof a != "object" || n.has(a)) && i("Invalid_request");
    const q = Array.isArray(a), v = Object.getPrototypeOf(a);
    (q ? v !== Array.prototype : v !== Object.prototype && v !== null) && i("Invalid_request"), n.add(a);
    try {
      const _ = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(_).some((B) => typeof B != "string") && i("Invalid_request"), q)
        return a.length > 4096 && i("Resource_limit"), Object.keys(_).length !== a.length + 1 && i("Invalid_request"), Array.from({ length: a.length }, (B, T) => {
          const E = _[String(T)];
          return (!E || !("value" in E)) && i("Invalid_request"), s(E.value, l + 1);
        });
      const x = /* @__PURE__ */ Object.create(null);
      for (const B of Object.keys(_)) {
        const T = _[B];
        "value" in T || i("Invalid_request"), x[o(B)] = s(T.value, l + 1);
      }
      return x;
    } finally {
      n.delete(a);
    }
  }
  return s(e, 0);
}
function g(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && i("Invalid_request"), e;
  if (typeof e == "string")
    return u(e), e.length || i("Invalid_request"), e;
  const t = u(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && i("Invalid_request"), { uuid: t.uuid };
}
function ke(e) {
  if (e === void 0) return !1;
  const t = u(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && i("Invalid_request"), t.includeChildren === !0;
}
function He(e) {
  typeof e != "string" && i("Invalid_request"), u(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || i("Invalid_request"), t;
}
function P(e) {
  return new Proxy(Object.freeze(e), {
    get(t, r, n) {
      if (r !== "then")
        return typeof r == "string" && !Object.prototype.hasOwnProperty.call(t, r) && i("Unsupported"), Reflect.get(t, r, n);
    }
  });
}
function ne(e) {
  const t = u(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema", "autoOrderedList"].includes(r) && i("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && i("Invalid_request") : (!["before", "sibling", "start", "end"].includes(r) || typeof n != "boolean") && i("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && i("Invalid_request"), t;
}
function W(e, t = !1) {
  const r = u(e);
  (!r || typeof r != "object" || Array.isArray(r)) && i("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && i("Resource_limit");
  for (const [o, s] of n)
    G(o), s === null ? t || i("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && i("Unsupported");
  return Object.fromEntries(n);
}
function Ne(e) {
  const t = u(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && i("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && i("Invalid_request"), r === "keepUUID" && n && i("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function Le(e) {
  const t = u(e);
  let r = 0, n = 0;
  const o = (s) => {
    ++r > 32 && i("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
    for (const l of Object.keys(s))
      (l === "uuid" || l === "customUUID") && i("Unsupported"), ["content", "properties", "children"].includes(l) || i("Invalid_request");
    typeof s.content != "string" && i("Invalid_request");
    const a = W(
      "properties" in s ? s.properties : {}
    );
    return n += Object.keys(a).length, n > 32 && i("Resource_limit"), "children" in s && !Array.isArray(s.children) && i("Invalid_request"), {
      content: C(s.content),
      properties: a,
      children: Array.isArray(s.children) ? s.children.map(o) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(o);
}
function _e(e) {
  const t = u(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && i("Invalid_request"), W("properties" in t ? t.properties : {});
}
function G(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && i("Invalid_request"), A(e) > 64 && i("Resource_limit"), e;
}
function C(e) {
  return typeof e != "string" && i("Invalid_request"), u(e);
}
function We(e, t, r = !1) {
  if (e === void 0) return;
  const n = u(e);
  (!n || typeof n != "object" || Array.isArray(n)) && i("Invalid_request");
  for (const [o, s] of Object.entries(n))
    t.includes(o) || i("Invalid_request"), r && typeof s != "boolean" && i("Invalid_request"), (!r || s !== !1) && i("Unsupported");
}
function Ze(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || i("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > ve.length || t.some((r) => !ve.includes(r)) || new Set(t).size !== t.length) && i("Invalid_request"), P({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let Z = null, ee = null, ce = !1, U = !1;
const M = /* @__PURE__ */ new Set(), le = [], te = [];
let ue = 0;
function de(e) {
  return M.add(e), Promise.prototype.then.call(
    e,
    () => M.delete(e),
    () => M.delete(e)
  ), e;
}
class Fe extends Promise {
  then(t, r) {
    return de(super.then(t, r));
  }
}
function c(e) {
  if (!Z) return Promise.reject(new O("Invalid_request"));
  const t = e(Z).catch((r) => {
    throw typeof r == "string" && De.has(r) ? new O(r) : r;
  });
  return de(t);
}
function Ve(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new O("Unsupported")) : ce ? e === void 0 ? Promise.resolve() : Promise.reject(new O("Unsupported")) : new Fe(
    (t, r) => le.push({ callback: e, resolve: t, reject: r })
  );
}
function $(e, t) {
  const r = t.map((n) => {
    if (n instanceof Error) {
      const o = Object.getOwnPropertyDescriptor(n, "message");
      return o ? ((!("value" in o) || typeof o.value != "string") && i("Invalid_request"), o.value) : "Error";
    }
    return typeof n == "string" ? n : JSON.stringify(u(n));
  }).join(" ");
  ue += A(r), (ue > 8192 || te.length >= 32) && i("Resource_limit"), te.push({ level: e, text: r });
}
function we(e, ...t) {
  (typeof e != "string" || !e.length) && i("Invalid_request");
  const r = u({ query: e, inputs: t });
  return c(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
const Ee = /* @__PURE__ */ new Map(), Ie = /* @__PURE__ */ new Map();
function Xe(e) {
  return c(
    (t) => t.allocateCallback(
      (r, n) => F(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && i("Invalid_request"), t.slot));
}
function Ke(e, t, r) {
  r.set(e, t);
  let n = Ie.get(e);
  return n || (n = Xe((o) => {
    const s = Ee.get(e);
    if (s) return s(o);
  }), Ie.set(e, n)), n;
}
function ye(e) {
  for (const [t, r] of e) Ee.set(t, r);
}
async function D(e, t, r, n) {
  if (t > 64 && i("Resource_limit"), e !== null && typeof e == "object" && ge.has(e))
    return D(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await Ke(r.join("/"), e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return A(e) > 65536 && i("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || i("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && i("Resource_limit");
    const o = [];
    for (let s = 0; s < e.length; s++)
      o.push(await D(e[s], t + 1, [...r, String(s)], n));
    return o;
  }
  if (typeof e == "object") {
    const o = Object.getPrototypeOf(e);
    o !== Object.prototype && o !== null && i("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e))
      A(a) > 128 && i("Resource_limit"), s[a] = await D(
        e[a],
        t + 1,
        [...r, a],
        n
      );
    return s;
  }
  i("Invalid_request");
}
const fe = /* @__PURE__ */ new Map();
let ie = !1;
function Ye() {
  if (ie || fe.size === 0) return;
  ie = !0;
  const e = Promise.resolve().then(async () => {
    ie = !1;
    for (const [t, r] of fe)
      try {
        const n = /* @__PURE__ */ new Map(), o = await D(await r(), 0, [t], n);
        await c((s) => s.setUiTree(t, o)), ye(n);
      } catch (n) {
        if (n instanceof O && n.code === "Invalid_request")
          return;
        $("error", [
          n instanceof Error ? n : String(n)
        ]);
      }
  });
  de(e);
}
const ge = /* @__PURE__ */ new WeakSet();
function Ge(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, Ye());
    }
  };
  return ge.add(r), r;
}
function oe(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request"), A(e) > 64 && i("Resource_limit"), e;
}
function m(e, t, r) {
  for (const n of Object.keys(e))
    t.includes(n) || i("Invalid_request");
  typeof r != "string" && i("Invalid_request");
}
function f(e, t) {
  return Object.freeze({ type: e, ...t });
}
const w = P({
  text(e) {
    return typeof e == "string" ? f("text", { content: e }) : (m(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"], "text"), f("text", e));
  },
  button(e) {
    return m(e, ["label", "onPress", "variant", "icon", "children"], "button"), typeof e.onPress != "function" && i("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && i("Invalid_request"), f("button", e);
  },
  input(e) {
    return m(e, ["value", "placeholder", "onChange", "onSubmit"], "input"), typeof e.onChange != "function" && i("Invalid_request"), f("text-input", e);
  },
  checkbox(e) {
    return m(e, ["checked", "label", "onToggle"], "checkbox"), typeof e.onToggle != "function" && i("Invalid_request"), f("checkbox", e);
  },
  link(e) {
    return m(e, ["label", "url"], "link"), f("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? f("column", { children: e }) : (m(e, ["gap", "padding", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "grow", "children"], "column"), f("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? f("row", { children: e }) : (m(e, ["gap", "padding", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "grow", "children"], "row"), f("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return f("grid", { columns: 1, children: e });
    m(e, ["columns", "gap", "padding", "children"], "grid");
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && ge.has(r)) && i("Invalid_request"), f("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return m(e, ["diameter", "fill", "stroke", "strokeWidth"], "circle"), f("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return m(e, ["value", "label", "onChange"], "slider"), typeof e.onChange != "function" && i("Invalid_request"), f("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? f("overlay", { children: e }) : (m(e, ["alignment", "children"], "overlay"), f("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return m(e, ["alignment", "child"], "align"), f("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return m(e, ["child", "opacity", "onHover"], "hoverable"), typeof e.onHover != "function" && i("Invalid_request"), f("hoverable", e);
  },
  scroll(e, t) {
    return t === void 0 ? f("scroll", { child: e }) : ((!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request"), m(t, ["grow"], "scroll"), f("scroll", { child: e, ...t }));
  },
  divider() {
    return f("divider", {});
  },
  spacer(e) {
    return f("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return f("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? f("canvas", { children: e }) : (m(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "onPointer", "onWheel", "onViewport", "onMeasure"], "canvas"), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean") && i("Invalid_request"), f("canvas", {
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
    return m(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"], "image"), f("image", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return m(e, ["tex", "display", "color", "fontSize"], "math"), f("math", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return m(e, ["uuid", "editable"], "block"), f("block", e);
  }
});
function se(e, t, r) {
  if (!U) return Promise.reject(new O("Unsupported"));
  typeof r != "function" && i("Invalid_request");
  const n = u(t);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && i("Invalid_request"), e === "shortcut" && typeof n.binding != "string" && i("Invalid_request");
  const o = {
    kind: e,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (o.icon = n.icon), typeof n.binding == "string" && (o.binding = n.binding), c(
    (s) => s.registerChrome(
      u(o),
      (a) => F(a, async () => (await r(), []))
    )
  );
}
function Ae(e) {
  const t = u(e);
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
const qe = {
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: []
}, Pe = {
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1
};
function L(e, t) {
  return typeof t != "function" && i("Invalid_request"), qe[e].push(t), Pe[e] ? Promise.resolve() : c(
    (r) => r.subscribeEvent(
      e,
      (n, o) => F(n, async () => {
        const s = u(o);
        for (const a of qe[e]) await a(s);
        return [];
      })
    )
  ).then(() => {
    Pe[e] = !0;
  });
}
const Je = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], Qe = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function je(e) {
  const t = u(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  for (const l of Object.keys(r))
    ["url", "method", "headers", "body"].includes(l) || i("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && i("Invalid_request"), A(r.url) > 2048 && i("Resource_limit");
  const o = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  Je.includes(o) || i("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && i("Invalid_request");
    const l = Object.entries(r.headers);
    l.length > 32 && i("Resource_limit");
    const q = /* @__PURE__ */ new Set();
    for (const [v, _] of l) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(v) || A(v) > 64 || typeof _ != "string" || /[\u0000-\u001f\u007f]/.test(_)) && i("Invalid_request"), A(_) > 2048 && i("Resource_limit");
      const x = v.toLowerCase();
      (Qe.has(x) || q.has(x)) && i("Invalid_request"), q.add(x), s[v] = _;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && i("Invalid_request"), A(r.body) > 24 * 1024 && i("Resource_limit"));
  const a = { url: r.url, method: o, headers: s };
  return typeof r.body == "string" && (a.body = r.body), u(a);
}
function et(e) {
  const t = u(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && i("Invalid_request"), P({
    status: r.status,
    headers: P({ ...r.headers }),
    body: r.body
  });
}
const J = /* @__PURE__ */ new Map();
let ae = null;
function tt(e) {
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
async function rt(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = J.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: P({
      ...e.headers || {}
    })
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (J.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (J.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function nt() {
  return ae || (ae = L(
    "network",
    (e) => rt(e)
  )), ae;
}
async function Se(e, t, r) {
  typeof r != "function" && i("Invalid_request");
  const n = u(t), o = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((v) => !o.includes(v)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && i("Invalid_request"), (A(n.key) > 64 || A(n.title) > 128) && i("Resource_limit");
  const s = n.key, a = { key: s, title: n.title, kind: e };
  typeof n.width == "number" && (a.width = n.width), typeof n.height == "number" && (a.height = n.height), typeof n.chrome == "string" && (a.chrome = n.chrome), await c((v) => v.registerSurface(a)), fe.set(s, r);
  const l = /* @__PURE__ */ new Map(), q = await D(await r(), 0, [s], l);
  await c((v) => v.setUiTree(s, q)), ye(l);
}
const I = P({
  ready: Ve,
  get baseInfo() {
    return ee || i("Invalid_request"), ee;
  },
  Editor: P({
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
      const n = g(e), o = Le(t), s = Ne(r);
      return c((a) => a.insertBatchBlock(n, o, s));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = g(e), o = C(t), s = _e(r);
      return c(
        (a) => a.insertPageBlock(n, o, "prepend", s)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = g(e), o = C(t), s = _e(r);
      return c(
        (a) => a.insertPageBlock(n, o, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const r = g(e), n = W(t, !0);
      return c((o) => o.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = g(e), n = W(t);
      return c((o) => o.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = g(e), o = C(t), s = u(r);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      const { properties: a = {}, ...l } = s, q = W(a), v = ne(l);
      return c(
        (_) => _.createBlockWithProperties(n, o, v, q)
      );
    },
    getCurrentPageBlocksTree() {
      return c((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return c((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = g(e), n = He(t);
      return c((o) => o.getBlockProperty(r, n));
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
      const n = g(e), o = g(t), s = u(r);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([a, l]) => !["before", "children"].includes(a) || typeof l != "boolean"
      ) || s.before && s.children) && i("Invalid_request"), c((a) => a.moveBlock(n, o, s));
    },
    createPage(e, t, r = {}) {
      const n = C(e), o = u(r);
      if (n.trim() || i("Invalid_request"), t !== void 0) {
        const s = u(t);
        (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request"), Object.keys(s).length && i("Unsupported");
      }
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      for (const [s, a] of Object.entries(o))
        s === "customUUID" ? (typeof a != "string" && i("Invalid_request"), ne({ customUUID: a })) : s === "redirect" ? a !== !1 && i("Unsupported") : ["journal", "class", "schema"].includes(s) ? i("Unsupported") : i("Invalid_request");
      return c((s) => s.createPage(n, o));
    },
    renamePage(e, t) {
      const r = g(e), n = C(t);
      return n.trim() || i("Invalid_request"), c((o) => o.renamePage(r, n));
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
      const r = ke(t), n = g(e);
      return c(
        (o) => r ? o.getBlockTree(n) : o.getBlock(n)
      );
    },
    getPage(e, t) {
      ke(t) && i("Unsupported");
      const r = g(e);
      return c((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = g(e);
      return c((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = g(e), o = C(t), s = ne(r);
      return c((a) => a.insertBlock(n, o, s));
    },
    updateBlock(e, t, r = {}) {
      const n = g(e), o = C(t), s = u(r);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      for (const l of Object.keys(s))
        l === "schema" && i("Unsupported"), l !== "properties" && i("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request"), Object.keys(a).length > 32 && i("Resource_limit");
      for (const [l, q] of Object.entries(a))
        G(l), q !== null && !["string", "number", "boolean"].includes(typeof q) && i("Unsupported");
      return c(
        (l) => l.updateBlock(
          n,
          o,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const o = g(e), s = G(t), a = u(r);
      return a === null && i("Invalid_request"), typeof a != "string" && typeof a != "number" && typeof a != "boolean" && i("Unsupported"), We(n, ["reset", "entityId"], !0), c((l) => l.upsertBlockProperty(o, s, a));
    },
    removeBlockProperty(e, t) {
      const r = g(e), n = G(t);
      return c((o) => o.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = g(e);
      return c((r) => r.getPageLinkedReferences(t));
    }
  }),
  DB: P({
    q: we,
    datascriptQuery: we
  }),
  state: Ge,
  ui: w,
  useSettingsSchema(e) {
    if (!U) return Promise.reject(new O("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && i("Invalid_request");
    const t = e.map((r) => {
      const n = u(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && i("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && i("Invalid_request"), n;
    });
    return c((r) => r.useSettingsSchema(t));
  },
  Settings: P({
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
  Network: P({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = je(e);
      return et(await c((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = je(e), n = tt(t);
      await nt();
      const o = u(await c((a) => a.networkFetchStream(r)));
      (!o || typeof o != "object" || Array.isArray(o) || typeof o.streamId != "number" || !Number.isInteger(
        o.streamId
      )) && i("Invalid_request");
      const s = o.streamId;
      return J.set(s, n), P({ streamId: s });
    }
  }),
  UI: P({
    registerPanel(e) {
      if (!U) return Promise.reject(new O("Unsupported"));
      const t = u(e);
      (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 2 || typeof t.key != "string" || typeof t.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t.key) || !t.title.length) && i("Invalid_request"), (A(t.key) > 64 || A(t.title) > 128) && i("Resource_limit");
      const r = { key: t.key, title: t.title };
      return c((n) => n.registerSurface(r));
    },
    async setTree(e, t) {
      const r = oe(e), n = /* @__PURE__ */ new Map(), o = await D(t, 0, [r], n);
      await c((s) => s.setUiTree(r, o)), ye(n);
    },
    async panel(e, t) {
      return Se("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return Se("popup", e, t);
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
      const r = oe(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await c((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = oe(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await c((n) => n.exportSurfaceSvg(r, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return L("key", e);
    }
  }),
  App: P({
    navigate(e) {
      return c((t) => t.navigate(Ae(e)));
    },
    openInSidebar(e) {
      return c((t) => t.openInSidebar(Ae(e)));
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
       arbitrary assets; shortcut bindings follow the modifiers+key
       grammar and lose to host-reserved bindings. */
    registerToolbarItem(e, t) {
      return se("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return se("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return se("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return L("settings", e);
    },
    onThemeModeChanged(e) {
      return L("theme", e);
    },
    onGraphChanged(e) {
      return L("graph", e);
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
  Commands: P({
    registerEditorCommand(e, t) {
      if (!U) return Promise.reject(new O("Unsupported"));
      typeof t != "function" && i("Invalid_request");
      const r = u(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((o) => {
        const s = o.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && i("Invalid_request"), (A(r.key) > 64 || A(r.label) > 128) && i("Resource_limit");
      const n = { key: r.key, label: r.label };
      return c(
        (o) => o.registerEditorCommand(
          n,
          (s) => F(s, async () => {
            const a = await t();
            return u(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: I });
Object.defineProperty(globalThis, "console", {
  value: P({
    log: (...e) => $("info", e),
    info: (...e) => $("info", e),
    warn: (...e) => $("warn", e),
    error: (...e) => $("error", e),
    debug: (...e) => $("debug", e)
  })
});
async function Re() {
  for (; ; ) {
    for (; M.size; ) await Promise.all([...M]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), M.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function F(e, t) {
  Z && i("Invalid_request"), Z = e;
  try {
    const r = await t();
    return await Re(), r;
  } finally {
    try {
      for (; te.length; ) {
        const r = te.shift();
        await c((n) => n.log(r.level, r.text));
      }
      ue = 0;
    } finally {
      Z = null;
    }
  }
}
async function yt(e) {
  if (U && i("Invalid_request"), ce) return [];
  U = !0;
  try {
    return await F(e, async () => {
      ee = Ze(await c((r) => r.getPluginInfo())), ce = !0;
      const t = [];
      for (const r of le.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const n = r.callback?.(ee);
            return r.resolve(), n;
          }).then(
            () => r.resolve(),
            (n) => {
              throw r.reject(n), n;
            }
          )
        );
      return await Promise.all(t), await Re(), [];
    });
  } catch (t) {
    for (const r of le.splice(0))
      r.reject(t);
    throw t;
  } finally {
    U = !1;
  }
}
const Oe = 32, it = 12e3, ot = 24e3, st = 8e3, at = 5200, ct = 4e3, xe = "https://api.openai.com/v1", Be = "gpt-4o-mini", Ce = "You are a concise assistant embedded in Logseq. Answer using the supplied graph context; say when the context is insufficient.";
function Q(e) {
  let t = 0;
  for (const r of e) {
    const n = r.codePointAt(0) ?? 0;
    t += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return t;
}
function z(e, t) {
  if (Q(e) <= t) return e;
  let r = 0, n = 0;
  for (const o of e) {
    const s = o.codePointAt(0) ?? 0, a = s < 128 ? 1 : s < 2048 ? 2 : s < 65536 ? 3 : 4;
    if (r + a > t) break;
    r += a, n += o.length;
  }
  return e.slice(0, n) + `
… [truncated]`;
}
function lt(e) {
  return e.replace(/```[a-zA-Z0-9_-]*\n?/g, `
`).replace(/`([^`]*)`/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1").replace(/__([^_]+)__/g, "$1").replace(/(^|\n)#{1,6}\s+/g, "$1").replace(/\[([^\]]+)\]\(([^)\s]+)[^)]*\)/g, "$1 ($2)").replace(/[ \t]+\n/g, `
`).trim();
}
function $e(e, t, r, n) {
  if (n.count >= 160) return;
  const o = String(e.content ?? "").trim();
  if (o && (r.push(`${"  ".repeat(Math.min(t, 8))}- ${o}`), n.count += 1), Array.isArray(e.children))
    for (const s of e.children) $e(s, t + 1, r, n);
}
function Ue(e) {
  const t = [], r = { count: 0 };
  for (const n of e) $e(n, 0, t, r);
  return z(t.join(`
`), st);
}
function ut(e) {
  if (!e || typeof e != "object") return "current page";
  const t = e, r = t.title ?? t.name;
  return typeof r == "string" && r ? r : "current page";
}
function Y(e, t, r) {
  const n = e[t];
  return typeof n == "string" && n.trim() ? n.trim() : r;
}
function ft(e) {
  return e instanceof Error && e.message ? e.message : String(e ?? "unknown error");
}
function dt(e) {
  if (e === "[DONE]") return { delta: "", done: !0 };
  try {
    const r = JSON.parse(e).choices?.[0], n = r?.delta?.content ?? r?.message?.content;
    return { delta: typeof n == "string" ? n : "", done: !1 };
  } catch {
    return { delta: "", done: !1 };
  }
}
function Te(e, t) {
  let r = e, n = !1;
  for (; ; ) {
    const o = r.indexOf(`
`);
    if (o < 0) break;
    const s = r.slice(0, o).replace(/\r$/, "");
    if (r = r.slice(o + 1), !s.startsWith("data:")) continue;
    const a = s.slice(5).trimStart(), l = dt(a);
    l.delta && t(l.delta), l.done && (n = !0);
  }
  return { rest: r, done: n };
}
I.ready(async () => {
  await I.useSettingsSchema([
    {
      key: "apiKey",
      type: "string",
      title: "API key",
      description: "OpenAI-compatible API key. Stored as a plugin setting."
    },
    { key: "baseUrl", type: "string", title: "Base URL", default: xe },
    { key: "model", type: "string", title: "Model", default: Be },
    { key: "systemPrompt", type: "string", title: "System prompt", default: Ce }
  ]);
  const e = I.state([]), t = I.state(""), r = I.state(!1), n = I.state("Context: current page (not refreshed yet)");
  let o = null, s = 1;
  function a(h) {
    const d = h.slice(-48).map((p) => ({
      ...p,
      text: z(p.text, it)
    }));
    let y = d.reduce((p, S) => p + Q(S.text), 0), b = 0;
    for (; y > ot && b < d.length - 1; )
      y -= Q(d[b].text), b += 1;
    return d.slice(b);
  }
  function l(h, d) {
    e.value = a(
      e.value.map((y) => y.id === h ? d(y) : y)
    );
  }
  function q(h, d, y) {
    const b = s++;
    return e.value = a([...e.value, { id: b, role: h, text: d, ...y }]), b;
  }
  async function v() {
    let h = [];
    try {
      h = await I.Editor.getSelectedBlocks();
    } catch {
      h = [];
    }
    if (h.length > 0) {
      const p = `${h.length} selected block${h.length === 1 ? "" : "s"}`;
      return n.value = `Context: ${p}`, { label: p, text: Ue(h) };
    }
    let d = "current page", y = [];
    try {
      d = ut(await I.Editor.getCurrentPage());
    } catch {
      d = "current page";
    }
    try {
      y = await I.Editor.getCurrentPageBlocksTree();
    } catch {
      y = [];
    }
    const b = `current page: ${d}`;
    return n.value = `Context: ${b}`, { label: b, text: Ue(y) };
  }
  async function _() {
    try {
      o = await v();
    } catch {
      o = null, n.value = "Context: unavailable";
    }
  }
  function x(h) {
    const d = h.filter((p) => !p.error && p.text.trim()).slice(-8), y = [];
    let b = 0;
    for (let p = d.length - 1; p >= 0; p--) {
      const S = d[p], H = z(S.text, 900), V = Q(H);
      if (b + V > at) break;
      b += V, y.unshift({ role: S.role, content: H });
    }
    return y;
  }
  async function B(h) {
    const d = z(h.trim(), ct);
    if (!d || r.value) return;
    const y = e.value;
    t.value = "", q("user", d);
    const b = q("assistant", "", { pending: !0 });
    r.value = !0;
    try {
      const p = await I.Settings.all(), S = Y(p, "apiKey", "");
      if (!S) throw new Error("Set the API key in the AI Assistant plugin settings first.");
      const H = Y(p, "baseUrl", xe).replace(/\/+$/, ""), V = Y(p, "model", Be), ze = z(Y(p, "systemPrompt", Ce), 2e3), re = o ?? await v();
      o = re;
      const Me = JSON.stringify({
        model: V,
        stream: !0,
        messages: [
          {
            role: "system",
            content: `${ze}

The user is chatting inside Logseq. Treat the supplied blocks as the available graph context. Do not invent graph facts.`
          },
          {
            role: "user",
            content: `Logseq context (${re.label}):
${re.text || "[no block content available]"}`
          },
          ...x(y),
          { role: "user", content: d }
        ]
      });
      let N = "", X = "", K = 0, R = !1;
      const he = (j) => {
        l(b, (k) => ({ ...k, text: k.text + j }));
      }, be = (j) => {
        l(b, (k) => ({
          ...k,
          text: k.text ? `${k.text}

[stream failed: ${j}]` : j,
          error: !0,
          pending: !1
        })), r.value = !1;
      };
      await I.Network.fetchStream(
        {
          url: `${H}/chat/completions`,
          method: "POST",
          headers: {
            authorization: `Bearer ${S}`,
            "content-type": "application/json",
            accept: "text/event-stream"
          },
          body: Me
        },
        {
          onResponse: (j) => {
            K = j.status;
          },
          onChunk: (j) => {
            if (K >= 400) {
              X = z(X + j, 8192);
              return;
            }
            const k = Te(N + j, he);
            N = k.rest, R = R || k.done;
          },
          onDone: (j) => {
            if (K >= 400) {
              let k = X;
              try {
                const me = JSON.parse(X);
                typeof me.error?.message == "string" && (k = me.error.message);
              } catch {
              }
              be(`HTTP ${K}: ${k || "request failed"}`);
              return;
            }
            if (N.trim()) {
              const k = Te(`${N}
`, he);
              R = R || k.done, N = k.rest;
            }
            l(b, (k) => ({
              ...k,
              text: k.text || (j.truncated ? "The response was truncated by the host network budget before any text arrived." : R ? "The model returned an empty response." : "The stream ended before the model completed its response."),
              error: j.truncated || !k.text && !R,
              pending: !1
            })), r.value = !1;
          },
          onError: (j) => {
            be(j.error || "Network request failed.");
          }
        }
      );
    } catch (p) {
      l(b, (S) => ({
        ...S,
        text: ft(p),
        error: !0,
        pending: !1
      })), r.value = !1;
    }
  }
  function T(h) {
    return e.value.slice(-Oe)[h] ?? null;
  }
  function E(h, d) {
    const y = T(h);
    if (!y || y.role !== d) return "";
    const b = d === "user" ? "You" : "AI", p = lt(y.text), S = y.pending ? " ▍" : "";
    return `${y.error ? `${b} error` : b} · ${p}${S}
`;
  }
  await I.UI.popup(
    { key: "main", title: "AI Assistant", width: 0.72, height: 0.78, chrome: "framed" },
    () => {
      const h = Array.from(
        { length: Oe },
        (d, y) => w.row({ gap: 8 }, [
          w.text({ content: E(y, "assistant"), size: 13, lineHeight: 19 }),
          w.spacer({ fraction: 1 }),
          w.text({ content: E(y, "user"), size: 13, lineHeight: 19, align: "end" })
        ])
      );
      return w.column({ gap: 8, padding: 4, grow: 1 }, [
        w.row({ gap: 8, cross: "center" }, [
          w.text({ content: n, size: 12 }),
          w.spacer({ fraction: 1 }),
          w.button({
            label: "Refresh context",
            variant: "ghost",
            onPress: () => {
              _();
            }
          })
        ]),
        w.scroll(
          w.column({ gap: 0, padding: 2 }, h),
          { grow: 1 }
        ),
        w.text({ content: r.value ? "Assistant is thinking…" : "", size: 12 }),
        w.row({ gap: 8, cross: "end" }, [
          w.column({ grow: 1 }, [
            w.input({
              value: t,
              placeholder: "Ask about the selected blocks or current page…",
              onChange: (d) => {
                t.value = String(d.value ?? "");
              },
              onSubmit: () => {
                B(t.value);
              }
            })
          ]),
          w.button({
            label: "Send",
            variant: "primary",
            onPress: () => {
              B(t.value);
            }
          })
        ])
      ]);
    }
  ), await I.App.registerToolbarItem(
    { key: "ai-assistant", label: "Open AI Assistant", icon: "message-circle" },
    async () => {
      await _();
    }
  );
  const pe = async () => {
    await _(), await I.UI.setPopupVisible("main", !0);
  };
  await I.App.registerShortcut(
    { key: "ai-assistant-open", label: "Open AI Assistant", binding: "ctrl+alt+a" },
    pe
  ), await I.App.registerCommandPalette(
    { key: "ai-assistant-palette", label: "AI Assistant: open chat" },
    pe
  ), _();
});
export {
  yt as run
};
