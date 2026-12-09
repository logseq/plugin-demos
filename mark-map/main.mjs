const Zt = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class le extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const ai = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function c(e) {
  throw new le(e);
}
function Y(e) {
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
    const u = Y(a);
    return n += u, (u > 32768 || n > 65536) && c("Resource_limit"), a;
  }
  function s(a, u) {
    if ((++t > 4096 || u > 16 || (n += 16) > 65536) && c("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return r(a);
    if (typeof a == "number")
      return Number.isFinite(a) || c("Invalid_request"), a;
    (typeof a != "object" || i.has(a)) && c("Invalid_request");
    const d = Array.isArray(a), p = Object.getPrototypeOf(a);
    (d ? p !== Array.prototype : p !== Object.prototype && p !== null) && c("Invalid_request"), i.add(a);
    try {
      const f = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(f).some((w) => typeof w != "string") && c("Invalid_request"), d)
        return a.length > 4096 && c("Resource_limit"), Object.keys(f).length !== a.length + 1 && c("Invalid_request"), Array.from({ length: a.length }, (w, P) => {
          const O = f[String(P)];
          return (!O || !("value" in O)) && c("Invalid_request"), s(O.value, u + 1);
        });
      const g = /* @__PURE__ */ Object.create(null);
      for (const w of Object.keys(f)) {
        const P = f[w];
        "value" in P || c("Invalid_request"), g[r(w)] = s(P.value, u + 1);
      }
      return g;
    } finally {
      i.delete(a);
    }
  }
  return s(e, 0);
}
function $(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && c("Invalid_request"), e;
  if (typeof e == "string")
    return E(e), e.length || c("Invalid_request"), e;
  const t = E(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && c("Invalid_request"), { uuid: t.uuid };
}
function Qt(e) {
  if (e === void 0) return !1;
  const t = E(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && c("Invalid_request"), t.includeChildren === !0;
}
function li(e) {
  typeof e != "string" && c("Invalid_request"), E(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || c("Invalid_request"), t;
}
function Q(e) {
  return new Proxy(Object.freeze(e), {
    get(t, n, i) {
      if (n !== "then")
        return typeof n == "string" && !Object.prototype.hasOwnProperty.call(t, n) && c("Unsupported"), Reflect.get(t, n, i);
    }
  });
}
function vn(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function pt(e) {
  const t = E(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && c("Invalid_request");
  for (const [n, i] of Object.entries(t))
    ["properties", "schema"].includes(n) && c("Unsupported"), n === "customUUID" ? (typeof i != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      i
    )) && c("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(n) || typeof i != "boolean") && c("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && c("Invalid_request"), t;
}
function je(e, t = !1) {
  const n = E(e);
  (!n || typeof n != "object" || Array.isArray(n)) && c("Invalid_request");
  const i = Object.entries(n);
  i.length > 32 && c("Resource_limit");
  for (const [r, s] of i)
    nt(r), s === null ? t || c("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && c("Unsupported");
  return Object.fromEntries(i);
}
function ci(e) {
  const t = E(e);
  (!t || typeof t != "object" || Array.isArray(t)) && c("Invalid_request");
  for (const [n, i] of Object.entries(t))
    (n === "uuid" || n === "customUUID") && c("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof i != "boolean") && c("Invalid_request"), n === "keepUUID" && i && c("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function ui(e) {
  const t = E(e);
  let n = 0, i = 0;
  const r = (s) => {
    ++n > 32 && c("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && c("Invalid_request");
    for (const u of Object.keys(s))
      (u === "uuid" || u === "customUUID") && c("Unsupported"), ["content", "properties", "children"].includes(u) || c("Invalid_request");
    typeof s.content != "string" && c("Invalid_request");
    const a = je(
      "properties" in s ? s.properties : {}
    );
    return i += Object.keys(a).length, i > 32 && c("Resource_limit"), "children" in s && !Array.isArray(s.children) && c("Invalid_request"), {
      content: fe(s.content),
      properties: a,
      children: Array.isArray(s.children) ? s.children.map(r) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(r);
}
function Jt(e) {
  const t = E(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "properties")) && c("Invalid_request"), je("properties" in t ? t.properties : {});
}
function nt(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && c("Invalid_request"), Y(e) > 64 && c("Resource_limit"), e;
}
function fe(e) {
  return typeof e != "string" && c("Invalid_request"), E(e);
}
function hi(e, t, n = !1) {
  if (e === void 0) return;
  const i = E(e);
  (!i || typeof i != "object" || Array.isArray(i)) && c("Invalid_request");
  for (const [r, s] of Object.entries(i))
    t.includes(r) || c("Invalid_request"), n && typeof s != "boolean" && c("Invalid_request"), (!n || s !== !1) && c("Unsupported");
}
function fi(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || c("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > Zt.length || t.some((n) => !Zt.includes(n)) || new Set(t).size !== t.length) && c("Invalid_request"), Q({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let Be = null, it = null, vt = !1, me = !1;
const Ae = /* @__PURE__ */ new Set(), bt = [], rt = [];
let xt = 0;
function Et(e) {
  return Ae.add(e), Promise.prototype.then.call(
    e,
    () => Ae.delete(e),
    () => Ae.delete(e)
  ), e;
}
class di extends Promise {
  then(t, n) {
    return Et(super.then(t, n));
  }
}
function v(e) {
  if (!Be) return Promise.reject(new le("Invalid_request"));
  const t = e(Be).catch((n) => {
    throw typeof n == "string" && ai.has(n) ? new le(n) : n;
  });
  return Et(t);
}
function pi(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new le("Unsupported")) : vt ? e === void 0 ? Promise.resolve() : Promise.reject(new le("Unsupported")) : new di(
    (t, n) => bt.push({ callback: e, resolve: t, reject: n })
  );
}
function Se(e, t) {
  const n = t.map((i) => {
    if (i instanceof Error) {
      const r = Object.getOwnPropertyDescriptor(i, "message");
      return r ? ((!("value" in r) || typeof r.value != "string") && c("Invalid_request"), r.value) : "Error";
    }
    return typeof i == "string" ? i : JSON.stringify(E(i));
  }).join(" ");
  xt += Y(n), (xt > 8192 || rt.length >= 32) && c("Resource_limit"), rt.push({ level: e, text: n });
}
function en(e, ...t) {
  (typeof e != "string" || !e.length) && c("Invalid_request");
  const n = E({ query: e, inputs: t });
  return v(
    (i) => i.datascriptQuery(n.query, n.inputs)
  );
}
function _i(e) {
  const t = E(e);
  return (!t || typeof t.text != "string" || !t.text.length) && c("Invalid_request"), v((n) => n.querySimple(t));
}
const bn = /* @__PURE__ */ new Map(), tn = /* @__PURE__ */ new Map();
function gi(e) {
  return v(
    (t) => t.allocateCallback(
      (n, i) => ze(n, async () => (await e(i ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && c("Invalid_request"), t.slot));
}
function yi(e, t, n) {
  n.set(e, t);
  let i = tn.get(e);
  return i || (i = gi((r) => {
    const s = bn.get(e);
    if (s) return s(r);
  }), tn.set(e, i)), i;
}
function Pt(e) {
  for (const [t, n] of e) bn.set(t, n);
}
async function Ee(e, t, n, i) {
  if (t > 64 && c("Resource_limit"), e !== null && typeof e == "object" && qt.has(e))
    return await Ee(e.value, t, n, i);
  if (typeof e == "function")
    return { slot: await yi(n.join("/"), e, i) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return Y(e) > 65536 && c("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || c("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && c("Resource_limit");
    const r = [];
    for (let s = 0; s < e.length; s++)
      r.push(await Ee(e[s], t + 1, [...n, String(s)], i));
    return r;
  }
  if (typeof e == "object") {
    const r = Object.getPrototypeOf(e);
    r !== Object.prototype && r !== null && c("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e))
      Y(a) > 128 && c("Resource_limit"), s[a] = await Ee(
        e[a],
        t + 1,
        [...n, a],
        i
      );
    return s;
  }
  c("Invalid_request");
}
const kt = /* @__PURE__ */ new Map();
let _t = !1;
function mi() {
  if (_t || kt.size === 0) return;
  _t = !0;
  const e = Promise.resolve().then(async () => {
    _t = !1;
    for (const [t, n] of kt)
      try {
        const i = /* @__PURE__ */ new Map(), r = await Ee(await n(), 0, [t], i);
        await v((s) => s.setUiTree(t, r)), Pt(i);
      } catch (i) {
        if (i instanceof le && i.code === "Invalid_request")
          return;
        Se("error", [
          i instanceof Error ? i : String(i)
        ]);
      }
  });
  Et(e);
}
const qt = /* @__PURE__ */ new WeakSet();
function vi(e) {
  let t = e;
  const n = {
    get value() {
      return t;
    },
    set value(i) {
      Object.is(i, t) || (t = i, mi());
    }
  };
  return qt.add(n), n;
}
function gt(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && c("Invalid_request"), Y(e) > 64 && c("Resource_limit"), e;
}
function N(e, t, n) {
  for (const i of Object.keys(e))
    t.includes(i) || c("Invalid_request");
  typeof n != "string" && c("Invalid_request");
}
function C(e, t) {
  return Object.freeze({ type: e, ...t });
}
const y = Q({
  text(e) {
    return typeof e == "string" ? C("text", { content: e }) : (N(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"], "text"), C("text", e));
  },
  button(e) {
    return N(e, ["label", "onPress", "variant", "icon", "children"], "button"), typeof e.onPress != "function" && c("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && c("Invalid_request"), C("button", e);
  },
  input(e) {
    return N(e, ["value", "placeholder", "onChange", "onSubmit"], "input"), typeof e.onChange != "function" && c("Invalid_request"), C("text-input", e);
  },
  checkbox(e) {
    return N(e, ["checked", "label", "onToggle"], "checkbox"), typeof e.onToggle != "function" && c("Invalid_request"), C("checkbox", e);
  },
  link(e) {
    return N(e, ["label", "url"], "link"), C("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? C("column", { children: e }) : (N(e, ["gap", "padding", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "shrink", "children"], "column"), C("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? C("row", { children: e }) : (N(e, ["gap", "padding", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "shrink", "children"], "row"), C("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return C("grid", { columns: 1, children: e });
    N(e, ["columns", "gap", "padding", "children"], "grid");
    const n = e.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && qt.has(n)) && c("Invalid_request"), C("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return N(e, ["diameter", "fill", "stroke", "strokeWidth"], "circle"), C("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return N(e, ["value", "label", "onChange"], "slider"), typeof e.onChange != "function" && c("Invalid_request"), C("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? C("overlay", { children: e }) : (N(e, ["alignment", "children"], "overlay"), C("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return N(e, ["alignment", "child"], "align"), C("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return N(e, ["child", "opacity", "onHover"], "hoverable"), typeof e.onHover != "function" && c("Invalid_request"), C("hoverable", e);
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
    return Array.isArray(e) ? C("canvas", { children: e }) : (N(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "onPointer", "onWheel", "onViewport", "onMeasure"], "canvas"), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean") && c("Invalid_request"), C("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return N(e, ["key", "x", "y", "measure", "child"], "positioned"), e.measure !== void 0 && typeof e.measure != "boolean" && c("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return N(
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
    return N(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"], "image"), C("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return N(e, ["kind", "url", "width", "height"], "media"), e.kind !== "audio" && e.kind !== "video" && c("Invalid_request"), C("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return N(e, ["tex", "display", "color", "fontSize"], "math"), C("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? C("rich-text", { runs: e }) : (N(e, ["runs"], "rich-text"), C("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return N(e, ["key", "group", "child"], "drop-target"), C("drop-target", e);
  },
  dragSource(e) {
    N(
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
    return N(e, ["uuid", "editable"], "block"), C("block", e);
  }
});
function tt(e, t, n) {
  if (!me) return Promise.reject(new le("Unsupported"));
  typeof n != "function" && c("Invalid_request");
  const i = E(t);
  (!i || typeof i.key != "string" || typeof i.label != "string" || !i.key.length || !i.label.length || i.key.length > 64 || i.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(i.key)) && c("Invalid_request"), e === "shortcut" && typeof i.binding != "string" && c("Invalid_request");
  const r = {
    kind: e,
    key: i.key,
    label: i.label
  };
  return typeof i.icon == "string" && (r.icon = i.icon), typeof i.text == "string" && i.text.length > 0 && i.text.length <= 8 && (r.text = i.text), i.flip === !0 && (r.flip = !0), typeof i.binding == "string" && (r.binding = i.binding), v(
    (s) => s.registerChrome(
      E(r),
      (a, u) => ze(a, async () => (await n(u), []))
    )
  );
}
function nn(e) {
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
const rn = {
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, sn = {
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function ge(e, t) {
  return typeof t != "function" && c("Invalid_request"), rn[e].push(t), sn[e] ? Promise.resolve() : v(
    (n) => n.subscribeEvent(
      e,
      (i, r) => ze(i, async () => {
        const s = E(r);
        for (const a of rn[e]) await a(s);
        return [];
      })
    )
  ).then(() => {
    sn[e] = !0;
  });
}
const bi = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], xi = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function ki(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) return e;
  const t = Object.create(Object.getPrototypeOf(e));
  for (const n of Reflect.ownKeys(e)) {
    const i = Object.getOwnPropertyDescriptor(e, n);
    i && (typeof n == "string" && (n === "method" || n === "headers" || n === "body") && "value" in i && i.value === void 0 || Object.defineProperty(t, n, i));
  }
  return t;
}
function on(e) {
  const t = E(ki(e));
  (!t || typeof t != "object" || Array.isArray(t)) && c("Invalid_request");
  const n = t;
  for (const u of Object.keys(n))
    ["url", "method", "headers", "body"].includes(u) || c("Invalid_request");
  const i = typeof n.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(n.url)?.[1] : void 0;
  (typeof n.url != "string" || i === void 0 || i.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(i)) && c("Invalid_request"), Y(n.url) > 2048 && c("Resource_limit");
  const r = n.method === void 0 ? "GET" : String(n.method).toUpperCase();
  bi.includes(r) || c("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (n.headers !== void 0) {
    (!n.headers || typeof n.headers != "object" || Array.isArray(n.headers)) && c("Invalid_request");
    const u = Object.entries(n.headers);
    u.length > 32 && c("Resource_limit");
    const d = /* @__PURE__ */ new Set();
    for (const [p, f] of u) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(p) || Y(p) > 64 || typeof f != "string" || /[\u0000-\u001f\u007f]/.test(f)) && c("Invalid_request"), Y(f) > 2048 && c("Resource_limit");
      const g = p.toLowerCase();
      (xi.has(g) || d.has(g)) && c("Invalid_request"), d.add(g), s[p] = f;
    }
  }
  n.body !== void 0 && (typeof n.body != "string" && c("Invalid_request"), Y(n.body) > 24 * 1024 && c("Resource_limit"));
  const a = { url: n.url, method: r, headers: s };
  return typeof n.body == "string" && (a.body = n.body), E(a);
}
function wi(e) {
  const t = E(e);
  (!t || typeof t != "object" || Array.isArray(t)) && c("Invalid_request");
  const n = t;
  return (typeof n.status != "number" || !Number.isInteger(n.status) || !n.headers || typeof n.headers != "object" || Array.isArray(n.headers) || typeof n.body != "string") && c("Invalid_request"), Q({
    status: n.status,
    headers: vn(n.headers),
    body: n.body
  });
}
const Re = /* @__PURE__ */ new Map();
let yt = null;
function Ii(e) {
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
async function Si(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const n = Re.get(t);
  if (!n) return;
  const i = e.type;
  i === "response" && n.onResponse ? await n.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: vn(
      e.headers || {}
    )
  }) : i === "chunk" && n.onChunk ? await n.onChunk(typeof e.chunk == "string" ? e.chunk : "") : i === "done" ? (Re.delete(t), n.onDone && await n.onDone({ truncated: e.truncated === !0 })) : i === "error" && (Re.delete(t), n.onError && await n.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function Ai() {
  return yt || (yt = ge(
    "network",
    (e) => Si(e)
  )), yt;
}
async function an(e, t, n) {
  typeof n != "function" && c("Invalid_request");
  const i = E(t), r = ["key", "title", "width", "height", "chrome"];
  (!i || typeof i != "object" || Array.isArray(i) || Object.keys(i).some((p) => !r.includes(p)) || typeof i.key != "string" || typeof i.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(i.key) || !i.title.length || i.width !== void 0 && (typeof i.width != "number" || i.width <= 0 || i.width > 1) || i.height !== void 0 && (typeof i.height != "number" || i.height <= 0 || i.height > 1) || i.chrome !== void 0 && i.chrome !== "framed" && i.chrome !== "frameless") && c("Invalid_request"), (Y(i.key) > 64 || Y(i.title) > 128) && c("Resource_limit");
  const s = i.key, a = { key: s, title: i.title, kind: e };
  typeof i.width == "number" && (a.width = i.width), typeof i.height == "number" && (a.height = i.height), typeof i.chrome == "string" && (a.chrome = i.chrome), await v((p) => p.registerSurface(a)), kt.set(s, n);
  const u = /* @__PURE__ */ new Map(), d = await Ee(await n(), 0, [s], u);
  await v((p) => p.setUiTree(s, d)), Pt(u);
}
const x = Q({
  ready: pi,
  get baseInfo() {
    return it || c("Invalid_request"), it;
  },
  Editor: Q({
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return ge("macro-render", e);
    },
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(e) {
      (e === null || typeof e != "object") && c("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await v((n) => n.setBulletThreading(t));
    },
    insertBatchBlock(e, t, n = {}) {
      const i = $(e), r = ui(t), s = ci(n);
      return v((a) => a.insertBatchBlock(i, r, s));
    },
    prependBlockInPage(e, t, n = {}) {
      const i = $(e), r = fe(t), s = Jt(n);
      return v(
        (a) => a.insertPageBlock(i, r, "prepend", s)
      );
    },
    appendBlockInPage(e, t, n = {}) {
      const i = $(e), r = fe(t), s = Jt(n);
      return v(
        (a) => a.insertPageBlock(i, r, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const n = $(e), i = je(t, !0);
      return v((r) => r.patchBlockProperties(n, i)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const n = $(e), i = je(t);
      return v((r) => r.patchBlockProperties(n, i)).then(
        () => {
        }
      );
    },
    createBlock(e, t, n = {}) {
      const i = $(e), r = fe(t), s = E(n);
      (!s || typeof s != "object" || Array.isArray(s)) && c("Invalid_request");
      const { properties: a = {}, ...u } = s, d = je(a), p = pt(u);
      return v(
        (f) => f.createBlockWithProperties(i, r, p, d)
      );
    },
    getCurrentPageBlocksTree() {
      return v((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return v((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const n = $(e), i = li(t);
      return v((r) => r.getBlockProperty(n, i));
    },
    getPageProperties(e) {
      const t = $(e);
      return v((n) => n.getPageProperties(t));
    },
    getTodayPage() {
      return v((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && c("Unsupported"), v((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = $(e);
      return v((n) => n.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = $(e);
      return v((n) => n.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = $(e);
      return v((n) => n.removeBlock(t));
    },
    moveBlock(e, t, n = {}) {
      const i = $(e), r = $(t), s = E(n);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([a, u]) => !["before", "children"].includes(a) || typeof u != "boolean"
      ) || s.before && s.children) && c("Invalid_request"), v((a) => a.moveBlock(i, r, s));
    },
    createPage(e, t, n = {}) {
      const i = fe(e), r = E(n);
      if (i.trim() || c("Invalid_request"), t !== void 0) {
        const s = E(t);
        (!s || typeof s != "object" || Array.isArray(s)) && c("Invalid_request"), Object.keys(s).length && c("Unsupported");
      }
      (!r || typeof r != "object" || Array.isArray(r)) && c("Invalid_request");
      for (const [s, a] of Object.entries(r))
        s === "customUUID" ? (typeof a != "string" && c("Invalid_request"), pt({ customUUID: a })) : s === "redirect" ? a !== !1 && c("Unsupported") : ["journal", "class", "schema"].includes(s) ? c("Unsupported") : c("Invalid_request");
      return v((s) => s.createPage(i, r));
    },
    renamePage(e, t) {
      const n = $(e), i = fe(t);
      return i.trim() || c("Invalid_request"), v((r) => r.renamePage(n, i));
    },
    deletePage(e) {
      const t = $(e);
      return v((n) => n.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = $(e);
      return v((n) => n.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = $(e);
      return v((n) => n.getSiblingBlock("next", t));
    },
    async checkEditing() {
      return (await v((e) => e.getEditingState()))?.blockUuid ?? !1;
    },
    async getEditingBlockContent() {
      return (await v((e) => e.getEditingState()))?.text ?? null;
    },
    getCurrentBlock: () => v((e) => e.getCurrentBlock()),
    getCurrentPage: () => v((e) => e.getCurrentPage()),
    getBlock(e, t) {
      const n = Qt(t), i = $(e);
      return v(
        (r) => n ? r.getBlockTree(i) : r.getBlock(i)
      );
    },
    getPage(e, t) {
      Qt(t) && c("Unsupported");
      const n = $(e);
      return v((i) => i.getPage(n));
    },
    getBlockProperties(e) {
      const t = $(e);
      return v((n) => n.getBlockProperties(t));
    },
    insertBlock(e, t, n) {
      const i = $(e), r = fe(t), s = pt(n);
      return v((a) => a.insertBlock(i, r, s));
    },
    updateBlock(e, t, n = {}) {
      const i = $(e), r = fe(t), s = E(n);
      (!s || typeof s != "object" || Array.isArray(s)) && c("Invalid_request");
      for (const u of Object.keys(s))
        u === "schema" && c("Unsupported"), u !== "properties" && c("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && c("Invalid_request"), Object.keys(a).length > 32 && c("Resource_limit");
      for (const [u, d] of Object.entries(a))
        nt(u), d !== null && !["string", "number", "boolean"].includes(typeof d) && c("Unsupported");
      return v(
        (u) => u.updateBlock(
          i,
          r,
          a
        )
      );
    },
    upsertBlockProperty(e, t, n, i) {
      const r = $(e), s = nt(t), a = E(n);
      return a === null && c("Invalid_request"), typeof a != "string" && typeof a != "number" && typeof a != "boolean" && c("Unsupported"), hi(i, ["reset", "entityId"], !0), v((u) => u.upsertBlockProperty(r, s, a));
    },
    removeBlockProperty(e, t) {
      const n = $(e), i = nt(t);
      return v((r) => r.removeBlockProperty(n, i));
    },
    getPageLinkedReferences(e) {
      const t = $(e);
      return v((n) => n.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return tt("block-context-menu", e, t);
    }
  }),
  DB: Q({
    q: en,
    datascriptQuery: en,
    querySimple: _i
  }),
  state: vi,
  ui: y,
  useSettingsSchema(e) {
    if (!me) return Promise.reject(new le("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && c("Invalid_request");
    const t = e.map((n) => {
      const i = E(n);
      return (!i || typeof i != "object" || Array.isArray(i) || typeof i.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(i.key) || !["boolean", "number", "string", "enum"].includes(String(i.type))) && c("Invalid_request"), i.type === "enum" && !Array.isArray(i.choices) && c("Invalid_request"), i;
    });
    return v((n) => n.useSettingsSchema(t));
  },
  Settings: Q({
    async all() {
      const e = await v((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && c("Invalid_request"), e;
    },
    async get(e) {
      const t = await v((i) => i.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && c("Invalid_request");
      const n = t;
      return Object.prototype.hasOwnProperty.call(n, e) ? n[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && c("Invalid_request");
      const n = E(t);
      return typeof n != "boolean" && typeof n != "number" && typeof n != "string" && c("Unsupported"), v((i) => i.updateSetting(e, n));
    }
  }),
  Network: Q({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = on(e);
      return wi(await v((n) => n.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const n = on(e), i = Ii(t);
      await Ai();
      const r = E(await v((a) => a.networkFetchStream(n)));
      (!r || typeof r != "object" || Array.isArray(r) || typeof r.streamId != "number" || !Number.isInteger(
        r.streamId
      )) && c("Invalid_request");
      const s = r.streamId;
      return Re.set(s, i), Q({
        streamId: s,
        async cancel() {
          Re.delete(s), await v((a) => a.networkCancelStream(s));
        }
      });
    }
  }),
  UI: Q({
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(e) {
      typeof e != "string" && c("Invalid_request"), await v((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, n) {
      const i = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(i)) && c("Invalid_request");
      const r = await v((a) => a.showToast(e, i)), s = E(r);
      return typeof s.key == "string" ? s.key : "";
    },
    registerPanel(e) {
      if (!me) return Promise.reject(new le("Unsupported"));
      const t = E(e);
      (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 2 || typeof t.key != "string" || typeof t.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t.key) || !t.title.length) && c("Invalid_request"), (Y(t.key) > 64 || Y(t.title) > 128) && c("Resource_limit");
      const n = { key: t.key, title: t.title };
      return v((i) => i.registerSurface(n));
    },
    async setTree(e, t) {
      const n = gt(e), i = /* @__PURE__ */ new Map(), r = await Ee(t, 0, [n], i);
      await v((s) => s.setUiTree(n, r)), Pt(i);
    },
    async panel(e, t) {
      return an("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return an("popup", e, t);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(e, t) {
      (typeof e != "string" || typeof t != "boolean") && c("Invalid_request"), await v((n) => n.setSurfaceVisible(e, t));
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
      await v((n) => n.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const n = gt(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && c("Invalid_request"), await v((i) => i.exportSurfacePng(n, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const n = gt(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && c("Invalid_request"), await v((i) => i.exportSurfaceSvg(n, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return ge("key", e);
    }
  }),
  App: Q({
    navigate(e) {
      return v((t) => t.navigate(nn(e)));
    },
    openInSidebar(e) {
      return v((t) => t.openInSidebar(nn(e)));
    },
    /* Browser-style navigation history. These are the portable equivalent
       of Logseq's go/backward and go/forward command invocations. */
    navigateBack() {
      return v((e) => e.navigateBack());
    },
    navigateForward() {
      return v((e) => e.navigateForward());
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
      return tt("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return tt("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return tt("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return ge("settings", e);
    },
    onThemeModeChanged(e) {
      return ge("theme", e);
    },
    onGraphChanged(e) {
      return ge("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return ge("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = E(await v((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && c("Invalid_request"), e;
    }
  }),
  Commands: Q({
    registerEditorCommand(e, t) {
      if (!me) return Promise.reject(new le("Unsupported"));
      typeof t != "function" && c("Invalid_request");
      const n = E(e);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((r) => {
        const s = r.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && c("Invalid_request"), (Y(n.key) > 64 || Y(n.label) > 128) && c("Resource_limit");
      const i = { key: n.key, label: n.label };
      return v(
        (r) => r.registerEditorCommand(
          i,
          (s) => ze(s, async () => {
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
  value: Q({
    log: (...e) => Se("info", e),
    info: (...e) => Se("info", e),
    warn: (...e) => Se("warn", e),
    error: (...e) => Se("error", e),
    debug: (...e) => Se("debug", e)
  })
});
async function xn() {
  for (; ; ) {
    for (; Ae.size; ) await Promise.allSettled([...Ae]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), Ae.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function ze(e, t) {
  Be && c("Invalid_request"), Be = e;
  try {
    const n = await t();
    return await xn(), n;
  } finally {
    try {
      for (; rt.length; ) {
        const n = rt.shift();
        await v((i) => i.log(n.level, n.text));
      }
      xt = 0;
    } finally {
      Be = null;
    }
  }
}
async function $r(e) {
  if (me && c("Invalid_request"), vt) return [];
  me = !0;
  try {
    return await ze(e, async () => {
      it = fi(await v((n) => n.getPluginInfo())), vt = !0;
      const t = [];
      for (const n of bt.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const i = n.callback?.(it);
            return n.resolve(), i;
          }).then(
            () => n.resolve(),
            (i) => {
              throw n.reject(i), i;
            }
          )
        );
      return await Promise.all(t), await xn(), [];
    });
  } catch (t) {
    for (const n of bt.splice(0))
      n.reject(t);
    throw t;
  } finally {
    me = !1;
  }
}
function Ei(e) {
  var t = 0, n = e.children, i = n && n.length;
  if (!i) t = 1;
  else for (; --i >= 0; ) t += n[i].value;
  e.value = t;
}
function Pi() {
  return this.eachAfter(Ei);
}
function qi(e) {
  var t = this, n, i = [t], r, s, a;
  do
    for (n = i.reverse(), i = []; t = n.pop(); )
      if (e(t), r = t.children, r) for (s = 0, a = r.length; s < a; ++s)
        i.push(r[s]);
  while (i.length);
  return this;
}
function Ci(e) {
  for (var t = this, n = [t], i, r; t = n.pop(); )
    if (e(t), i = t.children, i) for (r = i.length - 1; r >= 0; --r)
      n.push(i[r]);
  return this;
}
function Ti(e) {
  for (var t = this, n = [t], i = [], r, s, a; t = n.pop(); )
    if (i.push(t), r = t.children, r) for (s = 0, a = r.length; s < a; ++s)
      n.push(r[s]);
  for (; t = i.pop(); )
    e(t);
  return this;
}
function $i(e) {
  return this.eachAfter(function(t) {
    for (var n = +e(t.data) || 0, i = t.children, r = i && i.length; --r >= 0; ) n += i[r].value;
    t.value = n;
  });
}
function Mi(e) {
  return this.eachBefore(function(t) {
    t.children && t.children.sort(e);
  });
}
function Oi(e) {
  for (var t = this, n = Ni(t, e), i = [t]; t !== n; )
    t = t.parent, i.push(t);
  for (var r = i.length; e !== n; )
    i.splice(r, 0, e), e = e.parent;
  return i;
}
function Ni(e, t) {
  if (e === t) return e;
  var n = e.ancestors(), i = t.ancestors(), r = null;
  for (e = n.pop(), t = i.pop(); e === t; )
    r = e, e = n.pop(), t = i.pop();
  return r;
}
function ji() {
  for (var e = this, t = [e]; e = e.parent; )
    t.push(e);
  return t;
}
function Bi() {
  var e = [];
  return this.each(function(t) {
    e.push(t);
  }), e;
}
function Ri() {
  var e = [];
  return this.eachBefore(function(t) {
    t.children || e.push(t);
  }), e;
}
function zi() {
  var e = this, t = [];
  return e.each(function(n) {
    n !== e && t.push({ source: n.parent, target: n });
  }), t;
}
function Ct(e, t) {
  var n = new st(e), i = +e.value && (n.value = e.value), r, s = [n], a, u, d, p;
  for (t == null && (t = Di); r = s.pop(); )
    if (i && (r.value = +r.data.value), (u = t(r.data)) && (p = u.length))
      for (r.children = new Array(p), d = p - 1; d >= 0; --d)
        s.push(a = r.children[d] = new st(u[d])), a.parent = r, a.depth = r.depth + 1;
  return n.eachBefore(Hi);
}
function Ui() {
  return Ct(this).eachBefore(Xi);
}
function Di(e) {
  return e.children;
}
function Xi(e) {
  e.data = e.data.data;
}
function Hi(e) {
  var t = 0;
  do
    e.height = t;
  while ((e = e.parent) && e.height < ++t);
}
function st(e) {
  this.data = e, this.depth = this.height = 0, this.parent = null;
}
st.prototype = Ct.prototype = {
  constructor: st,
  count: Pi,
  each: qi,
  eachAfter: Ti,
  eachBefore: Ci,
  sum: $i,
  sort: Mi,
  path: Oi,
  ancestors: ji,
  descendants: Bi,
  leaves: Ri,
  links: zi,
  copy: Ui
};
const Li = "2.1.2", Wi = {
  version: Li
}, { version: Gi } = Wi, Fi = Object.freeze({
  children: (e) => e.children,
  nodeSize: (e) => e.data.size,
  spacing: 0
});
function wn(e) {
  const t = Object.assign({}, Fi, e);
  function n(u) {
    const d = t[u];
    return typeof d == "function" ? d : () => d;
  }
  function i(u) {
    const d = a(s(), u, (p) => p.children);
    return d.update(), d.data;
  }
  function r() {
    const u = n("nodeSize"), d = n("spacing");
    return class kn extends Ct.prototype.constructor {
      constructor(f) {
        super(f);
      }
      copy() {
        const f = a(this.constructor, this, (g) => g.children);
        return f.each((g) => g.data = g.data.data), f;
      }
      get size() {
        return u(this);
      }
      spacing(f) {
        return d(this, f);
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
        const f = this.ancestors();
        return f[f.length - 1];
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
          (f, g) => kn.maxExtents(f, g.extents),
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
      static maxExtents(f, g) {
        return {
          top: Math.min(f.top, g.top),
          bottom: Math.max(f.bottom, g.bottom),
          left: Math.min(f.left, g.left),
          right: Math.max(f.right, g.right)
        };
      }
    };
  }
  function s() {
    const u = r(), d = n("nodeSize"), p = n("spacing");
    return class extends u {
      constructor(f) {
        super(f), Object.assign(this, {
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
        return d(this.data);
      }
      spacing(f) {
        return p(this.data, f.data);
      }
      get x() {
        return this.data.x;
      }
      set x(f) {
        this.data.x = f;
      }
      get y() {
        return this.data.y;
      }
      set y(f) {
        this.data.y = f;
      }
      update() {
        return In(this), Sn(this), this;
      }
    };
  }
  function a(u, d, p) {
    const f = (g, w) => {
      const P = new u(g);
      Object.assign(P, {
        parent: w,
        depth: w === null ? 0 : w.depth + 1,
        height: 0,
        length: 1
      });
      const O = p(g) || [];
      return P.children = O.length === 0 ? null : O.map((D) => f(D, P)), P.children && Object.assign(P, P.children.reduce(
        (D, V) => ({
          height: Math.max(D.height, V.height + 1),
          length: D.length + V.length
        }),
        P
      )), P;
    };
    return f(d, null);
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
    hierarchy(u, d) {
      const p = typeof d > "u" ? t.children : d;
      return a(r(), u, p);
    },
    dump(u) {
      const d = n("nodeSize"), p = (f) => (g) => {
        const w = f + "  ", P = f + "    ", { x: O, y: D } = g, V = d(g), j = g.children || [], H = j.length === 0 ? " " : `,${w}children: [${P}${j.map(p(P)).join(P)}${w}],${f}`;
        return `{ size: [${V.join(", ")}],${w}x: ${O}, y: ${D}${H}},`;
      };
      return p(`
`)(u);
    }
  }), i;
}
wn.version = Gi;
const In = (e, t = 0) => (e.y = t, (e.children || []).reduce((n, i) => {
  const [r, s] = n;
  In(i, e.y + e.ySize);
  const a = (r === 0 ? i.lExt : i.rExt).bottom;
  r !== 0 && Vi(e, r, s);
  const u = ir(a, r, s);
  return [r + 1, u];
}, [0, null]), Yi(e), nr(e), e), Sn = (e, t, n) => {
  typeof t > "u" && (t = -e.relX - e.prelim, n = 0);
  const i = t + e.relX;
  return e.relX = i + e.prelim - n, e.prelim = 0, e.x = n + e.relX, (e.children || []).forEach((r) => Sn(r, i, e.x)), e;
}, Yi = (e) => {
  (e.children || []).reduce((t, n) => {
    const [i, r] = t, s = i + n.shift, a = r + s + n.change;
    return n.relX += a, [s, a];
  }, [0, 0]);
}, Vi = (e, t, n) => {
  const i = e.children[t - 1], r = e.children[t];
  let s = i, a = i.relX, u = r, d = r.relX, p = !0;
  for (; s && u; ) {
    s.bottom > n.lowY && (n = n.next);
    const f = a + s.prelim - (d + u.prelim) + s.xSize / 2 + u.xSize / 2 + s.spacing(u);
    (f > 0 || f < 0 && p) && (d += f, Ki(r, f), Zi(e, t, n.index, f)), p = !1;
    const g = s.bottom, w = u.bottom;
    g <= w && (s = Ji(s), s && (a += s.relX)), g >= w && (u = Qi(u), u && (d += u.relX));
  }
  !s && u ? er(e, t, u, d) : s && !u && tr(e, t, s, a);
}, Ki = (e, t) => {
  e.relX += t, e.lExtRelX += t, e.rExtRelX += t;
}, Zi = (e, t, n, i) => {
  const r = e.children[t], s = t - n;
  if (s > 1) {
    const a = i / s;
    e.children[n + 1].shift += a, r.shift -= a, r.change -= i - a;
  }
}, Qi = (e) => e.hasChildren ? e.firstChild : e.lThr, Ji = (e) => e.hasChildren ? e.lastChild : e.rThr, er = (e, t, n, i) => {
  const r = e.firstChild, s = r.lExt, a = e.children[t];
  s.lThr = n;
  const u = i - n.relX - r.lExtRelX;
  s.relX += u, s.prelim -= u, r.lExt = a.lExt, r.lExtRelX = a.lExtRelX;
}, tr = (e, t, n, i) => {
  const r = e.children[t], s = r.rExt, a = e.children[t - 1];
  s.rThr = n;
  const u = i - n.relX - r.rExtRelX;
  s.relX += u, s.prelim -= u, r.rExt = a.rExt, r.rExtRelX = a.rExtRelX;
}, nr = (e) => {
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
}, ir = (e, t, n) => {
  for (; n !== null && e >= n.lowY; )
    n = n.next;
  return {
    lowY: e,
    index: t,
    next: n
  };
}, Ne = Math.PI, wt = 2 * Ne, ye = 1e-6, rr = wt - ye;
function An(e) {
  this._ += e[0];
  for (let t = 1, n = e.length; t < n; ++t)
    this._ += arguments[t] + e[t];
}
function sr(e) {
  let t = Math.floor(e);
  if (!(t >= 0)) throw new Error(`invalid digits: ${e}`);
  if (t > 15) return An;
  const n = 10 ** t;
  return function(i) {
    this._ += i[0];
    for (let r = 1, s = i.length; r < s; ++r)
      this._ += Math.round(arguments[r] * n) / n + i[r];
  };
}
function En(e, t, n, i) {
  return e === n && t === i;
}
function or(e) {
  const t = Math.floor(e);
  if (!(t <= 15)) return En;
  const n = 10 ** t, i = function(r) {
    return Math.round(r * n);
  };
  return function(r, s, a, u) {
    return i(r) === i(a) && i(s) === i(u);
  };
}
class ar {
  constructor(t) {
    this._x0 = this._y0 = // start of current subpath
    this._x1 = this._y1 = null, this._ = "", this._append = t == null ? An : sr(t), this._equal = t == null ? En : or(t);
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
    let a = this._x1, u = this._y1, d = i - t, p = r - n, f = a - t, g = u - n, w = f * f + g * g;
    if (this._x1 === null)
      this._append`M${this._x1 = t},${this._y1 = n}`;
    else if (w > ye) if (!(Math.abs(g * d - p * f) > ye) || !s)
      this._append`L${this._x1 = t},${this._y1 = n}`;
    else {
      let P = i - a, O = r - u, D = d * d + p * p, V = P * P + O * O, j = Math.sqrt(D), H = Math.sqrt(w), ve = s * Math.tan((Ne - Math.acos((D + w - V) / (2 * j * H))) / 2), te = ve / H, Pe = ve / j;
      Math.abs(te - 1) > ye && this._append`L${t + te * f},${n + te * g}`, this._append`A${s},${s},0,0,${+(g * P > f * O)},${this._x1 = t + Pe * d},${this._y1 = n + Pe * p}`;
    }
  }
  arc(t, n, i, r, s, a) {
    if (t = +t, n = +n, i = +i, a = !!a, i < 0) throw new Error(`negative radius: ${i}`);
    let u = i * Math.cos(r), d = i * Math.sin(r), p = t + u, f = n + d, g = 1 ^ a, w = a ? r - s : s - r;
    if (this._x1 === null ? this._append`M${p},${f}` : (Math.abs(this._x1 - p) > ye || Math.abs(this._y1 - f) > ye) && this._append`L${p},${f}`, !!i) {
      if (w < 0 && (w = w % wt + wt), w > rr)
        this._append`A${i},${i},0,1,${g},${t - u},${n - d}A${i},${i},0,1,${g},${this._x1 = p},${this._y1 = f}`;
      else if (w > ye) {
        const P = t + i * Math.cos(s), O = n + i * Math.sin(s);
        if (w >= Ne && this._equal(p, f, P, O)) {
          w /= 2;
          let D = r + w;
          this._append`A${i},${i},0,${+(w >= Ne)},${g},${t + i * Math.cos(D)},${n + i * Math.sin(D)}`;
        }
        this._append`A${i},${i},0,${+(w >= Ne)},${g},${this._x1 = P},${this._y1 = O}`;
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
function ln(e) {
  return function() {
    return e;
  };
}
const cn = 1e-12;
function lr(e) {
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
  }, () => new ar(t);
}
var cr = Array.prototype.slice;
function ur(e) {
  return e[0];
}
function hr(e) {
  return e[1];
}
class fr {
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
function dr(e) {
  return new fr(e, !0);
}
function pr(e) {
  return e.source;
}
function _r(e) {
  return e.target;
}
function gr(e) {
  let t = pr, n = _r, i = ur, r = hr, s = null, a = null, u = lr(d);
  function d() {
    let p;
    const f = cr.call(arguments), g = t.apply(this, f), w = n.apply(this, f);
    if (s == null && (a = e(p = u())), a.lineStart(), f[0] = g, a.point(+i.apply(this, f), +r.apply(this, f)), f[0] = w, a.point(+i.apply(this, f), +r.apply(this, f)), a.lineEnd(), p) return a = null, p + "" || null;
  }
  return d.source = function(p) {
    return arguments.length ? (t = p, d) : t;
  }, d.target = function(p) {
    return arguments.length ? (n = p, d) : n;
  }, d.x = function(p) {
    return arguments.length ? (i = typeof p == "function" ? p : ln(+p), d) : i;
  }, d.y = function(p) {
    return arguments.length ? (r = typeof p == "function" ? p : ln(+p), d) : r;
  }, d.context = function(p) {
    return arguments.length ? (p == null ? s = a = null : a = e(s = p), d) : s;
  }, d;
}
function yr() {
  return gr(dr);
}
function ot() {
}
function un(e, t, n) {
  e._context.bezierCurveTo(
    (2 * e._x0 + e._x1) / 3,
    (2 * e._y0 + e._y1) / 3,
    (e._x0 + 2 * e._x1) / 3,
    (e._y0 + 2 * e._y1) / 3,
    (e._x0 + 4 * e._x1 + t) / 6,
    (e._y0 + 4 * e._y1 + n) / 6
  );
}
function Tt(e) {
  this._context = e;
}
Tt.prototype = {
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
        un(this, this._x1, this._y1);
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
        un(this, e, t);
        break;
    }
    this._x0 = this._x1, this._x1 = e, this._y0 = this._y1, this._y1 = t;
  }
};
function Pn(e, t) {
  this._basis = new Tt(e), this._beta = t;
}
Pn.prototype = {
  lineStart: function() {
    this._x = [], this._y = [], this._basis.lineStart();
  },
  lineEnd: function() {
    var e = this._x, t = this._y, n = e.length - 1;
    if (n > 0)
      for (var i = e[0], r = t[0], s = e[n] - i, a = t[n] - r, u = -1, d; ++u <= n; )
        d = u / n, this._basis.point(
          this._beta * e[u] + (1 - this._beta) * (i + d * s),
          this._beta * t[u] + (1 - this._beta) * (r + d * a)
        );
    this._x = this._y = null, this._basis.lineEnd();
  },
  point: function(e, t) {
    this._x.push(+e), this._y.push(+t);
  }
};
(function e(t) {
  function n(i) {
    return t === 1 ? new Tt(i) : new Pn(i, t);
  }
  return n.beta = function(i) {
    return e(+i);
  }, n;
})(0.85);
function at(e, t, n) {
  e._context.bezierCurveTo(
    e._x1 + e._k * (e._x2 - e._x0),
    e._y1 + e._k * (e._y2 - e._y0),
    e._x2 + e._k * (e._x1 - t),
    e._y2 + e._k * (e._y1 - n),
    e._x2,
    e._y2
  );
}
function $t(e, t) {
  this._context = e, this._k = (1 - t) / 6;
}
$t.prototype = {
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
        at(this, this._x1, this._y1);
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
        at(this, e, t);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
(function e(t) {
  function n(i) {
    return new $t(i, t);
  }
  return n.tension = function(i) {
    return e(+i);
  }, n;
})(0);
function Mt(e, t) {
  this._context = e, this._k = (1 - t) / 6;
}
Mt.prototype = {
  areaStart: ot,
  areaEnd: ot,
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
        at(this, e, t);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
(function e(t) {
  function n(i) {
    return new Mt(i, t);
  }
  return n.tension = function(i) {
    return e(+i);
  }, n;
})(0);
function Ot(e, t) {
  this._context = e, this._k = (1 - t) / 6;
}
Ot.prototype = {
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
        at(this, e, t);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
(function e(t) {
  function n(i) {
    return new Ot(i, t);
  }
  return n.tension = function(i) {
    return e(+i);
  }, n;
})(0);
function Nt(e, t, n) {
  var i = e._x1, r = e._y1, s = e._x2, a = e._y2;
  if (e._l01_a > cn) {
    var u = 2 * e._l01_2a + 3 * e._l01_a * e._l12_a + e._l12_2a, d = 3 * e._l01_a * (e._l01_a + e._l12_a);
    i = (i * u - e._x0 * e._l12_2a + e._x2 * e._l01_2a) / d, r = (r * u - e._y0 * e._l12_2a + e._y2 * e._l01_2a) / d;
  }
  if (e._l23_a > cn) {
    var p = 2 * e._l23_2a + 3 * e._l23_a * e._l12_a + e._l12_2a, f = 3 * e._l23_a * (e._l23_a + e._l12_a);
    s = (s * p + e._x1 * e._l23_2a - t * e._l12_2a) / f, a = (a * p + e._y1 * e._l23_2a - n * e._l12_2a) / f;
  }
  e._context.bezierCurveTo(i, r, s, a, e._x2, e._y2);
}
function qn(e, t) {
  this._context = e, this._alpha = t;
}
qn.prototype = {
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
        Nt(this, e, t);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
(function e(t) {
  function n(i) {
    return t ? new qn(i, t) : new $t(i, 0);
  }
  return n.alpha = function(i) {
    return e(+i);
  }, n;
})(0.5);
function Cn(e, t) {
  this._context = e, this._alpha = t;
}
Cn.prototype = {
  areaStart: ot,
  areaEnd: ot,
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
        Nt(this, e, t);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
(function e(t) {
  function n(i) {
    return t ? new Cn(i, t) : new Mt(i, 0);
  }
  return n.alpha = function(i) {
    return e(+i);
  }, n;
})(0.5);
function Tn(e, t) {
  this._context = e, this._alpha = t;
}
Tn.prototype = {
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
        Nt(this, e, t);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
(function e(t) {
  function n(i) {
    return t ? new Tn(i, t) : new Ot(i, 0);
  }
  return n.alpha = function(i) {
    return e(+i);
  }, n;
})(0.5);
function hn(e) {
  return e < 0 ? -1 : 1;
}
function fn(e, t, n) {
  var i = e._x1 - e._x0, r = t - e._x1, s = (e._y1 - e._y0) / (i || r < 0 && -0), a = (n - e._y1) / (r || i < 0 && -0), u = (s * r + a * i) / (i + r);
  return (hn(s) + hn(a)) * Math.min(Math.abs(s), Math.abs(a), 0.5 * Math.abs(u)) || 0;
}
function dn(e, t) {
  var n = e._x1 - e._x0;
  return n ? (3 * (e._y1 - e._y0) / n - t) / 2 : t;
}
function mt(e, t, n) {
  var i = e._x0, r = e._y0, s = e._x1, a = e._y1, u = (s - i) / 3;
  e._context.bezierCurveTo(i + u, r + u * t, s - u, a - u * n, s, a);
}
function It(e) {
  this._context = e;
}
It.prototype = {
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
        mt(this, this._t0, dn(this, this._t0));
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
          this._point = 3, mt(this, dn(this, n = fn(this, e, t)), n);
          break;
        default:
          mt(this, this._t0, n = fn(this, e, t));
          break;
      }
      this._x0 = this._x1, this._x1 = e, this._y0 = this._y1, this._y1 = t, this._t0 = n;
    }
  }
};
Object.create(It.prototype).point = function(e, t) {
  It.prototype.point.call(this, t, e);
};
const $n = /!\[([^\]]*)\]\(([^)\s]+)[^)]*\)/, Mn = /\$\$([^$]+?)\$\$/, On = /(?<![$\\])\$([^$\n]+?)\$(?!\$)/, Nn = /\\begin\{equation\}([\s\S]*?)\\end\{equation\}/m;
function mr(e) {
  const t = $n.exec(e);
  if (!t) return { url: null, stripped: e };
  let n = t[2];
  const i = n.toLowerCase();
  if (!/\.(png|jpe?g|webp)(\?.*)?$/.test(i)) return { url: null, stripped: e };
  if (n.indexOf("../assets/") === 0) n = "asset:" + n.substring(10);
  else if (n.indexOf("assets/") === 0) n = "asset:" + n.substring(7);
  else if (n.indexOf("https://") !== 0 && n.indexOf("http://") !== 0) return { url: null, stripped: e };
  return { url: n, stripped: e.replace(t[0], "") };
}
function vr(e) {
  const t = Nn.exec(e);
  if (t)
    return { tex: t[1].trim(), stripped: e.replace(t[0], ""), display: !0 };
  const n = Mn.exec(e);
  if (n)
    return { tex: n[1].trim(), stripped: e.replace(n[0], ""), display: !0 };
  const i = On.exec(e);
  return i ? { tex: i[1].trim(), stripped: e.replace(i[0], ""), display: !1 } : { tex: null, stripped: e, display: !1 };
}
function br(e) {
  const t = e, n = t[":logseq.property.node/display-type"] ?? t.displayType;
  return typeof n == "string" ? n : null;
}
const pn = [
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
], xr = [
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
], Ie = [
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
], kr = /\(\(([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})\)\)/g;
async function wr(e) {
  const t = [...e.matchAll(kr)];
  if (t.length === 0) return e;
  let n = e;
  for (const i of t)
    try {
      const r = await x.Editor.getBlock(i[1]), s = r?.content ? jt(r.content) : "[MISSING BLOCK]";
      n = n.split(i[0]).join(s);
    } catch {
      n = n.split(i[0]).join("[MISSING BLOCK]");
    }
  return n;
}
function jt(e) {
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
function Ir(e) {
  const t = e.content ?? "", n = e.properties;
  if (n) {
    for (const s of Object.keys(n))
      if (s.toLowerCase().indexOf("markmapdisplay") !== -1 && n[s] === "hidden")
        return !1;
  }
  if (t.startsWith(`---
`) || /---+/.test(t.trim())) return !1;
  const i = jt(t).replace(/^[#\s]+/, "").trim(), r = Array.isArray(e.children) && e.children.length > 0;
  return i.length > 0 || r || $n.test(t) || Mn.test(t) || On.test(t) || Nn.test(t);
}
async function St(e, t = "r") {
  if (!Ir(e)) return null;
  const n = await wr(e.content ?? ""), i = mr(n), r = vr(i.stripped), s = br(e) === "math" && i.stripped.trim() ? { tex: i.stripped.trim(), stripped: "", display: !0 } : r, a = jt(s.stripped).replace(/^[#\s]+/, "").trim(), u = e.collapsed === !0, d = [];
  if (!u && Array.isArray(e.children))
    for (let p = 0; p < e.children.length; p++) {
      const f = await St(e.children[p], `${t}.${p}`);
      f && d.push(f);
    }
  return !a && !i.url && !s.tex && d.length === 0 ? null : {
    title: a || " ",
    imageUrl: i.url,
    mathTex: s.tex,
    mathDisplay: s.display,
    uuid: e.uuid ?? null,
    /* uuid keys are stable across relayout; anonymous nodes fall back to
       their tree path, stable as long as the structure is */
    key: e.uuid ?? `anon-${t}`,
    children: d
  };
}
function Sr(e, t, n) {
  const i = Array.from(e).reduce((s, a) => s + (a === " " ? 4 : 8), 0);
  return { width: Math.min(320, Math.max(1, i, t ? 100 : 0, n ? 90 : 0)), height: 20 + (t ? 108 : 0) + (n ? 34 : 0) };
}
function Ar(e, t) {
  const n = t[e.key];
  return n ? { width: n.width, height: n.height } : Sr(e.title, e.imageUrl, e.mathTex);
}
function jn(e, t, n, i) {
  const { width: r, height: s } = Ar(e, i);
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
      (a, u) => jn(a, t + 1, t === 0 ? u : n, i)
    )
  };
}
const Bn = 8, _n = 5, gn = 80, yn = 16, mn = 8, At = (e) => 1 + 3 / Math.pow(2, e + 1);
function Er(e) {
  const t = wn({
    /* markmap-view: [height, width + paddingX * 2 + spacingHorizontal]. */
    nodeSize: (u) => [
      u.data.height,
      u.data.width + (u.data.width ? Bn * 2 : 0) + gn
    ],
    spacing: (u, d) => (u.parent === d.parent ? _n : _n * 2) + At(u.data.depth)
  }), n = t.hierarchy(e);
  t(n);
  const i = [];
  let r = 1 / 0, s = -1 / 0, a = -1 / 0;
  return n.each((u) => {
    const d = u.ySize - gn, p = u.xSize, f = u.y, g = u.x - p / 2, w = g + p / 2;
    i.push({ node: u.data, cx: f, cy: w, rectWidth: d }), r = Math.min(r, g), s = Math.max(s, g + p), a = Math.max(a, f + d);
  }), { nodes: i, width: a, height: s - r };
}
const Pr = yr().x((e) => e[0]).y((e) => e[1]);
function qr(e, t, n, i) {
  const r = String(Pr({ source: [e, t], target: [n, i] })), s = /^M([-\d.e]+),([-\d.e]+)C([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+)$/.exec(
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
  }, d = () => {
    u(Ie[Math.floor(Math.random() * Ie.length)].key);
  };
  x.Settings.get("markmapTheme").then(async (l) => {
    typeof l == "string" && Ie.some((o) => o.key === l) ? (r.value = !0, i.value = l) : i.value = await s();
  }), x.App.onThemeModeChanged(() => {
    r.value || s().then((l) => {
      r.value || (i.value = l);
    });
  });
  const p = {}, f = x.state(0), g = { offsetX: 0, offsetY: 0, scale: 1 }, w = x.state(0), P = x.state(null);
  let O = [], D = [], V = 0, j = 0, H = 0, ve = 0;
  const te = x.state(!1), Pe = x.state(!1), Ue = x.state(!1), qe = x.state("auto"), lt = ["#000000", "#ed153d", "#ed9a26", "#ede215", "#30bd20", "#2656bf", "#c24aed", "#bf6b26"], X = x.state(!1), De = x.state("stylus"), Xe = x.state(3), de = x.state(5), ue = x.state("solid"), oe = x.state(null), L = x.state([]), Bt = x.state(0), ct = {}, be = [], Ce = [];
  let xe = [], W = null, ut = 0;
  const Rn = (l) => {
    W && (ut += 1, !(ut < 6) && (ut = 0, L.value = [...L.value]));
  }, Rt = (l, o = 0) => {
    let _ = o;
    for (const b of l.children)
      _ = Math.max(_, Rt(b, o + 1));
    return _;
  }, zn = () => {
    P.value = null, O = [], D = [], V = 0;
    const l = e.value;
    ve = l ? Rt(l) : 0, H = ve, j = H;
  }, pe = (l) => {
    e.value = l, zn();
  }, Te = (l, o, _ = []) => ({
    title: l,
    imageUrl: null,
    mathTex: null,
    mathDisplay: !1,
    uuid: null,
    key: o,
    children: _
  }), Un = async () => {
    let l = await x.Editor.getCurrentPage();
    const o = l?.page;
    return l && o?.id != null && (l = await x.Editor.getPage(o.id)), l;
  }, Dn = (l) => String(l?.originalName ?? l?.name ?? "page");
  async function ht() {
    t.value = !0;
    try {
      if (qe.value === "auto") {
        const _ = await x.Editor.getCurrentBlock();
        if (_?.uuid) {
          const b = await x.Editor.getBlockTree(_.uuid);
          pe(b ? await St(b) : null), t.value = !1;
          return;
        }
      }
      const l = await Un(), o = Dn(l);
      if (qe.value === "namespace") {
        const _ = o.split("/")[0], b = await x.Editor.getAllPages(), k = [], S = (I, A) => {
          let q = k, B = _;
          for (const z of I) {
            B = `${B}/${z}`;
            let M = q.find((R) => R.title === z);
            if (M || (M = Te(z, `ns-${B}`), q.push(M)), B === A) {
              const R = (b ?? []).find((G) => String(G.originalName ?? G.name ?? "") === A);
              R?.uuid && (M.uuid = String(R.uuid));
            }
            q = M.children;
          }
        };
        for (const I of b ?? []) {
          const A = String(I.originalName ?? I.name ?? "");
          A.indexOf(`${_}/`) === 0 && S(A.substring(_.length + 1).split("/"), A);
        }
        pe(Te(_, `ns-${_}`, k));
      } else if (qe.value === "reference") {
        const _ = String(l?.uuid ?? l?.name ?? o), k = (await x.Editor.getPageLinkedReferences(_) ?? []).map(([S], I) => ({ ...Te(String(S.originalName ?? S.name ?? "reference"), `ref-${String(S.uuid ?? I)}`), uuid: S.uuid ? String(S.uuid) : null }));
        pe(Te(o, `ref-root-${o}`, k));
      } else {
        const _ = qe.value === "page" && l?.name ? await x.Editor.getPageBlocksTree(String(l.name)) : await x.Editor.getCurrentPageBlocksTree(), b = [];
        for (const k of _ ?? []) {
          const S = await St(k);
          S && b.push(S);
        }
        b.length === 0 ? pe(null) : b.length === 1 ? pe(b[0]) : pe({ ...Te(o, "virtual-root"), children: b });
      }
    } catch {
      pe(null);
    }
    t.value = !1;
  }
  const ft = (l) => {
    qe.value = l, ht().then(() => Ye());
  }, He = async () => {
    await ht(), Ye();
  };
  await x.App.registerToolbarItem(
    { key: "mark-map", label: "Open mindmap mode", icon: "tournament", flip: !0 },
    He
  ), await x.App.registerShortcut(
    { key: "mark-map-open", label: "Open Markmap", binding: "ctrl+alt+m" },
    He
  ), await x.App.registerCommandPalette(
    { key: "mark-map-palette", label: "Markmap: open mindmap mode" },
    He
  ), await x.Commands.registerEditorCommand(
    { key: "markmap", label: "Markmap: open mindmap mode" },
    () => (He(), [])
  ), x.App.onGraphChanged(() => ht());
  const $e = (l, o) => {
    if (l.key === o) return l;
    for (const _ of l.children) {
      const b = $e(_, o);
      if (b) return b;
    }
    return null;
  }, Me = () => {
    const l = e.value;
    if (!l) return null;
    const o = P.value;
    return o ? $e(l, o) : l;
  }, zt = (l, o) => {
    o(l);
    for (const _ of l.children) zt(_, o);
  }, Ut = (l, o) => {
    zt(l, (_) => {
      delete o[_.key];
    });
  }, Le = (l) => {
    const o = { ...n.value };
    Ut(l, o), n.value = o;
  }, We = (l) => {
    g.scale = Math.min(4, Math.max(0.2, g.scale * l)), w.value += 1;
  }, Ge = 720, Fe = 480;
  let ne = { width: 400, height: 200 };
  const Dt = () => Math.min(
    2,
    Math.max(0.2, Math.min(Ge / ne.width, Fe / ne.height))
  ), Ye = () => {
    const l = Dt();
    g.scale = l, g.offsetX = Math.max(8, (Ge - ne.width * l) / 2), g.offsetY = Math.max(8, (Fe - ne.height * l) / 2), w.value += 1;
  }, Xt = (l) => {
    const o = Dt(), _ = ne.width >= ne.height;
    g.scale = o, _ ? (g.offsetX = l === "start" ? 8 : Math.max(8, Ge - ne.width * o - 8), g.offsetY = Math.max(8, (Fe - ne.height * o) / 2)) : (g.offsetX = Math.max(8, (Ge - ne.width * o) / 2), g.offsetY = l === "start" ? 8 : Math.max(8, Fe - ne.height * o - 8)), w.value += 1;
  }, Ve = (l) => {
    const o = Me();
    if (!o) return;
    const _ = { ...n.value };
    Ut(o, _);
    const b = (k, S) => {
      S >= l && k.children.length > 0 && (_[k.key] = !0);
      for (const I of k.children) b(I, S + 1);
    };
    b(o, 0), n.value = _;
  }, Xn = (l) => {
    j = Math.max(0, l), Ve(j);
  }, Hn = () => {
    const l = Me();
    if (!l) return;
    const o = { ...n.value }, _ = (b) => {
      if (o[b.key] === !0 && b.children.length > 0)
        return delete o[b.key], !0;
      for (const k of b.children)
        if (_(k)) return !0;
      return !1;
    };
    _(l) && (n.value = o);
  }, Ln = () => {
    const l = Me();
    if (!l) return;
    const o = { ...n.value }, _ = (b) => {
      for (let k = b.children.length - 1; k >= 0; k--)
        if (_(b.children[k])) return !0;
      return b.children.length > 0 && o[b.key] !== !0 ? (o[b.key] = !0, !0) : !1;
    };
    _(l) && (n.value = o);
  }, Wn = () => {
    const l = Me();
    if (!l || l.children.length === 0) return;
    O.push(l.key), D.push(V), V = 0;
    const o = l.children[V];
    P.value = o.key, Le(o), H = Math.max(0, H - 1), j = H;
  }, Gn = () => {
    if (O.length === 0 || !e.value) return;
    const l = O.pop();
    V = D.pop() ?? 0;
    const o = $e(e.value, l);
    o && (P.value = o.key, Le(o), H += 1, j = H);
  }, Ht = (l) => {
    const o = e.value, _ = O[O.length - 1];
    if (!o || !_) return;
    const b = $e(o, _), k = b?.children[V + l];
    !b || !k || (V += l, P.value = k.key);
  }, Fn = () => {
    const l = e.value;
    l && (P.value = null, O = [], D = [], V = 0, Le(l), H = ve, j = H);
  }, Lt = (l) => {
    const o = l.points;
    if (o.length < 2) return [];
    const [_, b] = o[0], [k, S] = o[o.length - 1], I = (K, F) => [K - _, F - b];
    if (l.mode === "draw" || l.mode === "stylus") return o.map(([K, F]) => I(K, F));
    const [A, q] = I(k, S);
    if (l.mode === "line" || l.mode === "arrow") return [[0, 0], [A, q]];
    if (l.mode === "rectangle") return [[0, 0], [A, 0], [A, q], [0, q], [0, 0]];
    const B = [], z = A / 2, M = q / 2, R = Math.abs(A) / 2, G = Math.abs(q) / 2, ie = 32;
    for (let K = 0; K <= ie; K++) {
      const F = K / ie * Math.PI * 2;
      B.push([z + R * Math.cos(F), M + G * Math.sin(F)]);
    }
    return B;
  }, Yn = (l, o) => {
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
      let M = 0, R = !0;
      for (; M < z; ) {
        const G = Math.min(z - M, R ? _ : b), ie = M / z, K = (M + G) / z;
        R && (k.push({
          type: "move",
          x: I + (q - I) * ie,
          y: A + (B - A) * ie
        }), k.push({
          type: "line",
          x: I + (q - I) * K,
          y: A + (B - A) * K
        })), M += G, R = !R;
      }
    }
    return k;
  }, Vn = (l) => {
    if (l.points.length < 2 || l.mode === "eraser") return [];
    const _ = Lt(l), b = Yn(_, l.lineStyle);
    if (l.mode === "arrow" && _.length >= 2) {
      const [k, S] = _[_.length - 1], I = Math.hypot(k, S) || 1, A = k / I, q = S / I, B = Math.min(14, I / 2) + l.width;
      for (const z of [1, -1]) {
        const M = 30 * Math.PI / 180 * z, R = A * Math.cos(M) - q * Math.sin(M), G = A * Math.sin(M) + q * Math.cos(M);
        b.push({ type: "move", x: k, y: S }), b.push({ type: "line", x: k - R * B, y: S - G * B });
      }
    }
    return b;
  }, Kn = (l, o, _, b, k, S, I, A) => {
    const q = (G, ie, K, F, Ke, Ze) => (K - G) * (Ze - ie) - (F - ie) * (Ke - G), B = q(l, o, _, b, k, S), z = q(l, o, _, b, I, A), M = q(k, S, I, A, l, o), R = q(k, S, I, A, _, b);
    return B * z < 0 && M * R < 0;
  }, Zn = (l, o, _, b, k) => {
    if (l.points.length < 2) return !1;
    const [S, I] = l.points[0], A = Lt(l);
    for (let q = 1; q < A.length; q++) {
      const B = S + A[q - 1][0], z = I + A[q - 1][1], M = S + A[q][0], R = I + A[q][1];
      if (Kn(o, _, b, k, B, z, M, R)) return !0;
    }
    return !1;
  }, Wt = () => {
    const l = be.pop();
    if (l) {
      if (l.kind === "add") {
        const o = [...L.value], _ = o.lastIndexOf(l.stroke);
        _ >= 0 && (o.splice(_, 1), L.value = o);
      } else {
        const o = [...L.value];
        for (const _ of [...l.entries].sort((b, k) => b.index - k.index))
          o.splice(Math.min(_.index, o.length), 0, _.stroke);
        L.value = o;
      }
      Ce.push(l);
    }
  }, Gt = () => {
    const l = Ce.pop();
    if (l) {
      if (l.kind === "add")
        L.value = [...L.value, l.stroke];
      else {
        const o = [...L.value];
        for (const _ of l.entries) {
          const b = o.indexOf(_.stroke);
          b >= 0 && o.splice(b, 1);
        }
        L.value = o;
      }
      be.push(l);
    }
  }, Ft = () => {
    L.value = [], be.length = 0, Ce.length = 0, xe = [];
  }, Qn = (l) => {
    if (!X.value) return;
    const o = l;
    if (!(!o || typeof o.x != "number" || typeof o.y != "number"))
      if (o.type === "down")
        W = {
          mode: De.value,
          color: lt[Xe.value % lt.length],
          width: de.value,
          lineStyle: ue.value,
          points: [[o.x, o.y]]
        }, xe = [], Ce.length = 0;
      else if (o.type === "move" && W)
        if (W.mode === "eraser") {
          const [_, b] = W.points[W.points.length - 1], k = [...L.value];
          let S = !1;
          for (let I = k.length - 1; I >= 0; I--) {
            const A = k[I];
            Zn(A, _, b, o.x, o.y) && (xe.push({ index: I, stroke: A }), k.splice(I, 1), S = !0);
          }
          S && (L.value = k), W.points.push([o.x, o.y]);
        } else
          W.points.push([o.x, o.y]), Rn();
      else (o.type === "up" || o.type === "cancel") && W && (W.mode === "eraser" ? xe.length > 0 && (be.push({ kind: "erase", entries: xe }), xe = []) : (W.points.push([o.x, o.y]), L.value = [...L.value, W], be.push({ kind: "add", stroke: W })), W = null);
  };
  x.UI.onKey((l) => {
    const o = l.key, _ = l.ctrl || l.meta;
    if (_ && o === "p") {
      X.value = !X.value;
      return;
    }
    if (X.value && _ && !l.alt && o >= "1" && o <= "8" && o.length === 1) {
      Xe.value = Number(o) - 1;
      return;
    }
    if (X.value && _ && o === "z") {
      l.shift ? Gt() : Wt();
      return;
    }
    if (X.value && _ && l.alt && o >= "1" && o <= "3") {
      ue.value = o === "1" ? "solid" : o === "2" ? "dashed" : "dotted";
      return;
    }
    if (X.value && _ && !l.alt && o === "9") {
      oe.value = oe.value === "white" ? null : "white";
      return;
    }
    if (X.value && _ && !l.alt && o === "0") {
      oe.value = oe.value === "black" ? null : "black";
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
    if (X.value && l.alt && !_ && (o === "=" || o === "+")) {
      de.value = Math.min(10, de.value + 0.5);
      return;
    }
    if (X.value && l.alt && !_ && o === "-") {
      de.value = Math.max(1, de.value - 0.5);
      return;
    }
    if (!(_ || l.alt) && !(te.value && !b && o !== "q" && o !== "Escape" && o !== "." && o !== ",")) {
      if (X.value) {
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
          Ft();
          return;
        }
        if (k[o]) {
          De.value = k[o];
          return;
        }
      }
      if (b)
        te.value = !te.value;
      else if (o === "q")
        x.UI.setPopupVisible("main", !1);
      else if (o !== "Escape") if (o === "`")
        d();
      else if (o === "-")
        We(0.8);
      else if (o === "=")
        We(1.25);
      else if (o === " ")
        l.shift ? Xt("start") : Ye();
      else if (o === "G" && l.shift)
        Xt("end");
      else if (o === "0")
        j = 0, Ve(0);
      else if (o >= "1" && o <= "5" && o.length === 1)
        Xn(Number(o));
      else if (o === "9") {
        const k = Me();
        k && Le(k), j = H;
      } else o === "h" && !l.shift ? (j > 0 && (j -= 1), Ve(j)) : o === "l" && !l.shift ? (j < H && (j += 1), Ve(j)) : o === "j" && !l.shift ? Hn() : o === "k" && !l.shift ? Ln() : o === "p" ? Ht(-1) : o === "n" ? Ht(1) : o === "b" ? Gn() : o === "." ? Wn() : o === "," ? Fn() : o === "ArrowLeft" || o === "H" && l.shift ? (g.offsetX += 100, w.value += 1) : o === "ArrowRight" || o === "L" && l.shift ? (g.offsetX -= 100, w.value += 1) : o === "ArrowUp" || o === "K" && l.shift ? (g.offsetY += 100, w.value += 1) : (o === "ArrowDown" || o === "J" && l.shift) && (g.offsetY -= 100, w.value += 1);
    }
  }), await x.UI.popup({ key: "main", title: "Markmap", width: 1, height: 1, chrome: "frameless" }, () => {
    const l = e.value;
    if (!l)
      return y.column({ gap: 8, padding: 12 }, [
        y.text({ content: t.value ? "Loading…" : "No blocks on this page yet.", size: 13 })
      ]);
    w.value;
    const o = Ie.find((h) => h.key === i.value) ?? Ie[0], _ = n.value, b = P.value ? $e(l, P.value) ?? l : l, k = /* @__PURE__ */ new Map(), S = (h) => {
      k.set(h.key, h.children.length);
      for (const m of h.children) S(m);
    };
    S(b);
    const I = (h) => ({
      ...h,
      children: _[h.key] ? [] : h.children.map(I)
    });
    f.value;
    const A = jn(I(b), 0, 0, p), { nodes: q, width: B, height: z } = Er(A);
    ne = { width: Math.max(80, B), height: Math.max(60, z) };
    const M = /* @__PURE__ */ new Map(), R = /* @__PURE__ */ new Map();
    for (const h of q) {
      M.set(h.node, h);
      for (const m of h.node.children)
        q.find((U) => U.node === m) && R.set(m, h);
    }
    let G = 1 / 0;
    for (const h of q) G = Math.min(G, h.cy - h.node.height / 2);
    const ie = -G + 8, K = 8, F = [];
    for (const h of q) {
      const m = pn[h.node.branch % pn.length], T = h.cx + K, U = h.cy + ie - h.node.height / 2, J = h.rectWidth, se = At(h.node.depth), ee = U + h.node.height + se / 2, Z = R.get(h.node);
      if (Z) {
        const ce = Z.cx + K, Je = Z.cy + ie - Z.node.height / 2, et = At(Z.node.depth), Oe = ce + Z.rectWidth, Vt = Je + Z.node.height + et / 2, Kt = qr(Oe, Vt, T, ee);
        Kt.length > 0 && F.push(
          y.path({
            key: `edge-${h.node.key}`,
            x: Oe,
            y: Vt,
            commands: Kt,
            stroke: m,
            strokeWidth: se
          })
        );
      }
      if (F.push(
        y.path({
          key: `underline-${h.node.key}`,
          x: T - 1,
          y: ee,
          commands: [
            { type: "move", x: 0, y: 0 },
            { type: "line", x: J + 3, y: 0 }
          ],
          stroke: m,
          strokeWidth: se
        })
      ), F.push(
        y.positioned({
          key: `node-${h.node.key}`,
          x: T + Bn - yn / g.scale,
          y: U - mn / g.scale,
          measure: !0,
          child: y.button({
            label: h.node.title,
            variant: "ghost",
            children: [y.column({
              gap: 4,
              padding: 0,
              children: [
                y.text({
                  content: h.node.title,
                  color: o.fg,
                  size: 16,
                  weight: 300,
                  lineHeight: 20
                }),
                ...h.node.imageUrl ? [y.image({
                  url: h.node.imageUrl,
                  alt: h.node.title,
                  maxWidth: 100,
                  maxHeight: 100,
                  minWidth: 50,
                  minHeight: 50
                })] : [],
                ...h.node.mathTex ? [y.math({ tex: h.node.mathTex, display: h.node.mathDisplay, color: o.fg, fontSize: 16 })] : []
              ]
            })],
            onPress: () => {
              h.node.uuid && x.App.navigate({ kind: "block", uuid: h.node.uuid });
            }
          })
        })
      ), (k.get(h.node.key) || 0) > 0) {
        const ce = h.node.key, Je = _[ce] === !0, et = T + J, Oe = ee;
        F.push(
          y.positioned({
            key: `toggle-hit-${ce}`,
            x: et - 18,
            y: Oe - 18,
            child: y.button({
              label: "Toggle collapse",
              variant: "ghost",
              children: [y.spacer(12)],
              onPress: () => {
                n.value = { ...n.value, [ce]: !Je };
              }
            })
          })
        ), F.push(
          y.positioned({
            key: `toggle-${ce}`,
            x: et - 6,
            y: Oe - 6,
            child: y.circle({
              diameter: 12,
              fill: Je ? m : "#ffffff",
              stroke: m,
              strokeWidth: 1.5
            })
          })
        );
      }
    }
    const Ke = L.value, Ze = W ? [...Ke, W] : Ke;
    for (let h = 0; h < Ze.length; h++) {
      const m = Ze[h], T = Vn(m);
      T.length === 0 || m.points.length === 0 || F.push(
        y.path({
          key: `pen-${h}-${m.points.length}`,
          x: m.points[0][0],
          y: m.points[0][1],
          commands: T,
          stroke: m.color,
          strokeWidth: m.width
        })
      );
    }
    const ke = (h, m, T = o.fg, U = 14) => y.button({
      label: "",
      variant: "ghost",
      children: [y.text({ content: h, color: T, size: U })],
      onPress: m
    }), Jn = y.column({ gap: 2, padding: 8 }, [
      ke("+", () => We(1.25), o.fg, 18),
      ke("−", () => We(1 / 1.25), o.fg, 18),
      ke("⤢", () => Ye(), o.fg, 16)
    ]), ei = y.hoverable({
      opacity: Pe.value ? 1 : 0,
      child: y.column({ gap: 8, padding: 8 }, [
        ke("⟳", () => d(), o.fg, 14),
        ...Ie.map(
          (h) => y.button({
            label: "",
            variant: "ghost",
            children: [y.circle({ diameter: 16, fill: h.dot, stroke: h.fg, strokeWidth: 0.5 })],
            onPress: () => u(h.key)
          })
        ),
        ke("⊗", () => void a(), o.fg, 14)
      ]),
      onHover: (h) => {
        const m = h;
        Pe.value = m.hovered === !0;
      }
    }), ti = (h) => () => {
      Ue.value = !1, h();
    }, ni = (h) => y.row({
      gap: 0,
      padding: 2,
      background: o.dot,
      borderColor: o.dot,
      borderWidth: 1,
      cornerRadius: 4
    }, [y.text({ content: h, color: o.fg, size: 10, weight: 700, lineHeight: 12 })]), ae = (h, m, T) => y.button({
      label: "",
      variant: "ghost",
      children: [y.row({ gap: 8, padding: 0, cross: "center" }, [
        y.text({ content: h, color: o.fg, size: 13, lineHeight: 18 }),
        ...T ? [ni(T)] : []
      ])],
      onPress: ti(m)
    }), ii = y.column({
      gap: 1,
      padding: 8,
      background: o.bg,
      borderColor: o.fg,
      borderWidth: 1,
      cornerRadius: 6,
      shadow: !0
    }, [
      y.text({ content: "Control Panel", color: o.fg, size: 13, weight: 600, lineHeight: 18 }),
      y.divider(),
      ae("Prev Page", () => void x.App.navigateBack(), "mod+["),
      ae("Next Page", () => void x.App.navigateForward(), "mod+]"),
      y.divider(),
      ae("Page View", () => ft("page"), "!"),
      ae("Namespace View", () => ft("namespace"), "@"),
      ae("Reference View", () => ft("reference"), "#"),
      y.divider(),
      ae("Pen", () => {
        X.value = !X.value;
      }, "mod+p"),
      y.divider(),
      ae("Save as PNG", () => {
        const h = (e.value?.title || "markmap").replace(/[\\/]/g, "-").substring(0, 80) || "markmap";
        x.UI.exportSurfacePng("main", `${h}.png`).catch((m) => {
          console.error("PNG export failed", m);
        });
      }),
      ae("Save as SVG", () => {
        const h = (e.value?.title || "markmap").replace(/[\\/]/g, "-").substring(0, 80) || "markmap";
        x.UI.exportSurfaceSvg("main", `${h}.svg`).catch((m) => {
          console.error("SVG export failed", m);
        });
      }),
      y.divider(),
      ae("Help", () => {
        te.value = !te.value;
      }, "?"),
      y.divider(),
      ae("Quit", () => void x.UI.setPopupVisible("main", !1), "q")
    ]), ri = y.column({ gap: 4, padding: 8 }, [
      ...Ue.value ? [ii] : [],
      ke("☰", () => {
        Ue.value = !Ue.value;
      }, o.fg, 16)
    ]);
    Bt.value;
    const he = (h, m = 18) => y.text({ content: h, color: o.fg, size: m, lineHeight: m + 2 }), re = (h, m, T, U = !1, J = !0) => {
      const se = ct[h] === !0, ee = U ? "#6b728080" : se ? "#9ca3af80" : null;
      return y.hoverable({
        opacity: J ? 1 : 0.35,
        child: y.button({
          label: "",
          variant: "ghost",
          children: [y.row({
            width: 32,
            height: 32,
            padding: 0,
            cross: "center",
            cornerRadius: 4,
            ...ee ? { background: ee } : {}
          }, [m])],
          onPress: T
        }),
        onHover: (Z) => {
          const ce = Z.hovered === !0;
          ct[h] !== ce && (ct[h] = ce, Bt.value += 1);
        }
      });
    }, _e = (h, m, T = 18) => re(`tool-${m}`, he(h, T), () => {
      De.value = m;
    }, De.value === m), we = () => y.text({ content: "/", color: o.fg, size: 13 }), Yt = (h) => {
      oe.value = oe.value === h ? null : h;
    }, si = y.row({
      padding: 0,
      cross: "center",
      background: "#11182733"
    }, [
      y.row({
        gap: 2,
        padding: 0,
        padding: 8,
        cross: "center"
      }, [
        re("undo", he("↩"), Wt, !1, be.length > 0),
        re("redo", he("↪"), Gt, !1, Ce.length > 0),
        re("clear", he("🗑"), Ft),
        we(),
        _e("↗", "arrow"),
        _e("✍", "stylus"),
        _e("✏", "draw"),
        _e("⁄", "line", 22),
        _e("⃞", "rectangle", 20),
        _e("⃝", "ellipse", 20),
        _e("🧹", "eraser"),
        we(),
        ...lt.map(
          (h, m) => re(`color-${m}`, y.circle({
            diameter: 14,
            fill: h,
            stroke: h,
            strokeWidth: 1
          }), () => {
            Xe.value = m;
          }, m === Xe.value)
        ),
        we(),
        re("bg-white", y.row({
          width: 14,
          height: 14,
          padding: 0,
          background: "#ffffff",
          borderColor: "#9ca3af",
          borderWidth: 1
        }, []), () => Yt("white"), oe.value === "white"),
        re("bg-black", y.row({
          width: 14,
          height: 14,
          padding: 0,
          background: "#111111",
          borderColor: "#9ca3af",
          borderWidth: 1
        }, []), () => Yt("black"), oe.value === "black"),
        we(),
        y.slider({
          value: (de.value - 1) / 9,
          label: "Size",
          onChange: (h) => {
            const m = h;
            typeof m.value == "number" && (de.value = Math.max(1, Math.min(10, Math.round((1 + m.value * 9) * 2) / 2)));
          }
        }),
        we(),
        re("line-solid", he("—", 16), () => {
          ue.value = "solid";
        }, ue.value === "solid"),
        re("line-dashed", he("┅", 16), () => {
          ue.value = "dashed";
        }, ue.value === "dashed"),
        re("line-dotted", he("⋯", 16), () => {
          ue.value = "dotted";
        }, ue.value === "dotted"),
        we(),
        re("close", he("❌", 14), () => {
          X.value = !1;
        })
      ])
    ]), dt = {
      children: F,
      background: oe.value === "white" ? "#e5e7eb" : oe.value === "black" ? "#374151" : o.bg,
      offsetX: g.offsetX,
      offsetY: g.offsetY,
      scale: g.scale,
      onPointer: Qn,
      onWheel: (h) => {
        const m = h;
        if (!m || typeof m.deltaY != "number") return;
        const T = g.scale, U = Math.min(4, Math.max(0.2, T * Math.exp(m.deltaY * 15e-4)));
        if (Math.abs(U - T) < 1e-4) return;
        const J = typeof m.x == "number" ? m.x : 0, se = typeof m.y == "number" ? m.y : 0, ee = g.offsetX + J * T, Z = g.offsetY + se * T;
        g.scale = U, g.offsetX = ee - J * U, g.offsetY = Z - se * U, w.value += 1;
      },
      onMeasure: (h) => {
        const m = h;
        if (!m || typeof m != "object" || !m.measurements) return;
        let T = !1;
        for (const U of Object.keys(m.measurements)) {
          const J = m.measurements[U];
          if (!J || typeof J.width != "number") continue;
          const se = U.startsWith("node-") ? U.slice(5) : U, ee = p[se], Z = Math.max(1, (J.width - yn * 2) / g.scale), Qe = Math.max(1, (J.height - mn * 2) / g.scale);
          (!ee || Math.abs(ee.width - Z) > 0.5 || Math.abs(ee.height - Qe) > 0.5) && (p[se] = { width: Z, height: Qe }, T = !0);
        }
        T && (f.value += 1);
      },
      onViewport: (h) => {
        const m = h;
        m && typeof m.offsetX == "number" && (g.offsetX = m.offsetX, g.offsetY = m.offsetY ?? g.offsetY, g.scale = m.scale ?? g.scale);
      }
    };
    dt.panEnabled = !X.value, X.value && (dt.cursor = "pencil");
    const oi = y.scroll(
      y.column({ gap: 6, padding: 12, background: o.bg }, [
        y.row({ gap: 8 }, [
          y.text({ content: "Key bindings", color: o.fg, size: 18 }),
          y.button({
            label: "Close help",
            variant: "ghost",
            children: [y.text({ content: "×", color: o.fg, size: 16 })],
            onPress: () => {
              te.value = !1;
            }
          })
        ]),
        y.text({
          content: "Using shortcuts, you can fine-grained control the mindmap.",
          color: o.fg,
          size: 12
        }),
        ...xr.map(
          ([h, m]) => y.row({ gap: 12 }, [
            y.text({ content: h, color: o.fg, size: 12 }),
            y.text({ content: m, color: o.fg, size: 12 })
          ])
        )
      ])
    );
    return te.value ? oi : y.overlay([
      y.scroll(y.canvas(dt)),
      y.align({ alignment: "bottom-trailing", child: Jn }),
      y.align({ alignment: "leading", child: ei }),
      y.align({ alignment: "bottom-leading", child: ri }),
      ...X.value ? [y.align({ alignment: "bottom", child: si })] : []
    ]);
  });
});
export {
  $r as run
};
