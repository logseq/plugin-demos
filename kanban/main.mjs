const ve = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class q extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const Ve = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function a(e) {
  throw new q(e);
}
function I(e) {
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
    const c = I(s);
    return r += c, (c > 32768 || r > 65536) && a("Resource_limit"), s;
  }
  function o(s, c) {
    if ((++t > 4096 || c > 16 || (r += 16) > 65536) && a("Resource_limit"), s === null) return null;
    if (typeof s == "boolean") return s;
    if (typeof s == "string") return i(s);
    if (typeof s == "number")
      return Number.isFinite(s) || a("Invalid_request"), s;
    (typeof s != "object" || n.has(s)) && a("Invalid_request");
    const u = Array.isArray(s), d = Object.getPrototypeOf(s);
    (u ? d !== Array.prototype : d !== Object.prototype && d !== null) && a("Invalid_request"), n.add(s);
    try {
      const f = Object.getOwnPropertyDescriptors(s);
      if (Reflect.ownKeys(f).some((m) => typeof m != "string") && a("Invalid_request"), u)
        return s.length > 4096 && a("Resource_limit"), Object.keys(f).length !== s.length + 1 && a("Invalid_request"), Array.from({ length: s.length }, (m, v) => {
          const z = f[String(v)];
          return (!z || !("value" in z)) && a("Invalid_request"), o(z.value, c + 1);
        });
      const h = /* @__PURE__ */ Object.create(null);
      for (const m of Object.keys(f)) {
        const v = f[m];
        "value" in v || a("Invalid_request"), h[i(m)] = o(v.value, c + 1);
      }
      return h;
    } finally {
      n.delete(s);
    }
  }
  return o(e, 0);
}
function b(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && a("Invalid_request"), e;
  if (typeof e == "string")
    return y(e), e.length || a("Invalid_request"), e;
  const t = y(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && a("Invalid_request"), { uuid: t.uuid };
}
function Ie(e) {
  if (e === void 0) return !1;
  const t = y(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && a("Invalid_request"), t.includeChildren === !0;
}
function Xe(e) {
  typeof e != "string" && a("Invalid_request"), y(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || a("Invalid_request"), t;
}
function x(e) {
  return new Proxy(Object.freeze(e), {
    get(t, r, n) {
      if (r !== "then")
        return typeof r == "string" && !Object.prototype.hasOwnProperty.call(t, r) && a("Unsupported"), Reflect.get(t, r, n);
    }
  });
}
function Te(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function oe(e) {
  const t = y(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && a("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema", "autoOrderedList"].includes(r) && a("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && a("Invalid_request") : (!["before", "sibling", "start", "end"].includes(r) || typeof n != "boolean") && a("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && a("Invalid_request"), t;
}
function H(e, t = !1) {
  const r = y(e);
  (!r || typeof r != "object" || Array.isArray(r)) && a("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && a("Resource_limit");
  for (const [i, o] of n)
    Q(i), o === null ? t || a("Invalid_request") : typeof o != "string" && typeof o != "number" && typeof o != "boolean" && a("Unsupported");
  return Object.fromEntries(n);
}
function Je(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && a("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && a("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && a("Invalid_request"), r === "keepUUID" && n && a("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function et(e) {
  const t = y(e);
  let r = 0, n = 0;
  const i = (o) => {
    ++r > 32 && a("Resource_limit"), (!o || typeof o != "object" || Array.isArray(o)) && a("Invalid_request");
    for (const c of Object.keys(o))
      (c === "uuid" || c === "customUUID") && a("Unsupported"), ["content", "properties", "children"].includes(c) || a("Invalid_request");
    typeof o.content != "string" && a("Invalid_request");
    const s = H(
      "properties" in o ? o.properties : {}
    );
    return n += Object.keys(s).length, n > 32 && a("Resource_limit"), "children" in o && !Array.isArray(o.children) && a("Invalid_request"), {
      content: j(o.content),
      properties: s,
      children: Array.isArray(o.children) ? o.children.map(i) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(i);
}
function _e(e) {
  const t = y(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && a("Invalid_request"), H("properties" in t ? t.properties : {});
}
function Q(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && a("Invalid_request"), I(e) > 64 && a("Resource_limit"), e;
}
function j(e) {
  return typeof e != "string" && a("Invalid_request"), y(e);
}
function tt(e, t, r = !1) {
  if (e === void 0) return;
  const n = y(e);
  (!n || typeof n != "object" || Array.isArray(n)) && a("Invalid_request");
  for (const [i, o] of Object.entries(n))
    t.includes(i) || a("Invalid_request"), r && typeof o != "boolean" && a("Invalid_request"), (!r || o !== !1) && a("Unsupported");
}
function rt(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || a("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > ve.length || t.some((r) => !ve.includes(r)) || new Set(t).size !== t.length) && a("Invalid_request"), x({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let L = null, J = null, de = !1, B = !1;
const T = /* @__PURE__ */ new Set(), le = [], ee = [];
let fe = 0;
function pe(e) {
  return T.add(e), Promise.prototype.then.call(
    e,
    () => T.delete(e),
    () => T.delete(e)
  ), e;
}
class nt extends Promise {
  then(t, r) {
    return pe(super.then(t, r));
  }
}
function l(e) {
  if (!L) return Promise.reject(new q("Invalid_request"));
  const t = e(L).catch((r) => {
    throw typeof r == "string" && Ve.has(r) ? new q(r) : r;
  });
  return pe(t);
}
function it(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new q("Unsupported")) : de ? e === void 0 ? Promise.resolve() : Promise.reject(new q("Unsupported")) : new nt(
    (t, r) => le.push({ callback: e, resolve: t, reject: r })
  );
}
function D(e, t) {
  const r = t.map((n) => {
    if (n instanceof Error) {
      const i = Object.getOwnPropertyDescriptor(n, "message");
      return i ? ((!("value" in i) || typeof i.value != "string") && a("Invalid_request"), i.value) : "Error";
    }
    return typeof n == "string" ? n : JSON.stringify(y(n));
  }).join(" ");
  fe += I(r), (fe > 8192 || ee.length >= 32) && a("Resource_limit"), ee.push({ level: e, text: r });
}
function xe(e, ...t) {
  (typeof e != "string" || !e.length) && a("Invalid_request");
  const r = y({ query: e, inputs: t });
  return l(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function ot(e) {
  const t = y(e);
  return (!t || typeof t.text != "string" || !t.text.length) && a("Invalid_request"), l((r) => r.querySimple(t));
}
const $e = /* @__PURE__ */ new Map(), Ae = /* @__PURE__ */ new Map();
function at(e) {
  return l(
    (t) => t.allocateCallback(
      (r, n) => K(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && a("Invalid_request"), t.slot));
}
function st(e, t, r) {
  r.set(e, t);
  let n = Ae.get(e);
  return n || (n = at((i) => {
    const o = $e.get(e);
    if (o) return o(i);
  }), Ae.set(e, n)), n;
}
function he(e) {
  for (const [t, r] of e) $e.set(t, r);
}
async function $(e, t, r, n) {
  if (t > 64 && a("Resource_limit"), e !== null && typeof e == "object" && be.has(e))
    return $(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await st(r.join("/"), e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return I(e) > 65536 && a("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || a("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && a("Resource_limit");
    const i = [];
    for (let o = 0; o < e.length; o++)
      i.push(await $(e[o], t + 1, [...r, String(o)], n));
    return i;
  }
  if (typeof e == "object") {
    const i = Object.getPrototypeOf(e);
    i !== Object.prototype && i !== null && a("Invalid_request");
    const o = /* @__PURE__ */ Object.create(null);
    for (const s of Object.keys(e))
      I(s) > 128 && a("Resource_limit"), o[s] = await $(
        e[s],
        t + 1,
        [...r, s],
        n
      );
    return o;
  }
  a("Invalid_request");
}
const ge = /* @__PURE__ */ new Map();
let ae = !1;
function ct() {
  if (ae || ge.size === 0) return;
  ae = !0;
  const e = Promise.resolve().then(async () => {
    ae = !1;
    for (const [t, r] of ge)
      try {
        const n = /* @__PURE__ */ new Map(), i = await $(await r(), 0, [t], n);
        await l((o) => o.setUiTree(t, i)), he(n);
      } catch (n) {
        if (n instanceof q && n.code === "Invalid_request")
          return;
        D("error", [
          n instanceof Error ? n : String(n)
        ]);
      }
  });
  pe(e);
}
const be = /* @__PURE__ */ new WeakSet();
function ut(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, ct());
    }
  };
  return be.add(r), r;
}
function se(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && a("Invalid_request"), I(e) > 64 && a("Resource_limit"), e;
}
function k(e, t, r) {
  for (const n of Object.keys(e))
    t.includes(n) || a("Invalid_request");
  typeof r != "string" && a("Invalid_request");
}
function p(e, t) {
  return Object.freeze({ type: e, ...t });
}
const dt = x({
  text(e) {
    return typeof e == "string" ? p("text", { content: e }) : (k(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"], "text"), p("text", e));
  },
  button(e) {
    return k(e, ["label", "onPress", "variant", "icon", "children"], "button"), typeof e.onPress != "function" && a("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && a("Invalid_request"), p("button", e);
  },
  input(e) {
    return k(e, ["value", "placeholder", "onChange", "onSubmit"], "input"), typeof e.onChange != "function" && a("Invalid_request"), p("text-input", e);
  },
  checkbox(e) {
    return k(e, ["checked", "label", "onToggle"], "checkbox"), typeof e.onToggle != "function" && a("Invalid_request"), p("checkbox", e);
  },
  link(e) {
    return k(e, ["label", "url"], "link"), p("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? p("column", { children: e }) : (k(e, ["gap", "padding", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "height", "shrink", "children"], "column"), p("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? p("row", { children: e }) : (k(e, ["gap", "padding", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "height", "shrink", "children"], "row"), p("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return p("grid", { columns: 1, children: e });
    k(e, ["columns", "gap", "padding", "children"], "grid");
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && be.has(r)) && a("Invalid_request"), p("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return k(e, ["diameter", "fill", "stroke", "strokeWidth"], "circle"), p("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return k(e, ["value", "label", "onChange"], "slider"), typeof e.onChange != "function" && a("Invalid_request"), p("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? p("overlay", { children: e }) : (k(e, ["alignment", "children"], "overlay"), p("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return k(e, ["alignment", "child"], "align"), p("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return k(e, ["child", "opacity", "onHover"], "hoverable"), typeof e.onHover != "function" && a("Invalid_request"), p("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && a("Invalid_request"), p("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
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
    return Array.isArray(e) ? p("canvas", { children: e }) : (k(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "onPointer", "onWheel", "onViewport", "onMeasure"], "canvas"), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean") && a("Invalid_request"), p("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return k(e, ["key", "x", "y", "measure", "child"], "positioned"), e.measure !== void 0 && typeof e.measure != "boolean" && a("Invalid_request"), Object.freeze({ type: "node", ...e });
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
    return k(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"], "image"), p("image", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return k(e, ["tex", "display", "color", "fontSize"], "math"), p("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? p("rich-text", { runs: e }) : (k(e, ["runs"], "rich-text"), p("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return k(e, ["key", "group", "child"], "drop-target"), p("drop-target", e);
  },
  dragSource(e) {
    k(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"],
      "drag-source"
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && a("Invalid_request");
    return p("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return k(e, ["uuid", "editable"], "block"), p("block", e);
  }
});
function Z(e, t, r) {
  if (!B) return Promise.reject(new q("Unsupported"));
  typeof r != "function" && a("Invalid_request");
  const n = y(t);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && a("Invalid_request"), e === "shortcut" && typeof n.binding != "string" && a("Invalid_request");
  const i = {
    kind: e,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (i.icon = n.icon), typeof n.binding == "string" && (i.binding = n.binding), l(
    (o) => o.registerChrome(
      y(i),
      (s, c) => K(s, async () => (await r(c), []))
    )
  );
}
function qe(e) {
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
const Ce = {
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, Pe = {
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function S(e, t) {
  return typeof t != "function" && a("Invalid_request"), Ce[e].push(t), Pe[e] ? Promise.resolve() : l(
    (r) => r.subscribeEvent(
      e,
      (n, i) => K(n, async () => {
        const o = y(i);
        for (const s of Ce[e]) await s(o);
        return [];
      })
    )
  ).then(() => {
    Pe[e] = !0;
  });
}
const lt = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], ft = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function gt(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return e;
  const t = Object.create(Object.getPrototypeOf(e));
  for (const r of Reflect.ownKeys(e)) {
    const n = Object.getOwnPropertyDescriptor(e, r);
    n && (typeof r == "string" && (r === "method" || r === "headers" || r === "body") && "value" in n && n.value === void 0 || Object.defineProperty(t, r, n));
  }
  return t;
}
function Ue(e) {
  const t = y(gt(e));
  (!t || typeof t != "object" || Array.isArray(t)) && a("Invalid_request");
  const r = t;
  for (const c of Object.keys(r))
    ["url", "method", "headers", "body"].includes(c) || a("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && a("Invalid_request"), I(r.url) > 2048 && a("Resource_limit");
  const i = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  lt.includes(i) || a("Invalid_request");
  const o = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && a("Invalid_request");
    const c = Object.entries(r.headers);
    c.length > 32 && a("Resource_limit");
    const u = /* @__PURE__ */ new Set();
    for (const [d, f] of c) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(d) || I(d) > 64 || typeof f != "string" || /[\u0000-\u001f\u007f]/.test(f)) && a("Invalid_request"), I(f) > 2048 && a("Resource_limit");
      const h = d.toLowerCase();
      (ft.has(h) || u.has(h)) && a("Invalid_request"), u.add(h), o[d] = f;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && a("Invalid_request"), I(r.body) > 24 * 1024 && a("Resource_limit"));
  const s = { url: r.url, method: i, headers: o };
  return typeof r.body == "string" && (s.body = r.body), y(s);
}
function yt(e) {
  const t = y(e);
  (!t || typeof t != "object" || Array.isArray(t)) && a("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && a("Invalid_request"), x({
    status: r.status,
    headers: Te(r.headers),
    body: r.body
  });
}
const F = /* @__PURE__ */ new Map();
let ce = null;
function pt(e) {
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
async function ht(e) {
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
function bt() {
  return ce || (ce = S(
    "network",
    (e) => ht(e)
  )), ce;
}
async function Oe(e, t, r) {
  typeof r != "function" && a("Invalid_request");
  const n = y(t), i = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((d) => !i.includes(d)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && a("Invalid_request"), (I(n.key) > 64 || I(n.title) > 128) && a("Resource_limit");
  const o = n.key, s = { key: o, title: n.title, kind: e };
  typeof n.width == "number" && (s.width = n.width), typeof n.height == "number" && (s.height = n.height), typeof n.chrome == "string" && (s.chrome = n.chrome), await l((d) => d.registerSurface(s)), ge.set(o, r);
  const c = /* @__PURE__ */ new Map(), u = await $(await r(), 0, [o], c);
  await l((d) => d.setUiTree(o, u)), he(c);
}
const g = x({
  ready: it,
  get baseInfo() {
    return J || a("Invalid_request"), J;
  },
  Editor: x({
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return S("macro-render", e);
    },
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(e) {
      (e === null || typeof e != "object") && a("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await l((r) => r.setBulletThreading(t));
    },
    insertBatchBlock(e, t, r = {}) {
      const n = b(e), i = et(t), o = Je(r);
      return l((s) => s.insertBatchBlock(n, i, o));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = b(e), i = j(t), o = _e(r);
      return l(
        (s) => s.insertPageBlock(n, i, "prepend", o)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = b(e), i = j(t), o = _e(r);
      return l(
        (s) => s.insertPageBlock(n, i, "append", o)
      );
    },
    patchBlockProperties(e, t) {
      const r = b(e), n = H(t, !0);
      return l((i) => i.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = b(e), n = H(t);
      return l((i) => i.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = b(e), i = j(t), o = y(r);
      (!o || typeof o != "object" || Array.isArray(o)) && a("Invalid_request");
      const { properties: s = {}, ...c } = o, u = H(s), d = oe(c);
      return l(
        (f) => f.createBlockWithProperties(n, i, d, u)
      );
    },
    getCurrentPageBlocksTree() {
      return l((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return l((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = b(e), n = Xe(t);
      return l((i) => i.getBlockProperty(r, n));
    },
    getPageProperties(e) {
      const t = b(e);
      return l((r) => r.getPageProperties(t));
    },
    getTodayPage() {
      return l((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && a("Unsupported"), l((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = b(e);
      return l((r) => r.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = b(e);
      return l((r) => r.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = b(e);
      return l((r) => r.removeBlock(t));
    },
    moveBlock(e, t, r = {}) {
      const n = b(e), i = b(t), o = y(r);
      return (!o || typeof o != "object" || Array.isArray(o) || Object.entries(o).some(
        ([s, c]) => !["before", "children"].includes(s) || typeof c != "boolean"
      ) || o.before && o.children) && a("Invalid_request"), l((s) => s.moveBlock(n, i, o));
    },
    createPage(e, t, r = {}) {
      const n = j(e), i = y(r);
      if (n.trim() || a("Invalid_request"), t !== void 0) {
        const o = y(t);
        (!o || typeof o != "object" || Array.isArray(o)) && a("Invalid_request"), Object.keys(o).length && a("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && a("Invalid_request");
      for (const [o, s] of Object.entries(i))
        o === "customUUID" ? (typeof s != "string" && a("Invalid_request"), oe({ customUUID: s })) : o === "redirect" ? s !== !1 && a("Unsupported") : ["journal", "class", "schema"].includes(o) ? a("Unsupported") : a("Invalid_request");
      return l((o) => o.createPage(n, i));
    },
    renamePage(e, t) {
      const r = b(e), n = j(t);
      return n.trim() || a("Invalid_request"), l((i) => i.renamePage(r, n));
    },
    deletePage(e) {
      const t = b(e);
      return l((r) => r.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = b(e);
      return l((r) => r.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = b(e);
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
      const r = Ie(t), n = b(e);
      return l(
        (i) => r ? i.getBlockTree(n) : i.getBlock(n)
      );
    },
    getPage(e, t) {
      Ie(t) && a("Unsupported");
      const r = b(e);
      return l((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = b(e);
      return l((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = b(e), i = j(t), o = oe(r);
      return l((s) => s.insertBlock(n, i, o));
    },
    updateBlock(e, t, r = {}) {
      const n = b(e), i = j(t), o = y(r);
      (!o || typeof o != "object" || Array.isArray(o)) && a("Invalid_request");
      for (const c of Object.keys(o))
        c === "schema" && a("Unsupported"), c !== "properties" && a("Invalid_request");
      const s = "properties" in o ? o.properties : {};
      (!s || typeof s != "object" || Array.isArray(s)) && a("Invalid_request"), Object.keys(s).length > 32 && a("Resource_limit");
      for (const [c, u] of Object.entries(s))
        Q(c), u !== null && !["string", "number", "boolean"].includes(typeof u) && a("Unsupported");
      return l(
        (c) => c.updateBlock(
          n,
          i,
          s
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const i = b(e), o = Q(t), s = y(r);
      return s === null && a("Invalid_request"), typeof s != "string" && typeof s != "number" && typeof s != "boolean" && a("Unsupported"), tt(n, ["reset", "entityId"], !0), l((c) => c.upsertBlockProperty(i, o, s));
    },
    removeBlockProperty(e, t) {
      const r = b(e), n = Q(t);
      return l((i) => i.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = b(e);
      return l((r) => r.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return Z("block-context-menu", e, t);
    }
  }),
  DB: x({
    q: xe,
    datascriptQuery: xe,
    querySimple: ot
  }),
  state: ut,
  ui: dt,
  useSettingsSchema(e) {
    if (!B) return Promise.reject(new q("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && a("Invalid_request");
    const t = e.map((r) => {
      const n = y(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && a("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && a("Invalid_request"), n;
    });
    return l((r) => r.useSettingsSchema(t));
  },
  Settings: x({
    async all() {
      const e = await l((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && a("Invalid_request"), e;
    },
    async get(e) {
      const t = await l((n) => n.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && a("Invalid_request");
      const r = t;
      return Object.prototype.hasOwnProperty.call(r, e) ? r[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && a("Invalid_request");
      const r = y(t);
      return typeof r != "boolean" && typeof r != "number" && typeof r != "string" && a("Unsupported"), l((n) => n.updateSetting(e, r));
    }
  }),
  Network: x({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = Ue(e);
      return yt(await l((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = Ue(e), n = pt(t);
      await bt();
      const i = y(await l((s) => s.networkFetchStream(r)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && a("Invalid_request");
      const o = i.streamId;
      return F.set(o, n), x({
        streamId: o,
        async cancel() {
          F.delete(o), await l((s) => s.networkCancelStream(o));
        }
      });
    }
  }),
  UI: x({
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(e) {
      typeof e != "string" && a("Invalid_request"), await l((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, r) {
      const n = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(n)) && a("Invalid_request");
      const i = await l((s) => s.showToast(e, n)), o = y(i);
      return typeof o.key == "string" ? o.key : "";
    },
    registerPanel(e) {
      if (!B) return Promise.reject(new q("Unsupported"));
      const t = y(e);
      (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 2 || typeof t.key != "string" || typeof t.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t.key) || !t.title.length) && a("Invalid_request"), (I(t.key) > 64 || I(t.title) > 128) && a("Resource_limit");
      const r = { key: t.key, title: t.title };
      return l((n) => n.registerSurface(r));
    },
    async setTree(e, t) {
      const r = se(e), n = /* @__PURE__ */ new Map(), i = await $(t, 0, [r], n);
      await l((o) => o.setUiTree(r, i)), he(n);
    },
    async panel(e, t) {
      return Oe("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return Oe("popup", e, t);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(e, t) {
      (typeof e != "string" || typeof t != "boolean") && a("Invalid_request"), await l((r) => r.setSurfaceVisible(e, t));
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
      await l((r) => r.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const r = se(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && a("Invalid_request"), await l((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = se(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && a("Invalid_request"), await l((n) => n.exportSurfaceSvg(r, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return S("key", e);
    }
  }),
  App: x({
    navigate(e) {
      return l((t) => t.navigate(qe(e)));
    },
    openInSidebar(e) {
      return l((t) => t.openInSidebar(qe(e)));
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
       arbitrary assets; shortcut bindings follow the modifiers+key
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
      return S("settings", e);
    },
    onThemeModeChanged(e) {
      return S("theme", e);
    },
    onGraphChanged(e) {
      return S("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return S("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = y(await l((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && a("Invalid_request"), e;
    }
  }),
  Commands: x({
    registerEditorCommand(e, t) {
      if (!B) return Promise.reject(new q("Unsupported"));
      typeof t != "function" && a("Invalid_request");
      const r = y(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((i) => {
        const o = i.codePointAt(0);
        return o < 32 || o >= 127 && o <= 159;
      })) && a("Invalid_request"), (I(r.key) > 64 || I(r.label) > 128) && a("Resource_limit");
      const n = { key: r.key, label: r.label };
      return l(
        (i) => i.registerEditorCommand(
          n,
          (o) => K(o, async () => {
            const s = await t();
            return y(s), s;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: g });
Object.defineProperty(globalThis, "console", {
  value: x({
    log: (...e) => D("info", e),
    info: (...e) => D("info", e),
    warn: (...e) => D("warn", e),
    error: (...e) => D("error", e),
    debug: (...e) => D("debug", e)
  })
});
async function Ne() {
  for (; ; ) {
    for (; T.size; ) await Promise.allSettled([...T]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), T.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function K(e, t) {
  L && a("Invalid_request"), L = e;
  try {
    const r = await t();
    return await Ne(), r;
  } finally {
    try {
      for (; ee.length; ) {
        const r = ee.shift();
        await l((n) => n.log(r.level, r.text));
      }
      fe = 0;
    } finally {
      L = null;
    }
  }
}
async function or(e) {
  if (B && a("Invalid_request"), de) return [];
  B = !0;
  try {
    return await K(e, async () => {
      J = rt(await l((r) => r.getPluginInfo())), de = !0;
      const t = [];
      for (const r of le.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const n = r.callback?.(J);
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
    for (const r of le.splice(0))
      r.reject(t);
    throw t;
  } finally {
    B = !1;
  }
}
const Me = "Enter some parameters, data or access the README for more instructions.";
function G(e, t) {
  try {
    const r = e[t];
    return typeof r == "function" ? r.bind(e) : void 0;
  } catch {
    return;
  }
}
async function We(e, t) {
  const r = G(g.DB, "querySimple");
  if (!r) return null;
  try {
    const n = await r({ text: e, sourceBlockUuid: t });
    return Array.isArray(n) ? n : null;
  } catch (n) {
    return console.warn("kanban simple query failed", n instanceof Error ? n.message : String(n)), null;
  }
}
async function me(e, t = !1) {
  return t ? g.Editor.getBlock(e, { includeChildren: !0 }) : g.Editor.getBlock(e);
}
async function mt(e) {
  const t = G(g.Editor, "registerBlockContextMenuItem");
  if (!t) return !1;
  try {
    return await t({ key: "copy-kanban-html", label: "Copy Kanban HTML" }, e), !0;
  } catch (r) {
    return console.warn("kanban block context registration failed", r instanceof Error ? r.message : String(r)), !1;
  }
}
async function kt(e) {
  const t = G(g.UI, "writeClipboardText"), r = G(g.App, "writeClipboardText"), n = t ?? r;
  if (!n) return !1;
  try {
    return await n(e), !0;
  } catch {
    return !1;
  }
}
async function wt() {
  const e = G(g.UI, "showMsg");
  if (e)
    try {
      await e("Kanban HTML copied to clipboard", "warning");
    } catch {
    }
}
function vt(e) {
  return g.ui.richText({ runs: e });
}
function ze(e) {
  return vt(e);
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
function ke(e, t = {}) {
  return g.ui.text({ content: e, ...t });
}
function It(e, t) {
  return g.ui.column(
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
function _t(e, t) {
  const r = t.cards.map((n) => It(e, n));
  return g.ui.column(
    {
      gap: 0,
      padding: A.columnPadding,
      width: e.cardWidth + 2 * A.columnPadding,
      shrink: 0,
      background: A.columnBackground,
      cornerRadius: A.columnRadius
    },
    [
      ke(t.title, { weight: A.headerWeight }),
      g.ui.spacer(A.headerPaddingBottom),
      g.ui.column({ gap: A.cardGap, padding: 0 }, r)
    ]
  );
}
function je(e, t) {
  const r = [];
  return e.showRefresh && r.push(
    g.ui.button({
      label: "Re-render Query Data",
      variant: "outline",
      onPress: t
    })
  ), e.columns.length === 0 ? r.push(ke(Me, { color: "#666666" })) : r.push(
    g.ui.scroll(
      g.ui.row(
        {
          gap: A.columnMargin,
          padding: 0,
          shrink: 0,
          cross: "start"
        },
        e.columns.map((n) => _t(e, n))
      ),
      "horizontal"
    )
  ), g.ui.column(
    {
      gap: 4,
      padding: A.boardPadding,
      ...e.boardMaxWidth === void 0 ? {} : { width: e.boardMaxWidth }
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
function xt(e, t, r, n, i) {
  const o = He(t.uuid, r.uuid), s = n.activeCardUuid === r.uuid, c = g.ui.column(
    {
      padding: w.cardPaddingY,
      width: w.columnWidth - 2 * w.contentPaddingX,
      background: s ? w.cardHoverBackground : w.cardBackground,
      cornerRadius: w.cardRadius,
      shadow: !0
    },
    [ze(r.runs)]
  );
  return g.ui.dropTarget({
    key: o.key,
    group: e.occurrenceId,
    child: g.ui.dragSource({
      key: o.key,
      group: e.occurrenceId,
      activationDelayMs: w.activationDelayMs,
      activationTolerancePx: w.activationTolerancePx,
      child: c,
      onDragStart: i.onDragStart,
      onDragOver: i.onDragOver,
      onDrop: i.onDrop,
      onDragCancel: i.onDragCancel
    })
  });
}
function At(e, t, r, n) {
  const i = [], o = r.dropTarget?.columnUuid === t.uuid ? r.dropTarget : void 0, s = () => g.ui.column(
    {
      height: 6,
      width: w.columnWidth - 2 * w.contentPaddingX,
      shrink: 0,
      background: "#579dff",
      cornerRadius: 3
    },
    []
  );
  o?.placement === "first" && i.push(s());
  for (const u of t.cards)
    o?.anchorUuid === u.uuid && o.placement === "before" && i.push(s()), i.push(xt(e, t, u, r, n)), o?.anchorUuid === u.uuid && o.placement === "after" && i.push(s());
  i.length === 0 && i.push(g.ui.spacer(24));
  const c = He(t.uuid);
  return g.ui.dropTarget({
    key: c.key,
    group: e.occurrenceId,
    child: g.ui.column(
      {
        gap: 0,
        padding: w.columnPadding,
        width: w.columnWidth + 2 * w.columnPadding,
        shrink: 0,
        background: w.columnBackground,
        cornerRadius: w.columnRadius
      },
      [
        ke(t.title, {
          size: w.titleSize,
          weight: w.titleWeight,
          color: w.titleColor
        }),
        g.ui.spacer(w.titlePaddingY),
        g.ui.column({ gap: w.cardMarginBottom, padding: 0 }, i),
        g.ui.spacer(w.contentPaddingBottom)
      ]
    )
  });
}
function qt(e, t, r) {
  return g.ui.scroll(
    g.ui.row(
      { gap: w.boardGap, padding: 0, cross: "start", shrink: 0 },
      e.columns.map((n) => At(e, n, t, r))
    ),
    "horizontal"
  );
}
const Ct = [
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
function Pt(e) {
  let t = e;
  for (const r of Ct) {
    const n = new RegExp(`(^|[^\\p{L}\\p{N}_])${Fe(r)}(?=$|[^\\p{L}\\p{N}_])`, "u");
    t = t.replace(n, "$1");
  }
  return t;
}
function Ut(e) {
  let t = Pt(e);
  const r = t.indexOf(":LOGBOOK:");
  return r >= 0 && (t = t.substring(0, r)), (t.includes("SCHEDULED:") || t.includes("DEADLINE:")) && (t = t.replace(/(SCHEDULED|DEADLINE): <\d{4}-\d{2}-\d{2} [A-Za-z]{3} \d{2}:\d{2}>/g, "")), t;
}
const Ot = "[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}";
function O(e, t, r, n, i, o) {
  r.lastIndex = 0;
  for (let s = r.exec(t); s; s = r.exec(t)) {
    if (s[0].length === 0) {
      r.lastIndex += 1;
      continue;
    }
    const c = o?.(s) ?? { start: s.index, end: s.index + s[0].length };
    !c || c.end <= c.start || e.push({
      start: c.start,
      end: c.end,
      kind: n,
      priority: i,
      raw: t.slice(c.start, c.end),
      groups: s.slice(1)
    });
  }
}
function jt(e) {
  let t = e[0];
  if (t = t.replace(/[.,;:!?]+$/g, ""), !!t)
    return { start: e.index, end: e.index + t.length };
}
function St(e) {
  const t = [];
  O(
    t,
    e,
    /!\[([^\]\n]*)\]\((\.\.\/assets\/[^)\s]+)\)(\{[^}\n]*\})?/g,
    "image",
    0
  ), O(t, e, new RegExp(`\\(\\((${Ot})\\)\\)`, "g"), "block-ref", 1), O(t, e, /#(?:\[\[(\w+(?:[ \t]+\w+)*)\]\]|(\w+))/g, "tag", 2), O(t, e, /\[\[([^\]\n]+)\]\]/g, "page", 3), O(t, e, /\[([^\]\n]+)\]\((https:\/\/[^\s)]+)\)/gi, "markdown-link", 4), O(t, e, /https:\/\/[^\s<>"']+/gi, "url", 5, jt), O(t, e, /\*\*([^\n]+?)\*\*/g, "bold", 6), O(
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
function Se(e, t) {
  if (!t) return;
  const r = Fe(e), n = new RegExp(`${r}(.*?)(\\d+)`).exec(t);
  if (!n) return;
  const i = Number(n[2]);
  return Number.isFinite(i) && i > 0 ? i : void 0;
}
function Et(e) {
  if (!e || !e.startsWith("../assets/")) return;
  const t = e.slice(10);
  if (!(!t || t.includes("\\") || t.split("/").some((r) => r === "..")))
    return t;
}
function ue(e, t = !1, r = !1) {
  if (!e) return [];
  const n = { kind: "text", text: e };
  return t && (n.bold = !0), r && (n.italic = !0), [n];
}
async function Bt(e) {
  try {
    const t = await me(e);
    if (!t) return null;
    const r = String(t.content ?? t.title ?? ""), n = r.indexOf("id:: ");
    return n >= 0 ? r.substring(0, n) : "";
  } catch {
    return null;
  }
}
async function Rt(e) {
  if (!e) return [];
  const t = Ut(e), r = St(t), n = /* @__PURE__ */ new Map(), i = r.filter((u) => u.kind === "block-ref").map((u) => u.groups[0]);
  await Promise.all(
    [...new Set(i)].map(async (u) => {
      n.set(u, await Bt(u));
    })
  );
  const o = [];
  let s = 0;
  const c = (u) => {
    o.push(...ue(u));
  };
  for (const u of r)
    if (c(t.slice(s, u.start)), s = u.end, u.kind === "bold")
      o.push(...ue(u.groups[0] ?? "", !0));
    else if (u.kind === "italic")
      o.push(...ue(u.groups[1] ?? "", !1, !0));
    else if (u.kind === "page") {
      const d = u.groups[0] ?? "";
      o.push({ kind: "link", text: d, target: { kind: "page", name: d } });
    } else if (u.kind === "tag") {
      const d = u.groups[0] ?? u.groups[1] ?? "", f = d !== "A" && d !== "B" && d !== "C";
      o.push({ kind: "link", text: d, target: { kind: "page", name: d }, badge: f });
    } else if (u.kind === "markdown-link") {
      const d = u.groups[0] ?? "", f = u.groups[1] ?? "";
      o.push({ kind: "link", text: d, target: { kind: "external", url: f } });
    } else if (u.kind === "url") {
      const d = u.raw;
      o.push({ kind: "link", text: d, target: { kind: "external", url: d } });
    } else if (u.kind === "image") {
      const d = Et(u.groups[1]);
      if (!d) {
        c(u.raw);
        continue;
      }
      const f = u.groups[2], h = Se(":height", f), m = Se(":width", f), v = {
        kind: "image",
        url: `asset:${d}`,
        alt: u.groups[0] ?? ""
      };
      m !== void 0 && (v.width = m), h !== void 0 && (v.height = h), o.push(v);
    } else if (u.kind === "block-ref") {
      const d = u.groups[0] ?? "", f = n.get(d);
      f == null ? c(u.raw) : o.push({ kind: "link", text: f, target: { kind: "block", uuid: d } });
    }
  return c(t.slice(s)), o;
}
function P(e) {
  const t = e;
  return String(t.content ?? t.title ?? t.fullTitle ?? t.originalName ?? "");
}
function Dt(e) {
  return !!e && typeof e == "object" && !Array.isArray(e) && typeof e.uuid == "string";
}
function M(e) {
  if (!e || !Object.prototype.hasOwnProperty.call(e, "children")) return;
  const t = e.children;
  if (Array.isArray(t))
    return t.filter(Dt);
}
function C(e) {
  if (typeof e == "string" && e.trim()) return e.trim();
  if (Array.isArray(e)) {
    for (const t of e) {
      const r = C(t);
      if (r) return r;
    }
    return;
  }
  if (e && typeof e == "object") {
    const t = e;
    return C(t.ident) ?? C(t.name) ?? C(t.title) ?? C(t.label) ?? C(t.value);
  }
}
const Tt = /* @__PURE__ */ new Set(["TODO", "NOW", "WAIT", "DOING", "LATER", "WAITING", "IN-PROGRESS", "CANCELLED", "CANCELED", "DONE"]);
function te(e) {
  const t = e;
  let r = C(t.marker) ?? C(t.status);
  if (!r && t.properties && typeof t.properties == "object")
    for (const [s, c] of Object.entries(t.properties)) {
      const u = s.toLowerCase();
      if ((u === "status" || u.endsWith("/status") || u.endsWith(".status")) && (r = C(c), r))
        break;
    }
  if (!r) return;
  let n = r.trim();
  n.startsWith(":") && (n = n.slice(1));
  const i = Math.max(n.lastIndexOf("/"), n.lastIndexOf("."));
  i >= 0 && i + 1 < n.length && (n = n.slice(i + 1));
  const o = n.replace(/[\s_]+/g, "-").toUpperCase();
  return Tt.has(o) ? o : n;
}
function $t(e) {
  const t = e;
  if ("priority" in t) return t.priority;
  if (t.properties && typeof t.properties == "object")
    for (const [r, n] of Object.entries(t.properties)) {
      const i = r.toLowerCase();
      if (i === "priority" || i.endsWith("/priority") || i.endsWith(".priority")) return n;
    }
}
function Nt(e) {
  if (typeof e == "number") return Number.isFinite(e) ? e : NaN;
  if (typeof e == "string" && e.trim() !== "") return Number(e);
  if (e && typeof e == "object") {
    const t = e;
    if (typeof t.sortKey == "number") return t.sortKey;
    if (typeof t.value == "number") return t.value;
  }
  return NaN;
}
async function Y(e, t, r) {
  return { key: r, uuid: t, rawContent: e, runs: await Rt(e) };
}
async function Mt(e) {
  const t = [];
  for (const r of e) {
    const n = {
      key: r.uuid,
      uuid: r.uuid,
      title: P(r),
      cards: []
    }, i = M(r);
    if (i) {
      for (let o = 0; o < i.length; o++) {
        const s = i[o];
        n.cards.push(await Y(P(s), s.uuid, `${n.uuid}:${o}:${s.uuid}`));
      }
      t.push(n);
    }
  }
  return t;
}
const Wt = /\{\{query (.*?)\}\}/;
function Ge(e) {
  return Wt.exec(e)?.[1];
}
async function zt(e, t) {
  const r = [];
  for (const n of e) {
    const i = {
      key: n.uuid,
      uuid: n.uuid,
      title: P(n),
      cards: []
    }, o = M(n);
    if (o) {
      for (let s = 0; s < o.length; s++) {
        const c = o[s], u = Ge(P(c));
        if (!u) return r;
        const d = await We(u, t);
        if (!d) return r;
        for (let f = 0; f < d.length; f++) {
          const h = d[f], m = String(h.uuid ?? `anonymous-${s}-${f}`), v = String(h.content ?? h.originalName ?? h.title ?? "");
          i.cards.push(await Y(v, m, `${n.uuid}:${s}:${f}:${m}`));
        }
      }
      r.push(i);
    }
  }
  return r;
}
async function Ee(e, t, r) {
  const n = [
    { key: "kanban-lane-1", uuid: e, title: e, cards: [] },
    { key: "kanban-lane-2", uuid: t, title: t, cards: [] },
    { key: "kanban-lane-done", uuid: "DONE", title: "DONE", cards: [] }
  ];
  for (let i = 0; i < r.length; i++) {
    const o = r[i], s = te(o), c = s === e ? n[0] : s === t ? n[1] : n[2];
    c.cards.push(await Y(P(o), o.uuid, `${c.key}:${i}:${o.uuid}`));
  }
  return n;
}
const R = {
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
function Ht(e) {
  return [...e].sort((t, r) => {
    const n = t !== void 0 ? R[t] ?? R.default : R.default, i = r !== void 0 ? R[r] ?? R.default : R.default, o = n - i;
    return o || (t > r ? 1 : 0) || (t < r ? -1 : 0);
  });
}
async function Lt(e, t) {
  const r = Ge(e);
  if (!r) return [];
  const n = await We(r, t);
  if (!n) return [];
  const i = /* @__PURE__ */ new Set(), o = [];
  for (const d of n) {
    const f = te(d);
    i.has(f) || (i.add(f), o.push(f));
  }
  const s = Ht(o), c = /* @__PURE__ */ new Map();
  for (const d of s) {
    const f = d ?? "";
    c.set(d, { key: `query-marker:${f}`, uuid: f, title: f, cards: [] });
  }
  const u = n.map((d, f) => ({ row: d, index: f, priority: Nt($t(d)) })).sort((d, f) => {
    const h = d.priority, m = f.priority;
    return Number.isNaN(h) || Number.isNaN(m) ? 0 : h - m;
  });
  for (const { row: d, index: f } of u) {
    const h = te(d), m = c.get(h);
    if (!m) continue;
    const v = String(d.uuid ?? `anonymous-${f}`);
    m.cards.push(await Y(String(d.content ?? d.title ?? d.originalName ?? ""), v, `${m.key}:${f}:${v}`));
  }
  return [...c.values()];
}
async function Ft(e) {
  const t = [];
  for (const r of e) {
    const n = {
      key: r.uuid,
      uuid: r.uuid,
      title: P(r),
      cards: []
    };
    for (const [i, o] of (M(r) ?? []).entries())
      n.cards.push(await Y(P(o), o.uuid, `${r.uuid}:${i}:${o.uuid}`));
    t.push(n);
  }
  return t;
}
function _(e) {
  return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function Gt(e) {
  return e.target.kind === "external" ? e.target.url : e.target.kind === "block" ? `logseq://block/${encodeURIComponent(e.target.uuid)}` : `logseq://page/${encodeURIComponent(e.target.name)}`;
}
function Kt(e) {
  if (e.kind === "text") {
    let o = _(e.text);
    return e.italic && (o = `<i>${o}</i>`), e.bold && (o = `<b>${o}</b>`), o;
  }
  if (e.kind === "image") {
    const o = `${e.height ? ` height="${e.height}"` : ""}${e.width ? ` width="${e.width}"` : ""}`;
    return `<img src="${_(e.url)}" alt="${_(e.alt)}"${o} />`;
  }
  const t = _(e.text), r = _(Gt(e)), n = e.target.kind === "external" ? ' class="external-link" target="_blank"' : "", i = `<a href="${r}"${e.badge ? ' class="kanban-tag"' : n}>${t}</a>`;
  return e.badge ? `<div>${i}</div>` : i;
}
function Ke(e) {
  return e.map(Kt).join("");
}
const Yt = `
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
function Zt(e) {
  if (e.columns.length === 0) return `<div class="wrapper">${_(Me)}</div>`;
  const t = e.boardMaxWidth ? ` style="max-width:${e.boardMaxWidth}px"` : "", r = e.columns.map((i) => {
    const o = i.cards.map((s) => `<div class="react-kanban-card" data-block-uuid="${_(s.uuid)}" style="min-width:${e.cardWidth}px;max-width:${e.cardWidth}px"><div class="react-kanban-card__description">${Ke(s.runs)}</div></div>`).join("");
    return `<div class="react-kanban-column" data-column-uuid="${_(i.uuid)}"><div class="react-kanban-column-header">${_(i.title)}</div><div class="react-kanban-column-body">${o}</div></div>`;
  }).join(""), n = e.showRefresh ? '<button class="query-btn" type="button">Re-render Query Data</button>' : "";
  return `<div class="wrapper kanban-standard-wrapper"${t}><div class="react-kanban-board">${r}</div>${n}</div>`;
}
function Qt(e) {
  const t = e.columns.map((r) => {
    const n = r.cards.map((i) => `<div class="task" data-block-uuid="${_(i.uuid)}">${Ke(i.runs)}</div>`).join("");
    return `<div class="column" data-column-id="${_(r.uuid)}"><h2>${_(r.title)}</h2><div class="column-content">${n}</div></div>`;
  }).join("");
  return `<div class="app"><div class="kanban-board" id="kanbandnd_${_(e.sourceBlockUuid)}_${_(e.occurrenceId)}">${t}</div></div>`;
}
function Vt(e) {
  const t = e.mode === "dnd" ? Qt(e) : Zt(e);
  return `<html><head><meta charset="utf-8" /><style>${Yt}</style></head><body>${t}</body></html>`.replace(/\s+/g, " ").trim();
}
function Xt(e) {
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
function Be(e) {
  if (!e) return;
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
const W = /* @__PURE__ */ new Map();
function E(e) {
  return typeof e == "string" ? e : "";
}
function Re(e) {
  return typeof e == "number" && Number.isFinite(e) ? e : -1;
}
function Ye(e, t, r) {
  let n = W.get(e);
  return n ? (n.sourceBlockUuid = t, n.mode = r, n.activeCardUuid = void 0, n.dropTarget = void 0) : (n = { slot: e, sourceBlockUuid: t, mode: r, revision: 0 }, W.set(e, n)), n;
}
async function N(e, t) {
  try {
    await g.UI.setTree(e.slot, t), e.lastTree = t;
  } catch (r) {
    throw r instanceof Error && /stale|invalid|unsupported/i.test(r.message) && W.delete(e.slot), r;
  }
}
async function re(e, t) {
  const r = Ye(e, t, "standard"), n = async () => {
    r.revision += 1;
    const U = {
      occurrenceId: e,
      sourceBlockUuid: t,
      mode: "data",
      revision: r.revision,
      columns: [],
      cardWidth: 250,
      showRefresh: !1
    };
    r.lastModel = U, await N(r, je(U, async () => {
      await re(e, t);
    }));
  }, i = await me(t, !0);
  if (!i) return;
  const o = M(i);
  if (!o || o.length === 0) {
    await n();
    return;
  }
  const s = o[0];
  if (!s) {
    await n();
    return;
  }
  const c = M(s);
  if (!c || c.length === 0) {
    await n();
    return;
  }
  const u = Xt(P(s)), d = u.data_type ?? "";
  let f, h = "data";
  if (d === "tasks") {
    h = "tasks";
    const U = c.map((Qe) => te(Qe));
    U.includes("TODO") || U.includes("DOING") ? f = await Ee("TODO", "DOING", c) : f = await Ee("NOW", "LATER", c);
  } else if (d === "query-tasks") {
    h = "query-tasks";
    const U = c[0] ? P(c[0]) : "";
    if (!U) return;
    f = await Lt(U, t);
  } else d === "query" ? (h = "query", f = await zt(c, t)) : f = await Mt(c);
  r.revision += 1;
  const m = Be(u.board_w), v = {
    occurrenceId: e,
    sourceBlockUuid: t,
    mode: h,
    revision: r.revision,
    columns: f,
    cardWidth: Be(u.card_w) ?? 250,
    ...m === void 0 ? {} : { boardMaxWidth: m },
    /* Preserve the visible query affordance, but bind it directly to this
       board. The release registered provideModel only in query-tasks, leaving
       query boards dependent on global state and writing a temporary blank
       block; both quirks are deliberately corrected. */
    showRefresh: h === "query" && f.length > 0
  };
  r.lastModel = v;
  const z = je(v, async () => {
    await re(e, t);
  });
  await N(r, z);
}
async function we(e, t) {
  const r = Ye(e, t, "dnd"), n = await me(t, !0);
  if (!n) return;
  const i = M(n);
  if (!i) return;
  const o = await Ft(i);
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
  r.lastModel = s, r.activeCardUuid = void 0, r.dropTarget = void 0, await N(r, X(r, s));
}
function Ze(e, t) {
  for (const r of e.columns) {
    const n = r.cards.findIndex((i) => i.uuid === t);
    if (n >= 0) return { columnUuid: r.uuid, index: n };
  }
}
function ye(e, t, r) {
  const n = e ?? {}, i = Le(E(n.key)), o = i?.kind === "card" ? i.uuid : "";
  return {
    occurrenceId: E(n.group),
    cardUuid: o,
    fromColumnUuid: o ? Ze(r, o)?.columnUuid : void 0,
    revision: r.revision
  };
}
function De(e, t, r) {
  const n = ye(e, t, r), i = e ?? {}, o = Le(E(i.targetKey)), s = Re(i.targetY), c = Re(i.targetHeight);
  if (!o) return { ...n, toColumnUuid: "", placement: "after" };
  if (o.kind === "card") {
    const h = Ze(r, o.uuid);
    if (!h) return { ...n, toColumnUuid: "", placement: "after" };
    const m = c > 0 && s >= 0 && s < c / 2;
    return {
      ...n,
      toColumnUuid: h.columnUuid,
      placement: m ? "before" : "after",
      anchorUuid: o.uuid
    };
  }
  const u = ne(r, o.uuid);
  if (!u) return { ...n, toColumnUuid: "", placement: "after" };
  const d = u.cards.filter((h) => h.uuid !== n.cardUuid);
  return d.length === 0 ? { ...n, toColumnUuid: u.uuid, placement: "first" } : c > 0 && s >= 0 && s < c / 2 ? { ...n, toColumnUuid: u.uuid, placement: "before", anchorUuid: d[0].uuid } : { ...n, toColumnUuid: u.uuid, placement: "after", anchorUuid: d[d.length - 1].uuid };
}
function V(e, t) {
  const r = e.lastModel;
  if (!(!r || r.mode !== "dnd") && !(!t.occurrenceId || t.occurrenceId !== e.slot) && !(t.revision !== r.revision || t.revision !== e.revision))
    return r;
}
function X(e, t) {
  return qt(
    t,
    { activeCardUuid: e.activeCardUuid, dropTarget: e.dropTarget },
    {
      onDragStart: async (r) => {
        const n = ye(r, e, t);
        V(e, n) && (e.activeCardUuid = n.cardUuid, e.dropTarget = void 0, await N(e, X(e, t)));
      },
      onDragOver: async (r) => {
        const n = De(r, e, t);
        !V(e, n) || !n.toColumnUuid || (e.dropTarget = {
          columnUuid: n.toColumnUuid,
          placement: n.placement,
          ...n.anchorUuid ? { anchorUuid: n.anchorUuid } : {}
        }, await N(e, X(e, t)));
      },
      onDragCancel: async (r) => {
        const n = ye(r, e, t);
        V(e, n) && (e.activeCardUuid = void 0, e.dropTarget = void 0, await N(e, X(e, t)));
      },
      onDrop: async (r) => {
        await er(e, t, De(r, e, t));
      }
    }
  );
}
function ne(e, t) {
  return e.columns.find((r) => r.uuid === t);
}
function ie(e, t, r) {
  return ne(e, t)?.cards.findIndex((n) => n.uuid === r) ?? -1;
}
function Jt(e, t) {
  if (t.fromColumnUuid !== t.toColumnUuid) return !1;
  const r = ie(e, t.fromColumnUuid, t.cardUuid);
  if (r < 0) return !0;
  if (t.placement === "first") return r === 0;
  const n = t.anchorUuid ? ie(e, t.toColumnUuid, t.anchorUuid) : -1;
  return n < 0 ? !0 : t.placement === "before" ? r === n - 1 : r === n + 1;
}
async function er(e, t, r) {
  if (e.activeCardUuid = void 0, e.dropTarget = void 0, !V(e, r) || !r.cardUuid || !r.fromColumnUuid || !r.toColumnUuid || !r.placement) return;
  const n = ne(t, r.fromColumnUuid), i = ne(t, r.toColumnUuid), o = ie(t, r.fromColumnUuid, r.cardUuid);
  if (!(!n || !i || o < 0) && r.anchorUuid !== r.cardUuid && !(r.anchorUuid && ie(t, r.toColumnUuid, r.anchorUuid) < 0) && !Jt(t, r))
    try {
      if (r.placement === "first")
        await g.Editor.moveBlock(r.cardUuid, r.toColumnUuid, { children: !0 });
      else if (r.placement === "before" && r.anchorUuid)
        await g.Editor.moveBlock(r.cardUuid, r.anchorUuid, { before: !0 });
      else if (r.placement === "after" && r.anchorUuid)
        await g.Editor.moveBlock(r.cardUuid, r.anchorUuid, { before: !1, children: !1 });
      else
        return;
    } catch (s) {
      console.error("Error moving block:", s instanceof Error ? s.message : String(s));
    } finally {
      await we(e.slot, e.sourceBlockUuid).catch(() => {
      });
    }
}
async function tr(e) {
  const t = E(e.slot), r = E(e.name), i = (Array.isArray(e.arguments) ? e.arguments.map(String) : [])[0] ?? "";
  if (!t || r && r !== "renderer" || !i) return;
  if (e.phase === "unmount" || e.unmounted === !0) {
    W.delete(t);
    return;
  }
  const o = E(e.blockUuid) || E(e.uuid);
  if (o)
    try {
      i.startsWith(":kanbandnd_") ? await we(t, o) : i.startsWith(":kanban_") && await re(t, o);
    } catch (s) {
      console.error("kanban render failed", s instanceof Error ? s.message : String(s));
    }
}
async function rr() {
  for (const e of [...W.values()])
    try {
      e.mode === "dnd" ? await we(e.slot, e.sourceBlockUuid) : await re(e.slot, e.sourceBlockUuid);
    } catch {
    }
}
function nr(e, t) {
  const r = [...W.values()].filter((n) => n.sourceBlockUuid === e && n.lastModel);
  return r.sort((n, i) => n.slot === t ? -1 : i.slot === t ? 1 : n.mode !== i.mode ? n.mode === "dnd" ? -1 : 1 : 0), r;
}
async function ir(e) {
  const t = e.blockUuid ?? e.uuid ?? "";
  if (!t) return;
  const r = nr(t, e.occurrenceId)[0];
  if (!r?.lastModel) return;
  const n = Vt(r.lastModel);
  await kt(n) && await wt();
}
g.ready(async () => {
  await g.Editor.onMacroRenderer(tr), await g.App.onGraphChanged(() => rr()), await g.Commands.registerEditorCommand({ key: "kanban", label: "Kanban" }, async () => {
    const t = await g.Editor.checkEditing();
    return t ? [{ kind: "insertText", text: `{{renderer :kanban_${t}}}` }] : [];
  }), await g.Commands.registerEditorCommand({ key: "kanban-dnd", label: "Kanban (DND)" }, async () => {
    const t = await g.Editor.checkEditing();
    return t ? [{ kind: "insertText", text: `{{renderer :kanbandnd_${t}}}` }] : [];
  }), await mt((t) => ir(t)) || console.warn("Copy Kanban HTML is unavailable until the host block-context contribution lands");
});
export {
  or as run
};
