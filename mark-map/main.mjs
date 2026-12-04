const Re = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write"
];
class ot extends Error {
  constructor(e) {
    super(e), this.code = e, this.name = "PluginError";
  }
}
const Xn = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function c(t) {
  throw new ot(t);
}
function J(t) {
  let e = 0;
  for (const n of t) {
    const i = n.codePointAt(0);
    i >= 55296 && i <= 57343 && c("Invalid_request"), e += i < 128 ? 1 : i < 2048 ? 2 : i < 65536 ? 3 : 4;
  }
  return e;
}
function $(t) {
  let e = 0, n = 0;
  const i = /* @__PURE__ */ new Set();
  function r(a) {
    const u = J(a);
    return n += u, (u > 32768 || n > 65536) && c("Resource_limit"), a;
  }
  function s(a, u) {
    if ((++e > 4096 || u > 16 || (n += 16) > 65536) && c("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return r(a);
    if (typeof a == "number")
      return Number.isFinite(a) || c("Invalid_request"), a;
    (typeof a != "object" || i.has(a)) && c("Invalid_request");
    const d = Array.isArray(a), p = Object.getPrototypeOf(a);
    (d ? p !== Array.prototype : p !== Object.prototype && p !== null) && c("Invalid_request"), i.add(a);
    try {
      const _ = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(_).some((w) => typeof w != "string") && c("Invalid_request"), d)
        return a.length > 4096 && c("Resource_limit"), Object.keys(_).length !== a.length + 1 && c("Invalid_request"), Array.from({ length: a.length }, (w, P) => {
          const q = _[String(P)];
          return (!q || !("value" in q)) && c("Invalid_request"), s(q.value, u + 1);
        });
      const g = /* @__PURE__ */ Object.create(null);
      for (const w of Object.keys(_)) {
        const P = _[w];
        "value" in P || c("Invalid_request"), g[r(w)] = s(P.value, u + 1);
      }
      return g;
    } finally {
      i.delete(a);
    }
  }
  return s(t, 0);
}
function C(t) {
  if (typeof t == "number")
    return (!Number.isInteger(t) || t <= 0 || t > 2147483647) && c("Invalid_request"), t;
  if (typeof t == "string")
    return $(t), t.length || c("Invalid_request"), t;
  const e = $(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).length !== 1 || typeof e.uuid != "string") && c("Invalid_request"), { uuid: e.uuid };
}
function ze(t) {
  if (t === void 0) return !1;
  const e = $(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).some((n) => n !== "includeChildren") || "includeChildren" in e && typeof e.includeChildren != "boolean") && c("Invalid_request"), e.includeChildren === !0;
}
function Ln(t) {
  typeof t != "string" && c("Invalid_request"), $(t);
  const e = t.startsWith(":") ? t.slice(1) : t;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(e) || c("Invalid_request"), e;
}
function st(t) {
  return new Proxy(Object.freeze(t), {
    get(e, n, i) {
      if (n !== "then")
        return typeof n == "string" && !Object.prototype.hasOwnProperty.call(e, n) && c("Unsupported"), Reflect.get(e, n, i);
    }
  });
}
function ne(t) {
  const e = $(t === void 0 ? {} : t);
  (!e || typeof e != "object" || Array.isArray(e)) && c("Invalid_request");
  for (const [n, i] of Object.entries(e))
    ["properties", "schema", "autoOrderedList"].includes(n) && c("Unsupported"), n === "customUUID" ? (typeof i != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      i
    )) && c("Invalid_request") : (!["before", "sibling", "start", "end"].includes(n) || typeof i != "boolean") && c("Invalid_request");
  return (e.start && e.end || (e.before || e.sibling) && (e.start || e.end)) && c("Invalid_request"), e;
}
function Mt(t, e = !1) {
  const n = $(t);
  (!n || typeof n != "object" || Array.isArray(n)) && c("Invalid_request");
  const i = Object.entries(n);
  i.length > 32 && c("Resource_limit");
  for (const [r, s] of i)
    Wt(r), s === null ? e || c("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && c("Unsupported");
  return Object.fromEntries(i);
}
function Dn(t) {
  const e = $(t);
  (!e || typeof e != "object" || Array.isArray(e)) && c("Invalid_request");
  for (const [n, i] of Object.entries(e))
    (n === "uuid" || n === "customUUID") && c("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof i != "boolean") && c("Invalid_request"), n === "keepUUID" && i && c("Unsupported");
  return { before: e.before === !0, sibling: e.sibling === !0 };
}
function Hn(t) {
  const e = $(t);
  let n = 0, i = 0;
  const r = (s) => {
    ++n > 32 && c("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && c("Invalid_request");
    for (const u of Object.keys(s))
      (u === "uuid" || u === "customUUID") && c("Unsupported"), ["content", "properties", "children"].includes(u) || c("Invalid_request");
    typeof s.content != "string" && c("Invalid_request");
    const a = Mt(
      "properties" in s ? s.properties : {}
    );
    return i += Object.keys(a).length, i > 32 && c("Resource_limit"), "children" in s && !Array.isArray(s.children) && c("Invalid_request"), {
      content: lt(s.content),
      properties: a,
      children: Array.isArray(s.children) ? s.children.map(r) : []
    };
  };
  return (Array.isArray(e) ? e : [e]).map(r);
}
function Ue(t) {
  const e = $(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).some((n) => n !== "properties")) && c("Invalid_request"), Mt("properties" in e ? e.properties : {});
}
function Wt(t) {
  return (typeof t != "string" || !t.length || !/^[a-zA-Z0-9_-]+$/.test(t)) && c("Invalid_request"), J(t) > 64 && c("Resource_limit"), t;
}
function lt(t) {
  return typeof t != "string" && c("Invalid_request"), $(t);
}
function Wn(t, e, n = !1) {
  if (t === void 0) return;
  const i = $(t);
  (!i || typeof i != "object" || Array.isArray(i)) && c("Invalid_request");
  for (const [r, s] of Object.entries(i))
    e.includes(r) || c("Invalid_request"), n && typeof s != "boolean" && c("Invalid_request"), (!n || s !== !1) && c("Unsupported");
}
function Fn(t) {
  const e = t.grantedCapabilities;
  return Array.isArray(e) || c("Unsupported"), (typeof t.id != "string" || t.runtime !== "quickjs" || e.length > Re.length || e.some((n) => !Re.includes(n)) || new Set(e).size !== e.length) && c("Invalid_request"), st({
    id: t.id,
    runtime: t.runtime,
    grantedCapabilities: Object.freeze([...e])
  });
}
let Ct = null, Ft = null, le = !1, pt = !1;
const _t = /* @__PURE__ */ new Set(), ce = [], Gt = [];
let ue = 0;
function _e(t) {
  return _t.add(t), Promise.prototype.then.call(
    t,
    () => _t.delete(t),
    () => _t.delete(t)
  ), t;
}
class Gn extends Promise {
  then(e, n) {
    return _e(super.then(e, n));
  }
}
function b(t) {
  if (!Ct) return Promise.reject(new ot("Invalid_request"));
  const e = t(Ct).catch((n) => {
    throw typeof n == "string" && Xn.has(n) ? new ot(n) : n;
  });
  return _e(e);
}
function Yn(t) {
  return t !== void 0 && typeof t != "function" ? Promise.reject(new ot("Unsupported")) : le ? t === void 0 ? Promise.resolve() : Promise.reject(new ot("Unsupported")) : new Gn(
    (e, n) => ce.push({ callback: t, resolve: e, reject: n })
  );
}
function bt(t, e) {
  const n = e.map((i) => {
    if (i instanceof Error) {
      const r = Object.getOwnPropertyDescriptor(i, "message");
      return r ? ((!("value" in r) || typeof r.value != "string") && c("Invalid_request"), r.value) : "Error";
    }
    return typeof i == "string" ? i : JSON.stringify($(i));
  }).join(" ");
  ue += J(n), (ue > 8192 || Gt.length >= 32) && c("Resource_limit"), Gt.push({ level: t, text: n });
}
function Xe(t, ...e) {
  (typeof t != "string" || !t.length) && c("Invalid_request");
  const n = $({ query: t, inputs: e });
  return b(
    (i) => i.datascriptQuery(n.query, n.inputs)
  );
}
const en = /* @__PURE__ */ new Map(), Le = /* @__PURE__ */ new Map();
function Kn(t) {
  return b(
    (e) => e.allocateCallback(
      (n, i) => Tt(n, async () => (await t(i ?? null), []))
    )
  ).then((e) => ((!e || typeof e != "object" || typeof e.slot != "number" || !Number.isInteger(e.slot) || e.slot < 1) && c("Invalid_request"), e.slot));
}
function Vn(t, e, n) {
  n.set(t, e);
  let i = Le.get(t);
  return i || (i = Kn((r) => {
    const s = en.get(t);
    if (s) return s(r);
  }), Le.set(t, i)), i;
}
function ge(t) {
  for (const [e, n] of t) en.set(e, n);
}
async function xt(t, e, n, i) {
  if (e > 64 && c("Resource_limit"), t !== null && typeof t == "object" && ye.has(t))
    return xt(t.value, e, n, i);
  if (typeof t == "function")
    return { slot: await Vn(n.join("/"), t, i) };
  if (t === null || typeof t == "boolean") return t;
  if (typeof t == "string")
    return J(t) > 65536 && c("Resource_limit"), t;
  if (typeof t == "number")
    return Number.isFinite(t) || c("Invalid_request"), t;
  if (Array.isArray(t)) {
    t.length > 512 && c("Resource_limit");
    const r = [];
    for (let s = 0; s < t.length; s++)
      r.push(await xt(t[s], e + 1, [...n, String(s)], i));
    return r;
  }
  if (typeof t == "object") {
    const r = Object.getPrototypeOf(t);
    r !== Object.prototype && r !== null && c("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(t))
      J(a) > 128 && c("Resource_limit"), s[a] = await xt(
        t[a],
        e + 1,
        [...n, a],
        i
      );
    return s;
  }
  c("Invalid_request");
}
const he = /* @__PURE__ */ new Map();
let ie = !1;
function Zn() {
  if (ie || he.size === 0) return;
  ie = !0;
  const t = Promise.resolve().then(async () => {
    ie = !1;
    for (const [e, n] of he)
      try {
        const i = /* @__PURE__ */ new Map(), r = await xt(await n(), 0, [e], i);
        await b((s) => s.setUiTree(e, r)), ge(i);
      } catch (i) {
        if (i instanceof ot && i.code === "Invalid_request")
          return;
        bt("error", [
          i instanceof Error ? i : String(i)
        ]);
      }
  });
  _e(t);
}
const ye = /* @__PURE__ */ new WeakSet();
function Qn(t) {
  let e = t;
  const n = {
    get value() {
      return e;
    },
    set value(i) {
      Object.is(i, e) || (e = i, Zn());
    }
  };
  return ye.add(n), n;
}
function re(t) {
  return (typeof t != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t)) && c("Invalid_request"), J(t) > 64 && c("Resource_limit"), t;
}
function U(t, e, n) {
  for (const i of Object.keys(t))
    e.includes(i) || c("Invalid_request");
  typeof n != "string" && c("Invalid_request");
}
function M(t, e) {
  return Object.freeze({ type: t, ...e });
}
const v = st({
  text(t) {
    return typeof t == "string" ? M("text", { content: t }) : (U(t, ["content", "size", "weight", "lineHeight", "color", "mono", "align"], "text"), M("text", t));
  },
  button(t) {
    return U(t, ["label", "onPress", "variant", "icon", "children"], "button"), typeof t.onPress != "function" && c("Invalid_request"), typeof t.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(t.variant) && c("Invalid_request"), M("button", t);
  },
  input(t) {
    return U(t, ["value", "placeholder", "onChange", "onSubmit"], "input"), typeof t.onChange != "function" && c("Invalid_request"), M("text-input", t);
  },
  checkbox(t) {
    return U(t, ["checked", "label", "onToggle"], "checkbox"), typeof t.onToggle != "function" && c("Invalid_request"), M("checkbox", t);
  },
  link(t) {
    return U(t, ["label", "url"], "link"), M("link", t);
  },
  column(t, e) {
    return Array.isArray(t) ? M("column", { children: t }) : (U(t, ["gap", "padding", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "children"], "column"), M("column", { ...t, children: e ?? t.children }));
  },
  row(t, e) {
    return Array.isArray(t) ? M("row", { children: t }) : (U(t, ["gap", "padding", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "children"], "row"), M("row", { ...t, children: e ?? t.children }));
  },
  grid(t, e) {
    if (Array.isArray(t)) return M("grid", { columns: 1, children: t });
    U(t, ["columns", "gap", "padding", "children"], "grid");
    const n = t.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && ye.has(n)) && c("Invalid_request"), M("grid", { ...t, children: e ?? t.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(t) {
    return U(t, ["diameter", "fill", "stroke", "strokeWidth"], "circle"), M("circle", t);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(t) {
    return U(t, ["value", "label", "onChange"], "slider"), typeof t.onChange != "function" && c("Invalid_request"), M("slider", t);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(t, e) {
    return Array.isArray(t) ? M("overlay", { children: t }) : (U(t, ["alignment", "children"], "overlay"), M("overlay", { ...t, children: e ?? t.children }));
  },
  align(t) {
    return U(t, ["alignment", "child"], "align"), M("align", t);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(t) {
    return U(t, ["child", "opacity", "onHover"], "hoverable"), typeof t.onHover != "function" && c("Invalid_request"), M("hoverable", t);
  },
  scroll(t) {
    return M("scroll", { child: t });
  },
  divider() {
    return M("divider", {});
  },
  spacer(t) {
    return M("spacer", t === void 0 ? {} : { size: t });
  },
  progress(t) {
    return M("progress", { value: t });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(t, e) {
    return Array.isArray(t) ? M("canvas", { children: t }) : (U(t, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "onPointer", "onWheel", "onViewport", "onMeasure"], "canvas"), (t.onViewport !== void 0 && typeof t.onViewport != "function" || t.onPointer !== void 0 && typeof t.onPointer != "function" || t.onWheel !== void 0 && typeof t.onWheel != "function" || t.onMeasure !== void 0 && typeof t.onMeasure != "function" || t.panEnabled !== void 0 && typeof t.panEnabled != "boolean") && c("Invalid_request"), M("canvas", {
      ...t,
      children: e ?? t.children
    }));
  },
  positioned(t) {
    return U(t, ["key", "x", "y", "measure", "child"], "positioned"), t.measure !== void 0 && typeof t.measure != "boolean" && c("Invalid_request"), Object.freeze({ type: "node", ...t });
  },
  path(t) {
    return U(
      t,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"],
      "path"
    ), Object.freeze({ type: "path", ...t });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(t) {
    return U(t, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"], "image"), M("image", t);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(t) {
    return U(t, ["tex", "display", "color", "fontSize"], "math"), M("math", t);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(t) {
    return U(t, ["uuid", "editable"], "block"), M("block", t);
  }
});
function se(t, e, n) {
  if (!pt) return Promise.reject(new ot("Unsupported"));
  typeof n != "function" && c("Invalid_request");
  const i = $(e);
  (!i || typeof i.key != "string" || typeof i.label != "string" || !i.key.length || !i.label.length || i.key.length > 64 || i.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(i.key)) && c("Invalid_request"), t === "shortcut" && typeof i.binding != "string" && c("Invalid_request");
  const r = {
    kind: t,
    key: i.key,
    label: i.label
  };
  return typeof i.icon == "string" && (r.icon = i.icon), typeof i.binding == "string" && (r.binding = i.binding), b(
    (s) => s.registerChrome(
      $(r),
      (a) => Tt(a, async () => (await n(), []))
    )
  );
}
function De(t) {
  const e = $(t);
  (!e || typeof e != "object" || Array.isArray(e)) && c("Invalid_request");
  const n = e.kind, i = Object.keys(e);
  if (n === "page") {
    const r = e.title, s = e.uuid;
    if (typeof r == "string" && r.length > 0 && i.length === 2)
      return { kind: n, title: r };
    if (typeof s == "string" && i.length === 2) return { kind: n, uuid: s };
    c("Invalid_request");
  }
  if (n === "block") {
    const r = e.uuid;
    if (typeof r == "string" && i.length === 2) return { kind: n, uuid: r };
    c("Invalid_request");
  }
  if (n === "journal") {
    const r = e.date;
    if (typeof r == "string" && i.length === 2 && /^\d{4}-\d{2}-\d{2}$/.test(r))
      return { kind: n, date: r };
    c("Invalid_request");
  }
  c("Invalid_request");
}
const He = {
  settings: [],
  theme: [],
  graph: [],
  key: []
}, We = { settings: !1, theme: !1, graph: !1, key: !1 };
function Ht(t, e) {
  return typeof e != "function" && c("Invalid_request"), He[t].push(e), We[t] ? Promise.resolve() : b(
    (n) => n.subscribeEvent(
      t,
      (i, r) => Tt(i, async () => {
        const s = $(r);
        for (const a of He[t]) await a(s);
        return [];
      })
    )
  ).then(() => {
    We[t] = !0;
  });
}
async function Fe(t, e, n) {
  typeof n != "function" && c("Invalid_request");
  const i = $(e), r = ["key", "title", "width", "height", "chrome"];
  (!i || typeof i != "object" || Array.isArray(i) || Object.keys(i).some((p) => !r.includes(p)) || typeof i.key != "string" || typeof i.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(i.key) || !i.title.length || i.width !== void 0 && (typeof i.width != "number" || i.width <= 0 || i.width > 1) || i.height !== void 0 && (typeof i.height != "number" || i.height <= 0 || i.height > 1) || i.chrome !== void 0 && i.chrome !== "framed" && i.chrome !== "frameless") && c("Invalid_request"), (J(i.key) > 64 || J(i.title) > 128) && c("Resource_limit");
  const s = i.key, a = { key: s, title: i.title, kind: t };
  typeof i.width == "number" && (a.width = i.width), typeof i.height == "number" && (a.height = i.height), typeof i.chrome == "string" && (a.chrome = i.chrome), await b((p) => p.registerSurface(a)), he.set(s, n);
  const u = /* @__PURE__ */ new Map(), d = await xt(await n(), 0, [s], u);
  await b((p) => p.setUiTree(s, d)), ge(u);
}
const k = st({
  ready: Yn,
  get baseInfo() {
    return Ft || c("Invalid_request"), Ft;
  },
  Editor: st({
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(t) {
      (t === null || typeof t != "object") && c("Invalid_request");
      const e = { enabled: t.enabled !== !1 };
      typeof t.width == "number" && (e.width = t.width), typeof t.color == "string" && (e.color = t.color), await b((n) => n.setBulletThreading(e));
    },
    insertBatchBlock(t, e, n = {}) {
      const i = C(t), r = Hn(e), s = Dn(n);
      return b((a) => a.insertBatchBlock(i, r, s));
    },
    prependBlockInPage(t, e, n = {}) {
      const i = C(t), r = lt(e), s = Ue(n);
      return b(
        (a) => a.insertPageBlock(i, r, "prepend", s)
      );
    },
    appendBlockInPage(t, e, n = {}) {
      const i = C(t), r = lt(e), s = Ue(n);
      return b(
        (a) => a.insertPageBlock(i, r, "append", s)
      );
    },
    patchBlockProperties(t, e) {
      const n = C(t), i = Mt(e, !0);
      return b((r) => r.patchBlockProperties(n, i)).then(
        () => {
        }
      );
    },
    setBlockProperties(t, e) {
      const n = C(t), i = Mt(e);
      return b((r) => r.patchBlockProperties(n, i)).then(
        () => {
        }
      );
    },
    createBlock(t, e, n = {}) {
      const i = C(t), r = lt(e), s = $(n);
      (!s || typeof s != "object" || Array.isArray(s)) && c("Invalid_request");
      const { properties: a = {}, ...u } = s, d = Mt(a), p = ne(u);
      return b(
        (_) => _.createBlockWithProperties(i, r, p, d)
      );
    },
    getCurrentPageBlocksTree() {
      return b((t) => t.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return b((t) => t.getSelectedBlocks());
    },
    getBlockProperty(t, e) {
      const n = C(t), i = Ln(e);
      return b((r) => r.getBlockProperty(n, i));
    },
    getPageProperties(t) {
      const e = C(t);
      return b((n) => n.getPageProperties(e));
    },
    getTodayPage() {
      return b((t) => t.getTodayPage());
    },
    getAllPages(...t) {
      return t.length !== 0 && c("Unsupported"), b((e) => e.getAllPages());
    },
    getPageBlocksTree(t) {
      const e = C(t);
      return b((n) => n.getPageBlocksTree(e));
    },
    getBlockChildren(t) {
      const e = C(t);
      return b((n) => n.getBlockChildren(e));
    },
    removeBlock(t) {
      const e = C(t);
      return b((n) => n.removeBlock(e));
    },
    moveBlock(t, e, n = {}) {
      const i = C(t), r = C(e), s = $(n);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([a, u]) => !["before", "children"].includes(a) || typeof u != "boolean"
      ) || s.before && s.children) && c("Invalid_request"), b((a) => a.moveBlock(i, r, s));
    },
    createPage(t, e, n = {}) {
      const i = lt(t), r = $(n);
      if (i.trim() || c("Invalid_request"), e !== void 0) {
        const s = $(e);
        (!s || typeof s != "object" || Array.isArray(s)) && c("Invalid_request"), Object.keys(s).length && c("Unsupported");
      }
      (!r || typeof r != "object" || Array.isArray(r)) && c("Invalid_request");
      for (const [s, a] of Object.entries(r))
        s === "customUUID" ? (typeof a != "string" && c("Invalid_request"), ne({ customUUID: a })) : s === "redirect" ? a !== !1 && c("Unsupported") : ["journal", "class", "schema"].includes(s) ? c("Unsupported") : c("Invalid_request");
      return b((s) => s.createPage(i, r));
    },
    renamePage(t, e) {
      const n = C(t), i = lt(e);
      return i.trim() || c("Invalid_request"), b((r) => r.renamePage(n, i));
    },
    deletePage(t) {
      const e = C(t);
      return b((n) => n.deletePage(e));
    },
    getPreviousSiblingBlock(t) {
      const e = C(t);
      return b((n) => n.getSiblingBlock("previous", e));
    },
    getNextSiblingBlock(t) {
      const e = C(t);
      return b((n) => n.getSiblingBlock("next", e));
    },
    async checkEditing() {
      return (await b((t) => t.getEditingState()))?.blockUuid ?? !1;
    },
    async getEditingBlockContent() {
      return (await b((t) => t.getEditingState()))?.text ?? null;
    },
    getCurrentBlock: () => b((t) => t.getCurrentBlock()),
    getCurrentPage: () => b((t) => t.getCurrentPage()),
    getBlock(t, e) {
      const n = ze(e), i = C(t);
      return b(
        (r) => n ? r.getBlockTree(i) : r.getBlock(i)
      );
    },
    getPage(t, e) {
      ze(e) && c("Unsupported");
      const n = C(t);
      return b((i) => i.getPage(n));
    },
    getBlockProperties(t) {
      const e = C(t);
      return b((n) => n.getBlockProperties(e));
    },
    insertBlock(t, e, n) {
      const i = C(t), r = lt(e), s = ne(n);
      return b((a) => a.insertBlock(i, r, s));
    },
    updateBlock(t, e, n = {}) {
      const i = C(t), r = lt(e), s = $(n);
      (!s || typeof s != "object" || Array.isArray(s)) && c("Invalid_request");
      for (const u of Object.keys(s))
        u === "schema" && c("Unsupported"), u !== "properties" && c("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && c("Invalid_request"), Object.keys(a).length > 32 && c("Resource_limit");
      for (const [u, d] of Object.entries(a))
        Wt(u), d !== null && !["string", "number", "boolean"].includes(typeof d) && c("Unsupported");
      return b(
        (u) => u.updateBlock(
          i,
          r,
          a
        )
      );
    },
    upsertBlockProperty(t, e, n, i) {
      const r = C(t), s = Wt(e), a = $(n);
      return a === null && c("Invalid_request"), typeof a != "string" && typeof a != "number" && typeof a != "boolean" && c("Unsupported"), Wn(i, ["reset", "entityId"], !0), b((u) => u.upsertBlockProperty(r, s, a));
    },
    removeBlockProperty(t, e) {
      const n = C(t), i = Wt(e);
      return b((r) => r.removeBlockProperty(n, i));
    },
    getPageLinkedReferences(t) {
      const e = C(t);
      return b((n) => n.getPageLinkedReferences(e));
    }
  }),
  DB: st({
    q: Xe,
    datascriptQuery: Xe
  }),
  state: Qn,
  ui: v,
  useSettingsSchema(t) {
    if (!pt) return Promise.reject(new ot("Unsupported"));
    (!Array.isArray(t) || t.length > 64) && c("Invalid_request");
    const e = t.map((n) => {
      const i = $(n);
      return (!i || typeof i != "object" || Array.isArray(i) || typeof i.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(i.key) || !["boolean", "number", "string", "enum"].includes(String(i.type))) && c("Invalid_request"), i.type === "enum" && !Array.isArray(i.choices) && c("Invalid_request"), i;
    });
    return b((n) => n.useSettingsSchema(e));
  },
  Settings: st({
    async all() {
      const t = await b((e) => e.getSettings());
      return (!t || typeof t != "object" || Array.isArray(t)) && c("Invalid_request"), t;
    },
    async get(t) {
      const e = await b((i) => i.getSettings());
      (!e || typeof e != "object" || Array.isArray(e)) && c("Invalid_request");
      const n = e;
      return Object.prototype.hasOwnProperty.call(n, t) ? n[t] : null;
    },
    set(t, e) {
      (typeof t != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t)) && c("Invalid_request");
      const n = $(e);
      return typeof n != "boolean" && typeof n != "number" && typeof n != "string" && c("Unsupported"), b((i) => i.updateSetting(t, n));
    }
  }),
  UI: st({
    registerPanel(t) {
      if (!pt) return Promise.reject(new ot("Unsupported"));
      const e = $(t);
      (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).length !== 2 || typeof e.key != "string" || typeof e.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e.key) || !e.title.length) && c("Invalid_request"), (J(e.key) > 64 || J(e.title) > 128) && c("Resource_limit");
      const n = { key: e.key, title: e.title };
      return b((i) => i.registerSurface(n));
    },
    async setTree(t, e) {
      const n = re(t), i = /* @__PURE__ */ new Map(), r = await xt(e, 0, [n], i);
      await b((s) => s.setUiTree(n, r)), ge(i);
    },
    async panel(t, e) {
      return Fe("panel", t, e);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(t, e) {
      return Fe("popup", t, e);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(t, e) {
      (typeof t != "string" || typeof e != "boolean") && c("Invalid_request"), await b((n) => n.setSurfaceVisible(t, e));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(t, e) {
      const n = re(t);
      (typeof e != "string" || e.length === 0 || e.length > 120 || e.indexOf("/") !== -1 || e.indexOf("\\") !== -1) && c("Invalid_request"), await b((i) => i.exportSurfacePng(n, e));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(t, e) {
      const n = re(t);
      (typeof e != "string" || e.length === 0 || e.length > 120 || e.indexOf("/") !== -1 || e.indexOf("\\") !== -1) && c("Invalid_request"), await b((i) => i.exportSurfaceSvg(n, e));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(t) {
      return Ht("key", t);
    }
  }),
  App: st({
    navigate(t) {
      return b((e) => e.navigate(De(t)));
    },
    openInSidebar(t) {
      return b((e) => e.openInSidebar(De(t)));
    },
    /* Browser-style navigation history. These are the portable equivalent
       of Logseq's go/backward and go/forward command invocations. */
    navigateBack() {
      return b((t) => t.navigateBack());
    },
    navigateForward() {
      return b((t) => t.navigateForward());
    },
    /* Chrome contributions are activation-time registrations, same
       lifecycle as editor commands: the callback slot is stashed by the
       host and fired when the toolbar item is clicked or the shortcut
       is pressed. Icons are semantic names from the host icon set, not
       arbitrary assets; shortcut bindings follow the modifiers+key
       grammar and lose to host-reserved bindings. */
    registerToolbarItem(t, e) {
      return se("toolbar", t, e);
    },
    registerShortcut(t, e) {
      return se("shortcut", t, e);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(t, e) {
      return se("command-palette", t, e);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(t) {
      return Ht("settings", t);
    },
    onThemeModeChanged(t) {
      return Ht("theme", t);
    },
    onGraphChanged(t) {
      return Ht("graph", t);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const t = $(await b((e) => e.getHostInfo()));
      return (!t || typeof t != "object" || Array.isArray(t)) && c("Invalid_request"), t;
    }
  }),
  Commands: st({
    registerEditorCommand(t, e) {
      if (!pt) return Promise.reject(new ot("Unsupported"));
      typeof e != "function" && c("Invalid_request");
      const n = $(t);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((r) => {
        const s = r.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && c("Invalid_request"), (J(n.key) > 64 || J(n.label) > 128) && c("Resource_limit");
      const i = { key: n.key, label: n.label };
      return b(
        (r) => r.registerEditorCommand(
          i,
          (s) => Tt(s, async () => {
            const a = await e();
            return $(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: k });
Object.defineProperty(globalThis, "console", {
  value: st({
    log: (...t) => bt("info", t),
    info: (...t) => bt("info", t),
    warn: (...t) => bt("warn", t),
    error: (...t) => bt("error", t),
    debug: (...t) => bt("debug", t)
  })
});
async function Tt(t, e) {
  Ct && c("Invalid_request"), Ct = t;
  try {
    const n = await e();
    for (; _t.size; ) await Promise.all([..._t]);
    return n;
  } finally {
    try {
      for (; Gt.length; ) {
        const n = Gt.shift();
        await b((i) => i.log(n.level, n.text));
      }
      ue = 0;
    } finally {
      Ct = null;
    }
  }
}
async function nr(t) {
  if (pt && c("Invalid_request"), le) return [];
  pt = !0;
  try {
    return await Tt(t, async () => {
      Ft = Fn(await b((n) => n.getPluginInfo())), le = !0;
      const e = [];
      for (const n of ce.splice(0))
        e.push(
          Promise.resolve().then(() => {
            const i = n.callback?.(Ft);
            return n.resolve(), i;
          }).then(
            () => n.resolve(),
            (i) => {
              throw n.reject(i), i;
            }
          )
        );
      for (await Promise.all(e); _t.size; ) await Promise.all([..._t]);
      return [];
    });
  } catch (e) {
    for (const n of ce.splice(0))
      n.reject(e);
    throw e;
  } finally {
    pt = !1;
  }
}
function Jn(t) {
  var e = 0, n = t.children, i = n && n.length;
  if (!i) e = 1;
  else for (; --i >= 0; ) e += n[i].value;
  t.value = e;
}
function ti() {
  return this.eachAfter(Jn);
}
function ei(t) {
  var e = this, n, i = [e], r, s, a;
  do
    for (n = i.reverse(), i = []; e = n.pop(); )
      if (t(e), r = e.children, r) for (s = 0, a = r.length; s < a; ++s)
        i.push(r[s]);
  while (i.length);
  return this;
}
function ni(t) {
  for (var e = this, n = [e], i, r; e = n.pop(); )
    if (t(e), i = e.children, i) for (r = i.length - 1; r >= 0; --r)
      n.push(i[r]);
  return this;
}
function ii(t) {
  for (var e = this, n = [e], i = [], r, s, a; e = n.pop(); )
    if (i.push(e), r = e.children, r) for (s = 0, a = r.length; s < a; ++s)
      n.push(r[s]);
  for (; e = i.pop(); )
    t(e);
  return this;
}
function ri(t) {
  return this.eachAfter(function(e) {
    for (var n = +t(e.data) || 0, i = e.children, r = i && i.length; --r >= 0; ) n += i[r].value;
    e.value = n;
  });
}
function si(t) {
  return this.eachBefore(function(e) {
    e.children && e.children.sort(t);
  });
}
function oi(t) {
  for (var e = this, n = ai(e, t), i = [e]; e !== n; )
    e = e.parent, i.push(e);
  for (var r = i.length; t !== n; )
    i.splice(r, 0, t), t = t.parent;
  return i;
}
function ai(t, e) {
  if (t === e) return t;
  var n = t.ancestors(), i = e.ancestors(), r = null;
  for (t = n.pop(), e = i.pop(); t === e; )
    r = t, t = n.pop(), e = i.pop();
  return r;
}
function li() {
  for (var t = this, e = [t]; t = t.parent; )
    e.push(t);
  return e;
}
function ci() {
  var t = [];
  return this.each(function(e) {
    t.push(e);
  }), t;
}
function ui() {
  var t = [];
  return this.eachBefore(function(e) {
    e.children || t.push(e);
  }), t;
}
function hi() {
  var t = this, e = [];
  return t.each(function(n) {
    n !== t && e.push({ source: n.parent, target: n });
  }), e;
}
function me(t, e) {
  var n = new Yt(t), i = +t.value && (n.value = t.value), r, s = [n], a, u, d, p;
  for (e == null && (e = di); r = s.pop(); )
    if (i && (r.value = +r.data.value), (u = e(r.data)) && (p = u.length))
      for (r.children = new Array(p), d = p - 1; d >= 0; --d)
        s.push(a = r.children[d] = new Yt(u[d])), a.parent = r, a.depth = r.depth + 1;
  return n.eachBefore(_i);
}
function fi() {
  return me(this).eachBefore(pi);
}
function di(t) {
  return t.children;
}
function pi(t) {
  t.data = t.data.data;
}
function _i(t) {
  var e = 0;
  do
    t.height = e;
  while ((t = t.parent) && t.height < ++e);
}
function Yt(t) {
  this.data = t, this.depth = this.height = 0, this.parent = null;
}
Yt.prototype = me.prototype = {
  constructor: Yt,
  count: ti,
  each: ei,
  eachAfter: ii,
  eachBefore: ni,
  sum: ri,
  sort: si,
  path: oi,
  ancestors: li,
  descendants: ci,
  leaves: ui,
  links: hi,
  copy: fi
};
const gi = "2.1.2", yi = {
  version: gi
}, { version: mi } = yi, vi = Object.freeze({
  children: (t) => t.children,
  nodeSize: (t) => t.data.size,
  spacing: 0
});
function rn(t) {
  const e = Object.assign({}, vi, t);
  function n(u) {
    const d = e[u];
    return typeof d == "function" ? d : () => d;
  }
  function i(u) {
    const d = a(s(), u, (p) => p.children);
    return d.update(), d.data;
  }
  function r() {
    const u = n("nodeSize"), d = n("spacing");
    return class nn extends me.prototype.constructor {
      constructor(_) {
        super(_);
      }
      copy() {
        const _ = a(this.constructor, this, (g) => g.children);
        return _.each((g) => g.data = g.data.data), _;
      }
      get size() {
        return u(this);
      }
      spacing(_) {
        return d(this, _);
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
        const _ = this.ancestors();
        return _[_.length - 1];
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
          (_, g) => nn.maxExtents(_, g.extents),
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
      static maxExtents(_, g) {
        return {
          top: Math.min(_.top, g.top),
          bottom: Math.max(_.bottom, g.bottom),
          left: Math.min(_.left, g.left),
          right: Math.max(_.right, g.right)
        };
      }
    };
  }
  function s() {
    const u = r(), d = n("nodeSize"), p = n("spacing");
    return class extends u {
      constructor(_) {
        super(_), Object.assign(this, {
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
      spacing(_) {
        return p(this.data, _.data);
      }
      get x() {
        return this.data.x;
      }
      set x(_) {
        this.data.x = _;
      }
      get y() {
        return this.data.y;
      }
      set y(_) {
        this.data.y = _;
      }
      update() {
        return sn(this), on(this), this;
      }
    };
  }
  function a(u, d, p) {
    const _ = (g, w) => {
      const P = new u(g);
      Object.assign(P, {
        parent: w,
        depth: w === null ? 0 : w.depth + 1,
        height: 0,
        length: 1
      });
      const q = p(g) || [];
      return P.children = q.length === 0 ? null : q.map((L) => _(L, P)), P.children && Object.assign(P, P.children.reduce(
        (L, K) => ({
          height: Math.max(L.height, K.height + 1),
          length: L.length + K.length
        }),
        P
      )), P;
    };
    return _(d, null);
  }
  return Object.assign(i, {
    nodeSize(u) {
      return arguments.length ? (e.nodeSize = u, i) : e.nodeSize;
    },
    spacing(u) {
      return arguments.length ? (e.spacing = u, i) : e.spacing;
    },
    children(u) {
      return arguments.length ? (e.children = u, i) : e.children;
    },
    hierarchy(u, d) {
      const p = typeof d > "u" ? e.children : d;
      return a(r(), u, p);
    },
    dump(u) {
      const d = n("nodeSize"), p = (_) => (g) => {
        const w = _ + "  ", P = _ + "    ", { x: q, y: L } = g, K = d(g), N = g.children || [], D = N.length === 0 ? " " : `,${w}children: [${P}${N.map(p(P)).join(P)}${w}],${_}`;
        return `{ size: [${K.join(", ")}],${w}x: ${q}, y: ${L}${D}},`;
      };
      return p(`
`)(u);
    }
  }), i;
}
rn.version = mi;
const sn = (t, e = 0) => (t.y = e, (t.children || []).reduce((n, i) => {
  const [r, s] = n;
  sn(i, t.y + t.ySize);
  const a = (r === 0 ? i.lExt : i.rExt).bottom;
  r !== 0 && xi(t, r, s);
  const u = $i(a, r, s);
  return [r + 1, u];
}, [0, null]), bi(t), Ai(t), t), on = (t, e, n) => {
  typeof e > "u" && (e = -t.relX - t.prelim, n = 0);
  const i = e + t.relX;
  return t.relX = i + t.prelim - n, t.prelim = 0, t.x = n + t.relX, (t.children || []).forEach((r) => on(r, i, t.x)), t;
}, bi = (t) => {
  (t.children || []).reduce((e, n) => {
    const [i, r] = e, s = i + n.shift, a = r + s + n.change;
    return n.relX += a, [s, a];
  }, [0, 0]);
}, xi = (t, e, n) => {
  const i = t.children[e - 1], r = t.children[e];
  let s = i, a = i.relX, u = r, d = r.relX, p = !0;
  for (; s && u; ) {
    s.bottom > n.lowY && (n = n.next);
    const _ = a + s.prelim - (d + u.prelim) + s.xSize / 2 + u.xSize / 2 + s.spacing(u);
    (_ > 0 || _ < 0 && p) && (d += _, ki(r, _), wi(t, e, n.index, _)), p = !1;
    const g = s.bottom, w = u.bottom;
    g <= w && (s = Si(s), s && (a += s.relX)), g >= w && (u = Ii(u), u && (d += u.relX));
  }
  !s && u ? Ei(t, e, u, d) : s && !u && Pi(t, e, s, a);
}, ki = (t, e) => {
  t.relX += e, t.lExtRelX += e, t.rExtRelX += e;
}, wi = (t, e, n, i) => {
  const r = t.children[e], s = e - n;
  if (s > 1) {
    const a = i / s;
    t.children[n + 1].shift += a, r.shift -= a, r.change -= i - a;
  }
}, Ii = (t) => t.hasChildren ? t.firstChild : t.lThr, Si = (t) => t.hasChildren ? t.lastChild : t.rThr, Ei = (t, e, n, i) => {
  const r = t.firstChild, s = r.lExt, a = t.children[e];
  s.lThr = n;
  const u = i - n.relX - r.lExtRelX;
  s.relX += u, s.prelim -= u, r.lExt = a.lExt, r.lExtRelX = a.lExtRelX;
}, Pi = (t, e, n, i) => {
  const r = t.children[e], s = r.rExt, a = t.children[e - 1];
  s.rThr = n;
  const u = i - n.relX - r.rExtRelX;
  s.relX += u, s.prelim -= u, r.rExt = a.rExt, r.rExtRelX = a.rExtRelX;
}, Ai = (t) => {
  if (t.hasChildren) {
    const e = t.firstChild, n = t.lastChild, i = (e.prelim + e.relX - e.xSize / 2 + n.relX + n.prelim + n.xSize / 2) / 2;
    Object.assign(t, {
      prelim: i,
      lExt: e.lExt,
      lExtRelX: e.lExtRelX,
      rExt: n.rExt,
      rExtRelX: n.rExtRelX
    });
  }
}, $i = (t, e, n) => {
  for (; n !== null && t >= n.lowY; )
    n = n.next;
  return {
    lowY: t,
    index: e,
    next: n
  };
}, $t = Math.PI, fe = 2 * $t, dt = 1e-6, Mi = fe - dt;
function an(t) {
  this._ += t[0];
  for (let e = 1, n = t.length; e < n; ++e)
    this._ += arguments[e] + t[e];
}
function Ci(t) {
  let e = Math.floor(t);
  if (!(e >= 0)) throw new Error(`invalid digits: ${t}`);
  if (e > 15) return an;
  const n = 10 ** e;
  return function(i) {
    this._ += i[0];
    for (let r = 1, s = i.length; r < s; ++r)
      this._ += Math.round(arguments[r] * n) / n + i[r];
  };
}
function ln(t, e, n, i) {
  return t === n && e === i;
}
function Ti(t) {
  const e = Math.floor(t);
  if (!(e <= 15)) return ln;
  const n = 10 ** e, i = function(r) {
    return Math.round(r * n);
  };
  return function(r, s, a, u) {
    return i(r) === i(a) && i(s) === i(u);
  };
}
class qi {
  constructor(e) {
    this._x0 = this._y0 = // start of current subpath
    this._x1 = this._y1 = null, this._ = "", this._append = e == null ? an : Ci(e), this._equal = e == null ? ln : Ti(e);
  }
  moveTo(e, n) {
    this._append`M${this._x0 = this._x1 = +e},${this._y0 = this._y1 = +n}`;
  }
  closePath() {
    this._x1 !== null && (this._x1 = this._x0, this._y1 = this._y0, this._append`Z`);
  }
  lineTo(e, n) {
    this._append`L${this._x1 = +e},${this._y1 = +n}`;
  }
  quadraticCurveTo(e, n, i, r) {
    this._append`Q${+e},${+n},${this._x1 = +i},${this._y1 = +r}`;
  }
  bezierCurveTo(e, n, i, r, s, a) {
    this._append`C${+e},${+n},${+i},${+r},${this._x1 = +s},${this._y1 = +a}`;
  }
  arcTo(e, n, i, r, s) {
    if (e = +e, n = +n, i = +i, r = +r, s = +s, s < 0) throw new Error(`negative radius: ${s}`);
    let a = this._x1, u = this._y1, d = i - e, p = r - n, _ = a - e, g = u - n, w = _ * _ + g * g;
    if (this._x1 === null)
      this._append`M${this._x1 = e},${this._y1 = n}`;
    else if (w > dt) if (!(Math.abs(g * d - p * _) > dt) || !s)
      this._append`L${this._x1 = e},${this._y1 = n}`;
    else {
      let P = i - a, q = r - u, L = d * d + p * p, K = P * P + q * q, N = Math.sqrt(L), D = Math.sqrt(w), gt = s * Math.tan(($t - Math.acos((L + w - K) / (2 * N * D))) / 2), tt = gt / D, kt = gt / N;
      Math.abs(tt - 1) > dt && this._append`L${e + tt * _},${n + tt * g}`, this._append`A${s},${s},0,0,${+(g * P > _ * q)},${this._x1 = e + kt * d},${this._y1 = n + kt * p}`;
    }
  }
  arc(e, n, i, r, s, a) {
    if (e = +e, n = +n, i = +i, a = !!a, i < 0) throw new Error(`negative radius: ${i}`);
    let u = i * Math.cos(r), d = i * Math.sin(r), p = e + u, _ = n + d, g = 1 ^ a, w = a ? r - s : s - r;
    if (this._x1 === null ? this._append`M${p},${_}` : (Math.abs(this._x1 - p) > dt || Math.abs(this._y1 - _) > dt) && this._append`L${p},${_}`, !!i) {
      if (w < 0 && (w = w % fe + fe), w > Mi)
        this._append`A${i},${i},0,1,${g},${e - u},${n - d}A${i},${i},0,1,${g},${this._x1 = p},${this._y1 = _}`;
      else if (w > dt) {
        const P = e + i * Math.cos(s), q = n + i * Math.sin(s);
        if (w >= $t && this._equal(p, _, P, q)) {
          w /= 2;
          let L = r + w;
          this._append`A${i},${i},0,${+(w >= $t)},${g},${e + i * Math.cos(L)},${n + i * Math.sin(L)}`;
        }
        this._append`A${i},${i},0,${+(w >= $t)},${g},${this._x1 = P},${this._y1 = q}`;
      }
    }
  }
  rect(e, n, i, r) {
    this._append`M${this._x0 = this._x1 = +e},${this._y0 = this._y1 = +n}h${i = +i}v${+r}h${-i}Z`;
  }
  toString() {
    return this._;
  }
}
function Ge(t) {
  return function() {
    return t;
  };
}
const Ye = 1e-12;
function Oi(t) {
  let e = 3;
  return t.digits = function(n) {
    if (!arguments.length) return e;
    if (n == null)
      e = null;
    else {
      const i = Math.floor(n);
      if (!(i >= 0)) throw new RangeError(`invalid digits: ${n}`);
      e = i;
    }
    return t;
  }, () => new qi(e);
}
var Ni = Array.prototype.slice;
function ji(t) {
  return t[0];
}
function Bi(t) {
  return t[1];
}
class Ri {
  constructor(e, n) {
    this._context = e, this._x = n;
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
  point(e, n) {
    switch (e = +e, n = +n, this._point) {
      case 0: {
        this._point = 1, this._line ? this._context.lineTo(e, n) : this._context.moveTo(e, n);
        break;
      }
      case 1:
        this._point = 2;
      // falls through
      default: {
        this._x ? this._context.bezierCurveTo(this._x0 = (this._x0 + e) / 2, this._y0, this._x0, n, e, n) : this._context.bezierCurveTo(this._x0, this._y0 = (this._y0 + n) / 2, e, this._y0, e, n);
        break;
      }
    }
    this._x0 = e, this._y0 = n;
  }
}
function zi(t) {
  return new Ri(t, !0);
}
function Ui(t) {
  return t.source;
}
function Xi(t) {
  return t.target;
}
function Li(t) {
  let e = Ui, n = Xi, i = ji, r = Bi, s = null, a = null, u = Oi(d);
  function d() {
    let p;
    const _ = Ni.call(arguments), g = e.apply(this, _), w = n.apply(this, _);
    if (s == null && (a = t(p = u())), a.lineStart(), _[0] = g, a.point(+i.apply(this, _), +r.apply(this, _)), _[0] = w, a.point(+i.apply(this, _), +r.apply(this, _)), a.lineEnd(), p) return a = null, p + "" || null;
  }
  return d.source = function(p) {
    return arguments.length ? (e = p, d) : e;
  }, d.target = function(p) {
    return arguments.length ? (n = p, d) : n;
  }, d.x = function(p) {
    return arguments.length ? (i = typeof p == "function" ? p : Ge(+p), d) : i;
  }, d.y = function(p) {
    return arguments.length ? (r = typeof p == "function" ? p : Ge(+p), d) : r;
  }, d.context = function(p) {
    return arguments.length ? (p == null ? s = a = null : a = t(s = p), d) : s;
  }, d;
}
function Di() {
  return Li(zi);
}
function Kt() {
}
function Ke(t, e, n) {
  t._context.bezierCurveTo(
    (2 * t._x0 + t._x1) / 3,
    (2 * t._y0 + t._y1) / 3,
    (t._x0 + 2 * t._x1) / 3,
    (t._y0 + 2 * t._y1) / 3,
    (t._x0 + 4 * t._x1 + e) / 6,
    (t._y0 + 4 * t._y1 + n) / 6
  );
}
function ve(t) {
  this._context = t;
}
ve.prototype = {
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
        Ke(this, this._x1, this._y1);
      // falls through
      case 2:
        this._context.lineTo(this._x1, this._y1);
        break;
    }
    (this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line = 1 - this._line;
  },
  point: function(t, e) {
    switch (t = +t, e = +e, this._point) {
      case 0:
        this._point = 1, this._line ? this._context.lineTo(t, e) : this._context.moveTo(t, e);
        break;
      case 1:
        this._point = 2;
        break;
      case 2:
        this._point = 3, this._context.lineTo((5 * this._x0 + this._x1) / 6, (5 * this._y0 + this._y1) / 6);
      // falls through
      default:
        Ke(this, t, e);
        break;
    }
    this._x0 = this._x1, this._x1 = t, this._y0 = this._y1, this._y1 = e;
  }
};
function cn(t, e) {
  this._basis = new ve(t), this._beta = e;
}
cn.prototype = {
  lineStart: function() {
    this._x = [], this._y = [], this._basis.lineStart();
  },
  lineEnd: function() {
    var t = this._x, e = this._y, n = t.length - 1;
    if (n > 0)
      for (var i = t[0], r = e[0], s = t[n] - i, a = e[n] - r, u = -1, d; ++u <= n; )
        d = u / n, this._basis.point(
          this._beta * t[u] + (1 - this._beta) * (i + d * s),
          this._beta * e[u] + (1 - this._beta) * (r + d * a)
        );
    this._x = this._y = null, this._basis.lineEnd();
  },
  point: function(t, e) {
    this._x.push(+t), this._y.push(+e);
  }
};
(function t(e) {
  function n(i) {
    return e === 1 ? new ve(i) : new cn(i, e);
  }
  return n.beta = function(i) {
    return t(+i);
  }, n;
})(0.85);
function Vt(t, e, n) {
  t._context.bezierCurveTo(
    t._x1 + t._k * (t._x2 - t._x0),
    t._y1 + t._k * (t._y2 - t._y0),
    t._x2 + t._k * (t._x1 - e),
    t._y2 + t._k * (t._y1 - n),
    t._x2,
    t._y2
  );
}
function be(t, e) {
  this._context = t, this._k = (1 - e) / 6;
}
be.prototype = {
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
        Vt(this, this._x1, this._y1);
        break;
    }
    (this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line = 1 - this._line;
  },
  point: function(t, e) {
    switch (t = +t, e = +e, this._point) {
      case 0:
        this._point = 1, this._line ? this._context.lineTo(t, e) : this._context.moveTo(t, e);
        break;
      case 1:
        this._point = 2, this._x1 = t, this._y1 = e;
        break;
      case 2:
        this._point = 3;
      // falls through
      default:
        Vt(this, t, e);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return new be(i, e);
  }
  return n.tension = function(i) {
    return t(+i);
  }, n;
})(0);
function xe(t, e) {
  this._context = t, this._k = (1 - e) / 6;
}
xe.prototype = {
  areaStart: Kt,
  areaEnd: Kt,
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
  point: function(t, e) {
    switch (t = +t, e = +e, this._point) {
      case 0:
        this._point = 1, this._x3 = t, this._y3 = e;
        break;
      case 1:
        this._point = 2, this._context.moveTo(this._x4 = t, this._y4 = e);
        break;
      case 2:
        this._point = 3, this._x5 = t, this._y5 = e;
        break;
      default:
        Vt(this, t, e);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return new xe(i, e);
  }
  return n.tension = function(i) {
    return t(+i);
  }, n;
})(0);
function ke(t, e) {
  this._context = t, this._k = (1 - e) / 6;
}
ke.prototype = {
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
  point: function(t, e) {
    switch (t = +t, e = +e, this._point) {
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
        Vt(this, t, e);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return new ke(i, e);
  }
  return n.tension = function(i) {
    return t(+i);
  }, n;
})(0);
function we(t, e, n) {
  var i = t._x1, r = t._y1, s = t._x2, a = t._y2;
  if (t._l01_a > Ye) {
    var u = 2 * t._l01_2a + 3 * t._l01_a * t._l12_a + t._l12_2a, d = 3 * t._l01_a * (t._l01_a + t._l12_a);
    i = (i * u - t._x0 * t._l12_2a + t._x2 * t._l01_2a) / d, r = (r * u - t._y0 * t._l12_2a + t._y2 * t._l01_2a) / d;
  }
  if (t._l23_a > Ye) {
    var p = 2 * t._l23_2a + 3 * t._l23_a * t._l12_a + t._l12_2a, _ = 3 * t._l23_a * (t._l23_a + t._l12_a);
    s = (s * p + t._x1 * t._l23_2a - e * t._l12_2a) / _, a = (a * p + t._y1 * t._l23_2a - n * t._l12_2a) / _;
  }
  t._context.bezierCurveTo(i, r, s, a, t._x2, t._y2);
}
function un(t, e) {
  this._context = t, this._alpha = e;
}
un.prototype = {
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
  point: function(t, e) {
    if (t = +t, e = +e, this._point) {
      var n = this._x2 - t, i = this._y2 - e;
      this._l23_a = Math.sqrt(this._l23_2a = Math.pow(n * n + i * i, this._alpha));
    }
    switch (this._point) {
      case 0:
        this._point = 1, this._line ? this._context.lineTo(t, e) : this._context.moveTo(t, e);
        break;
      case 1:
        this._point = 2;
        break;
      case 2:
        this._point = 3;
      // falls through
      default:
        we(this, t, e);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return e ? new un(i, e) : new be(i, 0);
  }
  return n.alpha = function(i) {
    return t(+i);
  }, n;
})(0.5);
function hn(t, e) {
  this._context = t, this._alpha = e;
}
hn.prototype = {
  areaStart: Kt,
  areaEnd: Kt,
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
  point: function(t, e) {
    if (t = +t, e = +e, this._point) {
      var n = this._x2 - t, i = this._y2 - e;
      this._l23_a = Math.sqrt(this._l23_2a = Math.pow(n * n + i * i, this._alpha));
    }
    switch (this._point) {
      case 0:
        this._point = 1, this._x3 = t, this._y3 = e;
        break;
      case 1:
        this._point = 2, this._context.moveTo(this._x4 = t, this._y4 = e);
        break;
      case 2:
        this._point = 3, this._x5 = t, this._y5 = e;
        break;
      default:
        we(this, t, e);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return e ? new hn(i, e) : new xe(i, 0);
  }
  return n.alpha = function(i) {
    return t(+i);
  }, n;
})(0.5);
function fn(t, e) {
  this._context = t, this._alpha = e;
}
fn.prototype = {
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
  point: function(t, e) {
    if (t = +t, e = +e, this._point) {
      var n = this._x2 - t, i = this._y2 - e;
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
        we(this, t, e);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return e ? new fn(i, e) : new ke(i, 0);
  }
  return n.alpha = function(i) {
    return t(+i);
  }, n;
})(0.5);
function Ve(t) {
  return t < 0 ? -1 : 1;
}
function Ze(t, e, n) {
  var i = t._x1 - t._x0, r = e - t._x1, s = (t._y1 - t._y0) / (i || r < 0 && -0), a = (n - t._y1) / (r || i < 0 && -0), u = (s * r + a * i) / (i + r);
  return (Ve(s) + Ve(a)) * Math.min(Math.abs(s), Math.abs(a), 0.5 * Math.abs(u)) || 0;
}
function Qe(t, e) {
  var n = t._x1 - t._x0;
  return n ? (3 * (t._y1 - t._y0) / n - e) / 2 : e;
}
function oe(t, e, n) {
  var i = t._x0, r = t._y0, s = t._x1, a = t._y1, u = (s - i) / 3;
  t._context.bezierCurveTo(i + u, r + u * e, s - u, a - u * n, s, a);
}
function de(t) {
  this._context = t;
}
de.prototype = {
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
        oe(this, this._t0, Qe(this, this._t0));
        break;
    }
    (this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line = 1 - this._line;
  },
  point: function(t, e) {
    var n = NaN;
    if (t = +t, e = +e, !(t === this._x1 && e === this._y1)) {
      switch (this._point) {
        case 0:
          this._point = 1, this._line ? this._context.lineTo(t, e) : this._context.moveTo(t, e);
          break;
        case 1:
          this._point = 2;
          break;
        case 2:
          this._point = 3, oe(this, Qe(this, n = Ze(this, t, e)), n);
          break;
        default:
          oe(this, this._t0, n = Ze(this, t, e));
          break;
      }
      this._x0 = this._x1, this._x1 = t, this._y0 = this._y1, this._y1 = e, this._t0 = n;
    }
  }
};
Object.create(de.prototype).point = function(t, e) {
  de.prototype.point.call(this, e, t);
};
const dn = /!\[([^\]]*)\]\(([^)\s]+)[^)]*\)/, pn = /\$\$([^$]+?)\$\$/, _n = /(?<![$\\])\$([^$\n]+?)\$(?!\$)/, gn = /\\begin\{equation\}([\s\S]*?)\\end\{equation\}/m;
function Hi(t) {
  const e = dn.exec(t);
  if (!e) return { url: null, stripped: t };
  let n = e[2];
  const i = n.toLowerCase();
  if (!/\.(png|jpe?g|webp)(\?.*)?$/.test(i)) return { url: null, stripped: t };
  if (n.indexOf("../assets/") === 0) n = "asset:" + n.substring(10);
  else if (n.indexOf("assets/") === 0) n = "asset:" + n.substring(7);
  else if (n.indexOf("https://") !== 0 && n.indexOf("http://") !== 0) return { url: null, stripped: t };
  return { url: n, stripped: t.replace(e[0], "") };
}
function Wi(t) {
  const e = gn.exec(t);
  if (e)
    return { tex: e[1].trim(), stripped: t.replace(e[0], ""), display: !0 };
  const n = pn.exec(t);
  if (n)
    return { tex: n[1].trim(), stripped: t.replace(n[0], ""), display: !0 };
  const i = _n.exec(t);
  return i ? { tex: i[1].trim(), stripped: t.replace(i[0], ""), display: !1 } : { tex: null, stripped: t, display: !1 };
}
function Fi(t) {
  const e = t, n = e[":logseq.property.node/display-type"] ?? e.displayType;
  return typeof n == "string" ? n : null;
}
const Je = [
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
], Gi = [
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
], vt = [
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
], Yi = /\(\(([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})\)\)/g;
async function Ki(t) {
  const e = [...t.matchAll(Yi)];
  if (e.length === 0) return t;
  let n = t;
  for (const i of e)
    try {
      const r = await k.Editor.getBlock(i[1]), s = r?.content ? Ie(r.content) : "[MISSING BLOCK]";
      n = n.split(i[0]).join(s);
    } catch {
      n = n.split(i[0]).join("[MISSING BLOCK]");
    }
  return n;
}
function Ie(t) {
  let e = t.split(`
`).filter((i) => i.indexOf(":: ") === -1).join(`
`);
  e = e.replace(/:LOGBOOK:[\s\S]*?:END:/m, "");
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
    e = e.replace(i, (s, a) => r + String(a).trim());
  return e.startsWith("> ") && (e = e.replace(/^> /, "💬 ")), e = e.replace(/(?<!`)\{\{renderer.*?\}\}(?!`)/g, "✨ Renderer"), e = e.replace(/(?<!`)\{\{cloze\s+(.*?)\s*\}\}(?!`)/g, "$1"), e = e.replace(/\\begin\{equation\}/gm, "$$$$"), e = e.replace(/\\end\{equation\}/gm, "$$$$"), e = e.replace(/\[#[ABC]\]\s*/g, ""), e = e.replace(/^\s*[-*+]\s+/gm, ""), e = e.replace(/\[\[([^\]|]*)\|([^\]]*)\]\]/g, "$2"), e = e.replace(/\[\[([^\]]*)\]\]/g, "$1"), e = e.replace(/\(\(([^)]*)\)\)/g, "$1"), e = e.replace(/\[([^\]]*)\]\(\(\([^)]*\)\)\)/g, "$1"), e = e.replace(/\[([^\]]*)\]\(\[\[[^]]*\]\]\)/g, "$1"), e = e.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1"), e = e.replace(/(\*\*|__)(.*?)\1/g, "$2"), e = e.replace(/(\*|_)(.*?)\1/g, "$2"), e = e.replace(/~~(.*?)~~/g, "$1"), e = e.replace(/==(.*?)==/g, "$1"), e = e.replace(/`([^`]*)`/g, "$1"), e.trim();
}
function Vi(t) {
  const e = t.content ?? "", n = t.properties;
  if (n) {
    for (const s of Object.keys(n))
      if (s.toLowerCase().indexOf("markmapdisplay") !== -1 && n[s] === "hidden")
        return !1;
  }
  if (e.startsWith(`---
`) || /---+/.test(e.trim())) return !1;
  const i = Ie(e).replace(/^[#\s]+/, "").trim(), r = Array.isArray(t.children) && t.children.length > 0;
  return i.length > 0 || r || dn.test(e) || pn.test(e) || _n.test(e) || gn.test(e);
}
async function pe(t, e = "r") {
  if (!Vi(t)) return null;
  const n = await Ki(t.content ?? ""), i = Hi(n), r = Wi(i.stripped), s = Fi(t) === "math" && i.stripped.trim() ? { tex: i.stripped.trim(), stripped: "", display: !0 } : r, a = Ie(s.stripped).replace(/^[#\s]+/, "").trim(), u = t.collapsed === !0, d = [];
  if (!u && Array.isArray(t.children))
    for (let p = 0; p < t.children.length; p++) {
      const _ = await pe(t.children[p], `${e}.${p}`);
      _ && d.push(_);
    }
  return !a && !i.url && !s.tex && d.length === 0 ? null : {
    title: a || " ",
    imageUrl: i.url,
    mathTex: s.tex,
    mathDisplay: s.display,
    uuid: t.uuid ?? null,
    /* uuid keys are stable across relayout; anonymous nodes fall back to
       their tree path, stable as long as the structure is */
    key: t.uuid ?? `anon-${e}`,
    children: d
  };
}
function Zi(t, e, n) {
  return { width: Math.min(320, Math.max(40, t.length * 8 + 18, e ? 116 : 0, n ? 90 : 0)), height: 32 + (e ? 108 : 0) + (n ? 34 : 0) };
}
function Qi(t, e) {
  const n = e[t.key];
  return n ? { width: n.width, height: n.height } : Zi(t.title, t.imageUrl, t.mathTex);
}
function yn(t, e, n, i) {
  const { width: r, height: s } = Qi(t, i);
  return {
    title: t.title,
    imageUrl: t.imageUrl,
    mathTex: t.mathTex,
    mathDisplay: t.mathDisplay,
    uuid: t.uuid,
    key: t.key,
    width: r,
    height: s,
    depth: e,
    branch: n,
    children: t.children.map(
      (a, u) => yn(a, e + 1, e === 0 ? u : n, i)
    )
  };
}
const ae = 12, tn = 60;
function Ji(t) {
  const e = rn({
    /* main-axis size carries the depth spacing so children sit one
       HORIZONTAL_SPACING past the parent's right edge — otherwise the
       connector endpoints coincide and linkHorizontal degenerates */
    nodeSize: (u) => [u.data.height + ae, u.data.width + tn],
    spacing: (u, d) => u.parent === d.parent ? 0 : tn / 2
  }), n = e.hierarchy(t);
  e(n);
  const i = [];
  let r = 1 / 0, s = -1 / 0, a = -1 / 0;
  return n.each((u) => {
    const d = u.y, p = u.x;
    i.push({ node: u.data, cx: d, cy: p }), r = Math.min(r, p - (u.data.height + ae) / 2), s = Math.max(s, p + (u.data.height + ae) / 2), a = Math.max(a, d + u.data.width);
  }), { nodes: i, width: a, height: s - r };
}
const tr = Di().x((t) => t[0]).y((t) => t[1]);
function er(t, e, n, i) {
  const r = String(tr({ source: [t, e], target: [n, i] })), s = /^M([-\d.e]+),([-\d.e]+)C([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+)$/.exec(
    r
  );
  if (!s) return [];
  const a = s.slice(1).map(Number);
  return [
    { type: "move", x: a[0] - t, y: a[1] - e },
    { type: "cubic", x1: a[2] - t, y1: a[3] - e, x2: a[4] - t, y2: a[5] - e, x: a[6] - t, y: a[7] - e }
  ];
}
k.ready(async () => {
  const t = k.state(null), e = k.state(!1), n = k.state({});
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
  }, d = () => {
    u(vt[Math.floor(Math.random() * vt.length)].key);
  };
  k.Settings.get("markmapTheme").then(async (l) => {
    typeof l == "string" && vt.some((o) => o.key === l) ? (r.value = !0, i.value = l) : i.value = await s();
  }), k.App.onThemeModeChanged(() => {
    r.value || s().then((l) => {
      r.value || (i.value = l);
    });
  });
  const p = {}, _ = k.state(0), g = { offsetX: 0, offsetY: 0, scale: 1 }, w = k.state(0), P = k.state(null);
  let q = [], L = [], K = 0, N = 0, D = 0, gt = 0;
  const tt = k.state(!1), kt = k.state(!1), qt = k.state(!1), wt = k.state("auto"), Zt = ["#000000", "#ed153d", "#ed9a26", "#ede215", "#30bd20", "#2656bf", "#c24aed", "#bf6b26"], H = k.state(!1);
  let Se = !0;
  try {
    v.canvas({ panEnabled: !0, children: [] });
  } catch {
    Se = !1;
  }
  const Ot = k.state("stylus"), It = k.state(3), et = k.state(5), at = k.state("solid"), ct = k.state(null), W = k.state([]), yt = [], St = [];
  let mt = [], F = null, Qt = 0;
  const mn = (l) => {
    F && (Qt += 1, !(Qt < 6) && (Qt = 0, W.value = [...W.value]));
  }, Ee = (l, o = 0) => {
    let f = o;
    for (const y of l.children)
      f = Math.max(f, Ee(y, o + 1));
    return f;
  }, vn = () => {
    P.value = null, q = [], L = [], K = 0;
    const l = t.value;
    gt = l ? Ee(l) : 0, D = gt, N = D;
  }, ut = (l) => {
    t.value = l, vn();
  }, Et = (l, o, f = []) => ({
    title: l,
    imageUrl: null,
    mathTex: null,
    mathDisplay: !1,
    uuid: null,
    key: o,
    children: f
  }), bn = async () => {
    let l = await k.Editor.getCurrentPage();
    const o = l?.page;
    return l && o?.id != null && (l = await k.Editor.getPage(o.id)), l;
  }, xn = (l) => String(l?.originalName ?? l?.name ?? "page");
  async function Jt() {
    e.value = !0;
    try {
      if (wt.value === "auto") {
        const f = await k.Editor.getCurrentBlock();
        if (f?.uuid) {
          const y = await k.Editor.getBlockTree(f.uuid);
          ut(y ? await pe(y) : null), e.value = !1;
          return;
        }
      }
      const l = await bn(), o = xn(l);
      if (wt.value === "namespace") {
        const f = o.split("/")[0], y = await k.Editor.getAllPages(), x = [], S = (I, E) => {
          let A = x, j = f;
          for (const R of I) {
            j = `${j}/${R}`;
            let T = A.find((B) => B.title === R);
            if (T || (T = Et(R, `ns-${j}`), A.push(T)), j === E) {
              const B = (y ?? []).find((G) => String(G.originalName ?? G.name ?? "") === E);
              B?.uuid && (T.uuid = String(B.uuid));
            }
            A = T.children;
          }
        };
        for (const I of y ?? []) {
          const E = String(I.originalName ?? I.name ?? "");
          E.indexOf(`${f}/`) === 0 && S(E.substring(f.length + 1).split("/"), E);
        }
        ut(Et(f, `ns-${f}`, x));
      } else if (wt.value === "reference") {
        const f = String(l?.uuid ?? l?.name ?? o), x = (await k.Editor.getPageLinkedReferences(f) ?? []).map(([S], I) => ({ ...Et(String(S.originalName ?? S.name ?? "reference"), `ref-${String(S.uuid ?? I)}`), uuid: S.uuid ? String(S.uuid) : null }));
        ut(Et(o, `ref-root-${o}`, x));
      } else {
        const f = wt.value === "page" && l?.name ? await k.Editor.getPageBlocksTree(String(l.name)) : await k.Editor.getCurrentPageBlocksTree(), y = [];
        for (const x of f ?? []) {
          const S = await pe(x);
          S && y.push(S);
        }
        y.length === 0 ? ut(null) : y.length === 1 ? ut(y[0]) : ut({ ...Et(o, "virtual-root"), children: y });
      }
    } catch {
      ut(null);
    }
    e.value = !1;
  }
  const te = (l) => {
    wt.value = l, Jt().then(() => Ut());
  }, Nt = async () => {
    await Jt(), Ut();
  };
  await k.App.registerToolbarItem(
    { key: "mark-map", label: "Open mindmap mode", icon: "tournament" },
    Nt
  ), await k.App.registerShortcut(
    { key: "mark-map-open", label: "Open Markmap", binding: "ctrl+alt+m" },
    Nt
  ), await k.App.registerCommandPalette(
    { key: "mark-map-palette", label: "Markmap: open mindmap mode" },
    Nt
  ), await k.Commands.registerEditorCommand(
    { key: "markmap", label: "Markmap: open mindmap mode" },
    () => (Nt(), [])
  ), k.App.onGraphChanged(() => Jt());
  const Pt = (l, o) => {
    if (l.key === o) return l;
    for (const f of l.children) {
      const y = Pt(f, o);
      if (y) return y;
    }
    return null;
  }, At = () => {
    const l = t.value;
    if (!l) return null;
    const o = P.value;
    return o ? Pt(l, o) : l;
  }, Pe = (l, o) => {
    o(l);
    for (const f of l.children) Pe(f, o);
  }, Ae = (l, o) => {
    Pe(l, (f) => {
      delete o[f.key];
    });
  }, jt = (l) => {
    const o = { ...n.value };
    Ae(l, o), n.value = o;
  }, Bt = (l) => {
    g.scale = Math.min(4, Math.max(0.2, g.scale * l)), w.value += 1;
  }, Rt = 720, zt = 480;
  let nt = { width: 400, height: 200 };
  const $e = () => Math.min(
    2,
    Math.max(0.2, Math.min(Rt / nt.width, zt / nt.height))
  ), Ut = () => {
    const l = $e();
    g.scale = l, g.offsetX = Math.max(8, (Rt - nt.width * l) / 2), g.offsetY = Math.max(8, (zt - nt.height * l) / 2), w.value += 1;
  }, Me = (l) => {
    const o = $e(), f = nt.width >= nt.height;
    g.scale = o, f ? (g.offsetX = l === "start" ? 8 : Math.max(8, Rt - nt.width * o - 8), g.offsetY = Math.max(8, (zt - nt.height * o) / 2)) : (g.offsetX = Math.max(8, (Rt - nt.width * o) / 2), g.offsetY = l === "start" ? 8 : Math.max(8, zt - nt.height * o - 8)), w.value += 1;
  }, Xt = (l) => {
    const o = At();
    if (!o) return;
    const f = { ...n.value };
    Ae(o, f);
    const y = (x, S) => {
      S >= l && x.children.length > 0 && (f[x.key] = !0);
      for (const I of x.children) y(I, S + 1);
    };
    y(o, 0), n.value = f;
  }, kn = (l) => {
    N = Math.max(0, l), Xt(N);
  }, wn = () => {
    const l = At();
    if (!l) return;
    const o = { ...n.value }, f = (y) => {
      if (o[y.key] === !0 && y.children.length > 0)
        return delete o[y.key], !0;
      for (const x of y.children)
        if (f(x)) return !0;
      return !1;
    };
    f(l) && (n.value = o);
  }, In = () => {
    const l = At();
    if (!l) return;
    const o = { ...n.value }, f = (y) => {
      for (let x = y.children.length - 1; x >= 0; x--)
        if (f(y.children[x])) return !0;
      return y.children.length > 0 && o[y.key] !== !0 ? (o[y.key] = !0, !0) : !1;
    };
    f(l) && (n.value = o);
  }, Sn = () => {
    const l = At();
    if (!l || l.children.length === 0) return;
    q.push(l.key), L.push(K), K = 0;
    const o = l.children[K];
    P.value = o.key, jt(o), D = Math.max(0, D - 1), N = D;
  }, En = () => {
    if (q.length === 0 || !t.value) return;
    const l = q.pop();
    K = L.pop() ?? 0;
    const o = Pt(t.value, l);
    o && (P.value = o.key, jt(o), D += 1, N = D);
  }, Ce = (l) => {
    const o = t.value, f = q[q.length - 1];
    if (!o || !f) return;
    const y = Pt(o, f), x = y?.children[K + l];
    !y || !x || (K += l, P.value = x.key);
  }, Pn = () => {
    const l = t.value;
    l && (P.value = null, q = [], L = [], K = 0, jt(l), D = gt, N = D);
  }, Te = (l) => {
    const o = l.points;
    if (o.length < 2) return [];
    const [f, y] = o[0], [x, S] = o[o.length - 1], I = (z, Z) => [z - f, Z - y];
    if (l.mode === "draw" || l.mode === "stylus") return o.map(([z, Z]) => I(z, Z));
    const [E, A] = I(x, S);
    if (l.mode === "line" || l.mode === "arrow") return [[0, 0], [E, A]];
    if (l.mode === "rectangle") return [[0, 0], [E, 0], [E, A], [0, A], [0, 0]];
    const j = [], R = E / 2, T = A / 2, B = Math.abs(E) / 2, G = Math.abs(A) / 2, V = 32;
    for (let z = 0; z <= V; z++) {
      const Z = z / V * Math.PI * 2;
      j.push([R + B * Math.cos(Z), T + G * Math.sin(Z)]);
    }
    return j;
  }, An = (l, o) => {
    if (l.length < 2) return [];
    if (o === "solid") {
      const S = [{ type: "move", x: l[0][0], y: l[0][1] }];
      for (let I = 1; I < l.length; I++) S.push({ type: "line", x: l[I][0], y: l[I][1] });
      return S;
    }
    const f = o === "dashed" ? 4 : 1, y = o === "dashed" ? 4 : 7, x = [];
    for (let S = 1; S < l.length; S++) {
      const [I, E] = l[S - 1], [A, j] = l[S], R = Math.hypot(A - I, j - E);
      if (R < 1e-3) continue;
      let T = 0, B = !0;
      for (; T < R; ) {
        const G = Math.min(R - T, B ? f : y), V = T / R, z = (T + G) / R;
        B && (x.push({
          type: "move",
          x: I + (A - I) * V,
          y: E + (j - E) * V
        }), x.push({
          type: "line",
          x: I + (A - I) * z,
          y: E + (j - E) * z
        })), T += G, B = !B;
      }
    }
    return x;
  }, $n = (l) => {
    if (l.points.length < 2 || l.mode === "eraser") return [];
    const f = Te(l), y = An(f, l.lineStyle);
    if (l.mode === "arrow" && f.length >= 2) {
      const [x, S] = f[f.length - 1], I = Math.hypot(x, S) || 1, E = x / I, A = S / I, j = Math.min(14, I / 2) + l.width;
      for (const R of [1, -1]) {
        const T = 30 * Math.PI / 180 * R, B = E * Math.cos(T) - A * Math.sin(T), G = E * Math.sin(T) + A * Math.cos(T);
        y.push({ type: "move", x, y: S }), y.push({ type: "line", x: x - B * j, y: S - G * j });
      }
    }
    return y;
  }, Mn = (l, o, f, y, x, S, I, E) => {
    const A = (G, V, z, Z, Lt, Dt) => (z - G) * (Dt - V) - (Z - V) * (Lt - G), j = A(l, o, f, y, x, S), R = A(l, o, f, y, I, E), T = A(x, S, I, E, l, o), B = A(x, S, I, E, f, y);
    return j * R < 0 && T * B < 0;
  }, Cn = (l, o, f, y, x) => {
    if (l.points.length < 2) return !1;
    const [S, I] = l.points[0], E = Te(l);
    for (let A = 1; A < E.length; A++) {
      const j = S + E[A - 1][0], R = I + E[A - 1][1], T = S + E[A][0], B = I + E[A][1];
      if (Mn(o, f, y, x, j, R, T, B)) return !0;
    }
    return !1;
  }, qe = () => {
    const l = yt.pop();
    if (l) {
      if (l.kind === "add") {
        const o = [...W.value], f = o.lastIndexOf(l.stroke);
        f >= 0 && (o.splice(f, 1), W.value = o);
      } else {
        const o = [...W.value];
        for (const f of [...l.entries].sort((y, x) => y.index - x.index))
          o.splice(Math.min(f.index, o.length), 0, f.stroke);
        W.value = o;
      }
      St.push(l);
    }
  }, Oe = () => {
    const l = St.pop();
    if (l) {
      if (l.kind === "add")
        W.value = [...W.value, l.stroke];
      else {
        const o = [...W.value];
        for (const f of l.entries) {
          const y = o.indexOf(f.stroke);
          y >= 0 && o.splice(y, 1);
        }
        W.value = o;
      }
      yt.push(l);
    }
  }, Ne = () => {
    W.value = [], yt.length = 0, St.length = 0, mt = [];
  }, Tn = (l) => {
    if (!H.value) return;
    const o = l;
    if (!(!o || typeof o.x != "number" || typeof o.y != "number"))
      if (o.type === "down")
        F = {
          mode: Ot.value,
          color: Zt[It.value % Zt.length],
          width: et.value,
          lineStyle: at.value,
          points: [[o.x, o.y]]
        }, mt = [], St.length = 0;
      else if (o.type === "move" && F)
        if (F.mode === "eraser") {
          const [f, y] = F.points[F.points.length - 1], x = [...W.value];
          let S = !1;
          for (let I = x.length - 1; I >= 0; I--) {
            const E = x[I];
            Cn(E, f, y, o.x, o.y) && (mt.push({ index: I, stroke: E }), x.splice(I, 1), S = !0);
          }
          S && (W.value = x), F.points.push([o.x, o.y]);
        } else
          F.points.push([o.x, o.y]), mn();
      else (o.type === "up" || o.type === "cancel") && F && (F.mode === "eraser" ? mt.length > 0 && (yt.push({ kind: "erase", entries: mt }), mt = []) : (F.points.push([o.x, o.y]), W.value = [...W.value, F], yt.push({ kind: "add", stroke: F })), F = null);
  };
  k.UI.onKey((l) => {
    const o = l.key, f = l.ctrl || l.meta;
    if (f && o === "p") {
      H.value = !H.value;
      return;
    }
    if (H.value && f && !l.alt && o >= "1" && o <= "8" && o.length === 1) {
      It.value = Number(o) - 1;
      return;
    }
    if (H.value && f && o === "z") {
      l.shift ? Oe() : qe();
      return;
    }
    if (H.value && f && l.alt && o >= "1" && o <= "3") {
      at.value = o === "1" ? "solid" : o === "2" ? "dashed" : "dotted";
      return;
    }
    if (H.value && f && !l.alt && o === "9") {
      ct.value = "white";
      return;
    }
    if (H.value && f && !l.alt && o === "0") {
      ct.value = "black";
      return;
    }
    const y = o === "?" || l.shift && o === "/";
    if (f && o === "b") {
      a();
      return;
    }
    if (f && (o === "[" || l.code === "BracketLeft")) {
      k.App.navigateBack();
      return;
    }
    if (f && (o === "]" || l.code === "BracketRight")) {
      k.App.navigateForward();
      return;
    }
    if (H.value && l.alt && !f && (o === "=" || o === "+")) {
      et.value = Math.min(10, et.value + 0.5);
      return;
    }
    if (H.value && l.alt && !f && o === "-") {
      et.value = Math.max(1, et.value - 0.5);
      return;
    }
    if (!(f || l.alt) && !(tt.value && !y && o !== "q" && o !== "Escape" && o !== "." && o !== ",")) {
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
          Ne();
          return;
        }
        if (x[o]) {
          Ot.value = x[o];
          return;
        }
      }
      if (y)
        tt.value = !tt.value;
      else if (o === "q")
        k.UI.setPopupVisible("main", !1);
      else if (o !== "Escape") if (o === "`")
        d();
      else if (o === "-")
        Bt(0.8);
      else if (o === "=")
        Bt(1.25);
      else if (o === " ")
        l.shift ? Me("start") : Ut();
      else if (o === "G" && l.shift)
        Me("end");
      else if (o === "0")
        N = 0, Xt(0);
      else if (o >= "1" && o <= "5" && o.length === 1)
        kn(Number(o));
      else if (o === "9") {
        const x = At();
        x && jt(x), N = D;
      } else o === "h" && !l.shift ? (N > 0 && (N -= 1), Xt(N)) : o === "l" && !l.shift ? (N < D && (N += 1), Xt(N)) : o === "j" && !l.shift ? wn() : o === "k" && !l.shift ? In() : o === "p" ? Ce(-1) : o === "n" ? Ce(1) : o === "b" ? En() : o === "." ? Sn() : o === "," ? Pn() : o === "ArrowLeft" || o === "H" && l.shift ? (g.offsetX += 100, w.value += 1) : o === "ArrowRight" || o === "L" && l.shift ? (g.offsetX -= 100, w.value += 1) : o === "ArrowUp" || o === "K" && l.shift ? (g.offsetY += 100, w.value += 1) : (o === "ArrowDown" || o === "J" && l.shift) && (g.offsetY -= 100, w.value += 1);
    }
  }), await k.UI.popup({ key: "main", title: "Markmap", width: 1, height: 1, chrome: "frameless" }, () => {
    const l = t.value;
    if (!l)
      return v.column({ gap: 8, padding: 12 }, [
        v.text({ content: e.value ? "Loading…" : "No blocks on this page yet.", size: 13 })
      ]);
    w.value;
    const o = vt.find((h) => h.key === i.value) ?? vt[0], f = n.value, y = P.value ? Pt(l, P.value) ?? l : l, x = /* @__PURE__ */ new Map(), S = (h) => {
      x.set(h.key, h.children.length);
      for (const m of h.children) S(m);
    };
    S(y);
    const I = (h) => ({
      ...h,
      children: f[h.key] ? [] : h.children.map(I)
    });
    _.value;
    const E = yn(I(y), 0, 0, p), { nodes: A, width: j, height: R } = Ji(E);
    nt = { width: Math.max(80, j), height: Math.max(60, R) };
    const T = /* @__PURE__ */ new Map(), B = /* @__PURE__ */ new Map();
    for (const h of A) {
      T.set(h.node, h);
      for (const m of h.node.children)
        A.find((Q) => Q.node === m) && B.set(m, h);
    }
    let G = 1 / 0;
    for (const h of A) G = Math.min(G, h.cy - h.node.height / 2);
    const V = -G + 8, z = 8, Z = [];
    for (const h of A) {
      const m = Je[h.node.branch % Je.length];
      h.cx + z, h.cy + V;
      const O = B.get(h.node);
      if (O) {
        const Y = O.cx + z + O.node.width, it = O.cy + V, ft = h.cx + z, ee = h.cy + V, Be = er(Y, it, ft, ee);
        Be.length > 0 && Z.push(
          v.path({
            key: `edge-${h.cx}-${h.cy}`,
            x: Y,
            y: it,
            commands: Be,
            stroke: m,
            strokeWidth: 1.5
          })
        );
      }
      if (Z.push(
        v.path({
          key: `underline-${h.node.key}`,
          x: h.cx + z - 1,
          y: h.cy + V + h.node.height / 2 - 2,
          commands: [
            { type: "move", x: 0, y: 0 },
            { type: "line", x: h.node.width + 3, y: 0 }
          ],
          stroke: m,
          strokeWidth: 1.5
        })
      ), Z.push(
        v.positioned({
          key: `node-${h.node.key}`,
          x: h.cx + z,
          y: h.cy + V - h.node.height / 2,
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
        const Y = h.node.key, it = f[Y] === !0;
        Z.push(
          v.positioned({
            key: `toggle-${Y}`,
            x: h.cx + z + h.node.width + 2,
            y: h.cy + V - 9,
            child: v.button({
              label: "",
              variant: "ghost",
              children: [v.circle({
                diameter: 12,
                fill: it ? m : "#ffffff",
                stroke: m,
                strokeWidth: 1.5
              })],
              onPress: () => {
                n.value = { ...n.value, [Y]: !it };
              }
            })
          })
        );
      }
    }
    const Lt = W.value, Dt = F ? [...Lt, F] : Lt;
    for (let h = 0; h < Dt.length; h++) {
      const m = Dt[h], O = $n(m);
      O.length === 0 || m.points.length === 0 || Z.push(
        v.path({
          key: `pen-${h}-${m.points.length}`,
          x: m.points[0][0],
          y: m.points[0][1],
          commands: O,
          stroke: m.color,
          strokeWidth: m.width
        })
      );
    }
    const X = (h, m, O = o.fg, Q = 14) => v.button({
      label: "",
      variant: "ghost",
      children: [v.text({ content: h, color: O, size: Q })],
      onPress: m
    }), qn = v.column({ gap: 2, padding: 8 }, [
      X("+", () => Bt(1.25), o.fg, 18),
      X("−", () => Bt(1 / 1.25), o.fg, 18),
      X("⤢", () => Ut(), o.fg, 16)
    ]), On = v.hoverable({
      opacity: kt.value ? 1 : 0,
      child: v.column({ gap: 8, padding: 8 }, [
        X("⟳", () => d(), o.fg, 14),
        ...vt.map(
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
        const m = h;
        kt.value = m.hovered === !0;
      }
    }), Nn = (h) => () => {
      qt.value = !1, h();
    }, jn = (h) => v.row({
      gap: 0,
      padding: 2,
      background: o.dot,
      borderColor: o.dot,
      borderWidth: 1,
      cornerRadius: 4
    }, [v.text({ content: h, color: o.fg, size: 10, weight: 700, lineHeight: 12 })]), rt = (h, m, O) => v.button({
      label: "",
      variant: "ghost",
      children: [v.row({ gap: 8, padding: 0, cross: "center" }, [
        v.text({ content: h, color: o.fg, size: 13, lineHeight: 18 }),
        ...O ? [jn(O)] : []
      ])],
      onPress: Nn(m)
    }), Bn = v.column({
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
      rt("Prev Page", () => void k.App.navigateBack(), "mod+["),
      rt("Next Page", () => void k.App.navigateForward(), "mod+]"),
      v.divider(),
      rt("Page View", () => te("page"), "!"),
      rt("Namespace View", () => te("namespace"), "@"),
      rt("Reference View", () => te("reference"), "#"),
      v.divider(),
      rt("Pen", () => {
        H.value = !H.value;
      }, "mod+p"),
      v.divider(),
      rt("Save as PNG", () => {
        const h = (t.value?.title || "markmap").replace(/[\\/]/g, "-").substring(0, 80) || "markmap";
        k.UI.exportSurfacePng("main", `${h}.png`).catch((m) => {
          console.error("PNG export failed", m);
        });
      }),
      rt("Save as SVG", () => {
        const h = (t.value?.title || "markmap").replace(/[\\/]/g, "-").substring(0, 80) || "markmap";
        k.UI.exportSurfaceSvg("main", `${h}.svg`).catch((m) => {
          console.error("SVG export failed", m);
        });
      }),
      v.divider(),
      rt("Help", () => {
        tt.value = !tt.value;
      }, "?"),
      v.divider(),
      rt("Quit", () => void k.UI.setPopupVisible("main", !1), "q")
    ]), Rn = v.column({ gap: 4, padding: 8 }, [
      ...qt.value ? [Bn] : [],
      X("☰", () => {
        qt.value = !qt.value;
      }, o.fg, 16)
    ]), ht = (h, m) => X(h, () => {
      Ot.value = m;
    }, Ot.value === m ? "#ed153d" : o.fg, 18), zn = v.row({ gap: 3, padding: 8, background: "#1f293755" }, [
      X("↩", qe, yt.length > 0 ? o.fg : "#777777", 18),
      X("↪", Oe, St.length > 0 ? o.fg : "#777777", 18),
      X("⌫", Ne, o.fg, 18),
      ht("↗", "arrow"),
      ht("✍", "stylus"),
      ht("✏", "draw"),
      ht("╱", "line"),
      ht("▭", "rectangle"),
      ht("◯", "ellipse"),
      ht("✘", "eraser"),
      ...Zt.map(
        (h, m) => v.button({
          label: "",
          variant: "ghost",
          children: [v.circle({
            diameter: m === It.value ? 14 : 11,
            fill: h,
            stroke: m === It.value ? o.fg : h,
            strokeWidth: 1
          })],
          onPress: () => {
            It.value = m;
          }
        })
      ),
      X("W", () => {
        ct.value = "white";
      }, ct.value === "white" ? "#ed153d" : o.fg, 12),
      X("B", () => {
        ct.value = "black";
      }, ct.value === "black" ? "#ed153d" : o.fg, 12),
      X("−", () => {
        et.value = Math.max(1, et.value - 0.5);
      }, "#2656bf", 18),
      v.slider({
        value: (et.value - 1) / 9,
        label: "width",
        onChange: (h) => {
          const m = h;
          typeof m.value == "number" && (et.value = Math.max(1, Math.min(10, Math.round((1 + m.value * 9) * 2) / 2)));
        }
      }),
      X("+", () => {
        et.value = Math.min(10, et.value + 0.5);
      }, "#2656bf", 18),
      X("—", () => {
        at.value = "solid";
      }, at.value === "solid" ? "#ed153d" : o.fg, 14),
      X("╌", () => {
        at.value = "dashed";
      }, at.value === "dashed" ? "#ed153d" : o.fg, 14),
      X("…", () => {
        at.value = "dotted";
      }, at.value === "dotted" ? "#ed153d" : o.fg, 14),
      X("×", () => {
        H.value = !1;
      }, o.fg, 16)
    ]), je = {
      children: Z,
      background: ct.value ?? o.bg,
      offsetX: g.offsetX,
      offsetY: g.offsetY,
      scale: g.scale,
      onPointer: Tn,
      onWheel: (h) => {
        const m = h;
        if (!m || typeof m.deltaY != "number") return;
        const O = g.scale, Q = Math.min(4, Math.max(0.2, O * Math.exp(m.deltaY * 15e-4)));
        if (Math.abs(Q - O) < 1e-4) return;
        const Y = typeof m.x == "number" ? m.x : 0, it = typeof m.y == "number" ? m.y : 0, ft = g.offsetX + Y * O, ee = g.offsetY + it * O;
        g.scale = Q, g.offsetX = ft - Y * Q, g.offsetY = ee - it * Q, w.value += 1;
      },
      onMeasure: (h) => {
        const m = h;
        if (!m || typeof m != "object" || !m.measurements) return;
        let O = !1;
        for (const Q of Object.keys(m.measurements)) {
          const Y = m.measurements[Q];
          if (!Y || typeof Y.width != "number") continue;
          const it = Q.startsWith("node-") ? Q.slice(5) : Q, ft = p[it];
          (!ft || Math.abs(ft.width - Y.width) > 0.5 || Math.abs(ft.height - Y.height) > 0.5) && (p[it] = { width: Y.width, height: Y.height }, O = !0);
        }
        O && (_.value += 1);
      },
      onViewport: (h) => {
        const m = h;
        m && typeof m.offsetX == "number" && (g.offsetX = m.offsetX, g.offsetY = m.offsetY ?? g.offsetY, g.scale = m.scale ?? g.scale);
      }
    };
    Se && (je.panEnabled = !H.value);
    const Un = v.scroll(
      v.column({ gap: 6, padding: 12, background: o.bg }, [
        v.row({ gap: 8 }, [
          v.text({ content: "Key bindings", color: o.fg, size: 18 }),
          v.button({
            label: "Close help",
            variant: "ghost",
            children: [v.text({ content: "×", color: o.fg, size: 16 })],
            onPress: () => {
              tt.value = !1;
            }
          })
        ]),
        v.text({
          content: "Using shortcuts, you can fine-grained control the mindmap.",
          color: o.fg,
          size: 12
        }),
        ...Gi.map(
          ([h, m]) => v.row({ gap: 12 }, [
            v.text({ content: h, color: o.fg, size: 12 }),
            v.text({ content: m, color: o.fg, size: 12 })
          ])
        )
      ])
    );
    return tt.value ? Un : v.overlay([
      v.scroll(v.canvas(je)),
      v.align({ alignment: "bottom-trailing", child: qn }),
      v.align({ alignment: "leading", child: On }),
      v.align({ alignment: "bottom-leading", child: Rn }),
      ...H.value ? [v.align({ alignment: "bottom", child: zn })] : []
    ]);
  });
});
export {
  nr as run
};
