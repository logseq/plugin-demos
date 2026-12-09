const Vt = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class ae extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const Qn = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function c(e) {
  throw new ae(e);
}
function K(e) {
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
    const u = K(a);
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
          const O = p[String(P)];
          return (!O || !("value" in O)) && c("Invalid_request"), s(O.value, u + 1);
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
function Ft(e) {
  if (e === void 0) return !1;
  const t = E(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && c("Invalid_request"), t.includeChildren === !0;
}
function Jn(e) {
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
function hn(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function ht(e) {
  const t = E(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && c("Invalid_request");
  for (const [n, i] of Object.entries(t))
    ["properties", "schema"].includes(n) && c("Unsupported"), n === "customUUID" ? (typeof i != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      i
    )) && c("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(n) || typeof i != "boolean") && c("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && c("Invalid_request"), t;
}
function Oe(e, t = !1) {
  const n = E(e);
  (!n || typeof n != "object" || Array.isArray(n)) && c("Invalid_request");
  const i = Object.entries(n);
  i.length > 32 && c("Resource_limit");
  for (const [r, s] of i)
    Ze(r), s === null ? t || c("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && c("Unsupported");
  return Object.fromEntries(i);
}
function ei(e) {
  const t = E(e);
  (!t || typeof t != "object" || Array.isArray(t)) && c("Invalid_request");
  for (const [n, i] of Object.entries(t))
    (n === "uuid" || n === "customUUID") && c("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof i != "boolean") && c("Invalid_request"), n === "keepUUID" && i && c("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function ti(e) {
  const t = E(e);
  let n = 0, i = 0;
  const r = (s) => {
    ++n > 32 && c("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && c("Invalid_request");
    for (const u of Object.keys(s))
      (u === "uuid" || u === "customUUID") && c("Unsupported"), ["content", "properties", "children"].includes(u) || c("Invalid_request");
    typeof s.content != "string" && c("Invalid_request");
    const a = Oe(
      "properties" in s ? s.properties : {}
    );
    return i += Object.keys(a).length, i > 32 && c("Resource_limit"), "children" in s && !Array.isArray(s.children) && c("Invalid_request"), {
      content: ue(s.content),
      properties: a,
      children: Array.isArray(s.children) ? s.children.map(r) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(r);
}
function Gt(e) {
  const t = E(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "properties")) && c("Invalid_request"), Oe("properties" in t ? t.properties : {});
}
function Ze(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && c("Invalid_request"), K(e) > 64 && c("Resource_limit"), e;
}
function ue(e) {
  return typeof e != "string" && c("Invalid_request"), E(e);
}
function ni(e, t, n = !1) {
  if (e === void 0) return;
  const i = E(e);
  (!i || typeof i != "object" || Array.isArray(i)) && c("Invalid_request");
  for (const [r, s] of Object.entries(i))
    t.includes(r) || c("Invalid_request"), n && typeof s != "boolean" && c("Invalid_request"), (!n || s !== !1) && c("Unsupported");
}
function ii(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || c("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > Vt.length || t.some((n) => !Vt.includes(n)) || new Set(t).size !== t.length) && c("Invalid_request"), ee({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let je = null, Qe = null, yt = !1, ge = !1;
const Ie = /* @__PURE__ */ new Set(), mt = [], Je = [];
let vt = 0;
function It(e) {
  return Ie.add(e), Promise.prototype.then.call(
    e,
    () => Ie.delete(e),
    () => Ie.delete(e)
  ), e;
}
class ri extends Promise {
  then(t, n) {
    return It(super.then(t, n));
  }
}
function m(e) {
  if (!je) return Promise.reject(new ae("Invalid_request"));
  const t = e(je).catch((n) => {
    throw typeof n == "string" && Qn.has(n) ? new ae(n) : n;
  });
  return It(t);
}
function si(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new ae("Unsupported")) : yt ? e === void 0 ? Promise.resolve() : Promise.reject(new ae("Unsupported")) : new ri(
    (t, n) => mt.push({ callback: e, resolve: t, reject: n })
  );
}
function we(e, t) {
  const n = t.map((i) => {
    if (i instanceof Error) {
      const r = Object.getOwnPropertyDescriptor(i, "message");
      return r ? ((!("value" in r) || typeof r.value != "string") && c("Invalid_request"), r.value) : "Error";
    }
    return typeof i == "string" ? i : JSON.stringify(E(i));
  }).join(" ");
  vt += K(n), (vt > 8192 || Je.length >= 32) && c("Resource_limit"), Je.push({ level: e, text: n });
}
function Kt(e, ...t) {
  (typeof e != "string" || !e.length) && c("Invalid_request");
  const n = E({ query: e, inputs: t });
  return m(
    (i) => i.datascriptQuery(n.query, n.inputs)
  );
}
function oi(e) {
  const t = E(e);
  return (!t || typeof t.text != "string" || !t.text.length) && c("Invalid_request"), m((n) => n.querySimple(t));
}
const fn = /* @__PURE__ */ new Map(), Yt = /* @__PURE__ */ new Map();
function ai(e) {
  return m(
    (t) => t.allocateCallback(
      (n, i) => Be(n, async () => (await e(i ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && c("Invalid_request"), t.slot));
}
function li(e, t, n) {
  n.set(e, t);
  let i = Yt.get(e);
  return i || (i = ai((r) => {
    const s = fn.get(e);
    if (s) return s(r);
  }), Yt.set(e, i)), i;
}
function St(e) {
  for (const [t, n] of e) fn.set(t, n);
}
async function Se(e, t, n, i) {
  if (t > 64 && c("Resource_limit"), e !== null && typeof e == "object" && et.has(e))
    return await Se(e.value, t, n, i);
  if (typeof e == "function")
    return { slot: await li(n.join("/"), e, i) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return K(e) > 65536 && c("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || c("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && c("Resource_limit");
    const r = [];
    for (let s = 0; s < e.length; s++)
      r.push(await Se(e[s], t + 1, [...n, String(s)], i));
    return r;
  }
  if (typeof e == "object") {
    const r = Object.getPrototypeOf(e);
    r !== Object.prototype && r !== null && c("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e))
      K(a) > 128 && c("Resource_limit"), s[a] = await Se(
        e[a],
        t + 1,
        [...n, a],
        i
      );
    return s;
  }
  c("Invalid_request");
}
const bt = /* @__PURE__ */ new Map();
let ft = !1;
function ci() {
  if (ft || bt.size === 0) return;
  ft = !0;
  const e = Promise.resolve().then(async () => {
    ft = !1;
    for (const [t, n] of bt)
      try {
        const i = /* @__PURE__ */ new Map(), r = await Se(await n(), 0, [t], i);
        await m((s) => s.setUiTree(t, r)), St(i);
      } catch (i) {
        if (i instanceof ae && i.code === "Invalid_request")
          return;
        we("error", [
          i instanceof Error ? i : String(i)
        ]);
      }
  });
  It(e);
}
const et = /* @__PURE__ */ new WeakSet();
function ui(e) {
  let t = e;
  const n = {
    get value() {
      return t;
    },
    set value(i) {
      Object.is(i, t) || (t = i, ci());
    }
  };
  return et.add(n), n;
}
function dt(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && c("Invalid_request"), K(e) > 64 && c("Resource_limit"), e;
}
function j(e, t, n) {
  for (const i of Object.keys(e))
    t.includes(i) || c("Invalid_request");
  typeof n != "string" && c("Invalid_request");
}
function C(e, t) {
  return Object.freeze({ type: e, ...t });
}
const v = ee({
  text(e) {
    return typeof e == "string" ? C("text", { content: e }) : (j(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"], "text"), C("text", e));
  },
  button(e) {
    return j(e, ["label", "onPress", "variant", "icon", "children"], "button"), typeof e.onPress != "function" && c("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && c("Invalid_request"), C("button", e);
  },
  input(e) {
    return j(e, ["value", "placeholder", "onChange", "onSubmit"], "input"), typeof e.onChange != "function" && c("Invalid_request"), C("text-input", e);
  },
  checkbox(e) {
    return j(e, ["checked", "label", "onToggle"], "checkbox"), typeof e.onToggle != "function" && c("Invalid_request"), C("checkbox", e);
  },
  link(e) {
    return j(e, ["label", "url"], "link"), C("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? C("column", { children: e }) : (j(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"], "column"), C("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? C("row", { children: e }) : (j(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"], "row"), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !et.has(e.flexWrap) && c("Invalid_request"), C("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return C("grid", { columns: 1, children: e });
    j(e, ["columns", "gap", "padding", "children"], "grid");
    const n = e.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && et.has(n)) && c("Invalid_request"), C("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return j(e, ["diameter", "fill", "stroke", "strokeWidth"], "circle"), C("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return j(e, ["value", "label", "onChange"], "slider"), typeof e.onChange != "function" && c("Invalid_request"), C("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? C("overlay", { children: e }) : (j(e, ["alignment", "children"], "overlay"), C("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return j(e, ["alignment", "child"], "align"), C("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return j(e, ["child", "opacity", "onHover"], "hoverable"), typeof e.onHover != "function" && c("Invalid_request"), C("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && c("Invalid_request"), C("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
  },
  divider() {
    return C("divider", {});
  },
  spacer(e) {
    return C("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return C("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? C("canvas", { children: e }) : (j(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"], "canvas"), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || e.cursor !== void 0 && e.cursor !== "pencil") && c("Invalid_request"), C("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return j(e, ["key", "x", "y", "measure", "child"], "positioned"), e.measure !== void 0 && typeof e.measure != "boolean" && c("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return j(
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
    return j(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"], "image"), C("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return j(e, ["kind", "url", "width", "height"], "media"), e.kind !== "audio" && e.kind !== "video" && c("Invalid_request"), C("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return j(e, ["tex", "display", "color", "fontSize"], "math"), C("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? C("rich-text", { runs: e }) : (j(e, ["runs"], "rich-text"), C("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return j(e, ["key", "group", "child"], "drop-target"), C("drop-target", e);
  },
  dragSource(e) {
    j(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"],
      "drag-source"
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && c("Invalid_request");
    return C("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return j(e, ["uuid", "editable"], "block"), C("block", e);
  }
});
function Ye(e, t, n) {
  if (!ge) return Promise.reject(new ae("Unsupported"));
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
      (a, u) => Be(a, async () => (await n(u), []))
    )
  );
}
function Zt(e) {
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
const Qt = {
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, Jt = {
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function pe(e, t) {
  return typeof t != "function" && c("Invalid_request"), Qt[e].push(t), Jt[e] ? Promise.resolve() : m(
    (n) => n.subscribeEvent(
      e,
      (i, r) => Be(i, async () => {
        const s = E(r);
        for (const a of Qt[e]) await a(s);
        return [];
      })
    )
  ).then(() => {
    Jt[e] = !0;
  });
}
const hi = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], fi = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function di(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return e;
  const t = Object.create(Object.getPrototypeOf(e));
  for (const n of Reflect.ownKeys(e)) {
    const i = Object.getOwnPropertyDescriptor(e, n);
    i && (typeof n == "string" && (n === "method" || n === "headers" || n === "body") && "value" in i && i.value === void 0 || Object.defineProperty(t, n, i));
  }
  return t;
}
function en(e) {
  const t = E(di(e));
  (!t || typeof t != "object" || Array.isArray(t)) && c("Invalid_request");
  const n = t;
  for (const u of Object.keys(n))
    ["url", "method", "headers", "body"].includes(u) || c("Invalid_request");
  const i = typeof n.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(n.url)?.[1] : void 0;
  (typeof n.url != "string" || i === void 0 || i.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(i)) && c("Invalid_request"), K(n.url) > 2048 && c("Resource_limit");
  const r = n.method === void 0 ? "GET" : String(n.method).toUpperCase();
  hi.includes(r) || c("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (n.headers !== void 0) {
    (!n.headers || typeof n.headers != "object" || Array.isArray(n.headers)) && c("Invalid_request");
    const u = Object.entries(n.headers);
    u.length > 32 && c("Resource_limit");
    const f = /* @__PURE__ */ new Set();
    for (const [d, p] of u) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(d) || K(d) > 64 || typeof p != "string" || /[\u0000-\u001f\u007f]/.test(p)) && c("Invalid_request"), K(p) > 2048 && c("Resource_limit");
      const g = d.toLowerCase();
      (fi.has(g) || f.has(g)) && c("Invalid_request"), f.add(g), s[d] = p;
    }
  }
  n.body !== void 0 && (typeof n.body != "string" && c("Invalid_request"), K(n.body) > 24 * 1024 && c("Resource_limit"));
  const a = { url: n.url, method: r, headers: s };
  return typeof n.body == "string" && (a.body = n.body), E(a);
}
function pi(e) {
  const t = E(e);
  (!t || typeof t != "object" || Array.isArray(t)) && c("Invalid_request");
  const n = t;
  return (typeof n.status != "number" || !Number.isInteger(n.status) || !n.headers || typeof n.headers != "object" || Array.isArray(n.headers) || typeof n.body != "string") && c("Invalid_request"), ee({
    status: n.status,
    headers: hn(n.headers),
    body: n.body
  });
}
const Ne = /* @__PURE__ */ new Map();
let pt = null;
function _i(e) {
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
async function gi(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const n = Ne.get(t);
  if (!n) return;
  const i = e.type;
  i === "response" && n.onResponse ? await n.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: hn(
      e.headers || {}
    )
  }) : i === "chunk" && n.onChunk ? await n.onChunk(typeof e.chunk == "string" ? e.chunk : "") : i === "done" ? (Ne.delete(t), n.onDone && await n.onDone({ truncated: e.truncated === !0 })) : i === "error" && (Ne.delete(t), n.onError && await n.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function yi() {
  return pt || (pt = pe(
    "network",
    (e) => gi(e)
  )), pt;
}
async function tn(e, t, n) {
  typeof n != "function" && c("Invalid_request");
  const i = E(t), r = ["key", "title", "width", "height", "chrome"];
  (!i || typeof i != "object" || Array.isArray(i) || Object.keys(i).some((d) => !r.includes(d)) || typeof i.key != "string" || typeof i.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(i.key) || !i.title.length || i.width !== void 0 && (typeof i.width != "number" || i.width <= 0 || i.width > 1) || i.height !== void 0 && (typeof i.height != "number" || i.height <= 0 || i.height > 1) || i.chrome !== void 0 && i.chrome !== "framed" && i.chrome !== "frameless") && c("Invalid_request"), (K(i.key) > 64 || K(i.title) > 128) && c("Resource_limit");
  const s = i.key, a = { key: s, title: i.title, kind: e };
  typeof i.width == "number" && (a.width = i.width), typeof i.height == "number" && (a.height = i.height), typeof i.chrome == "string" && (a.chrome = i.chrome), await m((d) => d.registerSurface(a)), bt.set(s, n);
  const u = /* @__PURE__ */ new Map(), f = await Se(await n(), 0, [s], u);
  await m((d) => d.setUiTree(s, f)), St(u);
}
const x = ee({
  ready: si,
  get baseInfo() {
    return Qe || c("Invalid_request"), Qe;
  },
  Editor: ee({
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return pe("macro-render", e);
    },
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
      const i = M(e), r = ti(t), s = ei(n);
      return m((a) => a.insertBatchBlock(i, r, s));
    },
    prependBlockInPage(e, t, n = {}) {
      const i = M(e), r = ue(t), s = Gt(n);
      return m(
        (a) => a.insertPageBlock(i, r, "prepend", s)
      );
    },
    appendBlockInPage(e, t, n = {}) {
      const i = M(e), r = ue(t), s = Gt(n);
      return m(
        (a) => a.insertPageBlock(i, r, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const n = M(e), i = Oe(t, !0);
      return m((r) => r.patchBlockProperties(n, i)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const n = M(e), i = Oe(t);
      return m((r) => r.patchBlockProperties(n, i)).then(
        () => {
        }
      );
    },
    createBlock(e, t, n = {}) {
      const i = M(e), r = ue(t), s = E(n);
      (!s || typeof s != "object" || Array.isArray(s)) && c("Invalid_request");
      const { properties: a = {}, ...u } = s, f = Oe(a), d = ht(u);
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
      const n = M(e), i = Jn(t);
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
      const i = ue(e), r = E(n);
      if (i.trim() || c("Invalid_request"), t !== void 0) {
        const s = E(t);
        (!s || typeof s != "object" || Array.isArray(s)) && c("Invalid_request"), Object.keys(s).length && c("Unsupported");
      }
      (!r || typeof r != "object" || Array.isArray(r)) && c("Invalid_request");
      for (const [s, a] of Object.entries(r))
        s === "customUUID" ? (typeof a != "string" && c("Invalid_request"), ht({ customUUID: a })) : s === "redirect" ? a !== !1 && c("Unsupported") : ["journal", "class", "schema"].includes(s) ? c("Unsupported") : c("Invalid_request");
      return m((s) => s.createPage(i, r));
    },
    renamePage(e, t) {
      const n = M(e), i = ue(t);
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
      const n = Ft(t), i = M(e);
      return m(
        (r) => n ? r.getBlockTree(i) : r.getBlock(i)
      );
    },
    getPage(e, t) {
      Ft(t) && c("Unsupported");
      const n = M(e);
      return m((i) => i.getPage(n));
    },
    getBlockProperties(e) {
      const t = M(e);
      return m((n) => n.getBlockProperties(t));
    },
    insertBlock(e, t, n) {
      const i = M(e), r = ue(t), s = ht(n);
      return m((a) => a.insertBlock(i, r, s));
    },
    updateBlock(e, t, n = {}) {
      const i = M(e), r = ue(t), s = E(n);
      (!s || typeof s != "object" || Array.isArray(s)) && c("Invalid_request");
      for (const u of Object.keys(s))
        u === "schema" && c("Unsupported"), u !== "properties" && c("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && c("Invalid_request"), Object.keys(a).length > 32 && c("Resource_limit");
      for (const [u, f] of Object.entries(a))
        Ze(u), f !== null && !["string", "number", "boolean"].includes(typeof f) && c("Unsupported");
      return m(
        (u) => u.updateBlock(
          i,
          r,
          a
        )
      );
    },
    upsertBlockProperty(e, t, n, i) {
      const r = M(e), s = Ze(t), a = E(n);
      return a === null && c("Invalid_request"), typeof a != "string" && typeof a != "number" && typeof a != "boolean" && c("Unsupported"), ni(i, ["reset", "entityId"], !0), m((u) => u.upsertBlockProperty(r, s, a));
    },
    removeBlockProperty(e, t) {
      const n = M(e), i = Ze(t);
      return m((r) => r.removeBlockProperty(n, i));
    },
    getPageLinkedReferences(e) {
      const t = M(e);
      return m((n) => n.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return Ye("block-context-menu", e, t);
    }
  }),
  DB: ee({
    q: Kt,
    datascriptQuery: Kt,
    querySimple: oi
  }),
  state: ui,
  ui: v,
  useSettingsSchema(e) {
    if (!ge) return Promise.reject(new ae("Unsupported"));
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
      const t = en(e);
      return pi(await m((n) => n.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const n = en(e), i = _i(t);
      await yi();
      const r = E(await m((a) => a.networkFetchStream(n)));
      (!r || typeof r != "object" || Array.isArray(r) || typeof r.streamId != "number" || !Number.isInteger(
        r.streamId
      )) && c("Invalid_request");
      const s = r.streamId;
      return Ne.set(s, i), ee({
        streamId: s,
        async cancel() {
          Ne.delete(s), await m((a) => a.networkCancelStream(s));
        }
      });
    }
  }),
  UI: ee({
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(e) {
      typeof e != "string" && c("Invalid_request"), await m((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, n) {
      const i = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(i)) && c("Invalid_request");
      const r = await m((a) => a.showToast(e, i)), s = E(r);
      return typeof s.key == "string" ? s.key : "";
    },
    registerPanel(e) {
      if (!ge) return Promise.reject(new ae("Unsupported"));
      const t = E(e);
      (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 2 || typeof t.key != "string" || typeof t.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t.key) || !t.title.length) && c("Invalid_request"), (K(t.key) > 64 || K(t.title) > 128) && c("Resource_limit");
      const n = { key: t.key, title: t.title };
      return m((i) => i.registerSurface(n));
    },
    async setTree(e, t) {
      const n = dt(e), i = /* @__PURE__ */ new Map(), r = await Se(t, 0, [n], i);
      await m((s) => s.setUiTree(n, r)), St(i);
    },
    async panel(e, t) {
      return tn("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return tn("popup", e, t);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(e, t) {
      (typeof e != "string" || typeof t != "boolean") && c("Invalid_request"), await m((n) => n.setSurfaceVisible(e, t));
    },
    /* Anchor a popup surface to a viewport rect. Passing null clears the
       explicit anchor and restores the surface's normal toolbar/cover
       placement. The rect is input geometry, not a layout channel. */
    async setPopupAnchor(e, t) {
      if (typeof e != "string" && c("Invalid_request"), t !== null) {
        (!t || typeof t != "object" || Array.isArray(t)) && c("Invalid_request");
        for (const n of ["x", "y", "width", "height"])
          (typeof t[n] != "number" || !Number.isFinite(t[n])) && c("Invalid_request");
        (t.width < 0 || t.height < 0) && c("Invalid_request");
      }
      await m((n) => n.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const n = dt(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && c("Invalid_request"), await m((i) => i.exportSurfacePng(n, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const n = dt(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && c("Invalid_request"), await m((i) => i.exportSurfaceSvg(n, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return pe("key", e);
    }
  }),
  App: ee({
    navigate(e) {
      return m((t) => t.navigate(Zt(e)));
    },
    openInSidebar(e) {
      return m((t) => t.openInSidebar(Zt(e)));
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
      return Ye("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return Ye("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return Ye("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return pe("settings", e);
    },
    onThemeModeChanged(e) {
      return pe("theme", e);
    },
    onGraphChanged(e) {
      return pe("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return pe("link-hover", e);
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
      if (!ge) return Promise.reject(new ae("Unsupported"));
      typeof t != "function" && c("Invalid_request");
      const n = E(e);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((r) => {
        const s = r.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && c("Invalid_request"), (K(n.key) > 64 || K(n.label) > 128) && c("Resource_limit");
      const i = { key: n.key, label: n.label };
      return m(
        (r) => r.registerEditorCommand(
          i,
          (s) => Be(s, async () => {
            const a = await t();
            return E(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: x });
Object.defineProperty(globalThis, "console", {
  value: ee({
    log: (...e) => we("info", e),
    info: (...e) => we("info", e),
    warn: (...e) => we("warn", e),
    error: (...e) => we("error", e),
    debug: (...e) => we("debug", e)
  })
});
async function dn() {
  for (; ; ) {
    for (; Ie.size; ) await Promise.allSettled([...Ie]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), Ie.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function Be(e, t) {
  je && c("Invalid_request"), je = e;
  try {
    const n = await t();
    return await dn(), n;
  } finally {
    try {
      for (; Je.length; ) {
        const n = Je.shift();
        await m((i) => i.log(n.level, n.text));
      }
      vt = 0;
    } finally {
      je = null;
    }
  }
}
async function xr(e) {
  if (ge && c("Invalid_request"), yt) return [];
  ge = !0;
  try {
    return await Be(e, async () => {
      Qe = ii(await m((n) => n.getPluginInfo())), yt = !0;
      const t = [];
      for (const n of mt.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const i = n.callback?.(Qe);
            return n.resolve(), i;
          }).then(
            () => n.resolve(),
            (i) => {
              throw n.reject(i), i;
            }
          )
        );
      return await Promise.all(t), await dn(), [];
    });
  } catch (t) {
    for (const n of mt.splice(0))
      n.reject(t);
    throw t;
  } finally {
    ge = !1;
  }
}
function mi(e) {
  var t = 0, n = e.children, i = n && n.length;
  if (!i) t = 1;
  else for (; --i >= 0; ) t += n[i].value;
  e.value = t;
}
function vi() {
  return this.eachAfter(mi);
}
function bi(e) {
  var t = this, n, i = [t], r, s, a;
  do
    for (n = i.reverse(), i = []; t = n.pop(); )
      if (e(t), r = t.children, r) for (s = 0, a = r.length; s < a; ++s)
        i.push(r[s]);
  while (i.length);
  return this;
}
function xi(e) {
  for (var t = this, n = [t], i, r; t = n.pop(); )
    if (e(t), i = t.children, i) for (r = i.length - 1; r >= 0; --r)
      n.push(i[r]);
  return this;
}
function ki(e) {
  for (var t = this, n = [t], i = [], r, s, a; t = n.pop(); )
    if (i.push(t), r = t.children, r) for (s = 0, a = r.length; s < a; ++s)
      n.push(r[s]);
  for (; t = i.pop(); )
    e(t);
  return this;
}
function wi(e) {
  return this.eachAfter(function(t) {
    for (var n = +e(t.data) || 0, i = t.children, r = i && i.length; --r >= 0; ) n += i[r].value;
    t.value = n;
  });
}
function Ii(e) {
  return this.eachBefore(function(t) {
    t.children && t.children.sort(e);
  });
}
function Si(e) {
  for (var t = this, n = Ai(t, e), i = [t]; t !== n; )
    t = t.parent, i.push(t);
  for (var r = i.length; e !== n; )
    i.splice(r, 0, e), e = e.parent;
  return i;
}
function Ai(e, t) {
  if (e === t) return e;
  var n = e.ancestors(), i = t.ancestors(), r = null;
  for (e = n.pop(), t = i.pop(); e === t; )
    r = e, e = n.pop(), t = i.pop();
  return r;
}
function Ei() {
  for (var e = this, t = [e]; e = e.parent; )
    t.push(e);
  return t;
}
function Pi() {
  var e = [];
  return this.each(function(t) {
    e.push(t);
  }), e;
}
function qi() {
  var e = [];
  return this.eachBefore(function(t) {
    t.children || e.push(t);
  }), e;
}
function Ci() {
  var e = this, t = [];
  return e.each(function(n) {
    n !== e && t.push({ source: n.parent, target: n });
  }), t;
}
function At(e, t) {
  var n = new tt(e), i = +e.value && (n.value = e.value), r, s = [n], a, u, f, d;
  for (t == null && (t = Mi); r = s.pop(); )
    if (i && (r.value = +r.data.value), (u = t(r.data)) && (d = u.length))
      for (r.children = new Array(d), f = d - 1; f >= 0; --f)
        s.push(a = r.children[f] = new tt(u[f])), a.parent = r, a.depth = r.depth + 1;
  return n.eachBefore(Oi);
}
function $i() {
  return At(this).eachBefore(Ti);
}
function Mi(e) {
  return e.children;
}
function Ti(e) {
  e.data = e.data.data;
}
function Oi(e) {
  var t = 0;
  do
    e.height = t;
  while ((e = e.parent) && e.height < ++t);
}
function tt(e) {
  this.data = e, this.depth = this.height = 0, this.parent = null;
}
tt.prototype = At.prototype = {
  constructor: tt,
  count: vi,
  each: bi,
  eachAfter: ki,
  eachBefore: xi,
  sum: wi,
  sort: Ii,
  path: Si,
  ancestors: Ei,
  descendants: Pi,
  leaves: qi,
  links: Ci,
  copy: $i
};
const ji = "2.1.2", Ni = {
  version: ji
}, { version: Bi } = Ni, Ri = Object.freeze({
  children: (e) => e.children,
  nodeSize: (e) => e.data.size,
  spacing: 0
});
function _n(e) {
  const t = Object.assign({}, Ri, e);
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
    return class pn extends At.prototype.constructor {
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
          (p, g) => pn.maxExtents(p, g.extents),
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
        return gn(this), yn(this), this;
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
      const O = d(g) || [];
      return P.children = O.length === 0 ? null : O.map((X) => p(X, P)), P.children && Object.assign(P, P.children.reduce(
        (X, Y) => ({
          height: Math.max(X.height, Y.height + 1),
          length: X.length + Y.length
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
        const w = p + "  ", P = p + "    ", { x: O, y: X } = g, Y = f(g), N = g.children || [], L = N.length === 0 ? " " : `,${w}children: [${P}${N.map(d(P)).join(P)}${w}],${p}`;
        return `{ size: [${Y.join(", ")}],${w}x: ${O}, y: ${X}${L}},`;
      };
      return d(`
`)(u);
    }
  }), i;
}
_n.version = Bi;
const gn = (e, t = 0) => (e.y = t, (e.children || []).reduce((n, i) => {
  const [r, s] = n;
  gn(i, e.y + e.ySize);
  const a = (r === 0 ? i.lExt : i.rExt).bottom;
  r !== 0 && Ui(e, r, s);
  const u = Gi(a, r, s);
  return [r + 1, u];
}, [0, null]), zi(e), Fi(e), e), yn = (e, t, n) => {
  typeof t > "u" && (t = -e.relX - e.prelim, n = 0);
  const i = t + e.relX;
  return e.relX = i + e.prelim - n, e.prelim = 0, e.x = n + e.relX, (e.children || []).forEach((r) => yn(r, i, e.x)), e;
}, zi = (e) => {
  (e.children || []).reduce((t, n) => {
    const [i, r] = t, s = i + n.shift, a = r + s + n.change;
    return n.relX += a, [s, a];
  }, [0, 0]);
}, Ui = (e, t, n) => {
  const i = e.children[t - 1], r = e.children[t];
  let s = i, a = i.relX, u = r, f = r.relX, d = !0;
  for (; s && u; ) {
    s.bottom > n.lowY && (n = n.next);
    const p = a + s.prelim - (f + u.prelim) + s.xSize / 2 + u.xSize / 2 + s.spacing(u);
    (p > 0 || p < 0 && d) && (f += p, Di(r, p), Xi(e, t, n.index, p)), d = !1;
    const g = s.bottom, w = u.bottom;
    g <= w && (s = Li(s), s && (a += s.relX)), g >= w && (u = Hi(u), u && (f += u.relX));
  }
  !s && u ? Wi(e, t, u, f) : s && !u && Vi(e, t, s, a);
}, Di = (e, t) => {
  e.relX += t, e.lExtRelX += t, e.rExtRelX += t;
}, Xi = (e, t, n, i) => {
  const r = e.children[t], s = t - n;
  if (s > 1) {
    const a = i / s;
    e.children[n + 1].shift += a, r.shift -= a, r.change -= i - a;
  }
}, Hi = (e) => e.hasChildren ? e.firstChild : e.lThr, Li = (e) => e.hasChildren ? e.lastChild : e.rThr, Wi = (e, t, n, i) => {
  const r = e.firstChild, s = r.lExt, a = e.children[t];
  s.lThr = n;
  const u = i - n.relX - r.lExtRelX;
  s.relX += u, s.prelim -= u, r.lExt = a.lExt, r.lExtRelX = a.lExtRelX;
}, Vi = (e, t, n, i) => {
  const r = e.children[t], s = r.rExt, a = e.children[t - 1];
  s.rThr = n;
  const u = i - n.relX - r.rExtRelX;
  s.relX += u, s.prelim -= u, r.rExt = a.rExt, r.rExtRelX = a.rExtRelX;
}, Fi = (e) => {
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
}, Gi = (e, t, n) => {
  for (; n !== null && e >= n.lowY; )
    n = n.next;
  return {
    lowY: e,
    index: t,
    next: n
  };
}, Te = Math.PI, xt = 2 * Te, _e = 1e-6, Ki = xt - _e;
function mn(e) {
  this._ += e[0];
  for (let t = 1, n = e.length; t < n; ++t)
    this._ += arguments[t] + e[t];
}
function Yi(e) {
  let t = Math.floor(e);
  if (!(t >= 0)) throw new Error(`invalid digits: ${e}`);
  if (t > 15) return mn;
  const n = 10 ** t;
  return function(i) {
    this._ += i[0];
    for (let r = 1, s = i.length; r < s; ++r)
      this._ += Math.round(arguments[r] * n) / n + i[r];
  };
}
function vn(e, t, n, i) {
  return e === n && t === i;
}
function Zi(e) {
  const t = Math.floor(e);
  if (!(t <= 15)) return vn;
  const n = 10 ** t, i = function(r) {
    return Math.round(r * n);
  };
  return function(r, s, a, u) {
    return i(r) === i(a) && i(s) === i(u);
  };
}
class Qi {
  constructor(t) {
    this._x0 = this._y0 = // start of current subpath
    this._x1 = this._y1 = null, this._ = "", this._append = t == null ? mn : Yi(t), this._equal = t == null ? vn : Zi(t);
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
    else if (w > _e) if (!(Math.abs(g * f - d * p) > _e) || !s)
      this._append`L${this._x1 = t},${this._y1 = n}`;
    else {
      let P = i - a, O = r - u, X = f * f + d * d, Y = P * P + O * O, N = Math.sqrt(X), L = Math.sqrt(w), ye = s * Math.tan((Te - Math.acos((X + w - Y) / (2 * N * L))) / 2), te = ye / L, Ae = ye / N;
      Math.abs(te - 1) > _e && this._append`L${t + te * p},${n + te * g}`, this._append`A${s},${s},0,0,${+(g * P > p * O)},${this._x1 = t + Ae * f},${this._y1 = n + Ae * d}`;
    }
  }
  arc(t, n, i, r, s, a) {
    if (t = +t, n = +n, i = +i, a = !!a, i < 0) throw new Error(`negative radius: ${i}`);
    let u = i * Math.cos(r), f = i * Math.sin(r), d = t + u, p = n + f, g = 1 ^ a, w = a ? r - s : s - r;
    if (this._x1 === null ? this._append`M${d},${p}` : (Math.abs(this._x1 - d) > _e || Math.abs(this._y1 - p) > _e) && this._append`L${d},${p}`, !!i) {
      if (w < 0 && (w = w % xt + xt), w > Ki)
        this._append`A${i},${i},0,1,${g},${t - u},${n - f}A${i},${i},0,1,${g},${this._x1 = d},${this._y1 = p}`;
      else if (w > _e) {
        const P = t + i * Math.cos(s), O = n + i * Math.sin(s);
        if (w >= Te && this._equal(d, p, P, O)) {
          w /= 2;
          let X = r + w;
          this._append`A${i},${i},0,${+(w >= Te)},${g},${t + i * Math.cos(X)},${n + i * Math.sin(X)}`;
        }
        this._append`A${i},${i},0,${+(w >= Te)},${g},${this._x1 = P},${this._y1 = O}`;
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
function nn(e) {
  return function() {
    return e;
  };
}
const rn = 1e-12;
function Ji(e) {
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
  }, () => new Qi(t);
}
var er = Array.prototype.slice;
function tr(e) {
  return e[0];
}
function nr(e) {
  return e[1];
}
class ir {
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
function rr(e) {
  return new ir(e, !0);
}
function sr(e) {
  return e.source;
}
function or(e) {
  return e.target;
}
function ar(e) {
  let t = sr, n = or, i = tr, r = nr, s = null, a = null, u = Ji(f);
  function f() {
    let d;
    const p = er.call(arguments), g = t.apply(this, p), w = n.apply(this, p);
    if (s == null && (a = e(d = u())), a.lineStart(), p[0] = g, a.point(+i.apply(this, p), +r.apply(this, p)), p[0] = w, a.point(+i.apply(this, p), +r.apply(this, p)), a.lineEnd(), d) return a = null, d + "" || null;
  }
  return f.source = function(d) {
    return arguments.length ? (t = d, f) : t;
  }, f.target = function(d) {
    return arguments.length ? (n = d, f) : n;
  }, f.x = function(d) {
    return arguments.length ? (i = typeof d == "function" ? d : nn(+d), f) : i;
  }, f.y = function(d) {
    return arguments.length ? (r = typeof d == "function" ? d : nn(+d), f) : r;
  }, f.context = function(d) {
    return arguments.length ? (d == null ? s = a = null : a = e(s = d), f) : s;
  }, f;
}
function lr() {
  return ar(rr);
}
function nt() {
}
function sn(e, t, n) {
  e._context.bezierCurveTo(
    (2 * e._x0 + e._x1) / 3,
    (2 * e._y0 + e._y1) / 3,
    (e._x0 + 2 * e._x1) / 3,
    (e._y0 + 2 * e._y1) / 3,
    (e._x0 + 4 * e._x1 + t) / 6,
    (e._y0 + 4 * e._y1 + n) / 6
  );
}
function Et(e) {
  this._context = e;
}
Et.prototype = {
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
        sn(this, this._x1, this._y1);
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
        sn(this, e, t);
        break;
    }
    this._x0 = this._x1, this._x1 = e, this._y0 = this._y1, this._y1 = t;
  }
};
function bn(e, t) {
  this._basis = new Et(e), this._beta = t;
}
bn.prototype = {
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
    return t === 1 ? new Et(i) : new bn(i, t);
  }
  return n.beta = function(i) {
    return e(+i);
  }, n;
})(0.85);
function it(e, t, n) {
  e._context.bezierCurveTo(
    e._x1 + e._k * (e._x2 - e._x0),
    e._y1 + e._k * (e._y2 - e._y0),
    e._x2 + e._k * (e._x1 - t),
    e._y2 + e._k * (e._y1 - n),
    e._x2,
    e._y2
  );
}
function Pt(e, t) {
  this._context = e, this._k = (1 - t) / 6;
}
Pt.prototype = {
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
        it(this, this._x1, this._y1);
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
        it(this, e, t);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
(function e(t) {
  function n(i) {
    return new Pt(i, t);
  }
  return n.tension = function(i) {
    return e(+i);
  }, n;
})(0);
function qt(e, t) {
  this._context = e, this._k = (1 - t) / 6;
}
qt.prototype = {
  areaStart: nt,
  areaEnd: nt,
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
        it(this, e, t);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
(function e(t) {
  function n(i) {
    return new qt(i, t);
  }
  return n.tension = function(i) {
    return e(+i);
  }, n;
})(0);
function Ct(e, t) {
  this._context = e, this._k = (1 - t) / 6;
}
Ct.prototype = {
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
        it(this, e, t);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
(function e(t) {
  function n(i) {
    return new Ct(i, t);
  }
  return n.tension = function(i) {
    return e(+i);
  }, n;
})(0);
function $t(e, t, n) {
  var i = e._x1, r = e._y1, s = e._x2, a = e._y2;
  if (e._l01_a > rn) {
    var u = 2 * e._l01_2a + 3 * e._l01_a * e._l12_a + e._l12_2a, f = 3 * e._l01_a * (e._l01_a + e._l12_a);
    i = (i * u - e._x0 * e._l12_2a + e._x2 * e._l01_2a) / f, r = (r * u - e._y0 * e._l12_2a + e._y2 * e._l01_2a) / f;
  }
  if (e._l23_a > rn) {
    var d = 2 * e._l23_2a + 3 * e._l23_a * e._l12_a + e._l12_2a, p = 3 * e._l23_a * (e._l23_a + e._l12_a);
    s = (s * d + e._x1 * e._l23_2a - t * e._l12_2a) / p, a = (a * d + e._y1 * e._l23_2a - n * e._l12_2a) / p;
  }
  e._context.bezierCurveTo(i, r, s, a, e._x2, e._y2);
}
function xn(e, t) {
  this._context = e, this._alpha = t;
}
xn.prototype = {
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
        $t(this, e, t);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
(function e(t) {
  function n(i) {
    return t ? new xn(i, t) : new Pt(i, 0);
  }
  return n.alpha = function(i) {
    return e(+i);
  }, n;
})(0.5);
function kn(e, t) {
  this._context = e, this._alpha = t;
}
kn.prototype = {
  areaStart: nt,
  areaEnd: nt,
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
        $t(this, e, t);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
(function e(t) {
  function n(i) {
    return t ? new kn(i, t) : new qt(i, 0);
  }
  return n.alpha = function(i) {
    return e(+i);
  }, n;
})(0.5);
function wn(e, t) {
  this._context = e, this._alpha = t;
}
wn.prototype = {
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
        $t(this, e, t);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
(function e(t) {
  function n(i) {
    return t ? new wn(i, t) : new Ct(i, 0);
  }
  return n.alpha = function(i) {
    return e(+i);
  }, n;
})(0.5);
function on(e) {
  return e < 0 ? -1 : 1;
}
function an(e, t, n) {
  var i = e._x1 - e._x0, r = t - e._x1, s = (e._y1 - e._y0) / (i || r < 0 && -0), a = (n - e._y1) / (r || i < 0 && -0), u = (s * r + a * i) / (i + r);
  return (on(s) + on(a)) * Math.min(Math.abs(s), Math.abs(a), 0.5 * Math.abs(u)) || 0;
}
function ln(e, t) {
  var n = e._x1 - e._x0;
  return n ? (3 * (e._y1 - e._y0) / n - t) / 2 : t;
}
function _t(e, t, n) {
  var i = e._x0, r = e._y0, s = e._x1, a = e._y1, u = (s - i) / 3;
  e._context.bezierCurveTo(i + u, r + u * t, s - u, a - u * n, s, a);
}
function kt(e) {
  this._context = e;
}
kt.prototype = {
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
        _t(this, this._t0, ln(this, this._t0));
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
          this._point = 3, _t(this, ln(this, n = an(this, e, t)), n);
          break;
        default:
          _t(this, this._t0, n = an(this, e, t));
          break;
      }
      this._x0 = this._x1, this._x1 = e, this._y0 = this._y1, this._y1 = t, this._t0 = n;
    }
  }
};
Object.create(kt.prototype).point = function(e, t) {
  kt.prototype.point.call(this, t, e);
};
const In = /!\[([^\]]*)\]\(([^)\s]+)[^)]*\)/, Sn = /\$\$([^$]+?)\$\$/, An = /(?<![$\\])\$([^$\n]+?)\$(?!\$)/, En = /\\begin\{equation\}([\s\S]*?)\\end\{equation\}/m;
function cr(e) {
  const t = In.exec(e);
  if (!t) return { url: null, stripped: e };
  let n = t[2];
  const i = n.toLowerCase();
  if (!/\.(png|jpe?g|webp)(\?.*)?$/.test(i)) return { url: null, stripped: e };
  if (n.indexOf("../assets/") === 0) n = "asset:" + n.substring(10);
  else if (n.indexOf("assets/") === 0) n = "asset:" + n.substring(7);
  else if (n.indexOf("https://") !== 0 && n.indexOf("http://") !== 0) return { url: null, stripped: e };
  return { url: n, stripped: e.replace(t[0], "") };
}
function ur(e) {
  const t = En.exec(e);
  if (t)
    return { tex: t[1].trim(), stripped: e.replace(t[0], ""), display: !0 };
  const n = Sn.exec(e);
  if (n)
    return { tex: n[1].trim(), stripped: e.replace(n[0], ""), display: !0 };
  const i = An.exec(e);
  return i ? { tex: i[1].trim(), stripped: e.replace(i[0], ""), display: !1 } : { tex: null, stripped: e, display: !1 };
}
function hr(e) {
  const t = e, n = t[":logseq.property.node/display-type"] ?? t.displayType;
  return typeof n == "string" ? n : null;
}
const cn = [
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
], fr = [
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
], ke = [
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
], dr = /\(\(([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})\)\)/g;
async function pr(e) {
  const t = [...e.matchAll(dr)];
  if (t.length === 0) return e;
  let n = e;
  for (const i of t)
    try {
      const r = await x.Editor.getBlock(i[1]), s = r?.content ? Mt(r.content) : "[MISSING BLOCK]";
      n = n.split(i[0]).join(s);
    } catch {
      n = n.split(i[0]).join("[MISSING BLOCK]");
    }
  return n;
}
function Mt(e) {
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
function _r(e) {
  const t = e.content ?? "", n = e.properties;
  if (n) {
    for (const s of Object.keys(n))
      if (s.toLowerCase().indexOf("markmapdisplay") !== -1 && n[s] === "hidden")
        return !1;
  }
  if (t.startsWith(`---
`) || /---+/.test(t.trim())) return !1;
  const i = Mt(t).replace(/^[#\s]+/, "").trim(), r = Array.isArray(e.children) && e.children.length > 0;
  return i.length > 0 || r || In.test(t) || Sn.test(t) || An.test(t) || En.test(t);
}
async function wt(e, t = "r") {
  if (!_r(e)) return null;
  const n = await pr(e.content ?? ""), i = cr(n), r = ur(i.stripped), s = hr(e) === "math" && i.stripped.trim() ? { tex: i.stripped.trim(), stripped: "", display: !0 } : r, a = Mt(s.stripped).replace(/^[#\s]+/, "").trim(), u = e.collapsed === !0, f = [];
  if (!u && Array.isArray(e.children))
    for (let d = 0; d < e.children.length; d++) {
      const p = await wt(e.children[d], `${t}.${d}`);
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
function gr(e, t, n) {
  return { width: Math.min(320, Math.max(40, e.length * 8 + 18, t ? 116 : 0, n ? 90 : 0)), height: 32 + (t ? 108 : 0) + (n ? 34 : 0) };
}
function yr(e, t) {
  const n = t[e.key];
  return n ? { width: n.width, height: n.height } : gr(e.title, e.imageUrl, e.mathTex);
}
function Pn(e, t, n, i) {
  const { width: r, height: s } = yr(e, i);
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
      (a, u) => Pn(a, t + 1, t === 0 ? u : n, i)
    )
  };
}
const gt = 12, un = 60;
function mr(e) {
  const t = _n({
    /* main-axis size carries the depth spacing so children sit one
       HORIZONTAL_SPACING past the parent's right edge — otherwise the
       connector endpoints coincide and linkHorizontal degenerates */
    nodeSize: (u) => [u.data.height + gt, u.data.width + un],
    spacing: (u, f) => u.parent === f.parent ? 0 : un / 2
  }), n = t.hierarchy(e);
  t(n);
  const i = [];
  let r = 1 / 0, s = -1 / 0, a = -1 / 0;
  return n.each((u) => {
    const f = u.y, d = u.x;
    i.push({ node: u.data, cx: f, cy: d }), r = Math.min(r, d - (u.data.height + gt) / 2), s = Math.max(s, d + (u.data.height + gt) / 2), a = Math.max(a, f + u.data.width);
  }), { nodes: i, width: a, height: s - r };
}
const vr = lr().x((e) => e[0]).y((e) => e[1]);
function br(e, t, n, i) {
  const r = String(vr({ source: [e, t], target: [n, i] })), s = /^M([-\d.e]+),([-\d.e]+)C([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+)$/.exec(
    r
  );
  if (!s) return [];
  const a = s.slice(1).map(Number);
  return [
    { type: "move", x: a[0] - e, y: a[1] - t },
    { type: "cubic", x1: a[2] - e, y1: a[3] - t, x2: a[4] - e, y2: a[5] - t, x: a[6] - e, y: a[7] - t }
  ];
}
x.ready(async () => {
  const e = x.state(null), t = x.state(!1), n = x.state({});
  await x.useSettingsSchema([
    {
      key: "markmapTheme",
      type: "string",
      default: "auto",
      title: "Mindmap background theme",
      description: "One of the 16 markmap background themes, or auto to follow Logseq"
    }
  ]);
  const i = x.state("light-gray"), r = x.state(!1), s = async () => {
    try {
      return (await x.App.getHostInfo()).preferences?.themeMode === "dark" ? "dark-gray" : "light-gray";
    } catch {
      return "light-gray";
    }
  }, a = async () => {
    r.value = !1, i.value = await s(), x.Settings.set("markmapTheme", "auto");
  }, u = (l) => {
    r.value = !0, i.value = l, x.Settings.set("markmapTheme", l);
  }, f = () => {
    u(ke[Math.floor(Math.random() * ke.length)].key);
  };
  x.Settings.get("markmapTheme").then(async (l) => {
    typeof l == "string" && ke.some((o) => o.key === l) ? (r.value = !0, i.value = l) : i.value = await s();
  }), x.App.onThemeModeChanged(() => {
    r.value || s().then((l) => {
      r.value || (i.value = l);
    });
  });
  const d = {}, p = x.state(0), g = { offsetX: 0, offsetY: 0, scale: 1 }, w = x.state(0), P = x.state(null);
  let O = [], X = [], Y = 0, N = 0, L = 0, ye = 0;
  const te = x.state(!1), Ae = x.state(!1), Re = x.state(!1), Ee = x.state("auto"), rt = ["#000000", "#ed153d", "#ed9a26", "#ede215", "#30bd20", "#2656bf", "#c24aed", "#bf6b26"], H = x.state(!1), ze = x.state("stylus"), Ue = x.state(3), he = x.state(5), le = x.state("solid"), re = x.state(null), W = x.state([]), Tt = x.state(0), st = {}, me = [], Pe = [];
  let ve = [], V = null, ot = 0;
  const qn = (l) => {
    V && (ot += 1, !(ot < 6) && (ot = 0, W.value = [...W.value]));
  }, Ot = (l, o = 0) => {
    let _ = o;
    for (const b of l.children)
      _ = Math.max(_, Ot(b, o + 1));
    return _;
  }, Cn = () => {
    P.value = null, O = [], X = [], Y = 0;
    const l = e.value;
    ye = l ? Ot(l) : 0, L = ye, N = L;
  }, fe = (l) => {
    e.value = l, Cn();
  }, qe = (l, o, _ = []) => ({
    title: l,
    imageUrl: null,
    mathTex: null,
    mathDisplay: !1,
    uuid: null,
    key: o,
    children: _
  }), $n = async () => {
    let l = await x.Editor.getCurrentPage();
    const o = l?.page;
    return l && o?.id != null && (l = await x.Editor.getPage(o.id)), l;
  }, Mn = (l) => String(l?.originalName ?? l?.name ?? "page");
  async function at() {
    t.value = !0;
    try {
      if (Ee.value === "auto") {
        const _ = await x.Editor.getCurrentBlock();
        if (_?.uuid) {
          const b = await x.Editor.getBlockTree(_.uuid);
          fe(b ? await wt(b) : null), t.value = !1;
          return;
        }
      }
      const l = await $n(), o = Mn(l);
      if (Ee.value === "namespace") {
        const _ = o.split("/")[0], b = await x.Editor.getAllPages(), k = [], S = (I, A) => {
          let q = k, B = _;
          for (const z of I) {
            B = `${B}/${z}`;
            let T = q.find((R) => R.title === z);
            if (T || (T = qe(z, `ns-${B}`), q.push(T)), B === A) {
              const R = (b ?? []).find((F) => String(F.originalName ?? F.name ?? "") === A);
              R?.uuid && (T.uuid = String(R.uuid));
            }
            q = T.children;
          }
        };
        for (const I of b ?? []) {
          const A = String(I.originalName ?? I.name ?? "");
          A.indexOf(`${_}/`) === 0 && S(A.substring(_.length + 1).split("/"), A);
        }
        fe(qe(_, `ns-${_}`, k));
      } else if (Ee.value === "reference") {
        const _ = String(l?.uuid ?? l?.name ?? o), k = (await x.Editor.getPageLinkedReferences(_) ?? []).map(([S], I) => ({ ...qe(String(S.originalName ?? S.name ?? "reference"), `ref-${String(S.uuid ?? I)}`), uuid: S.uuid ? String(S.uuid) : null }));
        fe(qe(o, `ref-root-${o}`, k));
      } else {
        const _ = Ee.value === "page" && l?.name ? await x.Editor.getPageBlocksTree(String(l.name)) : await x.Editor.getCurrentPageBlocksTree(), b = [];
        for (const k of _ ?? []) {
          const S = await wt(k);
          S && b.push(S);
        }
        b.length === 0 ? fe(null) : b.length === 1 ? fe(b[0]) : fe({ ...qe(o, "virtual-root"), children: b });
      }
    } catch {
      fe(null);
    }
    t.value = !1;
  }
  const lt = (l) => {
    Ee.value = l, at().then(() => Ve());
  }, De = async () => {
    await at(), Ve();
  };
  await x.App.registerToolbarItem(
    { key: "mark-map", label: "Open mindmap mode", icon: "tournament", flip: !0 },
    De
  ), await x.App.registerShortcut(
    { key: "mark-map-open", label: "Open Markmap", binding: "ctrl+alt+m" },
    De
  ), await x.App.registerCommandPalette(
    { key: "mark-map-palette", label: "Markmap: open mindmap mode" },
    De
  ), await x.Commands.registerEditorCommand(
    { key: "markmap", label: "Markmap: open mindmap mode" },
    () => (De(), [])
  ), x.App.onGraphChanged(() => at());
  const Ce = (l, o) => {
    if (l.key === o) return l;
    for (const _ of l.children) {
      const b = Ce(_, o);
      if (b) return b;
    }
    return null;
  }, $e = () => {
    const l = e.value;
    if (!l) return null;
    const o = P.value;
    return o ? Ce(l, o) : l;
  }, jt = (l, o) => {
    o(l);
    for (const _ of l.children) jt(_, o);
  }, Nt = (l, o) => {
    jt(l, (_) => {
      delete o[_.key];
    });
  }, Xe = (l) => {
    const o = { ...n.value };
    Nt(l, o), n.value = o;
  }, He = (l) => {
    g.scale = Math.min(4, Math.max(0.2, g.scale * l)), w.value += 1;
  }, Le = 720, We = 480;
  let ne = { width: 400, height: 200 };
  const Bt = () => Math.min(
    2,
    Math.max(0.2, Math.min(Le / ne.width, We / ne.height))
  ), Ve = () => {
    const l = Bt();
    g.scale = l, g.offsetX = Math.max(8, (Le - ne.width * l) / 2), g.offsetY = Math.max(8, (We - ne.height * l) / 2), w.value += 1;
  }, Rt = (l) => {
    const o = Bt(), _ = ne.width >= ne.height;
    g.scale = o, _ ? (g.offsetX = l === "start" ? 8 : Math.max(8, Le - ne.width * o - 8), g.offsetY = Math.max(8, (We - ne.height * o) / 2)) : (g.offsetX = Math.max(8, (Le - ne.width * o) / 2), g.offsetY = l === "start" ? 8 : Math.max(8, We - ne.height * o - 8)), w.value += 1;
  }, Fe = (l) => {
    const o = $e();
    if (!o) return;
    const _ = { ...n.value };
    Nt(o, _);
    const b = (k, S) => {
      S >= l && k.children.length > 0 && (_[k.key] = !0);
      for (const I of k.children) b(I, S + 1);
    };
    b(o, 0), n.value = _;
  }, Tn = (l) => {
    N = Math.max(0, l), Fe(N);
  }, On = () => {
    const l = $e();
    if (!l) return;
    const o = { ...n.value }, _ = (b) => {
      if (o[b.key] === !0 && b.children.length > 0)
        return delete o[b.key], !0;
      for (const k of b.children)
        if (_(k)) return !0;
      return !1;
    };
    _(l) && (n.value = o);
  }, jn = () => {
    const l = $e();
    if (!l) return;
    const o = { ...n.value }, _ = (b) => {
      for (let k = b.children.length - 1; k >= 0; k--)
        if (_(b.children[k])) return !0;
      return b.children.length > 0 && o[b.key] !== !0 ? (o[b.key] = !0, !0) : !1;
    };
    _(l) && (n.value = o);
  }, Nn = () => {
    const l = $e();
    if (!l || l.children.length === 0) return;
    O.push(l.key), X.push(Y), Y = 0;
    const o = l.children[Y];
    P.value = o.key, Xe(o), L = Math.max(0, L - 1), N = L;
  }, Bn = () => {
    if (O.length === 0 || !e.value) return;
    const l = O.pop();
    Y = X.pop() ?? 0;
    const o = Ce(e.value, l);
    o && (P.value = o.key, Xe(o), L += 1, N = L);
  }, zt = (l) => {
    const o = e.value, _ = O[O.length - 1];
    if (!o || !_) return;
    const b = Ce(o, _), k = b?.children[Y + l];
    !b || !k || (Y += l, P.value = k.key);
  }, Rn = () => {
    const l = e.value;
    l && (P.value = null, O = [], X = [], Y = 0, Xe(l), L = ye, N = L);
  }, Ut = (l) => {
    const o = l.points;
    if (o.length < 2) return [];
    const [_, b] = o[0], [k, S] = o[o.length - 1], I = (U, Q) => [U - _, Q - b];
    if (l.mode === "draw" || l.mode === "stylus") return o.map(([U, Q]) => I(U, Q));
    const [A, q] = I(k, S);
    if (l.mode === "line" || l.mode === "arrow") return [[0, 0], [A, q]];
    if (l.mode === "rectangle") return [[0, 0], [A, 0], [A, q], [0, q], [0, 0]];
    const B = [], z = A / 2, T = q / 2, R = Math.abs(A) / 2, F = Math.abs(q) / 2, Z = 32;
    for (let U = 0; U <= Z; U++) {
      const Q = U / Z * Math.PI * 2;
      B.push([z + R * Math.cos(Q), T + F * Math.sin(Q)]);
    }
    return B;
  }, zn = (l, o) => {
    if (l.length < 2) return [];
    if (o === "solid") {
      const S = [{ type: "move", x: l[0][0], y: l[0][1] }];
      for (let I = 1; I < l.length; I++) S.push({ type: "line", x: l[I][0], y: l[I][1] });
      return S;
    }
    const _ = o === "dashed" ? 4 : 1, b = o === "dashed" ? 4 : 7, k = [];
    for (let S = 1; S < l.length; S++) {
      const [I, A] = l[S - 1], [q, B] = l[S], z = Math.hypot(q - I, B - A);
      if (z < 1e-3) continue;
      let T = 0, R = !0;
      for (; T < z; ) {
        const F = Math.min(z - T, R ? _ : b), Z = T / z, U = (T + F) / z;
        R && (k.push({
          type: "move",
          x: I + (q - I) * Z,
          y: A + (B - A) * Z
        }), k.push({
          type: "line",
          x: I + (q - I) * U,
          y: A + (B - A) * U
        })), T += F, R = !R;
      }
    }
    return k;
  }, Un = (l) => {
    if (l.points.length < 2 || l.mode === "eraser") return [];
    const _ = Ut(l), b = zn(_, l.lineStyle);
    if (l.mode === "arrow" && _.length >= 2) {
      const [k, S] = _[_.length - 1], I = Math.hypot(k, S) || 1, A = k / I, q = S / I, B = Math.min(14, I / 2) + l.width;
      for (const z of [1, -1]) {
        const T = 30 * Math.PI / 180 * z, R = A * Math.cos(T) - q * Math.sin(T), F = A * Math.sin(T) + q * Math.cos(T);
        b.push({ type: "move", x: k, y: S }), b.push({ type: "line", x: k - R * B, y: S - F * B });
      }
    }
    return b;
  }, Dn = (l, o, _, b, k, S, I, A) => {
    const q = (F, Z, U, Q, Ge, Ke) => (U - F) * (Ke - Z) - (Q - Z) * (Ge - F), B = q(l, o, _, b, k, S), z = q(l, o, _, b, I, A), T = q(k, S, I, A, l, o), R = q(k, S, I, A, _, b);
    return B * z < 0 && T * R < 0;
  }, Xn = (l, o, _, b, k) => {
    if (l.points.length < 2) return !1;
    const [S, I] = l.points[0], A = Ut(l);
    for (let q = 1; q < A.length; q++) {
      const B = S + A[q - 1][0], z = I + A[q - 1][1], T = S + A[q][0], R = I + A[q][1];
      if (Dn(o, _, b, k, B, z, T, R)) return !0;
    }
    return !1;
  }, Dt = () => {
    const l = me.pop();
    if (l) {
      if (l.kind === "add") {
        const o = [...W.value], _ = o.lastIndexOf(l.stroke);
        _ >= 0 && (o.splice(_, 1), W.value = o);
      } else {
        const o = [...W.value];
        for (const _ of [...l.entries].sort((b, k) => b.index - k.index))
          o.splice(Math.min(_.index, o.length), 0, _.stroke);
        W.value = o;
      }
      Pe.push(l);
    }
  }, Xt = () => {
    const l = Pe.pop();
    if (l) {
      if (l.kind === "add")
        W.value = [...W.value, l.stroke];
      else {
        const o = [...W.value];
        for (const _ of l.entries) {
          const b = o.indexOf(_.stroke);
          b >= 0 && o.splice(b, 1);
        }
        W.value = o;
      }
      me.push(l);
    }
  }, Ht = () => {
    W.value = [], me.length = 0, Pe.length = 0, ve = [];
  }, Hn = (l) => {
    if (!H.value) return;
    const o = l;
    if (!(!o || typeof o.x != "number" || typeof o.y != "number"))
      if (o.type === "down")
        V = {
          mode: ze.value,
          color: rt[Ue.value % rt.length],
          width: he.value,
          lineStyle: le.value,
          points: [[o.x, o.y]]
        }, ve = [], Pe.length = 0;
      else if (o.type === "move" && V)
        if (V.mode === "eraser") {
          const [_, b] = V.points[V.points.length - 1], k = [...W.value];
          let S = !1;
          for (let I = k.length - 1; I >= 0; I--) {
            const A = k[I];
            Xn(A, _, b, o.x, o.y) && (ve.push({ index: I, stroke: A }), k.splice(I, 1), S = !0);
          }
          S && (W.value = k), V.points.push([o.x, o.y]);
        } else
          V.points.push([o.x, o.y]), qn();
      else (o.type === "up" || o.type === "cancel") && V && (V.mode === "eraser" ? ve.length > 0 && (me.push({ kind: "erase", entries: ve }), ve = []) : (V.points.push([o.x, o.y]), W.value = [...W.value, V], me.push({ kind: "add", stroke: V })), V = null);
  };
  x.UI.onKey((l) => {
    const o = l.key, _ = l.ctrl || l.meta;
    if (_ && o === "p") {
      H.value = !H.value;
      return;
    }
    if (H.value && _ && !l.alt && o >= "1" && o <= "8" && o.length === 1) {
      Ue.value = Number(o) - 1;
      return;
    }
    if (H.value && _ && o === "z") {
      l.shift ? Xt() : Dt();
      return;
    }
    if (H.value && _ && l.alt && o >= "1" && o <= "3") {
      le.value = o === "1" ? "solid" : o === "2" ? "dashed" : "dotted";
      return;
    }
    if (H.value && _ && !l.alt && o === "9") {
      re.value = re.value === "white" ? null : "white";
      return;
    }
    if (H.value && _ && !l.alt && o === "0") {
      re.value = re.value === "black" ? null : "black";
      return;
    }
    const b = o === "?" || l.shift && o === "/";
    if (_ && o === "b") {
      a();
      return;
    }
    if (_ && (o === "[" || l.code === "BracketLeft")) {
      x.App.navigateBack();
      return;
    }
    if (_ && (o === "]" || l.code === "BracketRight")) {
      x.App.navigateForward();
      return;
    }
    if (H.value && l.alt && !_ && (o === "=" || o === "+")) {
      he.value = Math.min(10, he.value + 0.5);
      return;
    }
    if (H.value && l.alt && !_ && o === "-") {
      he.value = Math.max(1, he.value - 0.5);
      return;
    }
    if (!(_ || l.alt) && !(te.value && !b && o !== "q" && o !== "Escape" && o !== "." && o !== ",")) {
      if (H.value) {
        const k = {
          s: "stylus",
          d: "draw",
          f: "line",
          t: "ellipse",
          r: "rectangle",
          a: "arrow",
          e: "eraser"
        };
        if (o === "c") {
          Ht();
          return;
        }
        if (k[o]) {
          ze.value = k[o];
          return;
        }
      }
      if (b)
        te.value = !te.value;
      else if (o === "q")
        x.UI.setPopupVisible("main", !1);
      else if (o !== "Escape") if (o === "`")
        f();
      else if (o === "-")
        He(0.8);
      else if (o === "=")
        He(1.25);
      else if (o === " ")
        l.shift ? Rt("start") : Ve();
      else if (o === "G" && l.shift)
        Rt("end");
      else if (o === "0")
        N = 0, Fe(0);
      else if (o >= "1" && o <= "5" && o.length === 1)
        Tn(Number(o));
      else if (o === "9") {
        const k = $e();
        k && Xe(k), N = L;
      } else o === "h" && !l.shift ? (N > 0 && (N -= 1), Fe(N)) : o === "l" && !l.shift ? (N < L && (N += 1), Fe(N)) : o === "j" && !l.shift ? On() : o === "k" && !l.shift ? jn() : o === "p" ? zt(-1) : o === "n" ? zt(1) : o === "b" ? Bn() : o === "." ? Nn() : o === "," ? Rn() : o === "ArrowLeft" || o === "H" && l.shift ? (g.offsetX += 100, w.value += 1) : o === "ArrowRight" || o === "L" && l.shift ? (g.offsetX -= 100, w.value += 1) : o === "ArrowUp" || o === "K" && l.shift ? (g.offsetY += 100, w.value += 1) : (o === "ArrowDown" || o === "J" && l.shift) && (g.offsetY -= 100, w.value += 1);
    }
  }), await x.UI.popup({ key: "main", title: "Markmap", width: 1, height: 1, chrome: "frameless" }, () => {
    const l = e.value;
    if (!l)
      return v.column({ gap: 8, padding: 12 }, [
        v.text({ content: t.value ? "Loading…" : "No blocks on this page yet.", size: 13 })
      ]);
    w.value;
    const o = ke.find((h) => h.key === i.value) ?? ke[0], _ = n.value, b = P.value ? Ce(l, P.value) ?? l : l, k = /* @__PURE__ */ new Map(), S = (h) => {
      k.set(h.key, h.children.length);
      for (const y of h.children) S(y);
    };
    S(b);
    const I = (h) => ({
      ...h,
      children: _[h.key] ? [] : h.children.map(I)
    });
    p.value;
    const A = Pn(I(b), 0, 0, d), { nodes: q, width: B, height: z } = mr(A);
    ne = { width: Math.max(80, B), height: Math.max(60, z) };
    const T = /* @__PURE__ */ new Map(), R = /* @__PURE__ */ new Map();
    for (const h of q) {
      T.set(h.node, h);
      for (const y of h.node.children)
        q.find((G) => G.node === y) && R.set(y, h);
    }
    let F = 1 / 0;
    for (const h of q) F = Math.min(F, h.cy - h.node.height / 2);
    const Z = -F + 8, U = 8, Q = [];
    for (const h of q) {
      const y = cn[h.node.branch % cn.length];
      h.cx + U, h.cy + Z;
      const $ = R.get(h.node);
      if ($) {
        const D = $.cx + U + $.node.width, J = $.cy + Z, oe = h.cx + U, Me = h.cy + Z, ut = br(D, J, oe, Me);
        ut.length > 0 && Q.push(
          v.path({
            key: `edge-${h.cx}-${h.cy}`,
            x: D,
            y: J,
            commands: ut,
            stroke: y,
            strokeWidth: 1.5
          })
        );
      }
      if (Q.push(
        v.path({
          key: `underline-${h.node.key}`,
          x: h.cx + U - 1,
          y: h.cy + Z + h.node.height / 2 - 2,
          commands: [
            { type: "move", x: 0, y: 0 },
            { type: "line", x: h.node.width + 3, y: 0 }
          ],
          stroke: y,
          strokeWidth: 1.5
        })
      ), Q.push(
        v.positioned({
          key: `node-${h.node.key}`,
          x: h.cx + U,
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
              h.node.uuid && x.App.navigate({ kind: "block", uuid: h.node.uuid });
            }
          })
        })
      ), (k.get(h.node.key) || 0) > 0) {
        const D = h.node.key, J = _[D] === !0;
        Q.push(
          v.positioned({
            key: `toggle-${D}`,
            x: h.cx + U + h.node.width + 2,
            y: h.cy + Z - 9,
            child: v.button({
              label: "",
              variant: "ghost",
              children: [v.circle({
                diameter: 12,
                fill: J ? y : "#ffffff",
                stroke: y,
                strokeWidth: 1.5
              })],
              onPress: () => {
                n.value = { ...n.value, [D]: !J };
              }
            })
          })
        );
      }
    }
    const Ge = W.value, Ke = V ? [...Ge, V] : Ge;
    for (let h = 0; h < Ke.length; h++) {
      const y = Ke[h], $ = Un(y);
      $.length === 0 || y.points.length === 0 || Q.push(
        v.path({
          key: `pen-${h}-${y.points.length}`,
          x: y.points[0][0],
          y: y.points[0][1],
          commands: $,
          stroke: y.color,
          strokeWidth: y.width
        })
      );
    }
    const be = (h, y, $ = o.fg, G = 14) => v.button({
      label: "",
      variant: "ghost",
      children: [v.text({ content: h, color: $, size: G })],
      onPress: y
    }), Ln = v.column({ gap: 2, padding: 8 }, [
      be("+", () => He(1.25), o.fg, 18),
      be("−", () => He(1 / 1.25), o.fg, 18),
      be("⤢", () => Ve(), o.fg, 16)
    ]), Wn = v.hoverable({
      opacity: Ae.value ? 1 : 0,
      child: v.column({ gap: 8, padding: 8 }, [
        be("⟳", () => f(), o.fg, 14),
        ...ke.map(
          (h) => v.button({
            label: "",
            variant: "ghost",
            children: [v.circle({ diameter: 16, fill: h.dot, stroke: h.fg, strokeWidth: 0.5 })],
            onPress: () => u(h.key)
          })
        ),
        be("⊗", () => void a(), o.fg, 14)
      ]),
      onHover: (h) => {
        const y = h;
        Ae.value = y.hovered === !0;
      }
    }), Vn = (h) => () => {
      Re.value = !1, h();
    }, Fn = (h) => v.row({
      gap: 0,
      padding: 2,
      background: o.dot,
      borderColor: o.dot,
      borderWidth: 1,
      cornerRadius: 4
    }, [v.text({ content: h, color: o.fg, size: 10, weight: 700, lineHeight: 12 })]), se = (h, y, $) => v.button({
      label: "",
      variant: "ghost",
      children: [v.row({ gap: 8, padding: 0, cross: "center" }, [
        v.text({ content: h, color: o.fg, size: 13, lineHeight: 18 }),
        ...$ ? [Fn($)] : []
      ])],
      onPress: Vn(y)
    }), Gn = v.column({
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
      se("Prev Page", () => void x.App.navigateBack(), "mod+["),
      se("Next Page", () => void x.App.navigateForward(), "mod+]"),
      v.divider(),
      se("Page View", () => lt("page"), "!"),
      se("Namespace View", () => lt("namespace"), "@"),
      se("Reference View", () => lt("reference"), "#"),
      v.divider(),
      se("Pen", () => {
        H.value = !H.value;
      }, "mod+p"),
      v.divider(),
      se("Save as PNG", () => {
        const h = (e.value?.title || "markmap").replace(/[\\/]/g, "-").substring(0, 80) || "markmap";
        x.UI.exportSurfacePng("main", `${h}.png`).catch((y) => {
          console.error("PNG export failed", y);
        });
      }),
      se("Save as SVG", () => {
        const h = (e.value?.title || "markmap").replace(/[\\/]/g, "-").substring(0, 80) || "markmap";
        x.UI.exportSurfaceSvg("main", `${h}.svg`).catch((y) => {
          console.error("SVG export failed", y);
        });
      }),
      v.divider(),
      se("Help", () => {
        te.value = !te.value;
      }, "?"),
      v.divider(),
      se("Quit", () => void x.UI.setPopupVisible("main", !1), "q")
    ]), Kn = v.column({ gap: 4, padding: 8 }, [
      ...Re.value ? [Gn] : [],
      be("☰", () => {
        Re.value = !Re.value;
      }, o.fg, 16)
    ]);
    Tt.value;
    const ce = (h, y = 18) => v.text({ content: h, color: o.fg, size: y, lineHeight: y + 2 }), ie = (h, y, $, G = !1, D = !0) => {
      const J = st[h] === !0, oe = G ? "#6b728080" : J ? "#9ca3af80" : null;
      return v.hoverable({
        opacity: D ? 1 : 0.35,
        child: v.button({
          label: "",
          variant: "ghost",
          children: [v.row({
            width: 32,
            height: 32,
            padding: 0,
            main: "center",
            cross: "center",
            cornerRadius: 4,
            ...oe ? { background: oe } : {}
          }, [y])],
          onPress: $
        }),
        onHover: (Me) => {
          const Wt = Me.hovered === !0;
          st[h] !== Wt && (st[h] = Wt, Tt.value += 1);
        }
      });
    }, de = (h, y, $ = 18) => ie(`tool-${y}`, ce(h, $), () => {
      ze.value = y;
    }, ze.value === y), xe = () => v.text({ content: "/", color: o.fg, size: 13 }), Lt = (h) => {
      re.value = re.value === h ? null : h;
    }, Yn = v.row({
      widthViewport: 1,
      padding: 0,
      main: "center",
      cross: "center",
      background: "#11182733"
    }, [
      v.row({
        gap: 2,
        padding: 0,
        paddingHorizontal: 24,
        paddingVertical: 8,
        main: "center",
        cross: "center",
        flexWrap: !0
      }, [
        ie("undo", ce("↩"), Dt, !1, me.length > 0),
        ie("redo", ce("↪"), Xt, !1, Pe.length > 0),
        ie("clear", ce("🗑"), Ht),
        xe(),
        de("↗", "arrow"),
        de("✍", "stylus"),
        de("✏", "draw"),
        de("⁄", "line", 22),
        de("⃞", "rectangle", 20),
        de("⃝", "ellipse", 20),
        de("🧹", "eraser"),
        xe(),
        ...rt.map(
          (h, y) => ie(`color-${y}`, v.circle({
            diameter: 14,
            fill: h,
            stroke: h,
            strokeWidth: 1
          }), () => {
            Ue.value = y;
          }, y === Ue.value)
        ),
        xe(),
        ie("bg-white", v.row({
          width: 14,
          height: 14,
          padding: 0,
          background: "#ffffff",
          borderColor: "#9ca3af",
          borderWidth: 1
        }, []), () => Lt("white"), re.value === "white"),
        ie("bg-black", v.row({
          width: 14,
          height: 14,
          padding: 0,
          background: "#111111",
          borderColor: "#9ca3af",
          borderWidth: 1
        }, []), () => Lt("black"), re.value === "black"),
        xe(),
        v.slider({
          value: (he.value - 1) / 9,
          label: "Size",
          onChange: (h) => {
            const y = h;
            typeof y.value == "number" && (he.value = Math.max(1, Math.min(10, Math.round((1 + y.value * 9) * 2) / 2)));
          }
        }),
        xe(),
        ie("line-solid", ce("—", 16), () => {
          le.value = "solid";
        }, le.value === "solid"),
        ie("line-dashed", ce("┅", 16), () => {
          le.value = "dashed";
        }, le.value === "dashed"),
        ie("line-dotted", ce("⋯", 16), () => {
          le.value = "dotted";
        }, le.value === "dotted"),
        xe(),
        ie("close", ce("❌", 14), () => {
          H.value = !1;
        })
      ])
    ]), ct = {
      children: Q,
      background: re.value === "white" ? "#e5e7eb" : re.value === "black" ? "#374151" : o.bg,
      offsetX: g.offsetX,
      offsetY: g.offsetY,
      scale: g.scale,
      onPointer: Hn,
      onWheel: (h) => {
        const y = h;
        if (!y || typeof y.deltaY != "number") return;
        const $ = g.scale, G = Math.min(4, Math.max(0.2, $ * Math.exp(y.deltaY * 15e-4)));
        if (Math.abs(G - $) < 1e-4) return;
        const D = typeof y.x == "number" ? y.x : 0, J = typeof y.y == "number" ? y.y : 0, oe = g.offsetX + D * $, Me = g.offsetY + J * $;
        g.scale = G, g.offsetX = oe - D * G, g.offsetY = Me - J * G, w.value += 1;
      },
      onMeasure: (h) => {
        const y = h;
        if (!y || typeof y != "object" || !y.measurements) return;
        let $ = !1;
        for (const G of Object.keys(y.measurements)) {
          const D = y.measurements[G];
          if (!D || typeof D.width != "number") continue;
          const J = G.startsWith("node-") ? G.slice(5) : G, oe = d[J];
          (!oe || Math.abs(oe.width - D.width) > 0.5 || Math.abs(oe.height - D.height) > 0.5) && (d[J] = { width: D.width, height: D.height }, $ = !0);
        }
        $ && (p.value += 1);
      },
      onViewport: (h) => {
        const y = h;
        y && typeof y.offsetX == "number" && (g.offsetX = y.offsetX, g.offsetY = y.offsetY ?? g.offsetY, g.scale = y.scale ?? g.scale);
      }
    };
    ct.panEnabled = !H.value, H.value && (ct.cursor = "pencil");
    const Zn = v.scroll(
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
        ...fr.map(
          ([h, y]) => v.row({ gap: 12 }, [
            v.text({ content: h, color: o.fg, size: 12 }),
            v.text({ content: y, color: o.fg, size: 12 })
          ])
        )
      ])
    );
    return te.value ? Zn : v.overlay([
      v.scroll(v.canvas(ct)),
      v.align({ alignment: "bottom-trailing", child: Ln }),
      v.align({ alignment: "leading", child: Wn }),
      v.align({ alignment: "bottom-leading", child: Kn }),
      ...H.value ? [v.align({ alignment: "bottom", child: Yn })] : []
    ]);
  });
});
export {
  xr as run
};
