const ce = [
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
const Ie = /* @__PURE__ */ new Set([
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
function f(e) {
  let t = 0, r = 0;
  const n = /* @__PURE__ */ new Set();
  function s(a) {
    const u = A(a);
    return r += u, (u > 32768 || r > 65536) && i("Resource_limit"), a;
  }
  function o(a, u) {
    if ((++t > 4096 || u > 16 || (r += 16) > 65536) && i("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return s(a);
    if (typeof a == "number")
      return Number.isFinite(a) || i("Invalid_request"), a;
    (typeof a != "object" || n.has(a)) && i("Invalid_request");
    const I = Array.isArray(a), _ = Object.getPrototypeOf(a);
    (I ? _ !== Array.prototype : _ !== Object.prototype && _ !== null) && i("Invalid_request"), n.add(a);
    try {
      const q = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(q).some((B) => typeof B != "string") && i("Invalid_request"), I)
        return a.length > 4096 && i("Resource_limit"), Object.keys(q).length !== a.length + 1 && i("Invalid_request"), Array.from({ length: a.length }, (B, C) => {
          const $ = q[String(C)];
          return (!$ || !("value" in $)) && i("Invalid_request"), o($.value, u + 1);
        });
      const x = /* @__PURE__ */ Object.create(null);
      for (const B of Object.keys(q)) {
        const C = q[B];
        "value" in C || i("Invalid_request"), x[s(B)] = o(C.value, u + 1);
      }
      return x;
    } finally {
      n.delete(a);
    }
  }
  return o(e, 0);
}
function m(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && i("Invalid_request"), e;
  if (typeof e == "string")
    return f(e), e.length || i("Invalid_request"), e;
  const t = f(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && i("Invalid_request"), { uuid: t.uuid };
}
function ue(e) {
  if (e === void 0) return !1;
  const t = f(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && i("Invalid_request"), t.includeChildren === !0;
}
function Ae(e) {
  typeof e != "string" && i("Invalid_request"), f(e);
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
function me(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function Q(e) {
  const t = f(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema", "autoOrderedList"].includes(r) && i("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && i("Invalid_request") : (!["before", "sibling", "start", "end"].includes(r) || typeof n != "boolean") && i("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && i("Invalid_request"), t;
}
function N(e, t = !1) {
  const r = f(e);
  (!r || typeof r != "object" || Array.isArray(r)) && i("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && i("Resource_limit");
  for (const [s, o] of n)
    V(s), o === null ? t || i("Invalid_request") : typeof o != "string" && typeof o != "number" && typeof o != "boolean" && i("Unsupported");
  return Object.fromEntries(n);
}
function qe(e) {
  const t = f(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && i("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && i("Invalid_request"), r === "keepUUID" && n && i("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function je(e) {
  const t = f(e);
  let r = 0, n = 0;
  const s = (o) => {
    ++r > 32 && i("Resource_limit"), (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
    for (const u of Object.keys(o))
      (u === "uuid" || u === "customUUID") && i("Unsupported"), ["content", "properties", "children"].includes(u) || i("Invalid_request");
    typeof o.content != "string" && i("Invalid_request");
    const a = N(
      "properties" in o ? o.properties : {}
    );
    return n += Object.keys(a).length, n > 32 && i("Resource_limit"), "children" in o && !Array.isArray(o.children) && i("Invalid_request"), {
      content: S(o.content),
      properties: a,
      children: Array.isArray(o.children) ? o.children.map(s) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(s);
}
function le(e) {
  const t = f(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && i("Invalid_request"), N("properties" in t ? t.properties : {});
}
function V(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && i("Invalid_request"), A(e) > 64 && i("Resource_limit"), e;
}
function S(e) {
  return typeof e != "string" && i("Invalid_request"), f(e);
}
function Pe(e, t, r = !1) {
  if (e === void 0) return;
  const n = f(e);
  (!n || typeof n != "object" || Array.isArray(n)) && i("Invalid_request");
  for (const [s, o] of Object.entries(n))
    t.includes(s) || i("Invalid_request"), r && typeof o != "boolean" && i("Invalid_request"), (!r || o !== !1) && i("Unsupported");
}
function Oe(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || i("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > ce.length || t.some((r) => !ce.includes(r)) || new Set(t).size !== t.length) && i("Invalid_request"), j({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let H = null, G = null, ee = !1, R = !1;
const E = /* @__PURE__ */ new Set(), te = [], K = [];
let re = 0;
function ie(e) {
  return E.add(e), Promise.prototype.then.call(
    e,
    () => E.delete(e),
    () => E.delete(e)
  ), e;
}
class xe extends Promise {
  then(t, r) {
    return ie(super.then(t, r));
  }
}
function c(e) {
  if (!H) return Promise.reject(new O("Invalid_request"));
  const t = e(H).catch((r) => {
    throw typeof r == "string" && Ie.has(r) ? new O(r) : r;
  });
  return ie(t);
}
function Se(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new O("Unsupported")) : ee ? e === void 0 ? Promise.resolve() : Promise.reject(new O("Unsupported")) : new xe(
    (t, r) => te.push({ callback: e, resolve: t, reject: r })
  );
}
function z(e, t) {
  const r = t.map((n) => {
    if (n instanceof Error) {
      const s = Object.getOwnPropertyDescriptor(n, "message");
      return s ? ((!("value" in s) || typeof s.value != "string") && i("Invalid_request"), s.value) : "Error";
    }
    return typeof n == "string" ? n : JSON.stringify(f(n));
  }).join(" ");
  re += A(r), (re > 8192 || K.length >= 32) && i("Resource_limit"), K.push({ level: e, text: r });
}
function fe(e, ...t) {
  (typeof e != "string" || !e.length) && i("Invalid_request");
  const r = f({ query: e, inputs: t });
  return c(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function Be(e) {
  const t = f(e);
  return (!t || typeof t.text != "string" || !t.text.length) && i("Invalid_request"), c((r) => r.querySimple(t));
}
const ke = /* @__PURE__ */ new Map(), de = /* @__PURE__ */ new Map();
function Ce(e) {
  return c(
    (t) => t.allocateCallback(
      (r, n) => W(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && i("Invalid_request"), t.slot));
}
function Ue(e, t, r) {
  r.set(e, t);
  let n = de.get(e);
  return n || (n = Ce((s) => {
    const o = ke.get(e);
    if (o) return o(s);
  }), de.set(e, n)), n;
}
function oe(e) {
  for (const [t, r] of e) ke.set(t, r);
}
async function D(e, t, r, n) {
  if (t > 64 && i("Resource_limit"), e !== null && typeof e == "object" && se.has(e))
    return await D(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await Ue(r.join("/"), e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return A(e) > 65536 && i("Resource_limit"), e;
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
      A(a) > 128 && i("Resource_limit"), o[a] = await D(
        e[a],
        t + 1,
        [...r, a],
        n
      );
    return o;
  }
  i("Invalid_request");
}
const ne = /* @__PURE__ */ new Map();
let J = !1;
function Re() {
  if (J || ne.size === 0) return;
  J = !0;
  const e = Promise.resolve().then(async () => {
    J = !1;
    for (const [t, r] of ne)
      try {
        const n = /* @__PURE__ */ new Map(), s = await D(await r(), 0, [t], n);
        await c((o) => o.setUiTree(t, s)), oe(n);
      } catch (n) {
        if (n instanceof O && n.code === "Invalid_request")
          return;
        z("error", [
          n instanceof Error ? n : String(n)
        ]);
      }
  });
  ie(e);
}
const se = /* @__PURE__ */ new WeakSet();
function Te(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, Re());
    }
  };
  return se.add(r), r;
}
function X(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request"), A(e) > 64 && i("Resource_limit"), e;
}
function w(e, t, r) {
  for (const n of Object.keys(e))
    t.includes(n) || i("Invalid_request");
  typeof r != "string" && i("Invalid_request");
}
function p(e, t) {
  return Object.freeze({ type: e, ...t });
}
const h = j({
  text(e) {
    return typeof e == "string" ? p("text", { content: e }) : (w(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"], "text"), p("text", e));
  },
  button(e) {
    return w(e, ["label", "onPress", "variant", "icon", "children"], "button"), typeof e.onPress != "function" && i("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && i("Invalid_request"), p("button", e);
  },
  input(e) {
    return w(e, ["value", "placeholder", "onChange", "onSubmit"], "input"), typeof e.onChange != "function" && i("Invalid_request"), p("text-input", e);
  },
  checkbox(e) {
    return w(e, ["checked", "label", "onToggle"], "checkbox"), typeof e.onToggle != "function" && i("Invalid_request"), p("checkbox", e);
  },
  link(e) {
    return w(e, ["label", "url"], "link"), p("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? p("column", { children: e }) : (w(e, ["gap", "padding", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "shrink", "children"], "column"), p("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? p("row", { children: e }) : (w(e, ["gap", "padding", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "shrink", "children"], "row"), p("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return p("grid", { columns: 1, children: e });
    w(e, ["columns", "gap", "padding", "children"], "grid");
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && se.has(r)) && i("Invalid_request"), p("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return w(e, ["diameter", "fill", "stroke", "strokeWidth"], "circle"), p("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return w(e, ["value", "label", "onChange"], "slider"), typeof e.onChange != "function" && i("Invalid_request"), p("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? p("overlay", { children: e }) : (w(e, ["alignment", "children"], "overlay"), p("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return w(e, ["alignment", "child"], "align"), p("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return w(e, ["child", "opacity", "onHover"], "hoverable"), typeof e.onHover != "function" && i("Invalid_request"), p("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && i("Invalid_request"), p("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
  },
  divider() {
    return p("divider", {});
  },
  spacer(e) {
    return p("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return p("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? p("canvas", { children: e }) : (w(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "onPointer", "onWheel", "onViewport", "onMeasure"], "canvas"), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean") && i("Invalid_request"), p("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return w(e, ["key", "x", "y", "measure", "child"], "positioned"), e.measure !== void 0 && typeof e.measure != "boolean" && i("Invalid_request"), Object.freeze({ type: "node", ...e });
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
    return w(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"], "image"), p("image", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return w(e, ["tex", "display", "color", "fontSize"], "math"), p("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? p("rich-text", { runs: e }) : (w(e, ["runs"], "rich-text"), p("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return w(e, ["key", "group", "child"], "drop-target"), p("drop-target", e);
  },
  dragSource(e) {
    w(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"],
      "drag-source"
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && i("Invalid_request");
    return p("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return w(e, ["uuid", "editable"], "block"), p("block", e);
  }
});
function F(e, t, r) {
  if (!R) return Promise.reject(new O("Unsupported"));
  typeof r != "function" && i("Invalid_request");
  const n = f(t);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && i("Invalid_request"), e === "shortcut" && typeof n.binding != "string" && i("Invalid_request");
  const s = {
    kind: e,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (s.icon = n.icon), typeof n.text == "string" && n.text.length > 0 && n.text.length <= 8 && (s.text = n.text), n.flip === !0 && (s.flip = !0), typeof n.binding == "string" && (s.binding = n.binding), c(
    (o) => o.registerChrome(
      f(s),
      (a, u) => W(a, async () => (await r(u), []))
    )
  );
}
function ye(e) {
  const t = f(e);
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
const ge = {
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, pe = {
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function U(e, t) {
  return typeof t != "function" && i("Invalid_request"), ge[e].push(t), pe[e] ? Promise.resolve() : c(
    (r) => r.subscribeEvent(
      e,
      (n, s) => W(n, async () => {
        const o = f(s);
        for (const a of ge[e]) await a(o);
        return [];
      })
    )
  ).then(() => {
    pe[e] = !0;
  });
}
const ze = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], Ee = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function De(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return e;
  const t = Object.create(Object.getPrototypeOf(e));
  for (const r of Reflect.ownKeys(e)) {
    const n = Object.getOwnPropertyDescriptor(e, r);
    n && (typeof r == "string" && (r === "method" || r === "headers" || r === "body") && "value" in n && n.value === void 0 || Object.defineProperty(t, r, n));
  }
  return t;
}
function he(e) {
  const t = f(De(e));
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  for (const u of Object.keys(r))
    ["url", "method", "headers", "body"].includes(u) || i("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && i("Invalid_request"), A(r.url) > 2048 && i("Resource_limit");
  const s = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  ze.includes(s) || i("Invalid_request");
  const o = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && i("Invalid_request");
    const u = Object.entries(r.headers);
    u.length > 32 && i("Resource_limit");
    const I = /* @__PURE__ */ new Set();
    for (const [_, q] of u) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(_) || A(_) > 64 || typeof q != "string" || /[\u0000-\u001f\u007f]/.test(q)) && i("Invalid_request"), A(q) > 2048 && i("Resource_limit");
      const x = _.toLowerCase();
      (Ee.has(x) || I.has(x)) && i("Invalid_request"), I.add(x), o[_] = q;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && i("Invalid_request"), A(r.body) > 24 * 1024 && i("Resource_limit"));
  const a = { url: r.url, method: s, headers: o };
  return typeof r.body == "string" && (a.body = r.body), f(a);
}
function $e(e) {
  const t = f(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && i("Invalid_request"), j({
    status: r.status,
    headers: me(r.headers),
    body: r.body
  });
}
const M = /* @__PURE__ */ new Map();
let Y = null;
function Ne(e) {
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
async function He(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = M.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: me(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (M.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (M.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function Me() {
  return Y || (Y = U(
    "network",
    (e) => He(e)
  )), Y;
}
async function be(e, t, r) {
  typeof r != "function" && i("Invalid_request");
  const n = f(t), s = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((_) => !s.includes(_)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && i("Invalid_request"), (A(n.key) > 64 || A(n.title) > 128) && i("Resource_limit");
  const o = n.key, a = { key: o, title: n.title, kind: e };
  typeof n.width == "number" && (a.width = n.width), typeof n.height == "number" && (a.height = n.height), typeof n.chrome == "string" && (a.chrome = n.chrome), await c((_) => _.registerSurface(a)), ne.set(o, r);
  const u = /* @__PURE__ */ new Map(), I = await D(await r(), 0, [o], u);
  await c((_) => _.setUiTree(o, I)), oe(u);
}
const k = j({
  ready: Se,
  get baseInfo() {
    return G || i("Invalid_request"), G;
  },
  Editor: j({
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return U("macro-render", e);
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
      const n = m(e), s = je(t), o = qe(r);
      return c((a) => a.insertBatchBlock(n, s, o));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = m(e), s = S(t), o = le(r);
      return c(
        (a) => a.insertPageBlock(n, s, "prepend", o)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = m(e), s = S(t), o = le(r);
      return c(
        (a) => a.insertPageBlock(n, s, "append", o)
      );
    },
    patchBlockProperties(e, t) {
      const r = m(e), n = N(t, !0);
      return c((s) => s.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = m(e), n = N(t);
      return c((s) => s.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = m(e), s = S(t), o = f(r);
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      const { properties: a = {}, ...u } = o, I = N(a), _ = Q(u);
      return c(
        (q) => q.createBlockWithProperties(n, s, _, I)
      );
    },
    getCurrentPageBlocksTree() {
      return c((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return c((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = m(e), n = Ae(t);
      return c((s) => s.getBlockProperty(r, n));
    },
    getPageProperties(e) {
      const t = m(e);
      return c((r) => r.getPageProperties(t));
    },
    getTodayPage() {
      return c((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && i("Unsupported"), c((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = m(e);
      return c((r) => r.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = m(e);
      return c((r) => r.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = m(e);
      return c((r) => r.removeBlock(t));
    },
    moveBlock(e, t, r = {}) {
      const n = m(e), s = m(t), o = f(r);
      return (!o || typeof o != "object" || Array.isArray(o) || Object.entries(o).some(
        ([a, u]) => !["before", "children"].includes(a) || typeof u != "boolean"
      ) || o.before && o.children) && i("Invalid_request"), c((a) => a.moveBlock(n, s, o));
    },
    createPage(e, t, r = {}) {
      const n = S(e), s = f(r);
      if (n.trim() || i("Invalid_request"), t !== void 0) {
        const o = f(t);
        (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request"), Object.keys(o).length && i("Unsupported");
      }
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      for (const [o, a] of Object.entries(s))
        o === "customUUID" ? (typeof a != "string" && i("Invalid_request"), Q({ customUUID: a })) : o === "redirect" ? a !== !1 && i("Unsupported") : ["journal", "class", "schema"].includes(o) ? i("Unsupported") : i("Invalid_request");
      return c((o) => o.createPage(n, s));
    },
    renamePage(e, t) {
      const r = m(e), n = S(t);
      return n.trim() || i("Invalid_request"), c((s) => s.renamePage(r, n));
    },
    deletePage(e) {
      const t = m(e);
      return c((r) => r.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = m(e);
      return c((r) => r.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = m(e);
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
      const r = ue(t), n = m(e);
      return c(
        (s) => r ? s.getBlockTree(n) : s.getBlock(n)
      );
    },
    getPage(e, t) {
      ue(t) && i("Unsupported");
      const r = m(e);
      return c((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = m(e);
      return c((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = m(e), s = S(t), o = Q(r);
      return c((a) => a.insertBlock(n, s, o));
    },
    updateBlock(e, t, r = {}) {
      const n = m(e), s = S(t), o = f(r);
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      for (const u of Object.keys(o))
        u === "schema" && i("Unsupported"), u !== "properties" && i("Invalid_request");
      const a = "properties" in o ? o.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request"), Object.keys(a).length > 32 && i("Resource_limit");
      for (const [u, I] of Object.entries(a))
        V(u), I !== null && !["string", "number", "boolean"].includes(typeof I) && i("Unsupported");
      return c(
        (u) => u.updateBlock(
          n,
          s,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const s = m(e), o = V(t), a = f(r);
      return a === null && i("Invalid_request"), typeof a != "string" && typeof a != "number" && typeof a != "boolean" && i("Unsupported"), Pe(n, ["reset", "entityId"], !0), c((u) => u.upsertBlockProperty(s, o, a));
    },
    removeBlockProperty(e, t) {
      const r = m(e), n = V(t);
      return c((s) => s.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = m(e);
      return c((r) => r.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return F("block-context-menu", e, t);
    }
  }),
  DB: j({
    q: fe,
    datascriptQuery: fe,
    querySimple: Be
  }),
  state: Te,
  ui: h,
  useSettingsSchema(e) {
    if (!R) return Promise.reject(new O("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && i("Invalid_request");
    const t = e.map((r) => {
      const n = f(r);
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
      const r = f(t);
      return typeof r != "boolean" && typeof r != "number" && typeof r != "string" && i("Unsupported"), c((n) => n.updateSetting(e, r));
    }
  }),
  Network: j({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = he(e);
      return $e(await c((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = he(e), n = Ne(t);
      await Me();
      const s = f(await c((a) => a.networkFetchStream(r)));
      (!s || typeof s != "object" || Array.isArray(s) || typeof s.streamId != "number" || !Number.isInteger(
        s.streamId
      )) && i("Invalid_request");
      const o = s.streamId;
      return M.set(o, n), j({
        streamId: o,
        async cancel() {
          M.delete(o), await c((a) => a.networkCancelStream(o));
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
      const s = await c((a) => a.showToast(e, n)), o = f(s);
      return typeof o.key == "string" ? o.key : "";
    },
    registerPanel(e) {
      if (!R) return Promise.reject(new O("Unsupported"));
      const t = f(e);
      (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 2 || typeof t.key != "string" || typeof t.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t.key) || !t.title.length) && i("Invalid_request"), (A(t.key) > 64 || A(t.title) > 128) && i("Resource_limit");
      const r = { key: t.key, title: t.title };
      return c((n) => n.registerSurface(r));
    },
    async setTree(e, t) {
      const r = X(e), n = /* @__PURE__ */ new Map(), s = await D(t, 0, [r], n);
      await c((o) => o.setUiTree(r, s)), oe(n);
    },
    async panel(e, t) {
      return be("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return be("popup", e, t);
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
      const r = X(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await c((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = X(e);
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
  App: j({
    navigate(e) {
      return c((t) => t.navigate(ye(e)));
    },
    openInSidebar(e) {
      return c((t) => t.openInSidebar(ye(e)));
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
      return F("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return F("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return F("command-palette", e, t);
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
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return U("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = f(await c((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request"), e;
    }
  }),
  Commands: j({
    registerEditorCommand(e, t) {
      if (!R) return Promise.reject(new O("Unsupported"));
      typeof t != "function" && i("Invalid_request");
      const r = f(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((s) => {
        const o = s.codePointAt(0);
        return o < 32 || o >= 127 && o <= 159;
      })) && i("Invalid_request"), (A(r.key) > 64 || A(r.label) > 128) && i("Resource_limit");
      const n = { key: r.key, label: r.label };
      return c(
        (s) => s.registerEditorCommand(
          n,
          (o) => W(o, async () => {
            const a = await t();
            return f(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: k });
Object.defineProperty(globalThis, "console", {
  value: j({
    log: (...e) => z("info", e),
    info: (...e) => z("info", e),
    warn: (...e) => z("warn", e),
    error: (...e) => z("error", e),
    debug: (...e) => z("debug", e)
  })
});
async function we() {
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
async function W(e, t) {
  H && i("Invalid_request"), H = e;
  try {
    const r = await t();
    return await we(), r;
  } finally {
    try {
      for (; K.length; ) {
        const r = K.shift();
        await c((n) => n.log(r.level, r.text));
      }
      re = 0;
    } finally {
      H = null;
    }
  }
}
async function We(e) {
  if (R && i("Invalid_request"), ee) return [];
  R = !0;
  try {
    return await W(e, async () => {
      G = Oe(await c((r) => r.getPluginInfo())), ee = !0;
      const t = [];
      for (const r of te.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const n = r.callback?.(G);
            return r.resolve(), n;
          }).then(
            () => r.resolve(),
            (n) => {
              throw r.reject(n), n;
            }
          )
        );
      return await Promise.all(t), await we(), [];
    });
  } catch (t) {
    for (const r of te.splice(0))
      r.reject(t);
    throw t;
  } finally {
    R = !1;
  }
}
const ve = [
  { value: "name-asc", label: "A→Z" },
  { value: "name-desc", label: "Z→A" },
  { value: "count-desc", label: "Most used" },
  { value: "count-asc", label: "Least used" }
];
k.ready(async () => {
  await k.useSettingsSchema([
    {
      key: "sortType",
      type: "enum",
      title: "Sort order",
      default: "name-asc",
      choices: ["name-asc", "name-desc", "count-asc", "count-desc"]
    }
  ]);
  const e = k.state([]), t = k.state(""), r = k.state("name-asc"), n = k.state(""), s = k.state(""), o = k.state({}), a = k.state({}), u = k.state("");
  let I = 0;
  function _(d) {
    return d.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }
  function q(d, g, v) {
    const b = _(g);
    return new RegExp(`#${b}|#\\[\\[${b}\\]\\]`, "i").test(d) ? !0 : v !== "" && d.toLowerCase().includes(`#[[${v.toLowerCase()}]]`);
  }
  function x(d, g, v) {
    let b = d;
    return v && (b = b.split(`#[[${v}]]`).join(`#${g}`)), b;
  }
  function B(d) {
    if (s.value === d) {
      s.value = "", u.value = "";
      return;
    }
    s.value = d, a.value = { ...a.value, [d]: 0 }, o.value[d] || $(d);
  }
  async function C() {
    const d = await k.Settings.all(), g = String(d.sortType ?? "name-asc");
    r.value = ve.some((v) => v.value === g) ? g : "name-asc";
  }
  async function $(d) {
    const g = I;
    u.value = d;
    try {
      const v = [], b = {}, y = (l) => {
        l.uuid && b[l.uuid] || (l.uuid && (b[l.uuid] = !0), v.push(l));
      }, P = await k.DB.q(
        `[:find ?content ?tuuid ?buuid ?pt
          :in $ ?tagname
          :where
          [?tagent :block/title ?tagname]
          [?b :block/refs ?tagent]
          [?b :block/title ?content]
          [?tagent :block/uuid ?tuuid]
          [?b :block/uuid ?buuid]
          [?b :block/page ?p]
          [?p :block/title ?pt]]`,
        d
      );
      if (Array.isArray(P)) {
        for (const l of P)
          if (Array.isArray(l) && typeof l[0] == "string" && typeof l[1] == "string" && typeof l[2] == "string") {
            const Z = l[0], ae = l[1];
            if (!q(Z, d, ae)) continue;
            y({
              text: x(Z, d, ae),
              page: typeof l[3] == "string" ? l[3] : "",
              uuid: l[2],
              kind: "block"
            });
          }
      }
      const T = await k.DB.q(
        `[:find ?etitle ?euuid
          :in $ ?tagname
          :where
          [?tagref :block/title ?tagname]
          [?e :block/tags ?tagref]
          [?e :block/title ?etitle]
          [?e :block/uuid ?euuid]]`,
        d
      );
      if (Array.isArray(T))
        for (const l of T)
          Array.isArray(l) && typeof l[0] == "string" && typeof l[1] == "string" && y({ text: l[0], page: "", uuid: l[1], kind: "page" });
      g === I && (o.value = { ...o.value, [d]: v }, e.value = e.value.map(
        (l) => l.name === d ? { name: l.name, count: v.length } : l
      ), n.value = "");
    } catch {
      g === I && (n.value = "query failed");
    } finally {
      u.value === d && (u.value = "");
    }
  }
  async function L() {
    try {
      I += 1, o.value = {}, a.value = {}, u.value = "";
      const d = {}, g = (y, P) => {
        P && ((d[y] ?? (d[y] = {}))[P] = !0);
      }, v = await k.DB.q(
        `[:find ?t ?buuid
          :where
          [?b :block/refs ?tagent]
          [?tagent :block/title ?t]
          [?b :block/uuid ?buuid]]`
      );
      if (Array.isArray(v))
        for (const y of v)
          Array.isArray(y) && typeof y[0] == "string" && typeof y[1] == "string" && g(y[0], y[1]);
      const b = await k.DB.q(
        `[:find ?t ?euuid
          :where
          [?e :block/tags ?tagref]
          [?tagref :block/title ?t]
          [?e :block/uuid ?euuid]]`
      );
      if (Array.isArray(b))
        for (const y of b)
          Array.isArray(y) && typeof y[0] == "string" && typeof y[1] == "string" && g(y[0], y[1]);
      e.value = Object.entries(d).map(([y, P]) => ({
        name: y,
        count: Object.keys(P).length
      })), n.value = "";
    } catch {
      n.value = "query failed";
    }
  }
  function _e() {
    const d = t.value.toLowerCase(), v = [...e.value.filter((b) => b.name.toLowerCase().includes(d))];
    switch (r.value) {
      case "name-asc":
        v.sort((b, y) => b.name.localeCompare(y.name));
        break;
      case "name-desc":
        v.sort((b, y) => y.name.localeCompare(b.name));
        break;
      case "count-desc":
        v.sort((b, y) => y.count - b.count);
        break;
      case "count-asc":
        v.sort((b, y) => b.count - y.count);
        break;
    }
    return v;
  }
  await k.App.registerToolbarItem({ key: "tags", label: "Tags", text: "#" }, () => {
    L();
  }), await k.UI.popup({ key: "main", title: "Tags" }, () => {
    if (n.value) return h.text({ content: n.value, size: 12 });
    const d = _e();
    return h.column({ gap: 6 }, [
      h.input({
        value: t,
        placeholder: "Search tags",
        onChange: (g) => {
          t.value = String(g.value ?? "");
        }
      }),
      h.row(
        { gap: 4 },
        ve.map(
          (g) => h.button({
            label: g.label,
            variant: r.value === g.value ? "primary" : "ghost",
            onPress: () => {
              r.value = g.value, k.Settings.set("sortType", g.value);
            }
          })
        )
      ),
      d.length === 0 ? h.text({ content: t.value ? "No matching tags" : "No tags found", size: 12 }) : h.scroll(
        h.column(
          { gap: 2 },
          d.slice(0, 200).map((g) => {
            const v = [
              h.button({
                label: `#${g.name}`,
                variant: "ghost",
                onPress: () => B(g.name),
                children: [
                  h.row({ cross: "center", gap: 6 }, [
                    h.text({
                      content: s.value === g.name ? "▾" : "▸",
                      size: 12,
                      color: "#868e96"
                    }),
                    h.text({ content: `#${g.name}`, size: 14 }),
                    h.spacer({ fraction: 1 }),
                    /* count badge: 12px on the original's elevation2
                       chip; the portable approximation is muted small
                       text aligned to the row's trailing edge */
                    h.text({ content: String(g.count), size: 12, color: "#868e96" })
                  ])
                ]
              })
            ];
            if (s.value === g.name) {
              const b = o.value[g.name] ?? [];
              if (b.length > 0) {
                const y = a.value[g.name] ?? 0, P = y * 20, T = Math.min(b.length, P + 20);
                for (const l of b.slice(P, T)) {
                  const Z = l.text.length > 120 ? l.text.slice(0, 120) + "…" : l.text;
                  v.push(
                    h.button({
                      label: l.text.slice(0, 60),
                      variant: "ghost",
                      onPress: () => {
                        l.uuid && k.App.navigate({ kind: "block", uuid: l.uuid });
                      },
                      children: [
                        h.row({ cross: "center", gap: 6 }, [
                          /* usage badge: the original's orange 'B'
                             chip for block usages, blue 'P' for page
                             usages */
                          l.kind === "page" ? h.text({ content: "P", size: 12, weight: 700, color: "#1971c2" }) : h.text({ content: "B", size: 12, weight: 700, color: "#d9480f" }),
                          h.column({ gap: 0 }, [
                            h.text({ content: Z, size: 12 }),
                            l.page ? h.text({ content: l.page, size: 12, color: "#868e96" }) : h.text({ content: "", size: 12 })
                          ])
                        ])
                      ]
                    })
                  );
                }
                if (b.length > 20) {
                  const l = [];
                  y > 0 && l.push(
                    h.button({
                      label: "Previous 20",
                      variant: "outline",
                      onPress: () => {
                        a.value = { ...a.value, [g.name]: y - 1 };
                      }
                    })
                  ), l.push(
                    h.text({
                      content: `${P + 1}–${T} of ${b.length}`,
                      size: 12,
                      color: "#868e96"
                    })
                  ), T < b.length && l.push(
                    h.button({
                      label: "Next 20",
                      variant: "outline",
                      onPress: () => {
                        a.value = { ...a.value, [g.name]: y + 1 };
                      }
                    })
                  ), v.push(h.row({ gap: 6, cross: "center" }, l));
                }
              } else u.value === g.name ? v.push(h.text({ content: "Loading usage entries…", size: 12, color: "#868e96" })) : v.push(h.text({ content: "No usage entries", size: 12, color: "#868e96" }));
            }
            return h.column({ gap: 2 }, v);
          })
        )
      )
    ]);
  }), await C(), await L(), await k.App.onGraphChanged(() => {
    L();
  }), await k.App.onSettingsChanged(() => {
    C();
  }), await k.Commands.registerEditorCommand(
    { key: "tags-refresh", label: "Tags: refresh" },
    () => (L(), [])
  );
});
export {
  We as run
};
