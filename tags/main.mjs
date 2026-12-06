const ue = [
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
const qe = /* @__PURE__ */ new Set([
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
function j(e) {
  let t = 0;
  for (const r of e) {
    const n = r.codePointAt(0);
    n >= 55296 && n <= 57343 && i("Invalid_request"), t += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return t;
}
function y(e) {
  let t = 0, r = 0;
  const n = /* @__PURE__ */ new Set();
  function s(a) {
    const u = j(a);
    return r += u, (u > 32768 || r > 65536) && i("Resource_limit"), a;
  }
  function o(a, u) {
    if ((++t > 4096 || u > 16 || (r += 16) > 65536) && i("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return s(a);
    if (typeof a == "number")
      return Number.isFinite(a) || i("Invalid_request"), a;
    (typeof a != "object" || n.has(a)) && i("Invalid_request");
    const A = Array.isArray(a), I = Object.getPrototypeOf(a);
    (A ? I !== Array.prototype : I !== Object.prototype && I !== null) && i("Invalid_request"), n.add(a);
    try {
      const P = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(P).some((U) => typeof U != "string") && i("Invalid_request"), A)
        return a.length > 4096 && i("Resource_limit"), Object.keys(P).length !== a.length + 1 && i("Invalid_request"), Array.from({ length: a.length }, (U, E) => {
          const z = P[String(E)];
          return (!z || !("value" in z)) && i("Invalid_request"), o(z.value, u + 1);
        });
      const B = /* @__PURE__ */ Object.create(null);
      for (const U of Object.keys(P)) {
        const E = P[U];
        "value" in E || i("Invalid_request"), B[s(U)] = o(E.value, u + 1);
      }
      return B;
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
    return y(e), e.length || i("Invalid_request"), e;
  const t = y(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && i("Invalid_request"), { uuid: t.uuid };
}
function le(e) {
  if (e === void 0) return !1;
  const t = y(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && i("Invalid_request"), t.includeChildren === !0;
}
function je(e) {
  typeof e != "string" && i("Invalid_request"), y(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || i("Invalid_request"), t;
}
function O(e) {
  return new Proxy(Object.freeze(e), {
    get(t, r, n) {
      if (r !== "then")
        return typeof r == "string" && !Object.prototype.hasOwnProperty.call(t, r) && i("Unsupported"), Reflect.get(t, r, n);
    }
  });
}
function ke(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function J(e) {
  const t = y(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema"].includes(r) && i("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && i("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(r) || typeof n != "boolean") && i("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && i("Invalid_request"), t;
}
function M(e, t = !1) {
  const r = y(e);
  (!r || typeof r != "object" || Array.isArray(r)) && i("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && i("Resource_limit");
  for (const [s, o] of n)
    G(s), o === null ? t || i("Invalid_request") : typeof o != "string" && typeof o != "number" && typeof o != "boolean" && i("Unsupported");
  return Object.fromEntries(n);
}
function Pe(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && i("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && i("Invalid_request"), r === "keepUUID" && n && i("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function xe(e) {
  const t = y(e);
  let r = 0, n = 0;
  const s = (o) => {
    ++r > 32 && i("Resource_limit"), (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
    for (const u of Object.keys(o))
      (u === "uuid" || u === "customUUID") && i("Unsupported"), ["content", "properties", "children"].includes(u) || i("Invalid_request");
    typeof o.content != "string" && i("Invalid_request");
    const a = M(
      "properties" in o ? o.properties : {}
    );
    return n += Object.keys(a).length, n > 32 && i("Resource_limit"), "children" in o && !Array.isArray(o.children) && i("Invalid_request"), {
      content: C(o.content),
      properties: a,
      children: Array.isArray(o.children) ? o.children.map(s) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(s);
}
function fe(e) {
  const t = y(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && i("Invalid_request"), M("properties" in t ? t.properties : {});
}
function G(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && i("Invalid_request"), j(e) > 64 && i("Resource_limit"), e;
}
function C(e) {
  return typeof e != "string" && i("Invalid_request"), y(e);
}
function Oe(e, t, r = !1) {
  if (e === void 0) return;
  const n = y(e);
  (!n || typeof n != "object" || Array.isArray(n)) && i("Invalid_request");
  for (const [s, o] of Object.entries(n))
    t.includes(s) || i("Invalid_request"), r && typeof o != "boolean" && i("Invalid_request"), (!r || o !== !1) && i("Unsupported");
}
function Se(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || i("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > ue.length || t.some((r) => !ue.includes(r)) || new Set(t).size !== t.length) && i("Invalid_request"), O({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let W = null, K = null, te = !1, T = !1;
const N = /* @__PURE__ */ new Set(), re = [], Q = [];
let ne = 0;
function oe(e) {
  return N.add(e), Promise.prototype.then.call(
    e,
    () => N.delete(e),
    () => N.delete(e)
  ), e;
}
class Be extends Promise {
  then(t, r) {
    return oe(super.then(t, r));
  }
}
function c(e) {
  if (!W) return Promise.reject(new S("Invalid_request"));
  const t = e(W).catch((r) => {
    throw typeof r == "string" && qe.has(r) ? new S(r) : r;
  });
  return oe(t);
}
function Ce(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new S("Unsupported")) : te ? e === void 0 ? Promise.resolve() : Promise.reject(new S("Unsupported")) : new Be(
    (t, r) => re.push({ callback: e, resolve: t, reject: r })
  );
}
function $(e, t) {
  const r = t.map((n) => {
    if (n instanceof Error) {
      const s = Object.getOwnPropertyDescriptor(n, "message");
      return s ? ((!("value" in s) || typeof s.value != "string") && i("Invalid_request"), s.value) : "Error";
    }
    return typeof n == "string" ? n : JSON.stringify(y(n));
  }).join(" ");
  ne += j(r), (ne > 8192 || Q.length >= 32) && i("Resource_limit"), Q.push({ level: e, text: r });
}
function de(e, ...t) {
  (typeof e != "string" || !e.length) && i("Invalid_request");
  const r = y({ query: e, inputs: t });
  return c(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function Ue(e) {
  const t = y(e);
  return (!t || typeof t.text != "string" || !t.text.length) && i("Invalid_request"), c((r) => r.querySimple(t));
}
const we = /* @__PURE__ */ new Map(), ye = /* @__PURE__ */ new Map();
function Re(e) {
  return c(
    (t) => t.allocateCallback(
      (r, n) => Z(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && i("Invalid_request"), t.slot));
}
function Te(e, t, r) {
  r.set(e, t);
  let n = ye.get(e);
  return n || (n = Re((s) => {
    const o = we.get(e);
    if (o) return o(s);
  }), ye.set(e, n)), n;
}
function se(e) {
  for (const [t, r] of e) we.set(t, r);
}
async function H(e, t, r, n) {
  if (t > 64 && i("Resource_limit"), e !== null && typeof e == "object" && ae.has(e))
    return await H(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await Te(r.join("/"), e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return j(e) > 65536 && i("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || i("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && i("Resource_limit");
    const s = [];
    for (let o = 0; o < e.length; o++)
      s.push(await H(e[o], t + 1, [...r, String(o)], n));
    return s;
  }
  if (typeof e == "object") {
    const s = Object.getPrototypeOf(e);
    s !== Object.prototype && s !== null && i("Invalid_request");
    const o = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e))
      j(a) > 128 && i("Resource_limit"), o[a] = await H(
        e[a],
        t + 1,
        [...r, a],
        n
      );
    return o;
  }
  i("Invalid_request");
}
const ie = /* @__PURE__ */ new Map();
let X = !1;
function Ee() {
  if (X || ie.size === 0) return;
  X = !0;
  const e = Promise.resolve().then(async () => {
    X = !1;
    for (const [t, r] of ie)
      try {
        const n = /* @__PURE__ */ new Map(), s = await H(await r(), 0, [t], n);
        await c((o) => o.setUiTree(t, s)), se(n);
      } catch (n) {
        if (n instanceof S && n.code === "Invalid_request")
          return;
        $("error", [
          n instanceof Error ? n : String(n)
        ]);
      }
  });
  oe(e);
}
const ae = /* @__PURE__ */ new WeakSet();
function ze(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, Ee());
    }
  };
  return ae.add(r), r;
}
function Y(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request"), j(e) > 64 && i("Resource_limit"), e;
}
function w(e, t, r) {
  for (const n of Object.keys(e))
    t.includes(n) || i("Invalid_request");
  typeof r != "string" && i("Invalid_request");
}
function h(e, t) {
  return Object.freeze({ type: e, ...t });
}
const v = O({
  text(e) {
    return typeof e == "string" ? h("text", { content: e }) : (w(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"], "text"), h("text", e));
  },
  button(e) {
    return w(e, ["label", "onPress", "variant", "icon", "children"], "button"), typeof e.onPress != "function" && i("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && i("Invalid_request"), h("button", e);
  },
  input(e) {
    return w(e, ["value", "placeholder", "onChange", "onSubmit"], "input"), typeof e.onChange != "function" && i("Invalid_request"), h("text-input", e);
  },
  checkbox(e) {
    return w(e, ["checked", "label", "onToggle"], "checkbox"), typeof e.onToggle != "function" && i("Invalid_request"), h("checkbox", e);
  },
  link(e) {
    return w(e, ["label", "url"], "link"), h("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? h("column", { children: e }) : (w(e, ["gap", "padding", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "shrink", "children"], "column"), h("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? h("row", { children: e }) : (w(e, ["gap", "padding", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "shrink", "children"], "row"), h("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return h("grid", { columns: 1, children: e });
    w(e, ["columns", "gap", "padding", "children"], "grid");
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && ae.has(r)) && i("Invalid_request"), h("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return w(e, ["diameter", "fill", "stroke", "strokeWidth"], "circle"), h("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return w(e, ["value", "label", "onChange"], "slider"), typeof e.onChange != "function" && i("Invalid_request"), h("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? h("overlay", { children: e }) : (w(e, ["alignment", "children"], "overlay"), h("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return w(e, ["alignment", "child"], "align"), h("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return w(e, ["child", "opacity", "onHover"], "hoverable"), typeof e.onHover != "function" && i("Invalid_request"), h("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && i("Invalid_request"), h("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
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
    return Array.isArray(e) ? h("canvas", { children: e }) : (w(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "onPointer", "onWheel", "onViewport", "onMeasure"], "canvas"), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean") && i("Invalid_request"), h("canvas", {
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
    return w(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"], "image"), h("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return w(e, ["kind", "url", "width", "height"], "media"), e.kind !== "audio" && e.kind !== "video" && i("Invalid_request"), h("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return w(e, ["tex", "display", "color", "fontSize"], "math"), h("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? h("rich-text", { runs: e }) : (w(e, ["runs"], "rich-text"), h("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return w(e, ["key", "group", "child"], "drop-target"), h("drop-target", e);
  },
  dragSource(e) {
    w(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"],
      "drag-source"
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && i("Invalid_request");
    return h("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return w(e, ["uuid", "editable"], "block"), h("block", e);
  }
});
function V(e, t, r) {
  if (!T) return Promise.reject(new S("Unsupported"));
  typeof r != "function" && i("Invalid_request");
  const n = y(t);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && i("Invalid_request"), e === "shortcut" && typeof n.binding != "string" && i("Invalid_request");
  const s = {
    kind: e,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (s.icon = n.icon), typeof n.text == "string" && n.text.length > 0 && n.text.length <= 8 && (s.text = n.text), n.flip === !0 && (s.flip = !0), typeof n.binding == "string" && (s.binding = n.binding), c(
    (o) => o.registerChrome(
      y(s),
      (a, u) => Z(a, async () => (await r(u), []))
    )
  );
}
function ge(e) {
  const t = y(e);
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
const pe = {
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, he = {
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function R(e, t) {
  return typeof t != "function" && i("Invalid_request"), pe[e].push(t), he[e] ? Promise.resolve() : c(
    (r) => r.subscribeEvent(
      e,
      (n, s) => Z(n, async () => {
        const o = y(s);
        for (const a of pe[e]) await a(o);
        return [];
      })
    )
  ).then(() => {
    he[e] = !0;
  });
}
const De = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], $e = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function Ne(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return e;
  const t = Object.create(Object.getPrototypeOf(e));
  for (const r of Reflect.ownKeys(e)) {
    const n = Object.getOwnPropertyDescriptor(e, r);
    n && (typeof r == "string" && (r === "method" || r === "headers" || r === "body") && "value" in n && n.value === void 0 || Object.defineProperty(t, r, n));
  }
  return t;
}
function be(e) {
  const t = y(Ne(e));
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  for (const u of Object.keys(r))
    ["url", "method", "headers", "body"].includes(u) || i("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && i("Invalid_request"), j(r.url) > 2048 && i("Resource_limit");
  const s = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  De.includes(s) || i("Invalid_request");
  const o = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && i("Invalid_request");
    const u = Object.entries(r.headers);
    u.length > 32 && i("Resource_limit");
    const A = /* @__PURE__ */ new Set();
    for (const [I, P] of u) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(I) || j(I) > 64 || typeof P != "string" || /[\u0000-\u001f\u007f]/.test(P)) && i("Invalid_request"), j(P) > 2048 && i("Resource_limit");
      const B = I.toLowerCase();
      ($e.has(B) || A.has(B)) && i("Invalid_request"), A.add(B), o[I] = P;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && i("Invalid_request"), j(r.body) > 24 * 1024 && i("Resource_limit"));
  const a = { url: r.url, method: s, headers: o };
  return typeof r.body == "string" && (a.body = r.body), y(a);
}
function He(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && i("Invalid_request"), O({
    status: r.status,
    headers: ke(r.headers),
    body: r.body
  });
}
const L = /* @__PURE__ */ new Map();
let ee = null;
function Me(e) {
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
async function We(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = L.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: ke(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (L.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (L.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function Le() {
  return ee || (ee = R(
    "network",
    (e) => We(e)
  )), ee;
}
async function ve(e, t, r) {
  typeof r != "function" && i("Invalid_request");
  const n = y(t), s = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((I) => !s.includes(I)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && i("Invalid_request"), (j(n.key) > 64 || j(n.title) > 128) && i("Resource_limit");
  const o = n.key, a = { key: o, title: n.title, kind: e };
  typeof n.width == "number" && (a.width = n.width), typeof n.height == "number" && (a.height = n.height), typeof n.chrome == "string" && (a.chrome = n.chrome), await c((I) => I.registerSurface(a)), ie.set(o, r);
  const u = /* @__PURE__ */ new Map(), A = await H(await r(), 0, [o], u);
  await c((I) => I.setUiTree(o, A)), se(u);
}
const k = O({
  ready: Ce,
  get baseInfo() {
    return K || i("Invalid_request"), K;
  },
  Editor: O({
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
      (e === null || typeof e != "object") && i("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await c((r) => r.setBulletThreading(t));
    },
    insertBatchBlock(e, t, r = {}) {
      const n = m(e), s = xe(t), o = Pe(r);
      return c((a) => a.insertBatchBlock(n, s, o));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = m(e), s = C(t), o = fe(r);
      return c(
        (a) => a.insertPageBlock(n, s, "prepend", o)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = m(e), s = C(t), o = fe(r);
      return c(
        (a) => a.insertPageBlock(n, s, "append", o)
      );
    },
    patchBlockProperties(e, t) {
      const r = m(e), n = M(t, !0);
      return c((s) => s.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = m(e), n = M(t);
      return c((s) => s.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = m(e), s = C(t), o = y(r);
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      const { properties: a = {}, ...u } = o, A = M(a), I = J(u);
      return c(
        (P) => P.createBlockWithProperties(n, s, I, A)
      );
    },
    getCurrentPageBlocksTree() {
      return c((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return c((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = m(e), n = je(t);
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
      const n = m(e), s = m(t), o = y(r);
      return (!o || typeof o != "object" || Array.isArray(o) || Object.entries(o).some(
        ([a, u]) => !["before", "children"].includes(a) || typeof u != "boolean"
      ) || o.before && o.children) && i("Invalid_request"), c((a) => a.moveBlock(n, s, o));
    },
    createPage(e, t, r = {}) {
      const n = C(e), s = y(r);
      if (n.trim() || i("Invalid_request"), t !== void 0) {
        const o = y(t);
        (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request"), Object.keys(o).length && i("Unsupported");
      }
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      for (const [o, a] of Object.entries(s))
        o === "customUUID" ? (typeof a != "string" && i("Invalid_request"), J({ customUUID: a })) : o === "redirect" ? a !== !1 && i("Unsupported") : ["journal", "class", "schema"].includes(o) ? i("Unsupported") : i("Invalid_request");
      return c((o) => o.createPage(n, s));
    },
    renamePage(e, t) {
      const r = m(e), n = C(t);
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
      const r = le(t), n = m(e);
      return c(
        (s) => r ? s.getBlockTree(n) : s.getBlock(n)
      );
    },
    getPage(e, t) {
      le(t) && i("Unsupported");
      const r = m(e);
      return c((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = m(e);
      return c((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = m(e), s = C(t), o = J(r);
      return c((a) => a.insertBlock(n, s, o));
    },
    updateBlock(e, t, r = {}) {
      const n = m(e), s = C(t), o = y(r);
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      for (const u of Object.keys(o))
        u === "schema" && i("Unsupported"), u !== "properties" && i("Invalid_request");
      const a = "properties" in o ? o.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request"), Object.keys(a).length > 32 && i("Resource_limit");
      for (const [u, A] of Object.entries(a))
        G(u), A !== null && !["string", "number", "boolean"].includes(typeof A) && i("Unsupported");
      return c(
        (u) => u.updateBlock(
          n,
          s,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const s = m(e), o = G(t), a = y(r);
      return a === null && i("Invalid_request"), typeof a != "string" && typeof a != "number" && typeof a != "boolean" && i("Unsupported"), Oe(n, ["reset", "entityId"], !0), c((u) => u.upsertBlockProperty(s, o, a));
    },
    removeBlockProperty(e, t) {
      const r = m(e), n = G(t);
      return c((s) => s.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = m(e);
      return c((r) => r.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return V("block-context-menu", e, t);
    }
  }),
  DB: O({
    q: de,
    datascriptQuery: de,
    querySimple: Ue
  }),
  state: ze,
  ui: v,
  useSettingsSchema(e) {
    if (!T) return Promise.reject(new S("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && i("Invalid_request");
    const t = e.map((r) => {
      const n = y(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && i("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && i("Invalid_request"), n;
    });
    return c((r) => r.useSettingsSchema(t));
  },
  Settings: O({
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
      const r = y(t);
      return typeof r != "boolean" && typeof r != "number" && typeof r != "string" && i("Unsupported"), c((n) => n.updateSetting(e, r));
    }
  }),
  Network: O({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = be(e);
      return He(await c((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = be(e), n = Me(t);
      await Le();
      const s = y(await c((a) => a.networkFetchStream(r)));
      (!s || typeof s != "object" || Array.isArray(s) || typeof s.streamId != "number" || !Number.isInteger(
        s.streamId
      )) && i("Invalid_request");
      const o = s.streamId;
      return L.set(o, n), O({
        streamId: o,
        async cancel() {
          L.delete(o), await c((a) => a.networkCancelStream(o));
        }
      });
    }
  }),
  UI: O({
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
      const s = await c((a) => a.showToast(e, n)), o = y(s);
      return typeof o.key == "string" ? o.key : "";
    },
    registerPanel(e) {
      if (!T) return Promise.reject(new S("Unsupported"));
      const t = y(e);
      (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 2 || typeof t.key != "string" || typeof t.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t.key) || !t.title.length) && i("Invalid_request"), (j(t.key) > 64 || j(t.title) > 128) && i("Resource_limit");
      const r = { key: t.key, title: t.title };
      return c((n) => n.registerSurface(r));
    },
    async setTree(e, t) {
      const r = Y(e), n = /* @__PURE__ */ new Map(), s = await H(t, 0, [r], n);
      await c((o) => o.setUiTree(r, s)), se(n);
    },
    async panel(e, t) {
      return ve("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return ve("popup", e, t);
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
      const r = Y(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await c((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = Y(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await c((n) => n.exportSurfaceSvg(r, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return R("key", e);
    }
  }),
  App: O({
    navigate(e) {
      return c((t) => t.navigate(ge(e)));
    },
    openInSidebar(e) {
      return c((t) => t.openInSidebar(ge(e)));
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
      return V("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return V("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return V("command-palette", e, t);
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
      const e = y(await c((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request"), e;
    }
  }),
  Commands: O({
    registerEditorCommand(e, t) {
      if (!T) return Promise.reject(new S("Unsupported"));
      typeof t != "function" && i("Invalid_request");
      const r = y(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((s) => {
        const o = s.codePointAt(0);
        return o < 32 || o >= 127 && o <= 159;
      })) && i("Invalid_request"), (j(r.key) > 64 || j(r.label) > 128) && i("Resource_limit");
      const n = { key: r.key, label: r.label };
      return c(
        (s) => s.registerEditorCommand(
          n,
          (o) => Z(o, async () => {
            const a = await t();
            return y(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: k });
Object.defineProperty(globalThis, "console", {
  value: O({
    log: (...e) => $("info", e),
    info: (...e) => $("info", e),
    warn: (...e) => $("warn", e),
    error: (...e) => $("error", e),
    debug: (...e) => $("debug", e)
  })
});
async function _e() {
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
  W && i("Invalid_request"), W = e;
  try {
    const r = await t();
    return await _e(), r;
  } finally {
    try {
      for (; Q.length; ) {
        const r = Q.shift();
        await c((n) => n.log(r.level, r.text));
      }
      ne = 0;
    } finally {
      W = null;
    }
  }
}
async function Ze(e) {
  if (T && i("Invalid_request"), te) return [];
  T = !0;
  try {
    return await Z(e, async () => {
      K = Se(await c((r) => r.getPluginInfo())), te = !0;
      const t = [];
      for (const r of re.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const n = r.callback?.(K);
            return r.resolve(), n;
          }).then(
            () => r.resolve(),
            (n) => {
              throw r.reject(n), n;
            }
          )
        );
      return await Promise.all(t), await _e(), [];
    });
  } catch (t) {
    for (const r of re.splice(0))
      r.reject(t);
    throw t;
  } finally {
    T = !1;
  }
}
const me = [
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
  let A = 0;
  function I(l) {
    return l.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }
  function P(l, g, b) {
    const p = I(g);
    return new RegExp(`#${p}|#\\[\\[${p}\\]\\]`, "i").test(l) ? !0 : b !== "" && l.toLowerCase().includes(`#[[${b.toLowerCase()}]]`);
  }
  function B(l, g, b) {
    let p = l;
    return b && (p = p.split(`#[[${b}]]`).join(`#${g}`)), p;
  }
  function U(l, g) {
    const b = I(g), p = new RegExp(`#${b}|#\\[\\[${b}\\]\\]`, "gi"), f = [];
    let q = 0;
    for (let x = p.exec(l); x; x = p.exec(l))
      x.index > q && f.push({ kind: "text", text: l.slice(q, x.index) }), f.push({ kind: "text", text: x[0], background: "#fff8c5" }), q = x.index + x[0].length;
    return (q < l.length || f.length === 0) && f.push({ kind: "text", text: l.slice(q) }), f;
  }
  function E(l) {
    if (s.value === l) {
      s.value = "", u.value = "";
      return;
    }
    s.value = l, a.value = { ...a.value, [l]: 0 }, o.value[l] || Ie(l);
  }
  async function z() {
    const l = await k.Settings.all(), g = String(l.sortType ?? "name-asc");
    r.value = me.some((b) => b.value === g) ? g : "name-asc";
  }
  async function Ie(l) {
    const g = A;
    u.value = l;
    try {
      const b = [], p = {}, f = (d) => {
        d.uuid && p[d.uuid] || (d.uuid && (p[d.uuid] = !0), b.push(d));
      }, q = await k.DB.q(
        `[:find ?content ?tuuid ?buuid ?pt ?parentuuid ?puuid ?parenttitle
          :in $ ?tagname
          :where
          [?tagent :block/title ?tagname]
          [?b :block/refs ?tagent]
          [?b :block/title ?content]
          [?tagent :block/uuid ?tuuid]
          [?b :block/uuid ?buuid]
          [?b :block/page ?p]
          [?p :block/title ?pt]
          [?b :block/parent ?parent]
          [?parent :block/uuid ?parentuuid]
          [?parent :block/title ?parenttitle]
          [?p :block/uuid ?puuid]]`,
        l
      );
      if (Array.isArray(q)) {
        for (const d of q)
          if (Array.isArray(d) && typeof d[0] == "string" && typeof d[1] == "string" && typeof d[2] == "string") {
            const _ = d[0], D = d[1];
            if (!P(_, l, D)) continue;
            f({
              text: B(_, l, D),
              page: typeof d[3] == "string" ? d[3] : "",
              uuid: d[2],
              kind: "block",
              parentUuid: typeof d[4] == "string" ? d[4] : "",
              pageUuid: typeof d[5] == "string" ? d[5] : "",
              parentPath: typeof d[6] == "string" && typeof d[4] == "string" && d[4] !== d[5] ? [d[6]] : []
            });
          }
      }
      const x = await k.DB.q(
        `[:find ?etitle ?euuid
          :in $ ?tagname
          :where
          [?tagref :block/title ?tagname]
          [?e :block/tags ?tagref]
          [?e :block/title ?etitle]
          [?e :block/uuid ?euuid]]`,
        l
      );
      if (Array.isArray(x))
        for (const d of x)
          Array.isArray(d) && typeof d[0] == "string" && typeof d[1] == "string" && f({ text: d[0], page: "", uuid: d[1], kind: "page", parentUuid: "", pageUuid: "", parentPath: [] });
      g === A && (o.value = { ...o.value, [l]: b }, e.value = e.value.map(
        (d) => d.name === l ? { name: d.name, count: b.length } : d
      ), n.value = "");
    } catch {
      g === A && (n.value = "query failed");
    } finally {
      u.value === l && (u.value = "");
    }
  }
  async function F() {
    try {
      A += 1, o.value = {}, a.value = {}, u.value = "";
      const l = {}, g = (f, q) => {
        q && ((l[f] ?? (l[f] = {}))[q] = !0);
      }, b = await k.DB.q(
        `[:find ?t ?buuid
          :where
          [?b :block/refs ?tagent]
          [?tagent :block/title ?t]
          [?b :block/uuid ?buuid]]`
      );
      if (Array.isArray(b))
        for (const f of b)
          Array.isArray(f) && typeof f[0] == "string" && typeof f[1] == "string" && g(f[0], f[1]);
      const p = await k.DB.q(
        `[:find ?t ?euuid
          :where
          [?e :block/tags ?tagref]
          [?tagref :block/title ?t]
          [?e :block/uuid ?euuid]]`
      );
      if (Array.isArray(p))
        for (const f of p)
          Array.isArray(f) && typeof f[0] == "string" && typeof f[1] == "string" && g(f[0], f[1]);
      e.value = Object.entries(l).map(([f, q]) => ({
        name: f,
        count: Object.keys(q).length
      })), n.value = "";
    } catch {
      n.value = "query failed";
    }
  }
  function Ae() {
    const l = t.value.toLowerCase(), b = [...e.value.filter((p) => p.name.toLowerCase().includes(l))];
    switch (r.value) {
      case "name-asc":
        b.sort((p, f) => p.name.localeCompare(f.name));
        break;
      case "name-desc":
        b.sort((p, f) => f.name.localeCompare(p.name));
        break;
      case "count-desc":
        b.sort((p, f) => f.count - p.count);
        break;
      case "count-asc":
        b.sort((p, f) => p.count - f.count);
        break;
    }
    return b;
  }
  await k.App.registerToolbarItem({ key: "tags", label: "Tags", text: "#" }, () => {
    F();
  }), await k.UI.popup({ key: "main", title: "Tags" }, () => {
    if (n.value) return v.text({ content: n.value, size: 12 });
    const l = Ae();
    return v.column({ gap: 6 }, [
      v.input({
        value: t,
        placeholder: "Search tags",
        onChange: (g) => {
          t.value = String(g.value ?? "");
        }
      }),
      v.row(
        { gap: 4 },
        me.map(
          (g) => v.button({
            label: g.label,
            variant: r.value === g.value ? "primary" : "ghost",
            onPress: () => {
              r.value = g.value, k.Settings.set("sortType", g.value);
            }
          })
        )
      ),
      l.length === 0 ? v.text({ content: t.value ? "No matching tags" : "No tags found", size: 12 }) : v.scroll(
        v.column(
          { gap: 2 },
          l.slice(0, 200).map((g) => {
            const b = [
              v.button({
                label: `#${g.name}`,
                variant: "ghost",
                onPress: () => E(g.name),
                children: [
                  v.row({ cross: "center", gap: 6 }, [
                    v.text({
                      content: s.value === g.name ? "▾" : "▸",
                      size: 12,
                      color: "#868e96"
                    }),
                    v.text({ content: `#${g.name}`, size: 14 }),
                    v.spacer({ fraction: 1 }),
                    /* count badge: 12px on the original's elevation2
                       chip; the portable approximation is muted small
                       text aligned to the row's trailing edge */
                    v.text({ content: String(g.count), size: 12, color: "#868e96" })
                  ])
                ]
              })
            ];
            if (s.value === g.name) {
              const p = o.value[g.name] ?? [];
              if (p.length > 0) {
                const f = a.value[g.name] ?? 0, q = f * 20, x = Math.min(p.length, q + 20), d = [];
                for (const _ of p.slice(q, x)) {
                  const D = _.text.length > 120 ? _.text.slice(0, 120) + "…" : _.text, ce = _.kind === "block" ? [_.page, ..._.parentPath].filter(Boolean).join(" ➤ ") : "";
                  d.push(
                    v.button({
                      label: _.text.slice(0, 60),
                      variant: "ghost",
                      onPress: () => {
                        _.kind === "page" ? k.App.navigate({ kind: "page", title: _.text }) : _.uuid && k.App.navigate({ kind: "block", uuid: _.uuid });
                      },
                      children: [
                        /* Original usage entries are padded rounded rows
                           (padding 8, radius 6) separated by 12px. */
                        v.row({ cross: "center", gap: 6, padding: 8, cornerRadius: 6 }, [
                          /* usage badge: the original's orange 'B'
                             chip for block usages, blue 'P' for page
                             usages */
                          _.kind === "page" ? v.row({ padding: 4, cornerRadius: 4, background: "#e7f1fb" }, [
                            v.text({ content: "P", size: 12, weight: 700, color: "#1971c2" })
                          ]) : v.row({ padding: 4, cornerRadius: 4, background: "#fff0e4" }, [
                            v.text({ content: "B", size: 12, weight: 700, color: "#d9480f" })
                          ]),
                          v.richText({
                            runs: [
                              ...ce ? [{ kind: "text", text: ce + " — " }] : [],
                              ...U(D, g.name)
                            ]
                          })
                        ])
                      ]
                    })
                  );
                }
                if (d.forEach((_, D) => {
                  D > 0 && b.push(v.spacer(6)), b.push(_);
                }), p.length > 20) {
                  const _ = [];
                  f > 0 && _.push(
                    v.button({
                      label: "Previous 20",
                      variant: "outline",
                      onPress: () => {
                        a.value = { ...a.value, [g.name]: f - 1 };
                      }
                    })
                  ), _.push(
                    v.text({
                      content: `${q + 1}–${x} of ${p.length}`,
                      size: 12,
                      color: "#868e96"
                    })
                  ), x < p.length && _.push(
                    v.button({
                      label: "Next 20",
                      variant: "outline",
                      onPress: () => {
                        a.value = { ...a.value, [g.name]: f + 1 };
                      }
                    })
                  ), b.push(v.row({ gap: 6, cross: "center" }, _));
                }
              } else u.value === g.name ? b.push(v.text({ content: "Loading usage entries…", size: 12, color: "#868e96" })) : b.push(v.text({ content: "No usage entries", size: 12, color: "#868e96" }));
            }
            return v.column({ gap: 2 }, b);
          })
        )
      )
    ]);
  }), await z(), await F(), await k.App.onGraphChanged(() => {
    F();
  }), await k.App.onSettingsChanged(() => {
    z();
  }), await k.Commands.registerEditorCommand(
    { key: "tags-refresh", label: "Tags: refresh" },
    () => (F(), [])
  );
});
export {
  Ze as run
};
