const me = [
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
const ze = /* @__PURE__ */ new Set([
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
function I(e) {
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
    const l = I(a);
    return r += l, (l > 32768 || r > 65536) && i("Resource_limit"), a;
  }
  function o(a, l) {
    if ((++t > 4096 || l > 16 || (r += 16) > 65536) && i("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return s(a);
    if (typeof a == "number")
      return Number.isFinite(a) || i("Invalid_request"), a;
    (typeof a != "object" || n.has(a)) && i("Invalid_request");
    const A = Array.isArray(a), h = Object.getPrototypeOf(a);
    (A ? h !== Array.prototype : h !== Object.prototype && h !== null) && i("Invalid_request"), n.add(a);
    try {
      const P = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(P).some((C) => typeof C != "string") && i("Invalid_request"), A)
        return a.length > 4096 && i("Resource_limit"), Object.keys(P).length !== a.length + 1 && i("Invalid_request"), Array.from({ length: a.length }, (C, U) => {
          const R = P[String(U)];
          return (!R || !("value" in R)) && i("Invalid_request"), o(R.value, l + 1);
        });
      const x = /* @__PURE__ */ Object.create(null);
      for (const C of Object.keys(P)) {
        const U = P[C];
        "value" in U || i("Invalid_request"), x[s(C)] = o(U.value, l + 1);
      }
      return x;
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
function ve(e) {
  if (e === void 0) return !1;
  const t = u(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && i("Invalid_request"), t.includeChildren === !0;
}
function Me(e) {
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
function re(e) {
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
  for (const [s, o] of n)
    G(s), o === null ? t || i("Invalid_request") : typeof o != "string" && typeof o != "number" && typeof o != "boolean" && i("Unsupported");
  return Object.fromEntries(n);
}
function De(e) {
  const t = u(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && i("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && i("Invalid_request"), r === "keepUUID" && n && i("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function He(e) {
  const t = u(e);
  let r = 0, n = 0;
  const s = (o) => {
    ++r > 32 && i("Resource_limit"), (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
    for (const l of Object.keys(o))
      (l === "uuid" || l === "customUUID") && i("Unsupported"), ["content", "properties", "children"].includes(l) || i("Invalid_request");
    typeof o.content != "string" && i("Invalid_request");
    const a = W(
      "properties" in o ? o.properties : {}
    );
    return n += Object.keys(a).length, n > 32 && i("Resource_limit"), "children" in o && !Array.isArray(o.children) && i("Invalid_request"), {
      content: B(o.content),
      properties: a,
      children: Array.isArray(o.children) ? o.children.map(s) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(s);
}
function ke(e) {
  const t = u(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && i("Invalid_request"), W("properties" in t ? t.properties : {});
}
function G(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && i("Invalid_request"), I(e) > 64 && i("Resource_limit"), e;
}
function B(e) {
  return typeof e != "string" && i("Invalid_request"), u(e);
}
function Ne(e, t, r = !1) {
  if (e === void 0) return;
  const n = u(e);
  (!n || typeof n != "object" || Array.isArray(n)) && i("Invalid_request");
  for (const [s, o] of Object.entries(n))
    t.includes(s) || i("Invalid_request"), r && typeof o != "boolean" && i("Invalid_request"), (!r || o !== !1) && i("Unsupported");
}
function Le(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || i("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > me.length || t.some((r) => !me.includes(r)) || new Set(t).size !== t.length) && i("Invalid_request"), q({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let Z = null, ee = null, ae = !1, T = !1;
const E = /* @__PURE__ */ new Set(), ce = [], te = [];
let le = 0;
function fe(e) {
  return E.add(e), Promise.prototype.then.call(
    e,
    () => E.delete(e),
    () => E.delete(e)
  ), e;
}
class We extends Promise {
  then(t, r) {
    return fe(super.then(t, r));
  }
}
function c(e) {
  if (!Z) return Promise.reject(new O("Invalid_request"));
  const t = e(Z).catch((r) => {
    throw typeof r == "string" && ze.has(r) ? new O(r) : r;
  });
  return fe(t);
}
function Ze(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new O("Unsupported")) : ae ? e === void 0 ? Promise.resolve() : Promise.reject(new O("Unsupported")) : new We(
    (t, r) => ce.push({ callback: e, resolve: t, reject: r })
  );
}
function z(e, t) {
  const r = t.map((n) => {
    if (n instanceof Error) {
      const s = Object.getOwnPropertyDescriptor(n, "message");
      return s ? ((!("value" in s) || typeof s.value != "string") && i("Invalid_request"), s.value) : "Error";
    }
    return typeof n == "string" ? n : JSON.stringify(u(n));
  }).join(" ");
  le += I(r), (le > 8192 || te.length >= 32) && i("Resource_limit"), te.push({ level: e, text: r });
}
function _e(e, ...t) {
  (typeof e != "string" || !e.length) && i("Invalid_request");
  const r = u({ query: e, inputs: t });
  return c(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
const Te = /* @__PURE__ */ new Map(), we = /* @__PURE__ */ new Map();
function Fe(e) {
  return c(
    (t) => t.allocateCallback(
      (r, n) => F(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && i("Invalid_request"), t.slot));
}
function Ve(e, t, r) {
  r.set(e, t);
  let n = we.get(e);
  return n || (n = Fe((s) => {
    const o = Te.get(e);
    if (o) return o(s);
  }), we.set(e, n)), n;
}
function de(e) {
  for (const [t, r] of e) Te.set(t, r);
}
async function D(e, t, r, n) {
  if (t > 64 && i("Resource_limit"), e !== null && typeof e == "object" && ye.has(e))
    return D(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await Ve(r.join("/"), e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return I(e) > 65536 && i("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || i("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && i("Resource_limit");
    const s = [];
    for (let o = 0; o < e.length; o++)
      s.push(await D(e[o], t + 1, [...r, String(o)], n));
    return s;
  }
  if (typeof e == "object") {
    const s = Object.getPrototypeOf(e);
    s !== Object.prototype && s !== null && i("Invalid_request");
    const o = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e))
      I(a) > 128 && i("Resource_limit"), o[a] = await D(
        e[a],
        t + 1,
        [...r, a],
        n
      );
    return o;
  }
  i("Invalid_request");
}
const ue = /* @__PURE__ */ new Map();
let ne = !1;
function Xe() {
  if (ne || ue.size === 0) return;
  ne = !0;
  const e = Promise.resolve().then(async () => {
    ne = !1;
    for (const [t, r] of ue)
      try {
        const n = /* @__PURE__ */ new Map(), s = await D(await r(), 0, [t], n);
        await c((o) => o.setUiTree(t, s)), de(n);
      } catch (n) {
        if (n instanceof O && n.code === "Invalid_request")
          return;
        z("error", [
          n instanceof Error ? n : String(n)
        ]);
      }
  });
  fe(e);
}
const ye = /* @__PURE__ */ new WeakSet();
function Ke(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, Xe());
    }
  };
  return ye.add(r), r;
}
function ie(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request"), I(e) > 64 && i("Resource_limit"), e;
}
function v(e, t, r) {
  for (const n of Object.keys(e))
    t.includes(n) || i("Invalid_request");
  typeof r != "string" && i("Invalid_request");
}
function f(e, t) {
  return Object.freeze({ type: e, ...t });
}
const w = q({
  text(e) {
    return typeof e == "string" ? f("text", { content: e }) : (v(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"], "text"), f("text", e));
  },
  button(e) {
    return v(e, ["label", "onPress", "variant", "icon", "children"], "button"), typeof e.onPress != "function" && i("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && i("Invalid_request"), f("button", e);
  },
  input(e) {
    return v(e, ["value", "placeholder", "onChange", "onSubmit"], "input"), typeof e.onChange != "function" && i("Invalid_request"), f("text-input", e);
  },
  checkbox(e) {
    return v(e, ["checked", "label", "onToggle"], "checkbox"), typeof e.onToggle != "function" && i("Invalid_request"), f("checkbox", e);
  },
  link(e) {
    return v(e, ["label", "url"], "link"), f("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? f("column", { children: e }) : (v(e, ["gap", "padding", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "grow", "children"], "column"), f("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? f("row", { children: e }) : (v(e, ["gap", "padding", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "grow", "children"], "row"), f("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return f("grid", { columns: 1, children: e });
    v(e, ["columns", "gap", "padding", "children"], "grid");
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && ye.has(r)) && i("Invalid_request"), f("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return v(e, ["diameter", "fill", "stroke", "strokeWidth"], "circle"), f("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return v(e, ["value", "label", "onChange"], "slider"), typeof e.onChange != "function" && i("Invalid_request"), f("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? f("overlay", { children: e }) : (v(e, ["alignment", "children"], "overlay"), f("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return v(e, ["alignment", "child"], "align"), f("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return v(e, ["child", "opacity", "onHover"], "hoverable"), typeof e.onHover != "function" && i("Invalid_request"), f("hoverable", e);
  },
  scroll(e, t) {
    return t === void 0 ? f("scroll", { child: e }) : ((!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request"), v(t, ["grow"], "scroll"), f("scroll", { child: e, ...t }));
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
    return Array.isArray(e) ? f("canvas", { children: e }) : (v(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "onPointer", "onWheel", "onViewport", "onMeasure"], "canvas"), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean") && i("Invalid_request"), f("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return v(e, ["key", "x", "y", "measure", "child"], "positioned"), e.measure !== void 0 && typeof e.measure != "boolean" && i("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return v(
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
    return v(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"], "image"), f("image", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return v(e, ["tex", "display", "color", "fontSize"], "math"), f("math", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return v(e, ["uuid", "editable"], "block"), f("block", e);
  }
});
function oe(e, t, r) {
  if (!T) return Promise.reject(new O("Unsupported"));
  typeof r != "function" && i("Invalid_request");
  const n = u(t);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && i("Invalid_request"), e === "shortcut" && typeof n.binding != "string" && i("Invalid_request");
  const s = {
    kind: e,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (s.icon = n.icon), typeof n.binding == "string" && (s.binding = n.binding), c(
    (o) => o.registerChrome(
      u(s),
      (a) => F(a, async () => (await r(), []))
    )
  );
}
function Ie(e) {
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
const Ae = {
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: []
}, qe = {
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1
};
function L(e, t) {
  return typeof t != "function" && i("Invalid_request"), Ae[e].push(t), qe[e] ? Promise.resolve() : c(
    (r) => r.subscribeEvent(
      e,
      (n, s) => F(n, async () => {
        const o = u(s);
        for (const a of Ae[e]) await a(o);
        return [];
      })
    )
  ).then(() => {
    qe[e] = !0;
  });
}
const Ye = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], Ge = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function Pe(e) {
  const t = u(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  for (const l of Object.keys(r))
    ["url", "method", "headers", "body"].includes(l) || i("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && i("Invalid_request"), I(r.url) > 2048 && i("Resource_limit");
  const s = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  Ye.includes(s) || i("Invalid_request");
  const o = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && i("Invalid_request");
    const l = Object.entries(r.headers);
    l.length > 32 && i("Resource_limit");
    const A = /* @__PURE__ */ new Set();
    for (const [h, P] of l) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(h) || I(h) > 64 || typeof P != "string" || /[\u0000-\u001f\u007f]/.test(P)) && i("Invalid_request"), I(P) > 2048 && i("Resource_limit");
      const x = h.toLowerCase();
      (Ge.has(x) || A.has(x)) && i("Invalid_request"), A.add(x), o[h] = P;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && i("Invalid_request"), I(r.body) > 24 * 1024 && i("Resource_limit"));
  const a = { url: r.url, method: s, headers: o };
  return typeof r.body == "string" && (a.body = r.body), u(a);
}
function Je(e) {
  const t = u(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && i("Invalid_request"), q({
    status: r.status,
    headers: q({ ...r.headers }),
    body: r.body
  });
}
const J = /* @__PURE__ */ new Map();
let se = null;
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
async function et(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = J.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: q({
      ...e.headers || {}
    })
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (J.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (J.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function tt() {
  return se || (se = L(
    "network",
    (e) => et(e)
  )), se;
}
async function je(e, t, r) {
  typeof r != "function" && i("Invalid_request");
  const n = u(t), s = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((h) => !s.includes(h)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && i("Invalid_request"), (I(n.key) > 64 || I(n.title) > 128) && i("Resource_limit");
  const o = n.key, a = { key: o, title: n.title, kind: e };
  typeof n.width == "number" && (a.width = n.width), typeof n.height == "number" && (a.height = n.height), typeof n.chrome == "string" && (a.chrome = n.chrome), await c((h) => h.registerSurface(a)), ue.set(o, r);
  const l = /* @__PURE__ */ new Map(), A = await D(await r(), 0, [o], l);
  await c((h) => h.setUiTree(o, A)), de(l);
}
const _ = q({
  ready: Ze,
  get baseInfo() {
    return ee || i("Invalid_request"), ee;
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
      const n = g(e), s = He(t), o = De(r);
      return c((a) => a.insertBatchBlock(n, s, o));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = g(e), s = B(t), o = ke(r);
      return c(
        (a) => a.insertPageBlock(n, s, "prepend", o)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = g(e), s = B(t), o = ke(r);
      return c(
        (a) => a.insertPageBlock(n, s, "append", o)
      );
    },
    patchBlockProperties(e, t) {
      const r = g(e), n = W(t, !0);
      return c((s) => s.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = g(e), n = W(t);
      return c((s) => s.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = g(e), s = B(t), o = u(r);
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      const { properties: a = {}, ...l } = o, A = W(a), h = re(l);
      return c(
        (P) => P.createBlockWithProperties(n, s, h, A)
      );
    },
    getCurrentPageBlocksTree() {
      return c((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return c((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = g(e), n = Me(t);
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
      const n = B(e), s = u(r);
      if (n.trim() || i("Invalid_request"), t !== void 0) {
        const o = u(t);
        (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request"), Object.keys(o).length && i("Unsupported");
      }
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      for (const [o, a] of Object.entries(s))
        o === "customUUID" ? (typeof a != "string" && i("Invalid_request"), re({ customUUID: a })) : o === "redirect" ? a !== !1 && i("Unsupported") : ["journal", "class", "schema"].includes(o) ? i("Unsupported") : i("Invalid_request");
      return c((o) => o.createPage(n, s));
    },
    renamePage(e, t) {
      const r = g(e), n = B(t);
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
      const r = ve(t), n = g(e);
      return c(
        (s) => r ? s.getBlockTree(n) : s.getBlock(n)
      );
    },
    getPage(e, t) {
      ve(t) && i("Unsupported");
      const r = g(e);
      return c((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = g(e);
      return c((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = g(e), s = B(t), o = re(r);
      return c((a) => a.insertBlock(n, s, o));
    },
    updateBlock(e, t, r = {}) {
      const n = g(e), s = B(t), o = u(r);
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      for (const l of Object.keys(o))
        l === "schema" && i("Unsupported"), l !== "properties" && i("Invalid_request");
      const a = "properties" in o ? o.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request"), Object.keys(a).length > 32 && i("Resource_limit");
      for (const [l, A] of Object.entries(a))
        G(l), A !== null && !["string", "number", "boolean"].includes(typeof A) && i("Unsupported");
      return c(
        (l) => l.updateBlock(
          n,
          s,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const s = g(e), o = G(t), a = u(r);
      return a === null && i("Invalid_request"), typeof a != "string" && typeof a != "number" && typeof a != "boolean" && i("Unsupported"), Ne(n, ["reset", "entityId"], !0), c((l) => l.upsertBlockProperty(s, o, a));
    },
    removeBlockProperty(e, t) {
      const r = g(e), n = G(t);
      return c((s) => s.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = g(e);
      return c((r) => r.getPageLinkedReferences(t));
    }
  }),
  DB: q({
    q: _e,
    datascriptQuery: _e
  }),
  state: Ke,
  ui: w,
  useSettingsSchema(e) {
    if (!T) return Promise.reject(new O("Unsupported"));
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
      const t = Pe(e);
      return Je(await c((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = Pe(e), n = Qe(t);
      await tt();
      const s = u(await c((a) => a.networkFetchStream(r)));
      (!s || typeof s != "object" || Array.isArray(s) || typeof s.streamId != "number" || !Number.isInteger(
        s.streamId
      )) && i("Invalid_request");
      const o = s.streamId;
      return J.set(o, n), q({ streamId: o });
    }
  }),
  UI: q({
    registerPanel(e) {
      if (!T) return Promise.reject(new O("Unsupported"));
      const t = u(e);
      (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 2 || typeof t.key != "string" || typeof t.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t.key) || !t.title.length) && i("Invalid_request"), (I(t.key) > 64 || I(t.title) > 128) && i("Resource_limit");
      const r = { key: t.key, title: t.title };
      return c((n) => n.registerSurface(r));
    },
    async setTree(e, t) {
      const r = ie(e), n = /* @__PURE__ */ new Map(), s = await D(t, 0, [r], n);
      await c((o) => o.setUiTree(r, s)), de(n);
    },
    async panel(e, t) {
      return je("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return je("popup", e, t);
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
      const r = ie(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await c((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = ie(e);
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
  App: q({
    navigate(e) {
      return c((t) => t.navigate(Ie(e)));
    },
    openInSidebar(e) {
      return c((t) => t.openInSidebar(Ie(e)));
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
      return oe("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return oe("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return oe("command-palette", e, t);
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
  Commands: q({
    registerEditorCommand(e, t) {
      if (!T) return Promise.reject(new O("Unsupported"));
      typeof t != "function" && i("Invalid_request");
      const r = u(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((s) => {
        const o = s.codePointAt(0);
        return o < 32 || o >= 127 && o <= 159;
      })) && i("Invalid_request"), (I(r.key) > 64 || I(r.label) > 128) && i("Resource_limit");
      const n = { key: r.key, label: r.label };
      return c(
        (s) => s.registerEditorCommand(
          n,
          (o) => F(o, async () => {
            const a = await t();
            return u(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: _ });
Object.defineProperty(globalThis, "console", {
  value: q({
    log: (...e) => z("info", e),
    info: (...e) => z("info", e),
    warn: (...e) => z("warn", e),
    error: (...e) => z("error", e),
    debug: (...e) => z("debug", e)
  })
});
async function F(e, t) {
  Z && i("Invalid_request"), Z = e;
  try {
    const r = await t();
    for (; E.size; ) await Promise.all([...E]);
    return r;
  } finally {
    try {
      for (; te.length; ) {
        const r = te.shift();
        await c((n) => n.log(r.level, r.text));
      }
      le = 0;
    } finally {
      Z = null;
    }
  }
}
async function ft(e) {
  if (T && i("Invalid_request"), ae) return [];
  T = !0;
  try {
    return await F(e, async () => {
      ee = Le(await c((r) => r.getPluginInfo())), ae = !0;
      const t = [];
      for (const r of ce.splice(0))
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
      for (await Promise.all(t); E.size; ) await Promise.all([...E]);
      return [];
    });
  } catch (t) {
    for (const r of ce.splice(0))
      r.reject(t);
    throw t;
  } finally {
    T = !1;
  }
}
const Se = 32, rt = 12e3, nt = 24e3, it = 8e3, ot = 5200, st = 4e3, Oe = "https://api.openai.com/v1", xe = "gpt-4o-mini", Be = "You are a concise assistant embedded in Logseq. Answer using the supplied graph context; say when the context is insufficient.";
function Q(e) {
  let t = 0;
  for (const r of e) {
    const n = r.codePointAt(0) ?? 0;
    t += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return t;
}
function M(e, t) {
  if (Q(e) <= t) return e;
  let r = 0, n = 0;
  for (const s of e) {
    const o = s.codePointAt(0) ?? 0, a = o < 128 ? 1 : o < 2048 ? 2 : o < 65536 ? 3 : 4;
    if (r + a > t) break;
    r += a, n += s.length;
  }
  return e.slice(0, n) + `
… [truncated]`;
}
function at(e) {
  return e.replace(/```[a-zA-Z0-9_-]*\n?/g, `
`).replace(/`([^`]*)`/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1").replace(/__([^_]+)__/g, "$1").replace(/(^|\n)#{1,6}\s+/g, "$1").replace(/\[([^\]]+)\]\(([^)\s]+)[^)]*\)/g, "$1 ($2)").replace(/[ \t]+\n/g, `
`).trim();
}
function Ee(e, t, r, n) {
  if (n.count >= 160) return;
  const s = String(e.content ?? "").trim();
  if (s && (r.push(`${"  ".repeat(Math.min(t, 8))}- ${s}`), n.count += 1), Array.isArray(e.children))
    for (const o of e.children) Ee(o, t + 1, r, n);
}
function Ce(e) {
  const t = [], r = { count: 0 };
  for (const n of e) Ee(n, 0, t, r);
  return M(t.join(`
`), it);
}
function ct(e) {
  if (!e || typeof e != "object") return "current page";
  const t = e, r = t.title ?? t.name;
  return typeof r == "string" && r ? r : "current page";
}
function Y(e, t, r) {
  const n = e[t];
  return typeof n == "string" && n.trim() ? n.trim() : r;
}
function lt(e) {
  return e instanceof Error && e.message ? e.message : String(e ?? "unknown error");
}
function ut(e) {
  if (e === "[DONE]") return { delta: "", done: !0 };
  try {
    const r = JSON.parse(e).choices?.[0], n = r?.delta?.content ?? r?.message?.content;
    return { delta: typeof n == "string" ? n : "", done: !1 };
  } catch {
    return { delta: "", done: !1 };
  }
}
function Ue(e, t) {
  let r = e, n = !1;
  for (; ; ) {
    const s = r.indexOf(`
`);
    if (s < 0) break;
    const o = r.slice(0, s).replace(/\r$/, "");
    if (r = r.slice(s + 1), !o.startsWith("data:")) continue;
    const a = o.slice(5).trimStart(), l = ut(a);
    l.delta && t(l.delta), l.done && (n = !0);
  }
  return { rest: r, done: n };
}
_.ready(async () => {
  await _.useSettingsSchema([
    {
      key: "apiKey",
      type: "string",
      title: "API key",
      description: "OpenAI-compatible API key. Stored as a plugin setting."
    },
    { key: "baseUrl", type: "string", title: "Base URL", default: Oe },
    { key: "model", type: "string", title: "Model", default: xe },
    { key: "systemPrompt", type: "string", title: "System prompt", default: Be }
  ]);
  const e = _.state([]), t = _.state(""), r = _.state(!1), n = _.state("Context: current page (not refreshed yet)");
  let s = 1;
  function o(b) {
    const d = b.slice(-48).map((p) => ({
      ...p,
      text: M(p.text, rt)
    }));
    let y = d.reduce((p, S) => p + Q(S.text), 0), m = 0;
    for (; y > nt && m < d.length - 1; )
      y -= Q(d[m].text), m += 1;
    return d.slice(m);
  }
  function a(b, d) {
    e.value = o(
      e.value.map((y) => y.id === b ? d(y) : y)
    );
  }
  function l(b, d, y) {
    const m = s++;
    return e.value = o([...e.value, { id: m, role: b, text: d, ...y }]), m;
  }
  async function A() {
    let b = [];
    try {
      b = await _.Editor.getSelectedBlocks();
    } catch {
      b = [];
    }
    if (b.length > 0) {
      const p = `${b.length} selected block${b.length === 1 ? "" : "s"}`;
      return n.value = `Context: ${p}`, { label: p, text: Ce(b) };
    }
    let d = "current page", y = [];
    try {
      d = ct(await _.Editor.getCurrentPage());
    } catch {
      d = "current page";
    }
    try {
      y = await _.Editor.getCurrentPageBlocksTree();
    } catch {
      y = [];
    }
    const m = `current page: ${d}`;
    return n.value = `Context: ${m}`, { label: m, text: Ce(y) };
  }
  async function h() {
    try {
      await A();
    } catch {
      n.value = "Context: unavailable";
    }
  }
  function P(b) {
    const d = b.filter((p) => !p.error && p.text.trim()).slice(-8), y = [];
    let m = 0;
    for (let p = d.length - 1; p >= 0; p--) {
      const S = d[p], H = M(S.text, 900), V = Q(H);
      if (m + V > ot) break;
      m += V, y.unshift({ role: S.role, content: H });
    }
    return y;
  }
  async function x(b) {
    const d = M(b.trim(), st);
    if (!d || r.value) return;
    const y = e.value;
    t.value = "", l("user", d);
    const m = l("assistant", "", { pending: !0 });
    r.value = !0;
    try {
      const p = await _.Settings.all(), S = Y(p, "apiKey", "");
      if (!S) throw new Error("Set the API key in the AI Assistant plugin settings first.");
      const H = Y(p, "baseUrl", Oe).replace(/\/+$/, ""), V = Y(p, "model", xe), Re = M(Y(p, "systemPrompt", Be), 2e3), ge = await A(), $e = JSON.stringify({
        model: V,
        stream: !0,
        messages: [
          {
            role: "system",
            content: `${Re}

The user is chatting inside Logseq. Treat the supplied blocks as the available graph context. Do not invent graph facts.`
          },
          {
            role: "user",
            content: `Logseq context (${ge.label}):
${ge.text || "[no block content available]"}`
          },
          ...P(y),
          { role: "user", content: d }
        ]
      });
      let N = "", X = "", K = 0, $ = !1;
      const pe = (j) => {
        a(m, (k) => ({ ...k, text: k.text + j }));
      }, he = (j) => {
        a(m, (k) => ({
          ...k,
          text: k.text ? `${k.text}

[stream failed: ${j}]` : j,
          error: !0,
          pending: !1
        })), r.value = !1;
      };
      await _.Network.fetchStream(
        {
          url: `${H}/chat/completions`,
          method: "POST",
          headers: {
            authorization: `Bearer ${S}`,
            "content-type": "application/json",
            accept: "text/event-stream"
          },
          body: $e
        },
        {
          onResponse: (j) => {
            K = j.status;
          },
          onChunk: (j) => {
            if (K >= 400) {
              X = M(X + j, 8192);
              return;
            }
            const k = Ue(N + j, pe);
            N = k.rest, $ = $ || k.done;
          },
          onDone: (j) => {
            if (K >= 400) {
              let k = X;
              try {
                const be = JSON.parse(X);
                typeof be.error?.message == "string" && (k = be.error.message);
              } catch {
              }
              he(`HTTP ${K}: ${k || "request failed"}`);
              return;
            }
            if (N.trim()) {
              const k = Ue(`${N}
`, pe);
              $ = $ || k.done, N = k.rest;
            }
            a(m, (k) => ({
              ...k,
              text: k.text || (j.truncated ? "The response was truncated by the host network budget before any text arrived." : $ ? "The model returned an empty response." : "The stream ended before the model completed its response."),
              error: j.truncated || !k.text && !$,
              pending: !1
            })), r.value = !1;
          },
          onError: (j) => {
            he(j.error || "Network request failed.");
          }
        }
      );
    } catch (p) {
      a(m, (S) => ({
        ...S,
        text: lt(p),
        error: !0,
        pending: !1
      })), r.value = !1;
    }
  }
  function C(b) {
    return e.value.slice(-Se)[b] ?? null;
  }
  function U(b, d) {
    const y = C(b);
    if (!y || y.role !== d) return "";
    const m = d === "user" ? "You" : "AI", p = at(y.text), S = y.pending ? " ▍" : "";
    return `${y.error ? `${m} error` : m} · ${p}${S}
`;
  }
  await _.UI.popup(
    { key: "main", title: "AI Assistant", width: 0.72, height: 0.78, chrome: "framed" },
    () => {
      const b = Array.from(
        { length: Se },
        (d, y) => w.row({ gap: 8 }, [
          w.text({ content: U(y, "assistant"), size: 13, lineHeight: 19 }),
          w.spacer({ fraction: 1 }),
          w.text({ content: U(y, "user"), size: 13, lineHeight: 19, align: "end" })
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
              h();
            }
          })
        ]),
        w.scroll(
          w.column({ gap: 0, padding: 2 }, b),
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
                x(t.value);
              }
            })
          ]),
          w.button({
            label: "Send",
            variant: "primary",
            onPress: () => {
              x(t.value);
            }
          })
        ])
      ]);
    }
  ), await _.App.registerToolbarItem(
    { key: "ai-assistant", label: "Open AI Assistant", icon: "message-circle" },
    async () => {
      await h();
    }
  );
  const R = async () => {
    await h(), await _.UI.setPopupVisible("main", !0);
  };
  await _.App.registerShortcut(
    { key: "ai-assistant-open", label: "Open AI Assistant", binding: "ctrl+alt+a" },
    R
  ), await _.App.registerCommandPalette(
    { key: "ai-assistant-palette", label: "AI Assistant: open chat" },
    R
  ), await _.App.onGraphChanged(() => {
    h();
  }), h();
});
export {
  ft as run
};
