const ie = [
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
const ve = /* @__PURE__ */ new Set([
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
    const A = Array.isArray(a), _ = Object.getPrototypeOf(a);
    (A ? _ !== Array.prototype : _ !== Object.prototype && _ !== null) && i("Invalid_request"), n.add(a);
    try {
      const q = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(q).some((B) => typeof B != "string") && i("Invalid_request"), A)
        return a.length > 4096 && i("Resource_limit"), Object.keys(q).length !== a.length + 1 && i("Invalid_request"), Array.from({ length: a.length }, (B, g) => {
          const d = q[String(g)];
          return (!d || !("value" in d)) && i("Invalid_request"), o(d.value, l + 1);
        });
      const P = /* @__PURE__ */ Object.create(null);
      for (const B of Object.keys(q)) {
        const g = q[B];
        "value" in g || i("Invalid_request"), P[s(B)] = o(g.value, l + 1);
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
function oe(e) {
  if (e === void 0) return !1;
  const t = u(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && i("Invalid_request"), t.includeChildren === !0;
}
function me(e) {
  typeof e != "string" && i("Invalid_request"), u(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || i("Invalid_request"), t;
}
function j(e) {
  return new Proxy(Object.freeze(e), {
    get(t, r, n) {
      if (r !== "then")
        return typeof r == "string" && !Object.prototype.hasOwnProperty.call(t, r) && i("Unsupported"), Reflect.get(t, r, n);
    }
  });
}
function pe(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function F(e) {
  const t = u(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema", "autoOrderedList"].includes(r) && i("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && i("Invalid_request") : (!["before", "sibling", "start", "end"].includes(r) || typeof n != "boolean") && i("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && i("Invalid_request"), t;
}
function D(e, t = !1) {
  const r = u(e);
  (!r || typeof r != "object" || Array.isArray(r)) && i("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && i("Resource_limit");
  for (const [s, o] of n)
    W(s), o === null ? t || i("Invalid_request") : typeof o != "string" && typeof o != "number" && typeof o != "boolean" && i("Unsupported");
  return Object.fromEntries(n);
}
function ke(e) {
  const t = u(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && i("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && i("Invalid_request"), r === "keepUUID" && n && i("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function we(e) {
  const t = u(e);
  let r = 0, n = 0;
  const s = (o) => {
    ++r > 32 && i("Resource_limit"), (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
    for (const l of Object.keys(o))
      (l === "uuid" || l === "customUUID") && i("Unsupported"), ["content", "properties", "children"].includes(l) || i("Invalid_request");
    typeof o.content != "string" && i("Invalid_request");
    const a = D(
      "properties" in o ? o.properties : {}
    );
    return n += Object.keys(a).length, n > 32 && i("Resource_limit"), "children" in o && !Array.isArray(o.children) && i("Invalid_request"), {
      content: x(o.content),
      properties: a,
      children: Array.isArray(o.children) ? o.children.map(s) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(s);
}
function se(e) {
  const t = u(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && i("Invalid_request"), D("properties" in t ? t.properties : {});
}
function W(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && i("Invalid_request"), I(e) > 64 && i("Resource_limit"), e;
}
function x(e) {
  return typeof e != "string" && i("Invalid_request"), u(e);
}
function _e(e, t, r = !1) {
  if (e === void 0) return;
  const n = u(e);
  (!n || typeof n != "object" || Array.isArray(n)) && i("Invalid_request");
  for (const [s, o] of Object.entries(n))
    t.includes(s) || i("Invalid_request"), r && typeof o != "boolean" && i("Invalid_request"), (!r || o !== !1) && i("Unsupported");
}
function Ie(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || i("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > ie.length || t.some((r) => !ie.includes(r)) || new Set(t).size !== t.length) && i("Invalid_request"), j({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let $ = null, L = null, Q = !1, U = !1;
const z = /* @__PURE__ */ new Set(), J = [], Z = [];
let X = 0;
function ee(e) {
  return z.add(e), Promise.prototype.then.call(
    e,
    () => z.delete(e),
    () => z.delete(e)
  ), e;
}
class qe extends Promise {
  then(t, r) {
    return ee(super.then(t, r));
  }
}
function c(e) {
  if (!$) return Promise.reject(new S("Invalid_request"));
  const t = e($).catch((r) => {
    throw typeof r == "string" && ve.has(r) ? new S(r) : r;
  });
  return ee(t);
}
function Ae(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new S("Unsupported")) : Q ? e === void 0 ? Promise.resolve() : Promise.reject(new S("Unsupported")) : new qe(
    (t, r) => J.push({ callback: e, resolve: t, reject: r })
  );
}
function T(e, t) {
  const r = t.map((n) => {
    if (n instanceof Error) {
      const s = Object.getOwnPropertyDescriptor(n, "message");
      return s ? ((!("value" in s) || typeof s.value != "string") && i("Invalid_request"), s.value) : "Error";
    }
    return typeof n == "string" ? n : JSON.stringify(u(n));
  }).join(" ");
  X += I(r), (X > 8192 || Z.length >= 32) && i("Resource_limit"), Z.push({ level: e, text: r });
}
function ae(e, ...t) {
  (typeof e != "string" || !e.length) && i("Invalid_request");
  const r = u({ query: e, inputs: t });
  return c(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function je(e) {
  const t = u(e);
  return (!t || typeof t.text != "string" || !t.text.length) && i("Invalid_request"), c((r) => r.querySimple(t));
}
const he = /* @__PURE__ */ new Map(), ce = /* @__PURE__ */ new Map();
function Pe(e) {
  return c(
    (t) => t.allocateCallback(
      (r, n) => H(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && i("Invalid_request"), t.slot));
}
function Oe(e, t, r) {
  r.set(e, t);
  let n = ce.get(e);
  return n || (n = Pe((s) => {
    const o = he.get(e);
    if (o) return o(s);
  }), ce.set(e, n)), n;
}
function te(e) {
  for (const [t, r] of e) he.set(t, r);
}
async function E(e, t, r, n) {
  if (t > 64 && i("Resource_limit"), e !== null && typeof e == "object" && re.has(e))
    return E(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await Oe(r.join("/"), e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return I(e) > 65536 && i("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || i("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && i("Resource_limit");
    const s = [];
    for (let o = 0; o < e.length; o++)
      s.push(await E(e[o], t + 1, [...r, String(o)], n));
    return s;
  }
  if (typeof e == "object") {
    const s = Object.getPrototypeOf(e);
    s !== Object.prototype && s !== null && i("Invalid_request");
    const o = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e))
      I(a) > 128 && i("Resource_limit"), o[a] = await E(
        e[a],
        t + 1,
        [...r, a],
        n
      );
    return o;
  }
  i("Invalid_request");
}
const Y = /* @__PURE__ */ new Map();
let V = !1;
function Se() {
  if (V || Y.size === 0) return;
  V = !0;
  const e = Promise.resolve().then(async () => {
    V = !1;
    for (const [t, r] of Y)
      try {
        const n = /* @__PURE__ */ new Map(), s = await E(await r(), 0, [t], n);
        await c((o) => o.setUiTree(t, s)), te(n);
      } catch (n) {
        if (n instanceof S && n.code === "Invalid_request")
          return;
        T("error", [
          n instanceof Error ? n : String(n)
        ]);
      }
  });
  ee(e);
}
const re = /* @__PURE__ */ new WeakSet();
function xe(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, Se());
    }
  };
  return re.add(r), r;
}
function K(e) {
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
const h = j({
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
    return Array.isArray(e) ? f("column", { children: e }) : (v(e, ["gap", "padding", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "shrink", "children"], "column"), f("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? f("row", { children: e }) : (v(e, ["gap", "padding", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "shrink", "children"], "row"), f("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return f("grid", { columns: 1, children: e });
    v(e, ["columns", "gap", "padding", "children"], "grid");
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && re.has(r)) && i("Invalid_request"), f("grid", { ...e, children: t ?? e.children });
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
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && i("Invalid_request"), f("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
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
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? f("rich-text", { runs: e }) : (v(e, ["runs"], "rich-text"), f("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return v(e, ["key", "group", "child"], "drop-target"), f("drop-target", e);
  },
  dragSource(e) {
    v(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"],
      "drag-source"
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && i("Invalid_request");
    return f("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return v(e, ["uuid", "editable"], "block"), f("block", e);
  }
});
function M(e, t, r) {
  if (!U) return Promise.reject(new S("Unsupported"));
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
      (a, l) => H(a, async () => (await r(l), []))
    )
  );
}
function ue(e) {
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
const le = {
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, fe = {
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function C(e, t) {
  return typeof t != "function" && i("Invalid_request"), le[e].push(t), fe[e] ? Promise.resolve() : c(
    (r) => r.subscribeEvent(
      e,
      (n, s) => H(n, async () => {
        const o = u(s);
        for (const a of le[e]) await a(o);
        return [];
      })
    )
  ).then(() => {
    fe[e] = !0;
  });
}
const Be = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], Ce = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function Ue(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return e;
  const t = Object.create(Object.getPrototypeOf(e));
  for (const r of Reflect.ownKeys(e)) {
    const n = Object.getOwnPropertyDescriptor(e, r);
    n && (typeof r == "string" && (r === "method" || r === "headers" || r === "body") && "value" in n && n.value === void 0 || Object.defineProperty(t, r, n));
  }
  return t;
}
function de(e) {
  const t = u(Ue(e));
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  for (const l of Object.keys(r))
    ["url", "method", "headers", "body"].includes(l) || i("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && i("Invalid_request"), I(r.url) > 2048 && i("Resource_limit");
  const s = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  Be.includes(s) || i("Invalid_request");
  const o = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && i("Invalid_request");
    const l = Object.entries(r.headers);
    l.length > 32 && i("Resource_limit");
    const A = /* @__PURE__ */ new Set();
    for (const [_, q] of l) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(_) || I(_) > 64 || typeof q != "string" || /[\u0000-\u001f\u007f]/.test(q)) && i("Invalid_request"), I(q) > 2048 && i("Resource_limit");
      const P = _.toLowerCase();
      (Ce.has(P) || A.has(P)) && i("Invalid_request"), A.add(P), o[_] = q;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && i("Invalid_request"), I(r.body) > 24 * 1024 && i("Resource_limit"));
  const a = { url: r.url, method: s, headers: o };
  return typeof r.body == "string" && (a.body = r.body), u(a);
}
function Re(e) {
  const t = u(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && i("Invalid_request"), j({
    status: r.status,
    headers: pe(r.headers),
    body: r.body
  });
}
const N = /* @__PURE__ */ new Map();
let G = null;
function Te(e) {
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
async function ze(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = N.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: pe(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (N.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (N.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function Ee() {
  return G || (G = C(
    "network",
    (e) => ze(e)
  )), G;
}
async function ye(e, t, r) {
  typeof r != "function" && i("Invalid_request");
  const n = u(t), s = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((_) => !s.includes(_)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && i("Invalid_request"), (I(n.key) > 64 || I(n.title) > 128) && i("Resource_limit");
  const o = n.key, a = { key: o, title: n.title, kind: e };
  typeof n.width == "number" && (a.width = n.width), typeof n.height == "number" && (a.height = n.height), typeof n.chrome == "string" && (a.chrome = n.chrome), await c((_) => _.registerSurface(a)), Y.set(o, r);
  const l = /* @__PURE__ */ new Map(), A = await E(await r(), 0, [o], l);
  await c((_) => _.setUiTree(o, A)), te(l);
}
const w = j({
  ready: Ae,
  get baseInfo() {
    return L || i("Invalid_request"), L;
  },
  Editor: j({
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return C("macro-render", e);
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
      const n = p(e), s = we(t), o = ke(r);
      return c((a) => a.insertBatchBlock(n, s, o));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = p(e), s = x(t), o = se(r);
      return c(
        (a) => a.insertPageBlock(n, s, "prepend", o)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = p(e), s = x(t), o = se(r);
      return c(
        (a) => a.insertPageBlock(n, s, "append", o)
      );
    },
    patchBlockProperties(e, t) {
      const r = p(e), n = D(t, !0);
      return c((s) => s.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = p(e), n = D(t);
      return c((s) => s.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = p(e), s = x(t), o = u(r);
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      const { properties: a = {}, ...l } = o, A = D(a), _ = F(l);
      return c(
        (q) => q.createBlockWithProperties(n, s, _, A)
      );
    },
    getCurrentPageBlocksTree() {
      return c((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return c((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = p(e), n = me(t);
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
      const n = x(e), s = u(r);
      if (n.trim() || i("Invalid_request"), t !== void 0) {
        const o = u(t);
        (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request"), Object.keys(o).length && i("Unsupported");
      }
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      for (const [o, a] of Object.entries(s))
        o === "customUUID" ? (typeof a != "string" && i("Invalid_request"), F({ customUUID: a })) : o === "redirect" ? a !== !1 && i("Unsupported") : ["journal", "class", "schema"].includes(o) ? i("Unsupported") : i("Invalid_request");
      return c((o) => o.createPage(n, s));
    },
    renamePage(e, t) {
      const r = p(e), n = x(t);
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
      const r = oe(t), n = p(e);
      return c(
        (s) => r ? s.getBlockTree(n) : s.getBlock(n)
      );
    },
    getPage(e, t) {
      oe(t) && i("Unsupported");
      const r = p(e);
      return c((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = p(e);
      return c((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = p(e), s = x(t), o = F(r);
      return c((a) => a.insertBlock(n, s, o));
    },
    updateBlock(e, t, r = {}) {
      const n = p(e), s = x(t), o = u(r);
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      for (const l of Object.keys(o))
        l === "schema" && i("Unsupported"), l !== "properties" && i("Invalid_request");
      const a = "properties" in o ? o.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request"), Object.keys(a).length > 32 && i("Resource_limit");
      for (const [l, A] of Object.entries(a))
        W(l), A !== null && !["string", "number", "boolean"].includes(typeof A) && i("Unsupported");
      return c(
        (l) => l.updateBlock(
          n,
          s,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const s = p(e), o = W(t), a = u(r);
      return a === null && i("Invalid_request"), typeof a != "string" && typeof a != "number" && typeof a != "boolean" && i("Unsupported"), _e(n, ["reset", "entityId"], !0), c((l) => l.upsertBlockProperty(s, o, a));
    },
    removeBlockProperty(e, t) {
      const r = p(e), n = W(t);
      return c((s) => s.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = p(e);
      return c((r) => r.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return M("block-context-menu", e, t);
    }
  }),
  DB: j({
    q: ae,
    datascriptQuery: ae,
    querySimple: je
  }),
  state: xe,
  ui: h,
  useSettingsSchema(e) {
    if (!U) return Promise.reject(new S("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && i("Invalid_request");
    const t = e.map((r) => {
      const n = u(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && i("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && i("Invalid_request"), n;
    });
    return c((r) => r.useSettingsSchema(t));
  },
  Settings: j({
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
  Network: j({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = de(e);
      return Re(await c((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = de(e), n = Te(t);
      await Ee();
      const s = u(await c((a) => a.networkFetchStream(r)));
      (!s || typeof s != "object" || Array.isArray(s) || typeof s.streamId != "number" || !Number.isInteger(
        s.streamId
      )) && i("Invalid_request");
      const o = s.streamId;
      return N.set(o, n), j({
        streamId: o,
        async cancel() {
          N.delete(o), await c((a) => a.networkCancelStream(o));
        }
      });
    }
  }),
  UI: j({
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
      if (!U) return Promise.reject(new S("Unsupported"));
      const t = u(e);
      (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 2 || typeof t.key != "string" || typeof t.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t.key) || !t.title.length) && i("Invalid_request"), (I(t.key) > 64 || I(t.title) > 128) && i("Resource_limit");
      const r = { key: t.key, title: t.title };
      return c((n) => n.registerSurface(r));
    },
    async setTree(e, t) {
      const r = K(e), n = /* @__PURE__ */ new Map(), s = await E(t, 0, [r], n);
      await c((o) => o.setUiTree(r, s)), te(n);
    },
    async panel(e, t) {
      return ye("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return ye("popup", e, t);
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
      const r = K(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await c((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = K(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await c((n) => n.exportSurfaceSvg(r, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return C("key", e);
    }
  }),
  App: j({
    navigate(e) {
      return c((t) => t.navigate(ue(e)));
    },
    openInSidebar(e) {
      return c((t) => t.openInSidebar(ue(e)));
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
      return C("settings", e);
    },
    onThemeModeChanged(e) {
      return C("theme", e);
    },
    onGraphChanged(e) {
      return C("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return C("link-hover", e);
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
  Commands: j({
    registerEditorCommand(e, t) {
      if (!U) return Promise.reject(new S("Unsupported"));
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
          (o) => H(o, async () => {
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
  value: j({
    log: (...e) => T("info", e),
    info: (...e) => T("info", e),
    warn: (...e) => T("warn", e),
    error: (...e) => T("error", e),
    debug: (...e) => T("debug", e)
  })
});
async function be() {
  for (; ; ) {
    for (; z.size; ) await Promise.allSettled([...z]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), z.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function H(e, t) {
  $ && i("Invalid_request"), $ = e;
  try {
    const r = await t();
    return await be(), r;
  } finally {
    try {
      for (; Z.length; ) {
        const r = Z.shift();
        await c((n) => n.log(r.level, r.text));
      }
      X = 0;
    } finally {
      $ = null;
    }
  }
}
async function De(e) {
  if (U && i("Invalid_request"), Q) return [];
  U = !0;
  try {
    return await H(e, async () => {
      L = Ie(await c((r) => r.getPluginInfo())), Q = !0;
      const t = [];
      for (const r of J.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const n = r.callback?.(L);
            return r.resolve(), n;
          }).then(
            () => r.resolve(),
            (n) => {
              throw r.reject(n), n;
            }
          )
        );
      return await Promise.all(t), await be(), [];
    });
  } catch (t) {
    for (const r of J.splice(0))
      r.reject(t);
    throw t;
  } finally {
    U = !1;
  }
}
const ge = [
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
  function a(g) {
    return g.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }
  function l(g, d, m) {
    const b = a(d);
    return new RegExp(`#${b}|#\\[\\[${b}\\]\\]`, "i").test(g) ? !0 : m !== "" && g.toLowerCase().includes(`#[[${m.toLowerCase()}]]`);
  }
  function A(g, d, m) {
    let b = g;
    return m && (b = b.split(`#[[${m}]]`).join(`#${d}`)), b;
  }
  function _(g) {
    s.value = s.value === g ? "" : g;
  }
  async function q() {
    const g = await w.Settings.all(), d = String(g.sortType ?? "name-asc");
    r.value = ge.some((m) => m.value === d) ? d : "name-asc";
  }
  async function P() {
    try {
      const g = {}, d = {}, m = (y, O) => {
        const R = d[y] ?? (d[y] = {});
        O.uuid && R[O.uuid] || (O.uuid && (R[O.uuid] = !0), (g[y] ?? (g[y] = [])).push(O));
      }, b = await w.DB.q(
        `[:find ?content ?t ?tuuid ?buuid ?pt
          :where
          [?b :block/refs ?tagent]
          [?b :block/title ?content]
          [?tagent :block/title ?t]
          [?tagent :block/uuid ?tuuid]
          [?b :block/uuid ?buuid]
          [?b :block/page ?p]
          [?p :block/title ?pt]]`
      );
      if (Array.isArray(b)) {
        for (const y of b)
          if (Array.isArray(y) && typeof y[0] == "string" && typeof y[1] == "string" && typeof y[2] == "string" && typeof y[3] == "string") {
            const O = y[0], R = y[1], ne = y[2];
            if (!l(O, R, ne)) continue;
            m(R, {
              text: A(O, R, ne),
              page: typeof y[4] == "string" ? y[4] : "",
              uuid: y[3],
              kind: "block"
            });
          }
      }
      const k = await w.DB.q(
        `[:find ?t ?etitle ?euuid
          :where
          [?e :block/tags ?tagref]
          [?tagref :block/title ?t]
          [?e :block/title ?etitle]
          [?e :block/uuid ?euuid]]`
      );
      if (Array.isArray(k))
        for (const y of k)
          Array.isArray(y) && typeof y[0] == "string" && typeof y[1] == "string" && typeof y[2] == "string" && m(y[0], { text: y[1], page: "", uuid: y[2], kind: "page" });
      o.value = g, e.value = Object.entries(g).map(([y, O]) => ({
        name: y,
        count: O.length
      })), n.value = "";
    } catch {
      n.value = "query failed";
    }
  }
  function B() {
    const g = t.value.toLowerCase(), m = [...e.value.filter((b) => b.name.toLowerCase().includes(g))];
    switch (r.value) {
      case "name-asc":
        m.sort((b, k) => b.name.localeCompare(k.name));
        break;
      case "name-desc":
        m.sort((b, k) => k.name.localeCompare(b.name));
        break;
      case "count-desc":
        m.sort((b, k) => k.count - b.count);
        break;
      case "count-asc":
        m.sort((b, k) => b.count - k.count);
        break;
    }
    return m;
  }
  await w.App.registerToolbarItem({ key: "tags", label: "Tags", text: "#" }, () => {
    P();
  }), await w.UI.popup({ key: "main", title: "Tags" }, () => {
    if (n.value) return h.text({ content: n.value, size: 12 });
    const g = B();
    return h.column({ gap: 6 }, [
      h.input({
        value: t,
        placeholder: "Search tags",
        onChange: (d) => {
          t.value = String(d.value ?? "");
        }
      }),
      h.row(
        { gap: 4 },
        ge.map(
          (d) => h.button({
            label: d.label,
            variant: r.value === d.value ? "primary" : "ghost",
            onPress: () => {
              r.value = d.value, w.Settings.set("sortType", d.value);
            }
          })
        )
      ),
      g.length === 0 ? h.text({ content: t.value ? "No matching tags" : "No tags found", size: 12 }) : h.scroll(
        h.column(
          { gap: 2 },
          g.slice(0, 200).map((d) => {
            const m = [
              h.button({
                label: `#${d.name}`,
                variant: "ghost",
                onPress: () => _(d.name),
                children: [
                  h.row({ cross: "center", gap: 6 }, [
                    h.text({
                      content: s.value === d.name ? "▾" : "▸",
                      size: 12,
                      color: "#868e96"
                    }),
                    h.text({ content: `#${d.name}`, size: 14 }),
                    h.spacer({ fraction: 1 }),
                    /* count badge: 12px on the original's elevation2
                       chip; the portable approximation is muted small
                       text aligned to the row's trailing edge */
                    h.text({ content: String(d.count), size: 12, color: "#868e96" })
                  ])
                ]
              })
            ];
            if (s.value === d.name) {
              const b = o.value[d.name] ?? [];
              if (b.length > 0)
                for (const k of b.slice(0, 100)) {
                  const y = k.text.length > 120 ? k.text.slice(0, 120) + "…" : k.text;
                  m.push(
                    h.button({
                      label: k.text.slice(0, 60),
                      variant: "ghost",
                      onPress: () => {
                        k.uuid && w.App.navigate({ kind: "block", uuid: k.uuid });
                      },
                      children: [
                        h.row({ cross: "center", gap: 6 }, [
                          /* usage badge: the original's orange 'B'
                             chip for block usages, blue 'P' for page
                             usages */
                          k.kind === "page" ? h.text({ content: "P", size: 12, weight: 700, color: "#1971c2" }) : h.text({ content: "B", size: 12, weight: 700, color: "#d9480f" }),
                          h.column({ gap: 0 }, [
                            h.text({ content: y, size: 12 }),
                            k.page ? h.text({ content: k.page, size: 12, color: "#868e96" }) : h.text({ content: "", size: 12 })
                          ])
                        ])
                      ]
                    })
                  );
                }
              else
                m.push(h.text({ content: "No usage entries", size: 12, color: "#868e96" }));
            }
            return h.column({ gap: 2 }, m);
          })
        )
      )
    ]);
  }), await q(), await P(), await w.App.onGraphChanged(() => {
    P();
  }), await w.App.onSettingsChanged(() => {
    q();
  }), await w.Commands.registerEditorCommand(
    { key: "tags-refresh", label: "Tags: refresh" },
    () => (P(), [])
  );
});
export {
  De as run
};
