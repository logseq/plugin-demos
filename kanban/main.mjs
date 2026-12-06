const _e = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class C extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const ot = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function s(e) {
  throw new C(e);
}
function v(e) {
  let t = 0;
  for (const r of e) {
    const n = r.codePointAt(0);
    n >= 55296 && n <= 57343 && s("Invalid_request"), t += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return t;
}
function p(e) {
  let t = 0, r = 0;
  const n = /* @__PURE__ */ new Set();
  function i(a) {
    const u = v(a);
    return r += u, (u > 32768 || r > 65536) && s("Resource_limit"), a;
  }
  function o(a, u) {
    if ((++t > 4096 || u > 16 || (r += 16) > 65536) && s("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return i(a);
    if (typeof a == "number")
      return Number.isFinite(a) || s("Invalid_request"), a;
    (typeof a != "object" || n.has(a)) && s("Invalid_request");
    const g = Array.isArray(a), c = Object.getPrototypeOf(a);
    (g ? c !== Array.prototype : c !== Object.prototype && c !== null) && s("Invalid_request"), n.add(a);
    try {
      const d = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(d).some((b) => typeof b != "string") && s("Invalid_request"), g)
        return a.length > 4096 && s("Resource_limit"), Object.keys(d).length !== a.length + 1 && s("Invalid_request"), Array.from({ length: a.length }, (b, I) => {
          const P = d[String(I)];
          return (!P || !("value" in P)) && s("Invalid_request"), o(P.value, u + 1);
        });
      const f = /* @__PURE__ */ Object.create(null);
      for (const b of Object.keys(d)) {
        const I = d[b];
        "value" in I || s("Invalid_request"), f[i(b)] = o(I.value, u + 1);
      }
      return f;
    } finally {
      n.delete(a);
    }
  }
  return o(e, 0);
}
function m(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && s("Invalid_request"), e;
  if (typeof e == "string")
    return p(e), e.length || s("Invalid_request"), e;
  const t = p(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && s("Invalid_request"), { uuid: t.uuid };
}
function xe(e) {
  if (e === void 0) return !1;
  const t = p(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && s("Invalid_request"), t.includeChildren === !0;
}
function at(e) {
  typeof e != "string" && s("Invalid_request"), p(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || s("Invalid_request"), t;
}
function x(e) {
  return new Proxy(Object.freeze(e), {
    get(t, r, n) {
      if (r !== "then")
        return typeof r == "string" && !Object.prototype.hasOwnProperty.call(t, r) && s("Unsupported"), Reflect.get(t, r, n);
    }
  });
}
function Te(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function ue(e) {
  const t = p(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && s("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema"].includes(r) && s("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && s("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(r) || typeof n != "boolean") && s("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && s("Invalid_request"), t;
}
function H(e, t = !1) {
  const r = p(e);
  (!r || typeof r != "object" || Array.isArray(r)) && s("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && s("Resource_limit");
  for (const [i, o] of n)
    J(i), o === null ? t || s("Invalid_request") : typeof o != "string" && typeof o != "number" && typeof o != "boolean" && s("Unsupported");
  return Object.fromEntries(n);
}
function st(e) {
  const t = p(e);
  (!t || typeof t != "object" || Array.isArray(t)) && s("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && s("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && s("Invalid_request"), r === "keepUUID" && n && s("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function ct(e) {
  const t = p(e);
  let r = 0, n = 0;
  const i = (o) => {
    ++r > 32 && s("Resource_limit"), (!o || typeof o != "object" || Array.isArray(o)) && s("Invalid_request");
    for (const u of Object.keys(o))
      (u === "uuid" || u === "customUUID") && s("Unsupported"), ["content", "properties", "children"].includes(u) || s("Invalid_request");
    typeof o.content != "string" && s("Invalid_request");
    const a = H(
      "properties" in o ? o.properties : {}
    );
    return n += Object.keys(a).length, n > 32 && s("Resource_limit"), "children" in o && !Array.isArray(o.children) && s("Invalid_request"), {
      content: E(o.content),
      properties: a,
      children: Array.isArray(o.children) ? o.children.map(i) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(i);
}
function Ae(e) {
  const t = p(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && s("Invalid_request"), H("properties" in t ? t.properties : {});
}
function J(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && s("Invalid_request"), v(e) > 64 && s("Resource_limit"), e;
}
function E(e) {
  return typeof e != "string" && s("Invalid_request"), p(e);
}
function ut(e, t, r = !1) {
  if (e === void 0) return;
  const n = p(e);
  (!n || typeof n != "object" || Array.isArray(n)) && s("Invalid_request");
  for (const [i, o] of Object.entries(n))
    t.includes(i) || s("Invalid_request"), r && typeof o != "boolean" && s("Invalid_request"), (!r || o !== !1) && s("Unsupported");
}
function dt(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || s("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > _e.length || t.some((r) => !_e.includes(r)) || new Set(t).size !== t.length) && s("Invalid_request"), x({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let L = null, re = null, ye = !1, D = !1;
const N = /* @__PURE__ */ new Set(), pe = [], ne = [];
let he = 0;
function ke(e) {
  return N.add(e), Promise.prototype.then.call(
    e,
    () => N.delete(e),
    () => N.delete(e)
  ), e;
}
class lt extends Promise {
  then(t, r) {
    return ke(super.then(t, r));
  }
}
function l(e) {
  if (!L) return Promise.reject(new C("Invalid_request"));
  const t = e(L).catch((r) => {
    throw typeof r == "string" && ot.has(r) ? new C(r) : r;
  });
  return ke(t);
}
function ft(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new C("Unsupported")) : ye ? e === void 0 ? Promise.resolve() : Promise.reject(new C("Unsupported")) : new lt(
    (t, r) => pe.push({ callback: e, resolve: t, reject: r })
  );
}
function $(e, t) {
  const r = t.map((n) => {
    if (n instanceof Error) {
      const i = Object.getOwnPropertyDescriptor(n, "message");
      return i ? ((!("value" in i) || typeof i.value != "string") && s("Invalid_request"), i.value) : "Error";
    }
    return typeof n == "string" ? n : JSON.stringify(p(n));
  }).join(" ");
  he += v(r), (he > 8192 || ne.length >= 32) && s("Resource_limit"), ne.push({ level: e, text: r });
}
function qe(e, ...t) {
  (typeof e != "string" || !e.length) && s("Invalid_request");
  const r = p({ query: e, inputs: t });
  return l(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function gt(e) {
  const t = p(e);
  return (!t || typeof t.text != "string" || !t.text.length) && s("Invalid_request"), l((r) => r.querySimple(t));
}
const $e = /* @__PURE__ */ new Map(), Ce = /* @__PURE__ */ new Map();
function yt(e) {
  return l(
    (t) => t.allocateCallback(
      (r, n) => Z(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && s("Invalid_request"), t.slot));
}
function pt(e, t, r) {
  r.set(e, t);
  let n = Ce.get(e);
  return n || (n = yt((i) => {
    const o = $e.get(e);
    if (o) return o(i);
  }), Ce.set(e, n)), n;
}
function we(e) {
  for (const [t, r] of e) $e.set(t, r);
}
async function M(e, t, r, n) {
  if (t > 64 && s("Resource_limit"), e !== null && typeof e == "object" && ve.has(e))
    return await M(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await pt(r.join("/"), e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return v(e) > 65536 && s("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || s("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && s("Resource_limit");
    const i = [];
    for (let o = 0; o < e.length; o++)
      i.push(await M(e[o], t + 1, [...r, String(o)], n));
    return i;
  }
  if (typeof e == "object") {
    const i = Object.getPrototypeOf(e);
    i !== Object.prototype && i !== null && s("Invalid_request");
    const o = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e))
      v(a) > 128 && s("Resource_limit"), o[a] = await M(
        e[a],
        t + 1,
        [...r, a],
        n
      );
    return o;
  }
  s("Invalid_request");
}
const be = /* @__PURE__ */ new Map();
let de = !1;
function ht() {
  if (de || be.size === 0) return;
  de = !0;
  const e = Promise.resolve().then(async () => {
    de = !1;
    for (const [t, r] of be)
      try {
        const n = /* @__PURE__ */ new Map(), i = await M(await r(), 0, [t], n);
        await l((o) => o.setUiTree(t, i)), we(n);
      } catch (n) {
        if (n instanceof C && n.code === "Invalid_request")
          return;
        $("error", [
          n instanceof Error ? n : String(n)
        ]);
      }
  });
  ke(e);
}
const ve = /* @__PURE__ */ new WeakSet();
function bt(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, ht());
    }
  };
  return ve.add(r), r;
}
function le(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && s("Invalid_request"), v(e) > 64 && s("Resource_limit"), e;
}
function k(e, t, r) {
  for (const n of Object.keys(e))
    t.includes(n) || s("Invalid_request");
  typeof r != "string" && s("Invalid_request");
}
function h(e, t) {
  return Object.freeze({ type: e, ...t });
}
const mt = x({
  text(e) {
    return typeof e == "string" ? h("text", { content: e }) : (k(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"], "text"), h("text", e));
  },
  button(e) {
    return k(e, ["label", "onPress", "variant", "icon", "children"], "button"), typeof e.onPress != "function" && s("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && s("Invalid_request"), h("button", e);
  },
  input(e) {
    return k(e, ["value", "placeholder", "onChange", "onSubmit"], "input"), typeof e.onChange != "function" && s("Invalid_request"), h("text-input", e);
  },
  checkbox(e) {
    return k(e, ["checked", "label", "onToggle"], "checkbox"), typeof e.onToggle != "function" && s("Invalid_request"), h("checkbox", e);
  },
  link(e) {
    return k(e, ["label", "url"], "link"), h("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? h("column", { children: e }) : (k(e, ["gap", "padding", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "shrink", "children"], "column"), h("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? h("row", { children: e }) : (k(e, ["gap", "padding", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "shrink", "children"], "row"), h("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return h("grid", { columns: 1, children: e });
    k(e, ["columns", "gap", "padding", "children"], "grid");
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && ve.has(r)) && s("Invalid_request"), h("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return k(e, ["diameter", "fill", "stroke", "strokeWidth"], "circle"), h("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return k(e, ["value", "label", "onChange"], "slider"), typeof e.onChange != "function" && s("Invalid_request"), h("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? h("overlay", { children: e }) : (k(e, ["alignment", "children"], "overlay"), h("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return k(e, ["alignment", "child"], "align"), h("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return k(e, ["child", "opacity", "onHover"], "hoverable"), typeof e.onHover != "function" && s("Invalid_request"), h("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && s("Invalid_request"), h("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
  },
  divider() {
    return h("divider", {});
  },
  spacer(e) {
    return h("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return h("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? h("canvas", { children: e }) : (k(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "onPointer", "onWheel", "onViewport", "onMeasure"], "canvas"), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean") && s("Invalid_request"), h("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return k(e, ["key", "x", "y", "measure", "child"], "positioned"), e.measure !== void 0 && typeof e.measure != "boolean" && s("Invalid_request"), Object.freeze({ type: "node", ...e });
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
    return k(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"], "image"), h("image", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return k(e, ["tex", "display", "color", "fontSize"], "math"), h("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? h("rich-text", { runs: e }) : (k(e, ["runs"], "rich-text"), h("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return k(e, ["key", "group", "child"], "drop-target"), h("drop-target", e);
  },
  dragSource(e) {
    k(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"],
      "drag-source"
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && s("Invalid_request");
    return h("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return k(e, ["uuid", "editable"], "block"), h("block", e);
  }
});
function X(e, t, r) {
  if (!D) return Promise.reject(new C("Unsupported"));
  typeof r != "function" && s("Invalid_request");
  const n = p(t);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && s("Invalid_request"), e === "shortcut" && typeof n.binding != "string" && s("Invalid_request");
  const i = {
    kind: e,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (i.icon = n.icon), typeof n.text == "string" && n.text.length > 0 && n.text.length <= 8 && (i.text = n.text), n.flip === !0 && (i.flip = !0), typeof n.binding == "string" && (i.binding = n.binding), l(
    (o) => o.registerChrome(
      p(i),
      (a, u) => Z(a, async () => (await r(u), []))
    )
  );
}
function Pe(e) {
  const t = p(e);
  (!t || typeof t != "object" || Array.isArray(t)) && s("Invalid_request");
  const r = t.kind, n = Object.keys(t);
  if (r === "page") {
    const i = t.title, o = t.uuid;
    if (typeof i == "string" && i.length > 0 && n.length === 2)
      return { kind: r, title: i };
    if (typeof o == "string" && n.length === 2) return { kind: r, uuid: o };
    s("Invalid_request");
  }
  if (r === "block") {
    const i = t.uuid;
    if (typeof i == "string" && n.length === 2) return { kind: r, uuid: i };
    s("Invalid_request");
  }
  if (r === "journal") {
    const i = t.date;
    if (typeof i == "string" && n.length === 2 && /^\d{4}-\d{2}-\d{2}$/.test(i))
      return { kind: r, date: i };
    s("Invalid_request");
  }
  s("Invalid_request");
}
const Oe = {
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, Ue = {
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function R(e, t) {
  return typeof t != "function" && s("Invalid_request"), Oe[e].push(t), Ue[e] ? Promise.resolve() : l(
    (r) => r.subscribeEvent(
      e,
      (n, i) => Z(n, async () => {
        const o = p(i);
        for (const a of Oe[e]) await a(o);
        return [];
      })
    )
  ).then(() => {
    Ue[e] = !0;
  });
}
const kt = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], wt = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function vt(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return e;
  const t = Object.create(Object.getPrototypeOf(e));
  for (const r of Reflect.ownKeys(e)) {
    const n = Object.getOwnPropertyDescriptor(e, r);
    n && (typeof r == "string" && (r === "method" || r === "headers" || r === "body") && "value" in n && n.value === void 0 || Object.defineProperty(t, r, n));
  }
  return t;
}
function je(e) {
  const t = p(vt(e));
  (!t || typeof t != "object" || Array.isArray(t)) && s("Invalid_request");
  const r = t;
  for (const u of Object.keys(r))
    ["url", "method", "headers", "body"].includes(u) || s("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && s("Invalid_request"), v(r.url) > 2048 && s("Resource_limit");
  const i = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  kt.includes(i) || s("Invalid_request");
  const o = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && s("Invalid_request");
    const u = Object.entries(r.headers);
    u.length > 32 && s("Resource_limit");
    const g = /* @__PURE__ */ new Set();
    for (const [c, d] of u) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(c) || v(c) > 64 || typeof d != "string" || /[\u0000-\u001f\u007f]/.test(d)) && s("Invalid_request"), v(d) > 2048 && s("Resource_limit");
      const f = c.toLowerCase();
      (wt.has(f) || g.has(f)) && s("Invalid_request"), g.add(f), o[c] = d;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && s("Invalid_request"), v(r.body) > 24 * 1024 && s("Resource_limit"));
  const a = { url: r.url, method: i, headers: o };
  return typeof r.body == "string" && (a.body = r.body), p(a);
}
function It(e) {
  const t = p(e);
  (!t || typeof t != "object" || Array.isArray(t)) && s("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && s("Invalid_request"), x({
    status: r.status,
    headers: Te(r.headers),
    body: r.body
  });
}
const F = /* @__PURE__ */ new Map();
let fe = null;
function _t(e) {
  if (e === void 0) return {};
  (!e || typeof e != "object" || Array.isArray(e)) && s("Invalid_request");
  const t = e, r = {};
  for (const n of Object.keys(t)) {
    ["onResponse", "onChunk", "onDone", "onError"].includes(n) || s("Invalid_request");
    const i = t[n];
    typeof i != "function" && s("Invalid_request"), n === "onResponse" ? r.onResponse = i : n === "onChunk" ? r.onChunk = i : n === "onDone" ? r.onDone = i : r.onError = i;
  }
  return r;
}
async function xt(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = F.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Te(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (F.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (F.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function At() {
  return fe || (fe = R(
    "network",
    (e) => xt(e)
  )), fe;
}
async function Se(e, t, r) {
  typeof r != "function" && s("Invalid_request");
  const n = p(t), i = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((c) => !i.includes(c)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && s("Invalid_request"), (v(n.key) > 64 || v(n.title) > 128) && s("Resource_limit");
  const o = n.key, a = { key: o, title: n.title, kind: e };
  typeof n.width == "number" && (a.width = n.width), typeof n.height == "number" && (a.height = n.height), typeof n.chrome == "string" && (a.chrome = n.chrome), await l((c) => c.registerSurface(a)), be.set(o, r);
  const u = /* @__PURE__ */ new Map(), g = await M(await r(), 0, [o], u);
  await l((c) => c.setUiTree(o, g)), we(u);
}
const y = x({
  ready: ft,
  get baseInfo() {
    return re || s("Invalid_request"), re;
  },
  Editor: x({
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return R("macro-render", e);
    },
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(e) {
      (e === null || typeof e != "object") && s("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await l((r) => r.setBulletThreading(t));
    },
    insertBatchBlock(e, t, r = {}) {
      const n = m(e), i = ct(t), o = st(r);
      return l((a) => a.insertBatchBlock(n, i, o));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = m(e), i = E(t), o = Ae(r);
      return l(
        (a) => a.insertPageBlock(n, i, "prepend", o)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = m(e), i = E(t), o = Ae(r);
      return l(
        (a) => a.insertPageBlock(n, i, "append", o)
      );
    },
    patchBlockProperties(e, t) {
      const r = m(e), n = H(t, !0);
      return l((i) => i.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = m(e), n = H(t);
      return l((i) => i.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = m(e), i = E(t), o = p(r);
      (!o || typeof o != "object" || Array.isArray(o)) && s("Invalid_request");
      const { properties: a = {}, ...u } = o, g = H(a), c = ue(u);
      return l(
        (d) => d.createBlockWithProperties(n, i, c, g)
      );
    },
    getCurrentPageBlocksTree() {
      return l((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return l((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = m(e), n = at(t);
      return l((i) => i.getBlockProperty(r, n));
    },
    getPageProperties(e) {
      const t = m(e);
      return l((r) => r.getPageProperties(t));
    },
    getTodayPage() {
      return l((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && s("Unsupported"), l((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = m(e);
      return l((r) => r.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = m(e);
      return l((r) => r.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = m(e);
      return l((r) => r.removeBlock(t));
    },
    moveBlock(e, t, r = {}) {
      const n = m(e), i = m(t), o = p(r);
      return (!o || typeof o != "object" || Array.isArray(o) || Object.entries(o).some(
        ([a, u]) => !["before", "children"].includes(a) || typeof u != "boolean"
      ) || o.before && o.children) && s("Invalid_request"), l((a) => a.moveBlock(n, i, o));
    },
    createPage(e, t, r = {}) {
      const n = E(e), i = p(r);
      if (n.trim() || s("Invalid_request"), t !== void 0) {
        const o = p(t);
        (!o || typeof o != "object" || Array.isArray(o)) && s("Invalid_request"), Object.keys(o).length && s("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && s("Invalid_request");
      for (const [o, a] of Object.entries(i))
        o === "customUUID" ? (typeof a != "string" && s("Invalid_request"), ue({ customUUID: a })) : o === "redirect" ? a !== !1 && s("Unsupported") : ["journal", "class", "schema"].includes(o) ? s("Unsupported") : s("Invalid_request");
      return l((o) => o.createPage(n, i));
    },
    renamePage(e, t) {
      const r = m(e), n = E(t);
      return n.trim() || s("Invalid_request"), l((i) => i.renamePage(r, n));
    },
    deletePage(e) {
      const t = m(e);
      return l((r) => r.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = m(e);
      return l((r) => r.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = m(e);
      return l((r) => r.getSiblingBlock("next", t));
    },
    async checkEditing() {
      return (await l((e) => e.getEditingState()))?.blockUuid ?? !1;
    },
    async getEditingBlockContent() {
      return (await l((e) => e.getEditingState()))?.text ?? null;
    },
    getCurrentBlock: () => l((e) => e.getCurrentBlock()),
    getCurrentPage: () => l((e) => e.getCurrentPage()),
    getBlock(e, t) {
      const r = xe(t), n = m(e);
      return l(
        (i) => r ? i.getBlockTree(n) : i.getBlock(n)
      );
    },
    getPage(e, t) {
      xe(t) && s("Unsupported");
      const r = m(e);
      return l((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = m(e);
      return l((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = m(e), i = E(t), o = ue(r);
      return l((a) => a.insertBlock(n, i, o));
    },
    updateBlock(e, t, r = {}) {
      const n = m(e), i = E(t), o = p(r);
      (!o || typeof o != "object" || Array.isArray(o)) && s("Invalid_request");
      for (const u of Object.keys(o))
        u === "schema" && s("Unsupported"), u !== "properties" && s("Invalid_request");
      const a = "properties" in o ? o.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && s("Invalid_request"), Object.keys(a).length > 32 && s("Resource_limit");
      for (const [u, g] of Object.entries(a))
        J(u), g !== null && !["string", "number", "boolean"].includes(typeof g) && s("Unsupported");
      return l(
        (u) => u.updateBlock(
          n,
          i,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const i = m(e), o = J(t), a = p(r);
      return a === null && s("Invalid_request"), typeof a != "string" && typeof a != "number" && typeof a != "boolean" && s("Unsupported"), ut(n, ["reset", "entityId"], !0), l((u) => u.upsertBlockProperty(i, o, a));
    },
    removeBlockProperty(e, t) {
      const r = m(e), n = J(t);
      return l((i) => i.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = m(e);
      return l((r) => r.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return X("block-context-menu", e, t);
    }
  }),
  DB: x({
    q: qe,
    datascriptQuery: qe,
    querySimple: gt
  }),
  state: bt,
  ui: mt,
  useSettingsSchema(e) {
    if (!D) return Promise.reject(new C("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && s("Invalid_request");
    const t = e.map((r) => {
      const n = p(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && s("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && s("Invalid_request"), n;
    });
    return l((r) => r.useSettingsSchema(t));
  },
  Settings: x({
    async all() {
      const e = await l((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && s("Invalid_request"), e;
    },
    async get(e) {
      const t = await l((n) => n.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && s("Invalid_request");
      const r = t;
      return Object.prototype.hasOwnProperty.call(r, e) ? r[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && s("Invalid_request");
      const r = p(t);
      return typeof r != "boolean" && typeof r != "number" && typeof r != "string" && s("Unsupported"), l((n) => n.updateSetting(e, r));
    }
  }),
  Network: x({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = je(e);
      return It(await l((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = je(e), n = _t(t);
      await At();
      const i = p(await l((a) => a.networkFetchStream(r)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && s("Invalid_request");
      const o = i.streamId;
      return F.set(o, n), x({
        streamId: o,
        async cancel() {
          F.delete(o), await l((a) => a.networkCancelStream(o));
        }
      });
    }
  }),
  UI: x({
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(e) {
      typeof e != "string" && s("Invalid_request"), await l((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, r) {
      const n = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(n)) && s("Invalid_request");
      const i = await l((a) => a.showToast(e, n)), o = p(i);
      return typeof o.key == "string" ? o.key : "";
    },
    registerPanel(e) {
      if (!D) return Promise.reject(new C("Unsupported"));
      const t = p(e);
      (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 2 || typeof t.key != "string" || typeof t.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t.key) || !t.title.length) && s("Invalid_request"), (v(t.key) > 64 || v(t.title) > 128) && s("Resource_limit");
      const r = { key: t.key, title: t.title };
      return l((n) => n.registerSurface(r));
    },
    async setTree(e, t) {
      const r = le(e), n = /* @__PURE__ */ new Map(), i = await M(t, 0, [r], n);
      await l((o) => o.setUiTree(r, i)), we(n);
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
      (typeof e != "string" || typeof t != "boolean") && s("Invalid_request"), await l((r) => r.setSurfaceVisible(e, t));
    },
    /* Anchor a popup surface to a viewport rect. Passing null clears the
       explicit anchor and restores the surface's normal toolbar/cover
       placement. The rect is input geometry, not a layout channel. */
    async setPopupAnchor(e, t) {
      if (typeof e != "string" && s("Invalid_request"), t !== null) {
        (!t || typeof t != "object" || Array.isArray(t)) && s("Invalid_request");
        for (const r of ["x", "y", "width", "height"])
          (typeof t[r] != "number" || !Number.isFinite(t[r])) && s("Invalid_request");
        (t.width < 0 || t.height < 0) && s("Invalid_request");
      }
      await l((r) => r.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const r = le(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && s("Invalid_request"), await l((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = le(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && s("Invalid_request"), await l((n) => n.exportSurfaceSvg(r, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return R("key", e);
    }
  }),
  App: x({
    navigate(e) {
      return l((t) => t.navigate(Pe(e)));
    },
    openInSidebar(e) {
      return l((t) => t.openInSidebar(Pe(e)));
    },
    /* Browser-style navigation history. These are the portable equivalent
       of Logseq's go/backward and go/forward command invocations. */
    navigateBack() {
      return l((e) => e.navigateBack());
    },
    navigateForward() {
      return l((e) => e.navigateForward());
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
      return X("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return X("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return X("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return R("settings", e);
    },
    onThemeModeChanged(e) {
      return R("theme", e);
    },
    onGraphChanged(e) {
      return R("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return R("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = p(await l((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && s("Invalid_request"), e;
    }
  }),
  Commands: x({
    registerEditorCommand(e, t) {
      if (!D) return Promise.reject(new C("Unsupported"));
      typeof t != "function" && s("Invalid_request");
      const r = p(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((i) => {
        const o = i.codePointAt(0);
        return o < 32 || o >= 127 && o <= 159;
      })) && s("Invalid_request"), (v(r.key) > 64 || v(r.label) > 128) && s("Resource_limit");
      const n = { key: r.key, label: r.label };
      return l(
        (i) => i.registerEditorCommand(
          n,
          (o) => Z(o, async () => {
            const a = await t();
            return p(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: y });
Object.defineProperty(globalThis, "console", {
  value: x({
    log: (...e) => $("info", e),
    info: (...e) => $("info", e),
    warn: (...e) => $("warn", e),
    error: (...e) => $("error", e),
    debug: (...e) => $("debug", e)
  })
});
async function Ne() {
  for (; ; ) {
    for (; N.size; ) await Promise.allSettled([...N]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), N.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function Z(e, t) {
  L && s("Invalid_request"), L = e;
  try {
    const r = await t();
    return await Ne(), r;
  } finally {
    try {
      for (; ne.length; ) {
        const r = ne.shift();
        await l((n) => n.log(r.level, r.text));
      }
      he = 0;
    } finally {
      L = null;
    }
  }
}
async function sr(e) {
  if (D && s("Invalid_request"), ye) return [];
  D = !0;
  try {
    return await Z(e, async () => {
      re = dt(await l((r) => r.getPluginInfo())), ye = !0;
      const t = [];
      for (const r of pe.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const n = r.callback?.(re);
            return r.resolve(), n;
          }).then(
            () => r.resolve(),
            (n) => {
              throw r.reject(n), n;
            }
          )
        );
      return await Promise.all(t), await Ne(), [];
    });
  } catch (t) {
    for (const r of pe.splice(0))
      r.reject(t);
    throw t;
  } finally {
    D = !1;
  }
}
const Me = "Enter some parameters, data or access the README for more instructions.";
function K(e, t) {
  try {
    const r = e[t];
    return typeof r == "function" ? r.bind(e) : void 0;
  } catch {
    return;
  }
}
async function We(e, t) {
  const r = K(y.DB, "querySimple");
  if (!r) return null;
  try {
    const n = await r({ text: e, sourceBlockUuid: t });
    return Array.isArray(n) ? n : null;
  } catch (n) {
    return console.warn("kanban simple query failed", n instanceof Error ? n.message : String(n)), null;
  }
}
async function Q(e, t = !1) {
  return t ? y.Editor.getBlock(e, { includeChildren: !0 }) : y.Editor.getBlock(e);
}
async function qt(e) {
  const t = K(y.Editor, "registerBlockContextMenuItem");
  if (!t) return !1;
  try {
    return await t({ key: "copy-kanban-html", label: "Copy Kanban HTML" }, e), !0;
  } catch (r) {
    return console.warn("kanban block context registration failed", r instanceof Error ? r.message : String(r)), !1;
  }
}
async function Ct(e) {
  const t = K(y.UI, "writeClipboardText"), r = K(y.App, "writeClipboardText"), n = t ?? r;
  if (!n) return !1;
  try {
    return await n(e), !0;
  } catch {
    return !1;
  }
}
async function Pt() {
  const e = K(y.UI, "showMsg");
  if (e)
    try {
      await e("Kanban HTML copied to clipboard", "warning");
    } catch {
    }
}
function ze(e) {
  return ce(e.map((t) => t.kind === "image" ? t.alt : t.text).join(""));
}
const A = {
  boardPadding: 5,
  columnMargin: 5,
  columnPadding: 15,
  columnRadius: 2,
  columnBackground: "#eeeeee",
  headerPaddingBottom: 10,
  headerWeight: 700,
  cardRadius: 3,
  cardBackground: "#ffffff",
  cardPadding: 10,
  cardGap: 7
}, w = {
  boardGap: 8,
  columnWidth: 250,
  columnPadding: 10,
  columnRadius: 3,
  columnBackground: "#ebecf0",
  titleSize: 14,
  titleWeight: 600,
  titleColor: "#172b4d",
  titlePaddingY: 10,
  contentPaddingX: 4,
  contentPaddingBottom: 8,
  cardRadius: 3,
  cardBackground: "#ffffff",
  cardHoverBackground: "#f4f5f7",
  cardMarginBottom: 8,
  cardPaddingY: 6,
  activationDelayMs: 100,
  activationTolerancePx: 5
};
function ce(e, t = {}) {
  return y.ui.text({ content: e, ...t });
}
function Ot(e, t) {
  return y.ui.column(
    {
      padding: A.cardPadding,
      width: e.cardWidth,
      shrink: 0,
      background: A.cardBackground,
      cornerRadius: A.cardRadius,
      shadow: !0
    },
    [ze(t.runs)]
  );
}
function Ut(e, t) {
  const r = t.cards.map((n) => Ot(e, n));
  return y.ui.column(
    {
      gap: 0,
      padding: A.columnPadding,
      width: e.cardWidth + 2 * A.columnPadding,
      shrink: 0,
      background: A.columnBackground,
      cornerRadius: A.columnRadius
    },
    [
      ce(t.title, { weight: A.headerWeight }),
      y.ui.spacer(A.headerPaddingBottom),
      y.ui.column({ gap: A.cardGap, padding: 0 }, r)
    ]
  );
}
function Ee(e, t) {
  const r = [];
  return e.showRefresh && r.push(
    y.ui.button({
      label: "Re-render Query Data",
      variant: "outline",
      onPress: t
    })
  ), e.columns.length === 0 ? r.push(ce(Me, { color: "#666666" })) : r.push(
    y.ui.scroll(
      y.ui.row(
        {
          gap: A.columnMargin,
          padding: 0,
          shrink: 0,
          cross: "start"
        },
        e.columns.map((n) => Ut(e, n))
      ),
      "horizontal"
    )
  ), y.ui.column(
    {
      gap: 4,
      padding: A.boardPadding,
      ...e.boardMaxWidth === void 0 ? {} : { maxWidth: e.boardMaxWidth }
    },
    r
  );
}
function He(e, t) {
  return {
    key: t ? `card:${t}` : `column:${e}`,
    columnUuid: e,
    ...t ? { cardUuid: t } : {}
  };
}
function Le(e) {
  if (e.startsWith("card:")) return { kind: "card", uuid: e.slice(5) };
  if (e.startsWith("column:")) return { kind: "column", uuid: e.slice(7) };
}
function jt(e, t, r, n, i) {
  const o = He(t.uuid, r.uuid), a = n.activeCardUuid === r.uuid, u = y.ui.column(
    {
      padding: w.cardPaddingY,
      width: w.columnWidth - 2 * w.contentPaddingX,
      background: a ? w.cardHoverBackground : w.cardBackground,
      cornerRadius: w.cardRadius,
      shadow: !0
    },
    [ze(r.runs)]
  );
  return y.ui.dropTarget({
    key: o.key,
    group: e.occurrenceId,
    child: y.ui.dragSource({
      key: o.key,
      group: e.occurrenceId,
      activationDelayMs: w.activationDelayMs,
      activationTolerancePx: w.activationTolerancePx,
      child: u,
      onDragStart: i.onDragStart,
      onDragOver: i.onDragOver,
      onDrop: i.onDrop,
      onDragCancel: i.onDragCancel
    })
  });
}
function St(e, t, r, n) {
  const i = [], o = r.dropTarget?.columnUuid === t.uuid ? r.dropTarget : void 0, a = () => y.ui.column(
    {
      height: 6,
      width: w.columnWidth - 2 * w.contentPaddingX,
      shrink: 0,
      background: "#579dff",
      cornerRadius: 3
    },
    []
  );
  o?.placement === "first" && i.push(a());
  for (const g of t.cards)
    o?.anchorUuid === g.uuid && o.placement === "before" && i.push(a()), i.push(jt(e, t, g, r, n)), o?.anchorUuid === g.uuid && o.placement === "after" && i.push(a());
  i.length === 0 && i.push(y.ui.spacer(24));
  const u = He(t.uuid);
  return y.ui.dropTarget({
    key: u.key,
    group: e.occurrenceId,
    child: y.ui.column(
      {
        gap: 0,
        padding: w.columnPadding,
        width: w.columnWidth + 2 * w.columnPadding,
        shrink: 0,
        background: w.columnBackground,
        cornerRadius: w.columnRadius
      },
      [
        ce(t.title, {
          size: w.titleSize,
          weight: w.titleWeight,
          color: w.titleColor
        }),
        y.ui.spacer(w.titlePaddingY),
        y.ui.column({ gap: w.cardMarginBottom, padding: 0 }, i),
        y.ui.spacer(w.contentPaddingBottom)
      ]
    )
  });
}
function Et(e, t, r) {
  return y.ui.scroll(
    y.ui.row(
      { gap: w.boardGap, padding: 0, cross: "start", shrink: 0 },
      e.columns.map((n) => St(e, n, t, r))
    ),
    "horizontal"
  );
}
const Rt = [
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
function Fe(e) {
  return e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function Bt(e) {
  let t = e;
  for (const r of Rt) {
    const n = new RegExp(`(^|[^\\p{L}\\p{N}_])${Fe(r)}(?=$|[^\\p{L}\\p{N}_])`, "u");
    t = t.replace(n, "$1");
  }
  return t;
}
function Dt(e) {
  let t = Bt(e);
  const r = t.indexOf(":LOGBOOK:");
  return r >= 0 && (t = t.substring(0, r)), (t.includes("SCHEDULED:") || t.includes("DEADLINE:")) && (t = t.replace(/(SCHEDULED|DEADLINE): <\d{4}-\d{2}-\d{2} [A-Za-z]{3} \d{2}:\d{2}>/g, "")), t;
}
const Ge = "[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}";
function S(e, t, r, n, i, o) {
  r.lastIndex = 0;
  for (let a = r.exec(t); a; a = r.exec(t)) {
    if (a[0].length === 0) {
      r.lastIndex += 1;
      continue;
    }
    const u = o?.(a) ?? { start: a.index, end: a.index + a[0].length };
    !u || u.end <= u.start || e.push({
      start: u.start,
      end: u.end,
      kind: n,
      priority: i,
      raw: t.slice(u.start, u.end),
      groups: a.slice(1)
    });
  }
}
function Tt(e) {
  let t = e[0];
  if (t = t.replace(/[.,;:!?]+$/g, ""), !!t)
    return { start: e.index, end: e.index + t.length };
}
function $t(e) {
  const t = [];
  S(
    t,
    e,
    /!\[([^\]\n]*)\]\((\.\.\/assets\/[^)\s]+)\)(\{[^}\n]*\})?/g,
    "image",
    0
  ), S(t, e, new RegExp(`\\(\\((${Ge})\\)\\)`, "g"), "block-ref", 1), S(t, e, /#(?:\[\[(\w+(?:[ \t]+\w+)*)\]\]|(\w+))/g, "tag", 2), S(t, e, /\[\[([^\]\n]+)\]\]/g, "page", 3), S(t, e, /\[([^\]\n]+)\]\((https:\/\/[^\s)]+)\)/gi, "markdown-link", 4), S(t, e, /https:\/\/[^\s<>"']+/gi, "url", 5, Tt), S(t, e, /\*\*([^\n]+?)\*\*/g, "bold", 6), S(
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
function Re(e, t) {
  if (!t) return;
  const r = Fe(e), n = new RegExp(`${r}(.*?)(\\d+)`).exec(t);
  if (!n) return;
  const i = Number(n[2]);
  return Number.isFinite(i) && i > 0 ? i : void 0;
}
function Nt(e) {
  if (!e || !e.startsWith("../assets/")) return;
  const t = e.slice(10);
  if (!(!t || t.includes("\\") || t.split("/").some((r) => r === "..")))
    return t;
}
function ge(e, t = !1, r = !1) {
  if (!e) return [];
  const n = { kind: "text", text: e };
  return t && (n.bold = !0), r && (n.italic = !0), [n];
}
async function Mt(e) {
  try {
    const t = await Q(e);
    if (!t) return null;
    const r = String(t.content ?? t.title ?? ""), n = r.indexOf("id:: ");
    return n >= 0 ? r.substring(0, n) : "";
  } catch {
    return null;
  }
}
async function Wt(e) {
  if (!e) return [];
  const t = Dt(e), r = $t(t), n = /* @__PURE__ */ new Map(), i = r.filter((c) => c.kind === "block-ref").map((c) => c.groups[0]), o = r.filter((c) => c.kind === "page" && new RegExp(`^${Ge}$`).test(c.groups[0] ?? ""));
  await Promise.all([
    ...[...new Set(i)].map(async (c) => {
      n.set(c, await Mt(c));
    }),
    ...[...new Set(o.map((c) => c.groups[0]))].map(async (c) => {
      try {
        const d = await Q(c), f = String(d?.title ?? d?.content ?? "");
        n.set(`page:${c}`, f || null);
      } catch {
        n.set(`page:${c}`, null);
      }
    })
  ]);
  const a = [];
  let u = 0;
  const g = (c) => {
    a.push(...ge(c));
  };
  for (const c of r)
    if (g(t.slice(u, c.start)), u = c.end, c.kind === "bold")
      a.push(...ge(c.groups[0] ?? "", !0));
    else if (c.kind === "italic")
      a.push(...ge(c.groups[1] ?? "", !1, !0));
    else if (c.kind === "page") {
      const d = c.groups[0] ?? "", b = n.get(`page:${d}`) ?? d;
      a.push({ kind: "link", text: b, target: { kind: "page", name: b } });
    } else if (c.kind === "tag") {
      const d = c.groups[0] ?? c.groups[1] ?? "", f = d !== "A" && d !== "B" && d !== "C";
      a.push({ kind: "link", text: d, target: { kind: "page", name: d }, badge: f });
    } else if (c.kind === "markdown-link") {
      const d = c.groups[0] ?? "", f = c.groups[1] ?? "";
      a.push({ kind: "link", text: d, target: { kind: "external", url: f } });
    } else if (c.kind === "url") {
      const d = c.raw;
      a.push({ kind: "link", text: d, target: { kind: "external", url: d } });
    } else if (c.kind === "image") {
      const d = Nt(c.groups[1]);
      if (!d) {
        g(c.raw);
        continue;
      }
      const f = c.groups[2], b = Re(":height", f), I = Re(":width", f), P = {
        kind: "image",
        url: `asset:${d}`,
        alt: c.groups[0] ?? ""
      };
      I !== void 0 && (P.width = I), b !== void 0 && (P.height = b), a.push(P);
    } else if (c.kind === "block-ref") {
      const d = c.groups[0] ?? "", f = n.get(d);
      f == null ? g(c.raw) : a.push({ kind: "link", text: f, target: { kind: "block", uuid: d } });
    }
  return g(t.slice(u)), a;
}
function q(e) {
  const t = e;
  return String(t.content ?? t.title ?? t.fullTitle ?? t.originalName ?? "");
}
function zt(e) {
  return !!e && typeof e == "object" && !Array.isArray(e) && typeof e.uuid == "string";
}
function U(e) {
  if (!e || !Object.prototype.hasOwnProperty.call(e, "children")) return;
  const t = e.children;
  if (Array.isArray(t))
    return t.filter(zt);
}
function O(e) {
  if (typeof e == "string" && e.trim()) return e.trim();
  if (Array.isArray(e)) {
    for (const t of e) {
      const r = O(t);
      if (r) return r;
    }
    return;
  }
  if (e && typeof e == "object") {
    const t = e;
    return O(t.ident) ?? O(t.name) ?? O(t.title) ?? O(t.label) ?? O(t.value);
  }
}
const Ht = /* @__PURE__ */ new Set(["TODO", "NOW", "WAIT", "DOING", "LATER", "WAITING", "IN-PROGRESS", "CANCELLED", "CANCELED", "DONE"]);
function Ke(e, t) {
  for (const r of [e, e.properties])
    if (!(!r || typeof r != "object"))
      for (const [n, i] of Object.entries(r)) {
        const o = n.toLowerCase();
        if (o === t || o.endsWith(`/${t}`) || o.endsWith(`.${t}`)) return i;
      }
}
function Y(e) {
  const t = e;
  let r = O(t.marker) ?? O(t.status) ?? O(Ke(t, "status"));
  if (!r) return;
  let n = r.trim();
  n.startsWith(":") && (n = n.slice(1));
  const i = Math.max(n.lastIndexOf("/"), n.lastIndexOf("."));
  i >= 0 && i + 1 < n.length && (n = n.slice(i + 1));
  const o = n.replace(/[\s_]+/g, "-").toUpperCase();
  return Ht.has(o) ? o : n;
}
function Lt(e) {
  const t = e;
  return "priority" in t ? t.priority : Ke(t, "priority");
}
function Ft(e) {
  if (typeof e == "number") return Number.isFinite(e) ? e : NaN;
  if (typeof e == "string" && e.trim() !== "") return Number(e);
  if (e && typeof e == "object") {
    const t = e;
    if (typeof t.sortKey == "number") return t.sortKey;
    if (typeof t.value == "number") return t.value;
  }
  return NaN;
}
async function V(e, t, r) {
  return { key: r, uuid: t, rawContent: e, runs: await Wt(e) };
}
async function Ye(e) {
  const t = [];
  for (const r of e) {
    const n = {
      key: r.uuid,
      uuid: r.uuid,
      title: q(r),
      cards: []
    }, i = U(r);
    if (i) {
      for (let o = 0; o < i.length; o++) {
        const a = i[o];
        n.cards.push(await V(q(a), a.uuid, `${n.uuid}:${o}:${a.uuid}`));
      }
      t.push(n);
    }
  }
  return t;
}
const Gt = /\{\{query (.*?)\}\}/;
function Ze(e) {
  return Gt.exec(e)?.[1];
}
async function Qe(e, t) {
  const r = [];
  for (const n of e) {
    const i = {
      key: n.uuid,
      uuid: n.uuid,
      title: q(n),
      cards: []
    }, o = U(n);
    if (o) {
      for (let a = 0; a < o.length; a++) {
        const u = o[a], g = Ze(q(u));
        if (!g) return r;
        const c = await We(g, t);
        if (!c) return r;
        for (let d = 0; d < c.length; d++) {
          const f = c[d], b = String(f.uuid ?? `anonymous-${a}-${d}`), I = String(f.content ?? f.originalName ?? f.title ?? "");
          i.cards.push(await V(I, b, `${n.uuid}:${a}:${d}:${b}`));
        }
      }
      r.push(i);
    }
  }
  return r;
}
async function ie(e, t, r) {
  const n = [
    { key: "kanban-lane-1", uuid: e, title: e, cards: [] },
    { key: "kanban-lane-2", uuid: t, title: t, cards: [] },
    { key: "kanban-lane-done", uuid: "DONE", title: "DONE", cards: [] }
  ];
  for (let i = 0; i < r.length; i++) {
    const o = r[i], a = Y(o), u = a === e ? n[0] : a === t ? n[1] : n[2];
    u.cards.push(await V(q(o), o.uuid, `${u.key}:${i}:${o.uuid}`));
  }
  return n;
}
const T = {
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
function Kt(e) {
  return [...e].sort((t, r) => {
    const n = t !== void 0 ? T[t] ?? T.default : T.default, i = r !== void 0 ? T[r] ?? T.default : T.default, o = n - i;
    return o || (t > r ? 1 : 0) || (t < r ? -1 : 0);
  });
}
async function Ve(e, t) {
  const r = Ze(e);
  if (!r) return [];
  const n = await We(r, t);
  if (!n) return [];
  const i = /* @__PURE__ */ new Set(), o = [];
  for (const c of n) {
    const d = Y(c);
    i.has(d) || (i.add(d), o.push(d));
  }
  const a = Kt(o), u = /* @__PURE__ */ new Map();
  for (const c of a) {
    const d = c ?? "";
    u.set(c, { key: `query-marker:${d}`, uuid: d, title: d, cards: [] });
  }
  const g = n.map((c, d) => ({ row: c, index: d, priority: Ft(Lt(c)) })).sort((c, d) => {
    const f = c.priority, b = d.priority;
    return Number.isNaN(f) || Number.isNaN(b) ? 0 : f - b;
  });
  for (const { row: c, index: d } of g) {
    const f = Y(c), b = u.get(f);
    if (!b) continue;
    const I = String(c.uuid ?? `anonymous-${d}`);
    b.cards.push(await V(String(c.content ?? c.title ?? c.originalName ?? ""), I, `${b.key}:${d}:${I}`));
  }
  return [...u.values()];
}
async function Xe(e) {
  const t = [];
  for (const r of e) {
    const n = {
      key: r.uuid,
      uuid: r.uuid,
      title: q(r),
      cards: []
    };
    for (const [i, o] of (U(r) ?? []).entries())
      n.cards.push(await V(q(o), o.uuid, `${r.uuid}:${i}:${o.uuid}`));
    t.push(n);
  }
  return t;
}
function _(e) {
  return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function Yt(e) {
  return e.target.kind === "external" ? e.target.url : e.target.kind === "block" ? `logseq://block/${encodeURIComponent(e.target.uuid)}` : `logseq://page/${encodeURIComponent(e.target.name)}`;
}
function Zt(e) {
  if (e.kind === "text") {
    let o = _(e.text);
    return e.italic && (o = `<i>${o}</i>`), e.bold && (o = `<b>${o}</b>`), o;
  }
  if (e.kind === "image") {
    const o = `${e.height ? ` height="${e.height}"` : ""}${e.width ? ` width="${e.width}"` : ""}`;
    return `<img src="${_(e.url)}" alt="${_(e.alt)}"${o} />`;
  }
  const t = _(e.text), r = _(Yt(e)), n = e.target.kind === "external" ? ' class="external-link" target="_blank"' : "", i = `<a href="${r}"${e.badge ? ' class="kanban-tag"' : n}>${t}</a>`;
  return e.badge ? `<div>${i}</div>` : i;
}
function Je(e) {
  return e.map(Zt).join("");
}
const Qt = `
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
function Vt(e) {
  if (e.columns.length === 0) return `<div class="wrapper">${_(Me)}</div>`;
  const t = e.boardMaxWidth ? ` style="max-width:${e.boardMaxWidth}px"` : "", r = e.columns.map((i) => {
    const o = i.cards.map((a) => `<div class="react-kanban-card" data-block-uuid="${_(a.uuid)}" style="min-width:${e.cardWidth}px;max-width:${e.cardWidth}px"><div class="react-kanban-card__description">${Je(a.runs)}</div></div>`).join("");
    return `<div class="react-kanban-column" data-column-uuid="${_(i.uuid)}"><div class="react-kanban-column-header">${_(i.title)}</div><div class="react-kanban-column-body">${o}</div></div>`;
  }).join(""), n = e.showRefresh ? '<button class="query-btn" type="button">Re-render Query Data</button>' : "";
  return `<div class="wrapper kanban-standard-wrapper"${t}><div class="react-kanban-board">${r}</div>${n}</div>`;
}
function Xt(e) {
  const t = e.columns.map((r) => {
    const n = r.cards.map((i) => `<div class="task" data-block-uuid="${_(i.uuid)}">${Je(i.runs)}</div>`).join("");
    return `<div class="column" data-column-id="${_(r.uuid)}"><h2>${_(r.title)}</h2><div class="column-content">${n}</div></div>`;
  }).join("");
  return `<div class="app"><div class="kanban-board" id="kanbandnd_${_(e.sourceBlockUuid)}_${_(e.occurrenceId)}">${t}</div></div>`;
}
function Jt(e) {
  const t = e.mode === "dnd" ? Xt(e) : Vt(e);
  return `<html><head><meta charset="utf-8" /><style>${Qt}</style></head><body>${t}</body></html>`.replace(/\s+/g, " ").trim();
}
function et(e) {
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
function G(e) {
  if (!e) return;
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
const z = /* @__PURE__ */ new Map();
function B(e) {
  return typeof e == "string" ? e : "";
}
function Be(e) {
  return typeof e == "number" && Number.isFinite(e) ? e : -1;
}
function tt(e, t, r) {
  let n = z.get(e);
  return n ? (n.sourceBlockUuid = t, n.mode = r, n.activeCardUuid = void 0, n.dropTarget = void 0) : (n = { slot: e, sourceBlockUuid: t, mode: r, revision: 0 }, z.set(e, n)), n;
}
async function W(e, t) {
  try {
    await y.UI.setTree(e.slot, t), e.lastTree = t;
  } catch (r) {
    throw r instanceof Error && /stale|invalid|unsupported/i.test(r.message) && z.delete(e.slot), r;
  }
}
function rt(e) {
  const t = /* @__PURE__ */ new Set(), r = (n) => {
    if (!n || typeof n != "object") return;
    const i = n;
    typeof i.uuid == "string" && t.add(i.uuid);
    const o = i.children;
    if (Array.isArray(o)) for (const a of o) r(a);
  };
  return r(e), t;
}
async function oe(e, t) {
  const r = tt(e, t, "standard"), n = async () => {
    r.revision += 1;
    const j = {
      occurrenceId: e,
      sourceBlockUuid: t,
      mode: "data",
      revision: r.revision,
      columns: [],
      cardWidth: 250,
      showRefresh: !1
    };
    r.lastModel = j, await W(r, Ee(j, async () => {
      await oe(e, t);
    }));
  }, i = await Q(t, !0);
  if (!i) return;
  r.sourceUuids = rt(i);
  const o = U(i);
  if (!o || o.length === 0) {
    await n();
    return;
  }
  const a = o[0];
  if (!a) {
    await n();
    return;
  }
  const u = U(a);
  if (!u || u.length === 0) {
    await n();
    return;
  }
  const g = et(q(a)), c = g.data_type ?? "";
  let d, f = "data";
  if (c === "tasks") {
    f = "tasks";
    const j = u.map((it) => Y(it));
    j.includes("TODO") || j.includes("DOING") ? d = await ie("TODO", "DOING", u) : d = await ie("NOW", "LATER", u);
  } else if (c === "query-tasks") {
    f = "query-tasks";
    const j = u[0] ? q(u[0]) : "";
    if (!j) return;
    d = await Ve(j, t);
  } else c === "query" ? (f = "query", d = await Qe(u, t)) : d = await Ye(u);
  r.revision += 1;
  const b = G(g.board_w), I = {
    occurrenceId: e,
    sourceBlockUuid: t,
    mode: f,
    revision: r.revision,
    columns: d,
    cardWidth: G(g.card_w) ?? 250,
    ...b === void 0 ? {} : { boardMaxWidth: b },
    /* Preserve the visible query affordance, but bind it directly to this
       board. The release registered provideModel only in query-tasks, leaving
       query boards dependent on global state and writing a temporary blank
       block; both quirks are deliberately corrected. */
    showRefresh: f === "query" && d.length > 0
  };
  r.lastModel = I;
  const P = Ee(I, async () => {
    await oe(e, t);
  });
  await W(r, P);
}
async function Ie(e, t) {
  const r = tt(e, t, "dnd"), n = await Q(t, !0);
  if (!n) return;
  r.sourceUuids = rt(n);
  const i = U(n);
  if (!i) return;
  const o = await Xe(i);
  r.revision += 1;
  const a = {
    occurrenceId: e,
    sourceBlockUuid: t,
    mode: "dnd",
    revision: r.revision,
    columns: o,
    cardWidth: 250,
    showRefresh: !1
  };
  r.lastModel = a, r.activeCardUuid = void 0, r.dropTarget = void 0, await W(r, te(r, a));
}
function nt(e, t) {
  for (const r of e.columns) {
    const n = r.cards.findIndex((i) => i.uuid === t);
    if (n >= 0) return { columnUuid: r.uuid, index: n };
  }
}
function me(e, t, r) {
  const n = e ?? {}, i = Le(B(n.key)), o = i?.kind === "card" ? i.uuid : "";
  return {
    occurrenceId: B(n.group),
    cardUuid: o,
    fromColumnUuid: o ? nt(r, o)?.columnUuid : void 0,
    revision: r.revision
  };
}
function De(e, t, r) {
  const n = me(e, t, r), i = e ?? {}, o = Le(B(i.targetKey)), a = Be(i.targetY), u = Be(i.targetHeight);
  if (!o) return { ...n, toColumnUuid: "", placement: "after" };
  if (o.kind === "card") {
    const f = nt(r, o.uuid);
    if (!f) return { ...n, toColumnUuid: "", placement: "after" };
    const b = u > 0 && a >= 0 && a < u / 2;
    return {
      ...n,
      toColumnUuid: f.columnUuid,
      placement: b ? "before" : "after",
      anchorUuid: o.uuid
    };
  }
  const g = ae(r, o.uuid);
  if (!g) return { ...n, toColumnUuid: "", placement: "after" };
  const c = g.cards.filter((f) => f.uuid !== n.cardUuid);
  return c.length === 0 ? { ...n, toColumnUuid: g.uuid, placement: "first" } : u > 0 && a >= 0 && a < u / 2 ? { ...n, toColumnUuid: g.uuid, placement: "before", anchorUuid: c[0].uuid } : { ...n, toColumnUuid: g.uuid, placement: "after", anchorUuid: c[c.length - 1].uuid };
}
function ee(e, t) {
  const r = e.lastModel;
  if (!(!r || r.mode !== "dnd") && !(!t.occurrenceId || t.occurrenceId !== e.slot) && !(t.revision !== r.revision || t.revision !== e.revision))
    return r;
}
function te(e, t) {
  return Et(
    t,
    { activeCardUuid: e.activeCardUuid, dropTarget: e.dropTarget },
    {
      onDragStart: async (r) => {
        const n = me(r, e, t);
        ee(e, n) && (e.activeCardUuid = n.cardUuid, e.dropTarget = void 0, await W(e, te(e, t)));
      },
      onDragOver: async (r) => {
        const n = De(r, e, t);
        !ee(e, n) || !n.toColumnUuid || (e.dropTarget = {
          columnUuid: n.toColumnUuid,
          placement: n.placement,
          ...n.anchorUuid ? { anchorUuid: n.anchorUuid } : {}
        }, await W(e, te(e, t)));
      },
      onDragCancel: async (r) => {
        const n = me(r, e, t);
        ee(e, n) && (e.activeCardUuid = void 0, e.dropTarget = void 0, await W(e, te(e, t)));
      },
      onDrop: async (r) => {
        await tr(e, t, De(r, e, t));
      }
    }
  );
}
function ae(e, t) {
  return e.columns.find((r) => r.uuid === t);
}
function se(e, t, r) {
  return ae(e, t)?.cards.findIndex((n) => n.uuid === r) ?? -1;
}
function er(e, t) {
  if (t.fromColumnUuid !== t.toColumnUuid) return !1;
  const r = se(e, t.fromColumnUuid, t.cardUuid);
  if (r < 0) return !0;
  if (t.placement === "first") return r === 0;
  const n = t.anchorUuid ? se(e, t.toColumnUuid, t.anchorUuid) : -1;
  return n < 0 ? !0 : t.placement === "before" ? r === n - 1 : r === n + 1;
}
async function tr(e, t, r) {
  if (e.activeCardUuid = void 0, e.dropTarget = void 0, !ee(e, r) || !r.cardUuid || !r.fromColumnUuid || !r.toColumnUuid || !r.placement) return;
  const n = ae(t, r.fromColumnUuid), i = ae(t, r.toColumnUuid), o = se(t, r.fromColumnUuid, r.cardUuid);
  if (!(!n || !i || o < 0) && r.anchorUuid !== r.cardUuid && !(r.anchorUuid && se(t, r.toColumnUuid, r.anchorUuid) < 0) && !er(t, r))
    try {
      if (r.placement === "first")
        await y.Editor.moveBlock(r.cardUuid, r.toColumnUuid, { children: !0 });
      else if (r.placement === "before" && r.anchorUuid)
        await y.Editor.moveBlock(r.cardUuid, r.anchorUuid, { before: !0 });
      else if (r.placement === "after" && r.anchorUuid)
        await y.Editor.moveBlock(r.cardUuid, r.anchorUuid, { before: !1, children: !1 });
      else
        return;
    } catch (a) {
      console.error("Error moving block:", a instanceof Error ? a.message : String(a));
    } finally {
      await Ie(e.slot, e.sourceBlockUuid).catch(() => {
      });
    }
}
async function rr(e) {
  const t = B(e.slot), r = B(e.name), i = (Array.isArray(e.arguments) ? e.arguments.map(String) : [])[0] ?? "";
  if (!t || r && r !== "renderer" || !i) return;
  if (e.phase === "unmount" || e.unmounted === !0) {
    z.delete(t);
    return;
  }
  const o = B(e.blockUuid) || B(e.uuid);
  if (o)
    try {
      i.startsWith(":kanbandnd_") ? await Ie(t, o) : i.startsWith(":kanban_") && await oe(t, o);
    } catch (a) {
      console.error("kanban render failed", a instanceof Error ? a.message : String(a));
    }
}
async function nr() {
  for (const e of [...z.values()])
    try {
      e.mode === "dnd" ? await Ie(e.slot, e.sourceBlockUuid) : await oe(e.slot, e.sourceBlockUuid);
    } catch {
    }
}
function ir(e, t) {
  const r = [...z.values()].filter((i) => i.lastModel);
  if (t) {
    const i = r.filter((o) => o.slot === t);
    if (i.length > 0) return i;
  }
  const n = r.filter((i) => i.sourceBlockUuid === e || i.sourceUuids?.has(e) === !0);
  return n.sort((i, o) => i.mode !== o.mode ? i.mode === "dnd" ? -1 : 1 : 0), n;
}
async function or(e, t) {
  const r = await Q(e, !0);
  if (!r) return;
  if ((t ?? "").startsWith(":kanbandnd_")) {
    const d = await Xe(U(r));
    return { occurrenceId: "", sourceBlockUuid: e, mode: "dnd", revision: 0, columns: d, cardWidth: 250, showRefresh: !1 };
  }
  const i = U(r)?.[0], o = i ? U(i) : void 0;
  if (!i || !o) return;
  const a = et(q(i)), u = a.data_type ?? "";
  let g = "data", c;
  if (u === "tasks") {
    g = "tasks";
    const d = o.map((f) => Y(f));
    c = d.includes("TODO") || d.includes("DOING") ? await ie("TODO", "DOING", o) : await ie("NOW", "LATER", o);
  } else u === "query-tasks" ? (g = "query-tasks", c = await Ve(o[0] ? q(o[0]) : "", e)) : u === "query" ? (g = "query", c = await Qe(o, e)) : c = await Ye(o);
  return {
    occurrenceId: "",
    sourceBlockUuid: e,
    mode: g,
    revision: 0,
    columns: c,
    cardWidth: G(a.card_w) ?? 250,
    ...G(a.board_w) === void 0 ? {} : { boardMaxWidth: G(a.board_w) },
    showRefresh: !1
  };
}
async function ar(e) {
  const t = e.blockUuid ?? e.uuid ?? "";
  if (!t) return;
  const n = ir(t, e.occurrenceId)[0]?.lastModel ?? await or(t, e.occurrenceType);
  if (!n) return;
  const i = Jt(n);
  await Ct(i) && await Pt();
}
y.ready(async () => {
  await y.Editor.onMacroRenderer(rr), await y.App.onGraphChanged(() => nr()), await y.Commands.registerEditorCommand({ key: "kanban", label: "Kanban" }, async () => {
    const t = await y.Editor.checkEditing();
    return t ? [{ kind: "insertText", text: `{{renderer :kanban_${t}}}` }] : [];
  }), await y.Commands.registerEditorCommand({ key: "kanban-dnd", label: "Kanban (DND)" }, async () => {
    const t = await y.Editor.checkEditing();
    return t ? [{ kind: "insertText", text: `{{renderer :kanbandnd_${t}}}` }] : [];
  }), await qt((t) => ar(t)) || console.warn("Copy Kanban HTML is unavailable until the host block-context contribution lands");
});
export {
  sr as run
};
